import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  testDatabase,
  asUser,
  readProfile,
  saveProfile,
  migration,
} from "./db.mjs";
const sample = {
  username: "runner_1",
  display_name: "Runner",
  discoverable: false,
  age: 25,
  height_cm: 171.2,
  weight_kg: 63,
  target_kg: null,
  units: "metric",
  goals: ["Strength", "Endurance"],
  experience: "Beginner",
  days: 3,
  duration_min: 45,
  equipment: ["Bodyweight"],
  diet: "Vegan",
  food_restrictions: "",
  allergies: "private",
  exercise_restrictions: "",
  injuries: "",
  zone: "Asia/Kolkata",
};
test("1A fitness data is private, validated and committed atomically", async (t) => {
  const a = crypto.randomUUID(),
    b = crypto.randomUUID();
  const db = await testDatabase([a, b]);
  t.after(() => db.close());
  await db.exec("set role anon");
  for (const sql of [
    "select * from fitness_profiles",
    "select * from weekly_commitments",
    "select my_fitness_profile()",
    "select save_fitness_profile('{}',0)",
    "select * from find_member('runner_1')",
  ]) {
    await assert.rejects(db.exec(sql), { code: "42501" });
  }
  await asUser(db, a);
  assert.equal((await readProfile(db)).fitness, null);
  for (const bad of [
    { days: 2 },
    { days: 8 },
    { zone: "no/such" },
    { age: -1 },
    { target_kg: 0 },
    { display_name: " " },
    { username: "?" },
    { goals: [] },
    { goals: ["Maintenance", "Fat loss"] },
    { equipment: ["Invalid"] },
    { injuries: "x".repeat(501) },
    { duration_min: 0 },
    { experience: "unknown" },
    { height_cm: 12 },
    { diet: "unknown" },
    { units: "stones" },
  ]) {
    await assert.rejects(saveProfile(db, { ...sample, ...bad }, 0), {
      code: "23514",
    });
  }
  assert.equal((await readProfile(db)).username, null);
  await saveProfile(db, { ...sample, id: b }, 0);
  const first = await readProfile(db);
  assert.equal(first.current_days, 3);
  assert.equal(first.fitness.target_kg, null);
  assert.ok(first.fitness.completed_at);
  await assert.rejects(saveProfile(db, sample, 0), { code: "PT409" });
  await saveProfile(db, { ...sample, days: 7, zone: "UTC" }, 1);
  const edited = await readProfile(db);
  assert.equal(edited.fitness.zone, sample.zone);
  assert.equal(edited.current_days, 3);
  assert.equal(edited.next_days, 7);
  assert.equal(first.fitness.completed_at, edited.fitness.completed_at);
  await saveProfile(db, sample, 2);
  assert.equal((await readProfile(db)).next_days, null);
  await asUser(db, b);
  for (const table of ["fitness_profiles", "weekly_commitments"]) {
    assert.equal((await db.query("select * from " + table)).rows.length, 0);
    await assert.rejects(db.exec("delete from " + table), { code: "42501" });
  }
  await assert.rejects(db.exec("update profiles set display_name='Edit'"), {
    code: "42501",
  });
  await assert.rejects(db.exec("update weekly_commitments set days=7"), {
    code: "42501",
  });
  const lookup = async () =>
    (await db.query("select * from find_member('runner_1')")).rows;
  assert.deepEqual(await lookup(), []);
  await assert.rejects(
    saveProfile(db, { ...sample, username: "RUNNER_1" }, 0),
    { code: "23505" },
  );
  await saveProfile(db, { ...sample, username: "runner_2", days: 5 }, 0);
  await asUser(db, a);
  await saveProfile(db, { ...sample, discoverable: true }, 3);
  await asUser(db, b);
  assert.deepEqual(await lookup(), [
    { username: "runner_1", display_name: "Runner" },
  ]);
  assert.equal((await readProfile(db)).current_days, 5);
  await saveProfile(db, { ...sample, username: "synaris_qa_two" }, 1);
  await asUser(db, a);
  await saveProfile(db, { ...sample, username: "synaris_qa_one" }, 4);
  await db.exec("reset role");
  await db.exec(
    await readFile("supabase/checks/profile_isolation.sql", "utf8"),
  );
  await db.exec(await readFile("supabase/rollback/" + migration, "utf8"));
  await db.exec(await readFile("supabase/migrations/" + migration, "utf8"));
  await asUser(db, a);
  assert.equal((await readProfile(db)).fitness, null);
});
