import { asUser, saveProfile } from "./db.mjs";
export async function seedProgress(db, owner) {
  await asUser(db, owner);
  await saveProfile(
    db,
    {
      ...{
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
      username: "analyst",
      target_kg: 73,
    },
    0,
  );
  await db.exec("reset role");
  await db.query(
    "update weekly_commitments set starts_on=starts_on-35 where owner_id=$1",
    [owner],
  );
  const uuid = () => crypto.randomUUID();
  for (const [n, days] of [
    27, 23, 19, 18, 16, 13, 9, 7, 5, 3, 1, 0,
  ].entries()) {
    const id = uuid();
    await asUser(db, owner);
    await db.query("select workout_begin($1)", [
      JSON.stringify({ id, mode: "Freestyle" }),
    ]);
    await db.exec("reset role");
    await db.query(
      "update workout_sessions set started=now()-$2::int*interval '1 day'-interval '1 hour',local_day=(now() at time zone 'UTC')::date-$2::int where owner_id=$1 and id=$3",
      [owner, days, id],
    );
    if (days)
      await db.query(
        "insert into body_logs(owner_id,measured,reading) values ($1,now()-$2::int*interval '1 day',jsonb_build_object('weight',$3::numeric,'waist',82))",
        [
          owner,
          days,
          [68, 68.3, 68.2, 68.8, 69, 68.7, 69.3, 69.5, 69.4, 69.9, 69.8][n],
        ],
      );
    await asUser(db, owner);
    const row = (exercise, values) => ({
      id: uuid(),
      origin: null,
      ex: { id: exercise, revision: 1 },
      group: "",
      notes: "",
      skipped: false,
      sets: values.map((v) => ({
        id: uuid(),
        side: "Both",
        done: true,
        kind: "Working",
        values: v,
      })),
    });
    const items =
      n % 3 === 1
        ? [
            row("walk", [
              {
                distance: 2,
                time: 1300 - n * 20,
                speed: 5,
                incline: 1,
                heart: 130,
              },
            ]),
          ]
        : [
            row(
              "curl",
              [0, 1, 2].map((k) => ({
                weight: 8 + Math.floor(n / 3),
                reps: 10 - k,
              })),
            ),
            row("plank", [{ time: 30 + n }]),
          ];
    await db.query("select workout_write($1)", [
      JSON.stringify({
        id,
        op: "finish",
        base: 0,
        command: uuid(),
        actual: {
          name: n % 3 === 1 ? "Incline walk" : "Upper body and core",
          notes: "",
          elapsed: 1800000,
          active: 1600000,
          items,
        },
      }),
    ]);
  }
}
