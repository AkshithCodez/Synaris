// Test-only loopback HTTP double for the Supabase Auth boundary. No production imports.
import { createServer } from "node:http";
import { seedProgress } from "./progress-fixture.mjs";
import { readFile } from "node:fs/promises";
import {
  testDatabase,
  readProfile,
  saveProfile,
  asUser,
  installLibrary,
  installTraining,
  installWorkouts,
  installProgress,
  installSync,
} from "./db.mjs";
const user = {
  id: crypto.randomUUID(),
  email: "pilot@example.test",
  email_confirmed_at: new Date().toISOString(),
  aud: "authenticated",
  role: "authenticated",
  app_metadata: { provider: "email", providers: ["email"] },
  user_metadata: {},
  identities: [{ provider: "email" }],
  created_at: new Date().toISOString(),
};
const encode = (obj) => Buffer.from(JSON.stringify(obj)).toString("base64url");
const libraryUser = {
  ...user,
  id: crypto.randomUUID(),
  email: "library@example.test",
};
const issueToken = (id) =>
  [
    encode({ alg: "HS256", typ: "JWT" }),
    encode({ sub: id, exp: Math.floor(Date.now() / 1000) + 3600 }),
    encode(crypto.randomUUID()),
  ].join(".");
const analyst = {
  ...user,
  id: crypto.randomUUID(),
  email: "progress@example.test",
};
const members = [
  user,
  libraryUser,
  analyst,
  { ...user, id: crypto.randomUUID(), email: "offline@example.test" },
];
const accounts = members.map((member) => ({
  ...member,
  token: issueToken(member.id),
}));
let requested;
const db = await testDatabase(members.map((m) => m.id));
await installLibrary(db);
await installTraining(db);
await installWorkouts(db);
await installProgress(db);
await installSync(db);
await db.exec(
  await readFile(
    "supabase/migrations/20261229000100_auth_hardening.sql",
    "utf8",
  ),
);
const passwords = new Map(members.map((m) => [m.email, "SynarisTest123!"]));
const pkceCodes = new Map();
await asUser(db, libraryUser.id);
await saveProfile(
  db,
  {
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
  },
  0,
);
await seedProgress(db, analyst.id);
createServer(async (req, res) => {
  res.setHeader("Content-Type", "application/json");
  let body = "";
  for await (const part of req) body += part;
  const url = new URL(req.url, "http://127.0.0.1:3241");
  const path = url.pathname;
  const valid = accounts.find(
    (a) => req.headers.authorization === "Bearer " + a.token,
  );
  if (path === "/auth/v1/authorize") {
    const redirectTo =
      url.searchParams.get("redirect_to") ||
      "http://127.0.0.1:3240/auth/callback";
    const callback = new URL(redirectTo);
    const code = crypto.randomUUID();
    pkceCodes.set(code, accounts[1]); // libraryUser (completed onboarding)
    callback.searchParams.set("code", code);
    res.writeHead(302, { Location: callback.toString() });
    return res.end();
  }
  if (path === "/auth/v1/token") {
    const grant = url.searchParams.get("grant_type");
    const input = JSON.parse(body || "{}");
    if (grant === "password") {
      const account = accounts.find(
        (a) => a.email === String(input.email || "").toLowerCase(),
      );
      if (account && passwords.get(account.email) === input.password) {
        const { token, ...member } = account;
        return res.end(
          JSON.stringify({
            access_token: token,
            token_type: "bearer",
            expires_in: 3600,
            refresh_token: crypto.randomUUID(),
            user: member,
          }),
        );
      }
      res.writeHead(400);
      return res.end(
        JSON.stringify({
          error: "invalid_grant",
          error_description: "Invalid login credentials",
        }),
      );
    }
    if (grant === "pkce") {
      const account = pkceCodes.get(input.auth_code);
      if (account) {
        pkceCodes.delete(input.auth_code);
        const { token, ...member } = account;
        return res.end(
          JSON.stringify({
            access_token: token,
            token_type: "bearer",
            expires_in: 3600,
            refresh_token: crypto.randomUUID(),
            user: member,
          }),
        );
      }
      res.writeHead(400);
      return res.end(JSON.stringify({ error: "invalid_grant" }));
    }
  }
  if (path === "/auth/v1/recover") {
    return res.end("{}");
  }
  if (path === "/auth/v1/resend") {
    return res.end("{}");
  }
  if (path === "/auth/v1/signup") {
    res.writeHead(422);
    return res.end(
      JSON.stringify({ code: "signup_disabled", msg: "Signups not allowed" }),
    );
  }
  if (path === "/auth/v1/otp") {
    const input = JSON.parse(body);
    requested = accounts.find(
      (a) => a.email === input.email && input.create_user === false,
    );
    return res.end("{}");
  }
  if (path === "/auth/v1/verify" && requested) {
    const input = JSON.parse(body);
    if (
      input.email === requested.email &&
      input.token === "123456" &&
      input.type === "email"
    ) {
      const { token, ...user } = requested;
      requested = undefined;
      return res.end(
        JSON.stringify({
          access_token: token,
          token_type: "bearer",
          expires_in: 3600,
          refresh_token: crypto.randomUUID(),
          user,
        }),
      );
    }
  }
  if (valid && path === "/auth/v1/user") {
    if (req.method === "PUT") {
      const input = JSON.parse(body || "{}");
      const member = members.find((m) => m.id === valid.id);
      if (input.password && member) passwords.set(member.email, input.password);
      return res.end(JSON.stringify(member));
    }
    return res.end(JSON.stringify(members.find((m) => m.id === valid.id)));
  }
  // Playwright uses a single serial worker. Select the authenticated DB subject.
  if (valid && path.startsWith("/rest/")) await asUser(db, valid.id);
  if (valid && path === "/rest/v1/rpc/my_fitness_profile")
    return res.end(JSON.stringify(await readProfile(db)));
  if (valid && path === "/rest/v1/rpc/save_fitness_profile") {
    const { payload, expected_revision } = JSON.parse(body);
    try {
      await saveProfile(db, payload, expected_revision);
      res.writeHead(204);
      return res.end();
    } catch (error) {
      res.writeHead(400);
      return res.end(
        JSON.stringify({ code: error.code, message: "Profile failed" }),
      );
    }
  }
  if (valid && path === "/auth/v1/logout") return res.end("{}");
  if (valid && path.startsWith("/rest/v1/rpc/")) {
    const args = JSON.parse(body);
    const query = {
      device_apply: [
        "select device_apply($1) as data",
        [JSON.stringify(args.packet)],
      ],
      check_username_available: [
        "select check_username_available($1) as data",
        [args.candidate],
      ],
      device_read: ["select device_read($1) as data", [args.full_cache]],
      progress_read: ["select progress_read() as data", []],
      progress_write: [
        "select progress_write($1) as data",
        [JSON.stringify(args.payload)],
      ],
      workout_begin: [
        "select workout_begin($1) as data",
        [JSON.stringify(args.request)],
      ],
      workout_write: [
        "select workout_write($1) as data",
        [JSON.stringify(args.request)],
      ],
      workout_read: [
        "select workout_read($1) as data",
        [JSON.stringify(args.options)],
      ],
      training_movements: ["select training_movements($1) as data", [args.ids]],
      training_read: [
        "select training_read($1) as data",
        [JSON.stringify(args.options)],
      ],
      training_write: [
        "select training_write($1) as data",
        [JSON.stringify(args.payload)],
      ],
      browse_exercises: [
        "select browse_exercises($1) as data",
        [JSON.stringify(args.filters)],
      ],
      exercise_detail: ["select exercise_detail($1) as data", [args.target]],
      mark_exercise: [
        "select mark_exercise($1,$2) as data",
        [args.target, args.kind],
      ],
      write_custom_exercise: [
        "select write_custom_exercise($1) as data",
        [JSON.stringify(args.payload)],
      ],
    }[path.split("/").at(-1)];
    if (query) {
      try {
        return res.end(JSON.stringify((await db.query(...query)).rows[0].data));
      } catch (error) {
        res.writeHead(400);
        return res.end(
          JSON.stringify({ code: error.code, message: "Exercise failed" }),
        );
      }
    }
  }
  res.writeHead(401);
  res.end(JSON.stringify({ message: "Invalid test request" }));
}).listen(3241, "127.0.0.1");
