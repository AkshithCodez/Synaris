import { test } from "node:test";
import assert from "node:assert/strict";
import {
  entry,
  summary,
  scale,
  shift,
  relocate,
  exchange,
} from "../src/features/training/model.ts";
test("movement-specific defaults, imperial targets, calendar days and planned totals", () => {
  const m = {
    primary_muscles: ["chest"],
    secondary_muscles: ["triceps"],
    equipment: ["db"],
    laterality: "both",
  };
  const lift = entry({ ...m, metrics: ["reps", "weight"] });
  const timed = entry({ ...m, metrics: ["time"] });
  const walk = entry({ ...m, metrics: ["time", "pace", "distance"] });
  assert.equal(lift.rx.time, undefined);
  assert.equal(timed.rx.reps, undefined);
  assert.equal(walk.rx.time, 600);
  assert.equal(scale("weight", true), 0.45359237);
  assert.equal(scale("distance", true), 1.609344);
  assert.equal(scale("pace", true) * scale("speed", true), 1);
  assert.equal(scale("assistance", false), 1);
  assert.equal(shift("2026-03-08", 1), "2026-03-09");
  const a = [
    { type: "Train", items: [lift, timed] },
    { type: "Rest", items: [] },
    { type: "Recovery", items: [walk] },
  ];
  assert.deepEqual(summary(a), {
    training: 1,
    rest: 1,
    recovery: 1,
    count: 3,
    minutes: 14,
    sets: 5,
    muscles: ["chest"],
    secondary: ["triceps"],
    gear: ["db"],
  });
  assert.deepEqual(relocate(a, 2, 0), [a[2], a[0], a[1]]);
  assert.equal(exchange(a, 0, 1, true)[1], a[0]);
  assert.equal(a[1].type, "Rest");
});
