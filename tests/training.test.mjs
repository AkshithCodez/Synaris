import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  testDatabase,
  installLibrary,
  installTraining,
  trainingMigration,
  asUser,
  saveProfile,
  readProfile,
} from "./db.mjs";
test("training snapshots, local dates, weekly exceptions, isolation and rollback", async (t) => {
  const a = crypto.randomUUID(),
    b = crypto.randomUUID(),
    db = await testDatabase([a, b]);
  t.after(() => db.close());
  await installLibrary(db);
  await installTraining(db);
  const profile = {
    username: "tester",
    display_name: "Library tester",
    discoverable: false,
    age: 30,
    height_cm: 170,
    weight_kg: 70,
    target_kg: null,
    units: "metric",
    goals: ["Strength"],
    experience: "Intermediate",
    days: 3,
    duration_min: 40,
    equipment: ["Bodyweight", "Dumbbell"],
    diet: "No preference",
    food_restrictions: "",
    allergies: "",
    exercise_restrictions: "",
    injuries: "",
    zone: "UTC",
  };
  profile.zone = "Pacific/Kiritimati";
  const rpc = async (fn, params) =>
    (await db.query("select " + fn + "($1) as data", [JSON.stringify(params)]))
      .rows[0].data;
  const read = (arg = {}) => rpc("training_read", arg);
  let base = 0;
  const send = (p) => rpc("training_write", { base, ...p });
  await db.exec("set role anon");
  await assert.rejects(read());
  await asUser(db, a);
  await saveProfile(db, profile, 0);
  const state = await read();
  assert.equal(
    state.today,
    (
      await db.query(
        "select (now() at time zone 'Pacific/Kiritimati')::date::text d",
      )
    ).rows[0].d,
  );
  const next = (await readProfile(db)).next_week;
  await saveProfile(db, { ...profile, days: 5 }, 1);
  assert.equal((await read()).commitment, 3);
  assert.equal((await read({ week: next })).commitment, 5);
  const item = {
    ex: { id: "curl", revision: 1, name: "spoof" },
    rx: { sets: 3, reps: 8, max: 10, rest: 60 },
    block: "Superset",
    group: "A",
    notes: "",
    optional: false,
    side: true,
  };
  const day = {
      type: "Train",
      name: "Upper custom",
      items: [item, { ...item, block: "Circuit" }],
    },
    rest = { type: "Rest", name: "Rest", items: [] };
  const plan = {
    op: "save",
    name: "Plan",
    kind: "plan",
    days: [day, ...Array(6).fill(rest)],
  };
  for (const rx of [
    { sets: 1, rest: 0 },
    { ...item.rx, max: 1 },
    { ...item.rx, pace: 1 },
    { ...item.rx, sets: -1 },
    { ...item.rx, rir: 1, rpe: 8 },
  ])
    await assert.rejects(
      send({
        ...plan,
        kind: "workout",
        days: [{ ...day, items: [{ ...item, rx }] }],
      }),
    );
  base = await send(plan);
  const { entity, days } = await read({ version: 1 });
  assert.equal(days[0].items[0].ex.name, "Dumbbell biceps curl");
  assert.equal(days[0].items[1].block, "Circuit");
  await assert.rejects(send({ ...plan, base: 0 }), { code: "PT409" });
  await assert.rejects(send({ op: "activate", entity, starts: "2000-01-01" }));
  base = await send({ op: "activate", entity, starts: next });
  await assert.rejects(send({ op: "archive", entity }), { code: "PT423" });
  base = await send({ ...plan, entity, name: "Changed" });
  assert.equal((await read({ week: next })).week[0].name, "Plan");
  const temp = {
    op: "temporary",
    starts: next,
    positions: [1, 0, 2, 3, 4, 5, 6],
  };
  await assert.rejects(send({ ...temp, positions: [1, 1, 2, 3, 4, 5, 6] }));
  base = await send(temp);
  assert.equal((await read({ week: next })).week[1].day.name, day.name);
  const tuesday = new Date(Date.parse(next) + 86400000)
    .toISOString()
    .slice(0, 10);
  await assert.rejects(
    send({ ...temp, starts: tuesday, positions: [0, 2, 1, 3, 4, 5, 6] }),
  );
  base = await send({
    ...temp,
    starts: tuesday,
    positions: [1, 2, 0, 3, 4, 5, 6],
  });
  assert.equal((await read({ week: next })).week[2].day.name, day.name);
  const later = new Date(Date.parse(next) + 7 * 86400000)
    .toISOString()
    .slice(0, 10);
  assert.equal((await read({ week: later })).week[0].day.name, day.name);
  base = await send(plan);
  const other = (await read({ version: base })).entity;
  base = await send({ op: "activate", entity: other, starts: next });
  assert.equal((await read({ week: next })).week[2].day.type, "Rest");
  base = await send({ op: "archive", entity });
  assert.equal((await read({ version: 1 })).days[0].name, day.name);
  assert.equal((await read()).saved.length, 1);
  await assert.rejects(db.exec("update training_versions set name='X'"), {
    code: "42501",
  });
  await assert.rejects(send({ ...plan, kind: "starter" }));
  const custom = await rpc("write_custom_exercise", {
    name: "My assisted lift",
    primary_muscles: ["biceps"],
    secondary_muscles: ["grip"],
    equipment: ["db"],
    metrics: ["assistance", "reps"],
    category: "Pull",
    mechanics: "isolation",
    difficulty: "easy",
    pattern: "isolate",
    laterality: "one",
    notes: "private",
  });
  const one = {
    op: "save",
    kind: "workout",
    name: "Arms",
    days: [
      {
        ...day,
        items: [
          {
            ...item,
            ex: { id: custom, revision: 1 },
            rx: { sets: 2, reps: 4, rest: 30, assistance: 10 },
          },
        ],
      },
    ],
  };
  base = await send(one);
  await rpc("write_custom_exercise", {
    id: custom,
    revision: 1,
    archive: true,
  });
  assert.equal(
    (await read({ version: base })).days[0].items[0].ex.name,
    "My assisted lift",
  );
  await assert.rejects(send(one), { code: "PT422" });
  await asUser(db, b);
  await saveProfile(db, { ...profile, username: "second" }, 0);
  assert.equal(await read({ version: 1 }), null);
  assert.equal((await read()).history.length, 0);
  await assert.rejects(send({ ...one, base: 0 }), { code: "PT422" });
  await assert.rejects(send({ ...plan, entity: other, base: 0 }), {
    code: "42501",
  });
  await db.exec("reset role");
  await db.exec(
    await readFile("supabase/rollback/" + trainingMigration, "utf8"),
  );
  await installTraining(db);
});
