import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
const file = "20261228000100_private_profiles.sql";
test("profiles backfill, trigger, RLS, grants and rollback", async (t) => {
  const db = new PGlite();
  t.after(() => db.close());
  const a = crypto.randomUUID(),
    b = crypto.randomUUID();
  await db.exec(`create role authenticated; create role anon;
create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as
$$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
grant usage on schema auth to authenticated;
insert into auth.users values ('${a}');`);
  const migration = await readFile("supabase/migrations/" + file, "utf8");
  await db.exec(migration);
  await db.exec(`insert into auth.users values ('${b}'); set role anon;`);
  const denied = (sql) => assert.rejects(db.exec(sql), { code: "42501" });
  await denied("select * from public.profiles");
  await db.exec("reset role; set role authenticated");
  const rows = async () =>
    (await db.query("select id,display_name from profiles")).rows;
  assert.deepEqual(await rows(), []);
  for (const [owner, other] of [
    [a, b],
    [b, a],
  ]) {
    await db.query("select set_config('request.jwt.claim.sub',$1,false)", [
      owner,
    ]);
    assert.deepEqual(await rows(), [{ id: owner, display_name: null }]);
    assert.equal(
      (
        await db.query(
          "update profiles set display_name='intruder' where id=$1",
          [other],
        )
      ).affectedRows,
      0,
    );
    await denied("update profiles set id=gen_random_uuid()");
    await denied("update profiles set created_at=now()");
    await denied("insert into profiles(id) values(gen_random_uuid())");
    await denied("delete from profiles");
    await denied("select public.synaris_create_profile()");
    await assert.rejects(db.exec("update profiles set display_name=' '"), {
      code: "23514",
    });
    await db.exec("update profiles set display_name='Owner'");
    assert.deepEqual(await rows(), [{ id: owner, display_name: "Owner" }]);
  }
  await db.exec(`reset role; delete from auth.users where id='${a}'`);
  assert.deepEqual(await rows(), [{ id: b, display_name: "Owner" }]);
  await db.exec(await readFile("supabase/rollback/" + file, "utf8"));
  await db.exec(migration);
  assert.deepEqual(await rows(), [{ id: b, display_name: null }]);
});
