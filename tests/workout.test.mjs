import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  testDatabase,
  installLibrary,
  installTraining,
  installWorkouts,
  workoutMigration,
  progressMigration,
  installProgress,
  saveProfile,
  asUser,
} from "./db.mjs";
const uuid = () => crypto.randomUUID();
test("session authority, snapshot, retries, bests, revisions, outbox and rollback", async (t) => {
  const a = uuid(),
    b = uuid(),
    db = await testDatabase([a, b]);
  t.after(() => db.close());
  await installLibrary(db);
  await installTraining(db);
  await installWorkouts(db);
  await installProgress(db);
  const progress = async () =>
    (await db.query("select progress_read() data")).rows[0].data;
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
  const rpc = async (fn, p) =>
    (await db.query("select " + fn + "($1) data", [JSON.stringify(p)])).rows[0]
      .data;
  const begin = (p) => rpc("workout_begin", p),
    write = (p) => rpc("workout_write", p),
    read = (p = {}) => rpc("workout_read", p);
  await db.exec("set role anon");
  await assert.rejects(read());
  await assert.rejects(progress());
  await asUser(db, a);
  await saveProfile(db, profile, 0);
  const item = {
    ex: { id: "curl", revision: 1 },
    rx: { sets: 2, reps: 8, rest: 60 },
    block: "Superset",
    group: "A",
    notes: "",
    optional: false,
    side: false,
  };
  const day = { type: "Train", name: "Custom", items: [item] },
    plan = { op: "save", name: "Week", kind: "plan", days: Array(7).fill(day) };
  const training = (p) => rpc("training_write", p);
  await training({ ...plan, base: 0 });
  const { entity } = await rpc("training_read", { version: 1 }),
    { today } = await rpc("training_read", {});
  await training({ op: "activate", starts: today, base: 1, entity });
  const id = uuid(),
    start = { id, mode: "Scheduled", assignment: 2 };
  const s = await begin(start);
  assert.equal(s.local_day, today);
  assert.equal(s.commitment, 3);
  assert.equal(s.plan_version, 1);
  assert.equal((await begin(start)).id, id);
  await assert.rejects(begin({ id: uuid(), mode: "Freestyle" }));
  await training({
    ...plan,
    base: 2,
    entity,
    days: Array(7).fill({ ...day, name: "Edited" }),
  });
  assert.equal((await read({ id })).session.planned.name, "Custom");
  const set = (values, kind = "Working") => ({
    id: uuid(),
    side: "Both",
    kind,
    done: true,
    values,
  });
  const movement = (id, sets, origin = null) => ({
    id: uuid(),
    ex: { id, revision: 1, name: "spoof" },
    sets,
    skipped: false,
    origin,
    group: "A",
    notes: "Notes",
  });
  const items = [
    movement(
      "curl",
      [
        set({ weight: 90, reps: 1 }, "Warm-up"),
        set({ weight: 10, reps: 8 }, "Superset"),
      ],
      0,
    ),
    movement("pullup-assisted", [set({ assistance: 20, reps: 5 }, "Circuit")]),
    movement("walk", [set({ distance: 2, time: 1000, heart: 120 })]),
  ];
  const actual = {
    name: "First",
    notes: "Good",
    items,
    elapsed: 100,
    active: 70,
  };
  const finish = {
    id,
    command: uuid(),
    op: "finish",
    base: 0,
    actual,
    owner_id: b,
    eligibility: true,
  };
  for (const bad of [
    [movement("curl", [set({ time: 5 })])],
    [
      movement("pullup-assisted", [
        set({ weight: 10, assistance: 5, reps: 4 }),
      ]),
    ],
    [movement("curl", [set({ reps: -1 })])],
    [items[0], items[0]],
    [],
  ])
    await assert.rejects(
      write({ ...finish, actual: { ...actual, items: bad } }),
    );
  assert.equal(await write(finish), 1);
  assert.equal(await write(finish), 1);
  const goal = {
    op: "target",
    exercise: "curl",
    version: 1,
    limb: "Both",
    metric: "weight",
    goal: 12,
  };
  await rpc("progress_write", goal);
  await assert.rejects(rpc("progress_write", { ...goal, metric: "time" }));
  const before = await progress();
  assert.equal(before.targets[0].goal, 12);
  assert.equal(before.today, today);
  assert.equal(before.sessions.length, 1);
  assert.equal(
    before.marks.find((x) => x.category === "Resistance kg").score,
    10,
  );
  assert.equal(before.assignments[0].version, 1);
  await assert.rejects(write({ ...finish, command: uuid() }), {
    code: "PT409",
  });
  const detail = await read({ id });
  assert.equal(detail.actual.items[0].ex.name, "Dumbbell biceps curl");
  assert.equal(
    detail.earned.find((r) => r.category === "Resistance kg").score,
    10,
  );
  assert.equal(
    detail.earned.find((r) => r.category.startsWith("Pace")).score,
    -500,
  );
  assert.equal(
    detail.earned.find((r) => r.category.startsWith("Least")).score,
    -20,
  );
  assert.ok(
    !detail.earned.some(
      (r) => r.exercise !== "curl" && r.category.startsWith("Set volume"),
    ),
  );
  assert.equal(
    (await read({ day: today, exercise: "curl", mode: "Scheduled" })).rows
      .length,
    1,
  );
  const other = uuid();
  await begin({ id: other, mode: "Repeat", origin: id });
  assert.equal((await read({ id: other })).previous.curl.notes, "Notes");
  await write({ ...finish, id: other, command: uuid() });
  assert.equal((await read({ id: other })).earned.length, 0);
  const corrected = structuredClone(actual);
  corrected.items[0].sets[1].values.weight = 9;
  await write({
    ...finish,
    command: uuid(),
    op: "correct",
    base: 1,
    actual: corrected,
  });
  const changed = await progress();
  assert.equal(changed.sessions.length, 2);
  assert.equal(
    changed.marks.find((x) => x.category === "Resistance kg" && x.id === other)
      .previous,
    9,
  );
  assert.equal(
    (await read({ id: other })).previous.curl.sets[1].values.weight,
    9,
  );
  await assert.rejects(
    write({ ...finish, op: "correct", command: uuid(), base: 1 }),
    { code: "PT409" },
  );
  await write({ id, command: uuid(), op: "delete", base: 2 });
  assert.equal((await progress()).sessions.length, 1);
  assert.ok(
    (await progress()).marks.every((x) => x.id !== id && x.previous === null),
  );
  assert.equal(await read({ id }), null);
  assert.equal((await read({ id: other })).previous.curl, undefined);
  await training({ ...plan, kind: "workout", days: [day], base: 3 });
  for (const mode of ["Template", "Freestyle"]) {
    const w = await begin({ id: uuid(), mode, version: 4 });
    assert.equal((await read()).open, w.id);
    await write({ op: "discard", base: 0, id: w.id, command: uuid() });
  }
  await assert.rejects(db.exec("insert into workout_events default values"), {
    code: "42501",
  });
  await assert.rejects(db.exec("update workout_revisions set actual='{}'"), {
    code: "42501",
  });
  await asUser(db, b);
  await saveProfile(db, { ...profile, username: "other" }, 0);
  assert.deepEqual((await progress()).sessions, []);
  await assert.rejects(rpc("progress_write", goal));
  assert.equal(await read({ id: other }), null);
  await assert.rejects(begin({ id: uuid(), mode: "Repeat", origin: other }));
  await assert.rejects(
    write({ id: other, base: 1, command: uuid(), op: "delete" }),
  );
  await db.exec("reset role");
  const events = (
    await db.query("select * from workout_events order by created_at")
  ).rows;
  assert.equal(events.length, 4);
  assert.ok(
    events.every(
      (e) => e.owner_id === a && e.eligibility.decision === "unassessed",
    ),
  );
  assert.equal(
    events.filter(
      (e) => e.event_type === "workout.completed" && e.session_id === id,
    ).length,
    1,
  );
  await db.exec(
    await readFile("supabase/rollback/" + progressMigration, "utf8"),
  );
  await db.exec(
    await readFile("supabase/rollback/" + workoutMigration, "utf8"),
  );
  await installWorkouts(db);
});
