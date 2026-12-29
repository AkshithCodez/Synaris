import { test } from "node:test";
import assert from "node:assert/strict";
import {
  timer,
  left,
  adjust,
  times,
  pause,
  createLive,
  round,
  stats,
  fields,
  valid,
  movement,
} from "../src/features/workouts/model.ts";
test("absolute deadlines survive suspension, multiple pauses, reset and adjustment", () => {
  const t = timer(90, 1000);
  assert.equal(left(t, 6000), 85000);
  const paused = adjust(t, 6000, "pause");
  assert.equal(left(paused, 106000), 85000);
  const resumed = adjust(adjust(paused, 106000, -15), 107000, "pause");
  assert.equal(left(resumed, 117000), 60000);
  assert.equal(left(resumed, 2117000), 0);
  assert.equal(left(adjust(resumed, 117000, "reset"), 117000), 90000);
  const live = createLive({
    started: new Date(1000).toISOString(),
    planned: { items: [] },
  });
  const stopped = pause(live, 8000);
  assert.deepEqual(times(stopped, 10000), { active: 7000, elapsed: 9000 });
  assert.deepEqual(times(pause(stopped, 12000), 13000), {
    active: 8000,
    elapsed: 12000,
  });
});
test("typed actuals, suggestions, assistance semantics, volume and exercise order", () => {
  const ex = (metrics) => ({
    metrics,
    primary_muscles: ["biceps"],
    secondary_muscles: [],
  });
  const lift = ex(["weight", "reps"]),
    assisted = ex(["assistance", "reps"]),
    timed = ex(["time"]),
    cardio = ex(["distance", "speed", "time", "pace"]),
    body = ex(["body", "reps"]);
  assert.equal(fields(assisted, true).weight, undefined);
  assert.equal(fields(assisted, true).assistance, "Assistance lb");
  assert.ok(valid(assisted, { assistance: 15, reps: 8 }));
  assert.ok(!valid(assisted, { weight: 15, reps: 8 }));
  assert.ok(!valid(body, { added: 3, assistance: 4, reps: 2 }));
  assert.ok(!valid(timed, { reps: 5 }));
  assert.ok(valid(timed, { time: 30 }));
  assert.ok(valid(cardio, { distance: 5, time: 1800, heart: 125 }));
  assert.ok(!valid(lift, { weight: 5, reps: 0 }));
  const items = [
    movement(lift),
    movement(body),
    movement(assisted),
    movement(cardio),
  ];
  const values = [
    { weight: 10, reps: 5 },
    { added: 5, reps: 4 },
    { assistance: 20, reps: 2 },
    { distance: 5, time: 1800 },
  ];
  items.forEach((i, n) => {
    i.sets = [{ ...round("Working", values[n]), done: true }];
  });
  items[0].sets.push(round("Working", { weight: 999, reps: 10 }));
  const data = stats({ items });
  assert.equal(data.volume, 50);
  assert.equal(data.distance, 5);
  assert.equal(data.time, 1800);
  assert.equal(data.reps, 11);
  assert.equal(data.count, 4);
  const p = {
    ex: lift,
    group: "A",
    rx: { sets: 2, warmup: 1, rest: 90 },
    block: "Circuit",
  };
  const l = createLive({ planned: { items: [p] } });
  assert.equal(l.actual.items[0].sets[0].kind, "Warm-up");
  assert.deepEqual(l.actual.items[0].sets[0].values, {});
  assert.equal(l.actual.items[0].sets[1].kind, "Circuit");
  assert.equal(l.actual.items[0].sets[1].done, false);
});
