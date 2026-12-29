import { PGlite } from "@electric-sql/pglite";
import { pg_trgm } from "@electric-sql/pglite/contrib/pg_trgm";
import { readFile } from "node:fs/promises";
export const progressMigration = "20261228000600_progress.sql";
export async function installProgress(db) {
  await db.exec(
    await readFile("supabase/migrations/" + progressMigration, "utf8"),
  );
}
export const migration = "20261228000200_fitness_profiles.sql";
export const libraryMigration = "20261228000300_exercise_library.sql";
export const workoutMigration = "20261228000500_workout_sessions.sql";
export async function installWorkouts(db) {
  await db.exec(
    await readFile("supabase/migrations/" + workoutMigration, "utf8"),
  );
}
export const trainingMigration = "20261228000400_training_plans.sql";
export async function installTraining(db) {
  await db.exec(
    await readFile("supabase/migrations/" + trainingMigration, "utf8"),
  );
}
export async function installLibrary(db) {
  await db.exec(
    await readFile("supabase/migrations/" + libraryMigration, "utf8"),
  );
  await db.exec(await readFile("supabase/seed.sql", "utf8"));
}
export async function testDatabase(ids) {
  const db = new PGlite({ extensions: { pg_trgm } });
  await db.exec(`create role authenticated; create role anon;
 create schema auth;
 create table auth.users(id uuid primary key);
 create function auth.uid() returns uuid language sql stable as
 $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
 grant usage on schema auth to authenticated;`);
  for (const file of ["20261228000100_private_profiles.sql", migration]) {
    await db.exec(await readFile("supabase/migrations/" + file, "utf8"));
  }
  for (const id of ids)
    await db.query("insert into auth.users values ($1)", [id]);
  return db;
}
export async function asUser(db, id) {
  await db.exec("reset role; set role authenticated");
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [id]);
}
export const readProfile = async (db) =>
  (await db.query("select my_fitness_profile() as profile")).rows[0].profile;
export const saveProfile = (db, payload, rev) =>
  db.query("select save_fitness_profile($1::jsonb,$2)", [
    JSON.stringify(payload),
    rev,
  ]);

export const syncMigration = "20261228000700_device_sync.sql";
export async function installSync(db) {
  await db.exec(await readFile("supabase/migrations/" + syncMigration, "utf8"));
}
