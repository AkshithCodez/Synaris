import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { testDatabase, asUser, installLibrary } from "./db.mjs";

const extensibilityMigration = "20261230000100_catalog_extensibility.sql";
const difficultyMigration = "20261230000200_difficulty_unknown.sql";
const expansionSeed = "supabase/optional/catalog_expansion_seed.sql";

test("catalog extensibility + unknown difficulty migrations, idempotent 3,498-row seed, rollback preserves user refs", async (t) => {
  const userId = crypto.randomUUID();
  const db = await testDatabase([userId]);
  t.after(() => db.close());

  await installLibrary(db);

  // Verify 54 starters before expansion
  const before = (
    await db.query(
      "select count(*)::int as c from public.exercises where owner_id is null",
    )
  ).rows[0].c;
  assert.equal(before, 54);

  // Apply additive migrations
  const migSql = await readFile(
    "supabase/migrations/" + extensibilityMigration,
    "utf8",
  );
  const diffSql = await readFile(
    "supabase/migrations/" + difficultyMigration,
    "utf8",
  );
  await db.exec(migSql);
  await db.exec(diffSql);

  // Import expansion seed twice to prove idempotency
  const seedSql = await readFile(expansionSeed, "utf8");
  await db.exec(seedSql);
  const afterFirst = (
    await db.query(
      "select count(*)::int as c from public.exercises where owner_id is null",
    )
  ).rows[0].c;
  assert.equal(afterFirst, 3552);

  await db.exec(seedSql);
  const afterSecond = (
    await db.query(
      "select count(*)::int as c from public.exercises where owner_id is null",
    )
  ).rows[0].c;
  assert.equal(afterSecond, 3552);

  // Confirm unknown difficulty rows exist without fabricating 'mid'
  const unknownCount = (
    await db.query(
      "select count(*)::int as c from public.exercises where owner_id is null and difficulty = 'unknown'",
    )
  ).rows[0].c;
  assert.ok(unknownCount > 1000);

  // Confirm instructions_status values populated accurately
  const pendingInstr = (
    await db.query(
      "select count(*)::int as c from public.exercises where owner_id is null and instructions_status = 'pending'",
    )
  ).rows[0].c;
  assert.ok(pendingInstr > 2000);

  // Confirm original Synaris starter IDs & media count remain untouched
  const bench = (
    await db.query(
      "select id, source, verification from public.exercises where id = 'bench'",
    )
  ).rows[0];
  assert.equal(bench.source, "Synaris originals v1");
  assert.equal(bench.verification, "approved");
  const mediaCount = (
    await db.query(
      "select count(*)::int as c from public.exercises where owner_id is null and media is not null",
    )
  ).rows[0].c;
  assert.equal(mediaCount, 6);

  // Create an authenticated favorite on 'bench' to prove rollback preserves user references
  await asUser(db, userId);
  await db.query("select mark_exercise('bench', 'star')");
  const res = (
    await db.query(
      'select browse_exercises(\'{"q":"bench","page":1}\'::jsonb) as data',
    )
  ).rows[0].data;
  assert.ok(res.total >= 1);
  assert.ok(res.items.length <= 12);
  assert.ok(res.items.some((i) => i.id === "bench"));

  // Rollback and reapply additive migrations cleanly (favorite & rows MUST survive)
  await db.exec("reset role");
  await db.exec(
    await readFile("supabase/rollback/" + extensibilityMigration, "utf8"),
  );
  const favAfterRollback = (
    await db.query(
      "select favorite from public.exercise_activity where owner_id = $1 and exercise_id = 'bench'",
      [userId],
    )
  ).rows[0].favorite;
  assert.equal(favAfterRollback, true);
  await db.exec(migSql);
  const afterRollbackReapply = (
    await db.query(
      "select count(*)::int as c from public.exercises where owner_id is null",
    )
  ).rows[0].c;
  assert.equal(afterRollbackReapply, 3552);
});
