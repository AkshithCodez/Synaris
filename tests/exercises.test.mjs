import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  testDatabase,
  installLibrary,
  asUser,
  libraryMigration,
} from "./db.mjs";
import { parseCatalog, report, sql } from "../catalog/import.mjs";
const raw = await readFile("catalog/exercises.psv", "utf8");
test("catalog mapping and invalid or duplicate input", () => {
  const records = parseCatalog(raw);
  const summary = report(records);
  assert.equal(summary.validated, 54);
  assert.equal(
    summary.animated + summary.staticOnly + summary.withoutMedia,
    54,
  );
  assert.throws(
    () => parseCatalog(raw.trim() + "\n" + raw.split("\n")[1]),
    /duplicate/,
  );
  assert.throws(
    () =>
      parseCatalog(
        raw.replace("Dumbbell bench press", "BARBELL   BENCH PRESS"),
      ),
    /duplicate/,
  );
  for (const value of [
    raw.replace("pecs", "imaginary"),
    raw.replace("bar,bench", "wrong"),
    raw.replace("assistance,reps", "assistance,weight"),
    raw.replace("db-bench,incline", "missing"),
  ])
    assert.throws(() => parseCatalog(value));
});
test("paginated private library, markup, roles, edits and activity", async (t) => {
  const a = crypto.randomUUID(),
    b = crypto.randomUUID();
  const db = await testDatabase([a, b]);
  t.after(() => db.close());
  await installLibrary(db);
  await db.exec(await readFile("supabase/seed.sql", "utf8"));
  const query = async (sql, args = []) =>
    (await db.query("select " + sql + " as data", args)).rows[0].data;
  const browse = (filters = {}) =>
    query("browse_exercises($1)", [JSON.stringify(filters)]);
  const detail = (id) => query("exercise_detail($1)", [id]);
  const mark = (id, kind) => query("mark_exercise($1,$2)", [id, kind]);
  const save = (data) =>
    query("write_custom_exercise($1)", [JSON.stringify(data)]);
  assert.equal(await query("(select max(revision) from exercises)"), 1);
  const changes = parseCatalog(raw);
  changes.find((e) => e.id === "curl").description += " Updated.";
  await db.exec(sql(changes));
  assert.equal(
    await query("(select count(*)::int from exercises where revision=2)"),
    1,
  );
  await db.exec(
    "update exercises set verification='pending' where id='curl'; update exercises set archived=true where id='hammer'",
  );
  await db.exec(sql(parseCatalog(raw)));
  assert.equal(
    await query(
      "(select count(*)::int from exercises where verification='pending' or archived)",
    ),
    2,
  );
  await db.exec(
    "update exercises set verification='approved', archived=false where id in ('curl','hammer')",
  );
  await db.exec(sql(parseCatalog(raw)));
  await db.exec("set role anon");
  await assert.rejects(browse(), { code: "42501" });
  await asUser(db, a);
  assert.equal((await browse()).total, 54);
  assert.equal((await browse()).items.length, 12);
  assert.notEqual(
    (await browse()).items[0].id,
    (await browse({ page: 2 })).items[0].id,
  );
  const match = await browse({
    q: "DB CHEST",
    muscle: "triceps",
    pattern: "push",
    difficulty: "mid",
    gear: "db",
    category: "Push",
  });
  assert.deepEqual(
    match.items.map((r) => r.id),
    ["db-bench"],
  );
  assert.equal((await browse({ q: "pulL Up", gear: "bar" })).total, 0);
  assert.deepEqual((await detail("pullup-assisted")).metrics, [
    "assistance",
    "reps",
  ]);
  assert.deepEqual((await detail("pullup-weighted")).metrics, [
    "body",
    "added",
    "reps",
  ]);
  assert.ok((await detail("walk")).metrics.includes("incline"));
  assert.ok(
    (await detail("curl")).related.some(
      (r) => r.id === "hammer" && r.variation,
    ),
  );
  await assert.rejects(db.exec("update exercises set name='x'"), {
    code: "42501",
  });
  const input = {
    name: "My curl",
    primary_muscles: ["biceps"],
    secondary_muscles: ["grip"],
    equipment: ["db"],
    metrics: ["weight", "reps"],
    category: "Pull",
    mechanics: "isolation",
    difficulty: "easy",
    pattern: "isolate",
    laterality: "one",
    notes: "private",
  };
  await assert.rejects(save({ ...input, id: "bench", revision: 1 }), {
    code: "42501",
  });
  await assert.rejects(save({ ...input, equipment: ["bad"] }), {
    code: "23514",
  });
  const id = await save(input);
  await mark(id, "view");
  await mark("curl", "star");
  assert.equal((await browse({ scope: "recent" })).items[0].id, id);
  assert.equal((await browse({ scope: "favorites" })).items[0].id, "curl");
  assert.equal(
    await save({ ...input, id, revision: 1, name: "Edited curl" }),
    id,
  );
  await assert.rejects(save({ ...input, id, revision: 1 }), { code: "PT409" });
  await asUser(db, b);
  assert.equal(await detail(id), null);
  assert.equal((await browse({ scope: "favorites" })).total, 0);
  assert.equal((await browse({ scope: "recent" })).total, 0);
  await assert.rejects(mark(id, "star"), { code: "42501" });
  await assert.rejects(save({ ...input, id, revision: 2 }), { code: "42501" });
  await assert.rejects(save({ id, revision: 2, archive: true }));
  await asUser(db, a);
  await save({ id, revision: 2, archive: true });
  assert.equal((await browse({ scope: "mine" })).total, 0);
  assert.equal(
    await query("(select archived from exercises where id=$1)", [id]),
    true,
  );
  await db.exec("reset role");
  await db.exec(
    await readFile("supabase/rollback/" + libraryMigration, "utf8"),
  );
  await installLibrary(db);
});
