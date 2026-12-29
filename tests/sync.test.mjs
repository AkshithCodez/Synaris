import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  testDatabase,
  installLibrary,
  installTraining,
  installWorkouts,
  installSync,
  syncMigration,
  installProgress,
  saveProfile,
  asUser,
} from "./db.mjs";
const uuid = () => crypto.randomUUID();
test("device replay, snapshot integrity, private recovery, stale edits and rollback", async (t) => {
  const a = uuid(),
    b = uuid(),
    db = await testDatabase([a, b]);
  t.after(() => db.close());
  await installLibrary(db);
  await installTraining(db);
  await installWorkouts(db);
  await installProgress(db);
  await installSync(db);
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

  const get = async () =>
    (await db.query("select device_read(true) data")).rows[0].data;
  const apply = (p) => rpc("device_apply", p);
  const packet = (kind, payload, entity = uuid(), base = 0) => ({
    kind,
    payload,
    entity,
    base,
    owner: a,
    schema: 1,
    id: uuid(),
  });
  const cache = await get();
  assert.equal(cache.catalog.length, 54);
  assert.equal(cache.nextWeek.length, 7);
  await rpc("workout_write", { id, command: uuid(), op: "discard", base: 0 });
  const local = packet("workout", { op: "finish", actual, base: 0 });
  Object.assign(local.payload, { id: local.entity, command: local.id });
  local.start = { ...s, id: local.entity };
  await assert.rejects(apply({ ...local, start: { ...s, planned: day } }));
  await apply(local);
  await apply(local);
  assert.equal((await get()).history.rows.length, 1);
  assert.equal(
    (await get()).details[local.entity].session.client_started,
    s.started,
  );
  await assert.rejects(apply({ ...local, base: 1 }));
  const firstHistory = await get();
  const repeat = packet("workout", { op: "finish", actual, base: 0 });
  Object.assign(repeat.payload, { id: repeat.entity, command: repeat.id });
  repeat.start = localSession(
    firstHistory,
    { mode: "Repeat", origin: local.entity },
    repeat.entity,
  );
  await apply(repeat);
  await apply(repeat);
  await training({
    op: "save",
    name: "Reusable",
    kind: "workout",
    days: [day],
    base: 3,
  });
  const saved = await get();
  const template = packet("workout", { op: "finish", actual, base: 0 });
  Object.assign(template.payload, {
    id: template.entity,
    command: template.id,
  });
  template.start = localSession(
    saved,
    { mode: "Template", version: saved.templates[0].seq },
    template.entity,
  );
  await apply(template);
  await apply(template);
  assert.equal(
    (await get()).details[template.entity].session.planned.name,
    "Reusable",
  );
  const correction = packet(
    "workout",
    {
      op: "correct",
      actual: { ...actual, name: "Revised" },
      base: 1,
      id: local.entity,
    },
    local.entity,
    1,
  );
  correction.payload.command = correction.id;
  await apply(correction);
  const stale = uuid();
  await assert.rejects(
    apply({
      ...correction,
      id: stale,
      payload: { ...correction.payload, command: stale },
    }),
    { code: "PT409" },
  );
  await apply(local);
  assert.equal((await get()).details[local.entity].session.revision, 2);
  await db.exec(
    "reset role; update exercises set archived=true where id='walk'",
  );
  await asUser(db, a);
  const missing = packet("workout", {
    op: "finish",
    base: 0,
    actual: { ...actual, items: [items[2]] },
  });
  Object.assign(missing.payload, { id: missing.entity, command: missing.id });
  missing.start = localSession(
    firstHistory,
    { mode: "Freestyle" },
    missing.entity,
  );
  await assert.rejects(apply(missing), { code: "PT422" });
  assert.equal((await get()).history.open, null);
  await assert.rejects(apply({ ...missing, schema: 8 }), { code: "42501" });
  const check = packet("recovery", {
    day: today,
    op: "save",
    answers: { sleep: 7.5, energy: 3 },
    notes: "Rest",
  });
  await apply(check);
  await apply(check);
  await assert.rejects(apply({ ...check, id: uuid() }));
  await assert.rejects(
    apply({
      ...check,
      id: uuid(),
      base: 1,
      payload: { ...check.payload, answers: { sleep: 25 } },
    }),
  );
  await apply({
    ...check,
    id: uuid(),
    base: 1,
    payload: { ...check.payload, notes: "Edit" },
  });
  await assert.rejects(apply({ ...check, id: uuid(), base: 1 }));
  assert.equal((await get()).recovery[0].notes, "Edit");
  await apply({
    ...check,
    id: uuid(),
    base: 2,
    payload: { op: "delete", day: today },
  });
  await apply(check);
  assert.deepEqual((await get()).recovery, []);
  const measurement = packet("measurement", {
    op: "measure",
    zone: profile.zone,
    time: today + "T00:00",
    reading: { weight: 69 },
  });
  await apply(measurement);
  await apply(measurement);
  const logs = (await progress()).logs;
  assert.equal(logs.length, 2);
  const log = logs.find((l) => l.source === "Manual");
  const edit = packet(
    "measurement",
    {
      ...measurement.payload,
      id: log.id,
      revision: 1,
      reading: { weight: 71 },
    },
    log.id,
    1,
  );
  await apply(edit);
  await assert.rejects(apply({ ...edit, id: uuid() }));
  await apply(
    packet(
      "measurement",
      { op: "delete", zone: profile.zone, id: log.id, revision: 2 },
      log.id,
      2,
    ),
  );
  await apply(measurement);
  assert.equal((await progress()).logs.length, 1);
  await apply({ ...check, id: uuid(), entity: uuid() });
  await asUser(db, b);
  await saveProfile(db, { ...profile, username: "another" }, 0);
  await assert.rejects(apply(check));
  assert.deepEqual((await get()).recovery, []);
  assert.equal((await get()).history.rows.length, 0);
  await assert.rejects(db.exec("select * from sync_receipts"));
  await assert.rejects(db.exec("delete from recovery_entries"));
  await db.exec("reset role");
  assert.equal((await db.query("select * from workout_events")).rows.length, 4);
  assert.equal(
    (
      await db.query(
        "select * from workout_events where event_type='workout.completed' and session_id=$1",
        [local.entity],
      )
    ).rows.length,
    1,
  );
  await db.exec(await readFile("supabase/rollback/" + syncMigration, "utf8"));
  await assert.rejects(get());
});
import { eligible, outcome, localSession } from "../src/features/sync/model.ts";
test("bounded retry, restart, authentication and dependency ordering", () => {
  const first = { state: "conflict", packet: { id: "a", depends: [] } },
    next = { state: "pending", packet: { id: "b", depends: ["a"] } };
  assert.equal(eligible(first, [first], true), false);
  assert.equal(eligible(next, [first, next], true), false);
  assert.equal(eligible(next, [next], false), true);
  assert.equal(eligible({ ...next, state: "sending" }, [next], false), true);
  assert.equal(outcome(401, 1).state, "auth");
  assert.equal(outcome(409, 1).state, "conflict");
  assert.equal(outcome(422, 1).state, "failed");
  assert.equal(outcome(0, 5).state, "failed");
  const retry = outcome(503, 2);
  assert.ok(retry.after > Date.now() + 3000);
  assert.equal(eligible({ ...next, ...retry }, [next], false), false);
  assert.equal(eligible({ ...next, ...retry }, [next], true), true);
});
test("device starts reject missing sources and retain personal prescriptions", () => {
  const cache = {
    zone: "UTC",
    schedule: { week: [] },
    nextWeek: [],
    progress: { commitments: [] },
    templates: [{ seq: 1, day: { items: [{}] } }],
    details: {},
  };
  assert.throws(() =>
    localSession(cache, { mode: "Template", version: 1 }, uuid()),
  );
  assert.throws(() =>
    localSession(cache, { mode: "Scheduled", assignment: 4 }, uuid()),
  );
  assert.throws(() =>
    localSession(cache, { mode: "Repeat", origin: uuid() }, uuid()),
  );
  assert.equal(
    localSession(cache, { mode: "Freestyle" }, uuid()).offline,
    true,
  );
});
