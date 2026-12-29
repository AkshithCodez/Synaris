import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import sharp from "sharp";
import {
  testDatabase,
  installLibrary,
  installTraining,
  installWorkouts,
  installProgress,
  saveProfile,
  asUser,
  progressMigration,
  readProfile,
} from "./db.mjs";
import {
  daily,
  average,
  bodyFactor,
  period,
  months,
  pct,
  volume,
  trend,
  report,
  distribution,
  goalFor,
  planned,
  targetMatch,
} from "../src/features/progress/analytics.ts";
import { cleanPhoto, allowedName } from "../src/features/progress/image.ts";

test("daily means, missing observations, calendar windows and conversions", () => {
  const logs = [
    ["01", 70],
    ["01", 72],
    ["02", 73],
    ["10", 74],
  ].map(([date, weight]) => ({
    time: "2026-06-" + date + "T08:00",
    reading: { weight },
  }));
  const values = daily(logs, "weight");
  assert.deepEqual(
    values.map((x) => x.value),
    [71, 73, 74],
  );
  assert.deepEqual(
    average(values).map((x) => x.value),
    [72, 74],
  );
  assert.deepEqual(
    average(values, true).map((x) => x.value),
    [71, 72, 74],
  );
  assert.equal(daily(logs, "fat").length, 0);
  assert.equal(bodyFactor("weight", true), 0.45359237);
  assert.equal(bodyFactor("waist", true), 2.54);
  assert.equal(bodyFactor("fat", true), 1);
  assert.equal(pct(0, 4), null);
  assert.equal(pct(4, 2), -50);
  assert.equal(months("2024-08-31", -6), "2024-02-29");
  const d = { today: "2026-06-03" };
  assert.equal(period(d, "Previous week").from, "2026-05-25");
  assert.equal(period(d, "This week").to, "2026-06-07");
  assert.equal(period(d, "Last 7 days").from, "2026-05-28");
});
test("session versus day counts, muscle roles, schedule and comparable metrics", () => {
  const ex = {
    id: "curl",
    revision: 1,
    metrics: ["weight", "reps"],
    primary_muscles: ["biceps", "grip"],
    secondary_muscles: ["core"],
  };
  const sets = [
    { kind: "Warm-up", values: { weight: 100, reps: 2 } },
    { kind: "Drop set", side: "Left", values: { weight: 10, reps: 8 } },
  ];
  const run = {
    day: "2026-06-01",
    id: "first",
    state: "completed",
    elapsed: 60000,
    items: [{ ex, sets }],
  };
  const data = {
    sessions: [
      run,
      {
        ...run,
        id: "second",
        state: "partial",
        items: [
          {
            ex: {
              ...ex,
              id: "walk",
              metrics: ["time", "speed", "distance"],
              primary_muscles: ["quads"],
              secondary_muscles: [],
            },
            sets: [{ kind: "Working", values: { time: 600, distance: 2 } }],
          },
        ],
      },
    ],
    commitments: [
      { start: "2026-06-08", days: 6 },
      { start: "2026-05-25", days: 3 },
    ],
    assignments: [
      {
        seq: 3,
        version: 1,
        starts: "2026-06-01",
        through: "2026-06-07",
        positions: [1, 0, 2, 3, 4, 5, 6],
      },
      {
        seq: 2,
        version: 1,
        starts: "2026-05-25",
        positions: [0, 1, 2, 3, 4, 5, 6],
      },
    ],
    plans: {
      1: [
        { type: "Rest", items: [] },
        {
          type: "Train",
          items: [
            {
              block: "Working",
              side: true,
              rx: { sets: 3, weight: 8, reps: 6 },
              ex,
            },
          ],
        },
      ],
    },
    today: "2026-06-02",
    logs: [],
    marks: [],
  };
  const r = report(data, { from: "2026-06-01", to: "2026-06-09" });
  assert.equal(r.daysActive, 1);
  assert.equal(r.complete, 1);
  assert.equal(r.completed, 1);
  assert.equal(r.days[0].partial, true);
  assert.equal(r.days[1].plan.type, "Rest");
  assert.equal(r.days.at(-1).future, true);
  assert.equal(planned(data, "2026-06-08").type, "Rest");
  assert.equal(goalFor(data, "2026-06-01"), 3);
  assert.equal(goalFor(data, "2026-06-08"), 6);
  assert.equal(r.volume, 80);
  assert.equal(r.sets.length, 2);
  assert.equal(r.plannedVolume, 576);
  assert.equal(r.cardioTime, 600);
  assert.equal(r.distance, 2);
  assert.equal(distribution(r).find((x) => x.m === "core").secondary, 1);
  assert.equal(
    volume(
      { ...ex, metrics: ["body", "added", "reps"] },
      { added: 8, reps: 9 },
    ),
    null,
  );
  assert.equal(
    volume(
      { ...ex, metrics: ["assistance", "reps"] },
      { assistance: 6, reps: 8 },
    ),
    null,
  );
  const rows = [8, 6, 4].map((assistance, i) => ({
    id: "first",
    values: { assistance, reps: i === 2 ? 2 : 8 },
  }));
  assert.equal(trend(rows, "assistance", "8 reps")[0].value, 6);
  assert.equal(trend(r.aerobic, "pace")[0].value, 300);
  assert.equal(
    targetMatch({ exercise: "curl", limb: "Left", version: 1 }, r.sets[0]),
    true,
  );
  assert.equal(
    targetMatch({ exercise: "curl", limb: "Right", version: 1 }, r.sets[0]),
    false,
  );
});
test("owner histories, measured civil times, optimistic updates, performance and rollback", async (t) => {
  const a = crypto.randomUUID(),
    b = crypto.randomUUID(),
    db = await testDatabase([a, b]);
  t.after(() => db.close());
  await installLibrary(db);
  await installTraining(db);
  await installWorkouts(db);
  await installProgress(db);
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
  await asUser(db, a);
  await saveProfile(db, profile, 0);
  const read = async () =>
    (await db.query("select progress_read() d")).rows[0].d;
  const write = (p) =>
    db.query("select progress_write($1)", [JSON.stringify(p)]);
  const initial = await read();
  assert.equal(initial.logs[0].source, "Onboarding");
  await saveProfile(db, { ...profile, weight_kg: 75 }, 1);
  const logged = await read();
  assert.equal(logged.logs.length, 2);
  const latest = logged.logs[0];
  const measure = {
    op: "measure",
    time: "2024-01-02T00:01",
    reading: { weight: 69, waist: 86, fat: 22 },
    notes: "private",
  };
  await write(measure);
  assert.equal((await read()).weight, 75);
  await write({
    ...measure,
    id: latest.id,
    revision: 1,
    time: latest.time,
    reading: { weight: 74 },
  });
  assert.equal((await readProfile(db)).fitness.weight_kg, 74);
  assert.equal((await read()).logs.length, 3);
  await assert.rejects(write({ op: "delete", id: latest.id, revision: 1 }));
  await write({ op: "delete", id: latest.id, revision: 2 });
  assert.equal((await read()).weight, 70);
  await write({
    op: "targetWeight",
    goal: 72,
    profileRevision: (await read()).profileRevision,
  });
  assert.equal((await read()).target, 72);
  for (const reading of [
    {},
    { bad: 5 },
    { fat: 110 },
    { waist: -10 },
    { weight: "70" },
  ])
    await assert.rejects(write({ ...measure, reading }));
  await assert.rejects(write({ ...measure, time: "2999-01-01T10:00" }));
  await asUser(db, b);
  await saveProfile(db, { ...profile, username: "second" }, 0);
  assert.equal((await read()).logs.length, 1);
  await assert.rejects(
    write({ op: "delete", id: initial.logs[0].id, revision: 1 }),
  );
  await assert.rejects(db.exec("delete from public.body_logs"));
  await db.exec("reset role");
  await db.query(
    "insert into body_logs(owner_id,measured,reading) select $1,now()-i*interval '1 day',jsonb_build_object('weight',70) from generate_series(1,365)i",
    [a],
  );
  await asUser(db, a);
  const start = performance.now(),
    result = await read();
  assert.equal(result.logs.length, 367);
  t.diagnostic(
    "367 readings in PGlite: " + Math.round(performance.now() - start) + " ms",
  );
  await db.exec("reset role");
  await db.exec(
    await readFile("supabase/rollback/" + progressMigration, "utf8"),
  );
  await installProgress(db);
  await db.exec(
    "create schema storage;create table storage.buckets(id text primary key,name text,public boolean,file_size_limit int,allowed_mime_types text[]);create table storage.objects(bucket_id text);alter table storage.objects enable row level security;grant usage on schema storage to authenticated;grant select,insert on storage.objects to authenticated; create policy broad on storage.objects for all to authenticated using(true) with check(true)",
  );
  await db.exec(
    await readFile("supabase/optional/progress_photos.sql", "utf8"),
  );
  await db.exec(
    "insert into storage.objects values ('synaris-progress-private');set role authenticated",
  );
  assert.equal(
    (await db.query("select * from storage.objects")).rows.length,
    0,
  );
  await assert.rejects(
    db.exec("insert into storage.objects values ('synaris-progress-private')"),
  );
});
test("photo re-encoding strips metadata, rejects spoofed types and unsafe paths", async () => {
  const raw = await sharp({
    create: { width: 30, height: 20, channels: 3, background: "blue" },
  })
    .withMetadata()
    .jpeg()
    .toBuffer();
  assert.ok((await sharp(raw).metadata()).exif);
  const output = await cleanPhoto(
    new File([raw], "private.jpg", { type: "image/jpeg" }),
  );
  assert.equal((await sharp(output).metadata()).exif, undefined);
  await assert.rejects(
    cleanPhoto(new File([raw], "bad.png", { type: "image/png" })),
  );
  await assert.rejects(
    cleanPhoto(
      new File([new Uint8Array(750001)], "big.jpg", { type: "image/jpeg" }),
    ),
  );
  assert.equal(allowedName("../private.jpg"), false);
  assert.ok(allowedName("2026-12-01_side_" + crypto.randomUUID() + ".jpg"));
});
