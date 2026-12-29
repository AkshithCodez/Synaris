import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { testDatabase, asUser, saveProfile } from "./db.mjs";
import {
  evaluatePasswordStrength,
  getAuthCallbackUrl,
  getOAuthErrorMessage,
  isReservedUsername,
  safeRedirectPath,
  validateEmail,
  validatePassword,
} from "../src/lib/auth-validation.ts";

const authHardeningMigration = "20261229000100_auth_hardening.sql";

test("email and password validation and strength scoring", () => {
  assert.equal(validateEmail("player@example.com"), null);
  assert.ok(validateEmail(""));
  assert.ok(validateEmail("not-an-email"));
  assert.ok(validateEmail("a@" + "b".repeat(254) + ".com"));

  assert.ok(validatePassword("short1"));
  assert.ok(validatePassword("onlyletters"));
  assert.ok(validatePassword("12345678"));
  assert.ok(validatePassword("a".repeat(129) + "1"));
  assert.equal(validatePassword("ValidPass1"), null);

  assert.equal(evaluatePasswordStrength("").score, 0);
  assert.equal(evaluatePasswordStrength("abc").label, "Weak");
  assert.ok(evaluatePasswordStrength("Str0ng!Pass#2026").score >= 3);
});

test("safeRedirectPath blocks open redirects and auth loops", () => {
  assert.equal(safeRedirectPath("/train"), "/train");
  assert.equal(safeRedirectPath("/train?planner=1"), "/train?planner=1");
  assert.equal(safeRedirectPath("/settings/security"), "/settings/security");

  for (const bad of [
    "",
    null,
    undefined,
    "https://evil.example/steal",
    "//evil.example/path",
    "/\\evil.example",
    "javascript:alert(1)",
    "/login",
    "/login?next=/",
    "/signup",
    "/verify-email",
    "/forgot-password",
    "/auth/callback?code=123",
    "/auth/google",
    "/train\nHeader: bad",
  ]) {
    assert.equal(safeRedirectPath(bad, "/"), "/");
  }

  assert.equal(
    getAuthCallbackUrl("https://synaris.app/", "/train"),
    "https://synaris.app/auth/callback?next=%2Ftrain",
  );
  assert.equal(
    getAuthCallbackUrl("http://localhost:3000", "https://evil.example"),
    "http://localhost:3000/auth/callback",
  );
  assert.match(getOAuthErrorMessage("access_denied"), /cancelled/i);
  assert.match(getOAuthErrorMessage("signup_disabled"), /closed/i);
});

test("reserved usernames are blocked in TypeScript", () => {
  for (const reserved of [
    "admin",
    "ADMIN",
    "synaris",
    "support",
    "root",
    "moderator",
    "settings",
    "login",
  ]) {
    assert.equal(isReservedUsername(reserved), true);
  }
  assert.equal(isReservedUsername("iron_runner"), false);
  assert.equal(isReservedUsername("synaris_qa_one"), false);
});

test("auth hardening migration: idempotent trigger, reserved usernames, availability RPC and rollback", async (t) => {
  const a = crypto.randomUUID();
  const b = crypto.randomUUID();
  const db = await testDatabase([a, b]);
  t.after(() => db.close());

  const sql = await readFile(
    "supabase/migrations/" + authHardeningMigration,
    "utf8",
  );
  await db.exec(sql);

  // Idempotent profile trigger check (calling insert on conflict does not fail)
  await db.query(
    "insert into public.profiles (id) values ($1) on conflict (id) do nothing",
    [a],
  );
  assert.equal(
    (await db.query("select count(*)::int as c from public.profiles")).rows[0]
      .c,
    2,
  );

  // Anon cannot call check_username_available
  await db.exec("set role anon");
  await assert.rejects(
    db.exec("select public.check_username_available('runner_x')"),
    { code: "42501" },
  );

  const baseProfile = {
    username: "alpha_one",
    display_name: "Alpha",
    discoverable: false,
    age: 25,
    height_cm: 175,
    weight_kg: 70,
    target_kg: null,
    units: "metric",
    goals: ["Strength"],
    experience: "Beginner",
    days: 3,
    duration_min: 45,
    equipment: ["Bodyweight"],
    diet: "No preference",
    food_restrictions: "",
    allergies: "",
    exercise_restrictions: "",
    injuries: "",
    zone: "UTC",
  };

  await asUser(db, a);
  // Reserved username rejected by DB constraint
  await assert.rejects(
    saveProfile(db, { ...baseProfile, username: "admin" }, 0),
    { code: "23514" },
  );
  await assert.rejects(
    saveProfile(db, { ...baseProfile, username: "synaris" }, 0),
    { code: "23514" },
  );

  assert.equal(
    (await db.query("select check_username_available('admin') as ok")).rows[0]
      .ok,
    false,
  );
  assert.equal(
    (await db.query("select check_username_available('alpha_one') as ok"))
      .rows[0].ok,
    true,
  );

  await saveProfile(db, baseProfile, 0);

  // Caller's own current username remains available to themselves
  assert.equal(
    (await db.query("select check_username_available('ALPHA_ONE') as ok"))
      .rows[0].ok,
    true,
  );

  // Another user sees it as taken (case-insensitive) and cannot save duplicate
  await asUser(db, b);
  assert.equal(
    (await db.query("select check_username_available('alpha_one') as ok"))
      .rows[0].ok,
    false,
  );
  assert.equal(
    (await db.query("select check_username_available('ALPHA_ONE') as ok"))
      .rows[0].ok,
    false,
  );
  assert.equal(
    (await db.query("select check_username_available('beta_two') as ok"))
      .rows[0].ok,
    true,
  );
  await assert.rejects(
    saveProfile(db, { ...baseProfile, username: "ALPHA_ONE" }, 0),
    { code: "23505" },
  );

  // Rollback and reapply cleanly
  await db.exec("reset role");
  await db.exec(
    await readFile("supabase/rollback/" + authHardeningMigration, "utf8"),
  );
  await db.exec(sql);
});
