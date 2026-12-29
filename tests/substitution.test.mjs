import test from "node:test";
import assert from "node:assert/strict";
import { alternatives, filtersFor } from "../src/features/exercises/model.ts";
test("restriction gate, load, experience and favorite preference", () => {
  const p = {
    equipment: ["Dumbbell"],
    experience: "Beginner",
    injuries: "",
    exercise_restrictions: "",
  };
  const same = {
    primary_muscles: ["biceps"],
    difficulty: "easy",
    pattern: "isolate",
    equipment: ["db"],
  };
  const ex = {
    ...same,
    related: [
      { ...same, id: "curl" },
      { ...same, id: "hammer", favorite: true },
      { ...same, equipment: ["bar"] },
      { ...same, pattern: "pull" },
      { ...same, difficulty: "hard" },
      { ...same, primary_muscles: ["grip"] },
    ],
  };
  assert.deepEqual(
    alternatives(ex, p).map((r) => r.id),
    ["hammer", "curl"],
  );
  assert.equal(alternatives(ex, { ...p, injuries: "any note" }), null);
  assert.equal(
    alternatives(ex, { ...p, exercise_restrictions: "avoid curls" }),
    null,
  );
  assert.deepEqual(alternatives(ex, { ...p, equipment: [] }), []);
  assert.deepEqual(
    filtersFor({ page: "-1", q: " test ", gear: "bar", sort: "invalid" }),
    { gear: "bar", q: "test" },
  );
});
