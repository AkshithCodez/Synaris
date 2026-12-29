import { blank, entry, type Movement, type Draft } from "./model";
const full = "Full body:squat wall-pushup row-db plank",
  upper = "Upper:pushup row-db press-db curl",
  lower = "Lower:goblet db-rdl calf",
  push = "Push:pushup press-db lateral",
  pull = "Pull:row-db reverse-fly curl",
  legs = "Legs:squat reverse-lunge bridge calf",
  mobility = "~Mobility:cat-cow hip-stretch";
export const starters: Record<string, string[]> = {
  "Full Body": [full, "", full, "", full],
  "Upper/Lower": [upper, lower, "", upper, lower],
  "Push/Pull/Legs": [push, "", pull, "", legs],
  "Push/Pull/Legs + Upper/Lower": [push, pull, legs, "", upper, lower],
  "Bro Split": [
    "Chest:bench incline fly",
    "Back:row-cable pulldown",
    legs,
    "",
    "Shoulders:press-db lateral",
    "Arms:curl pushdown",
  ],
  "Arnold Split": [
    "Chest & back:bench row-db pullup",
    "Shoulders & arms:press-db curl pushdown",
    legs,
    "",
    "Chest & back:incline pulldown",
    "Shoulders & arms:lateral hammer pushdown",
  ],
  Strength: [
    "Squat focus:back-squat bench row-db",
    "",
    "Hinge focus:rdl press-db pullup",
    "",
    "Press focus:bench goblet row-db",
  ],
  Hypertrophy: [upper, lower, "", push, pull, legs],
  Cardio: ["Walk:walk", "", "Cycle:bike", mobility, "Row:rower"],
  "General fitness": [full, "", "Cardio:walk", mobility, legs],
};
export const starterIDs = (name: string) => [
  ...new Set(
    (starters[name] || []).flatMap((s) => s.split(":")[1]?.split(" ") || []),
  ),
];
export function makePlan(name: string, movements: Movement[]): Draft {
  const draft = blank();
  draft.name = name;
  starters[name]?.forEach((text, i) => {
    if (!text) return;
    const [label, ids] = text.split(":");
    draft.days[i] = {
      name: label!.replace(/^~/, ""),
      type: text.startsWith("~") ? "Recovery" : "Train",
      items: ids!.split(" ").map((id) => {
        const ex = movements.find((e) => e.id === id);
        if (!ex) throw Error("Starter movement unavailable");
        const row = entry(ex);
        if (row.rx.reps && name === "Strength")
          Object.assign(row.rx, { reps: 5, rest: 120 });
        if (row.rx.reps && name === "Hypertrophy")
          Object.assign(row.rx, { reps: 8, max: 12 });
        return row;
      }),
    };
  });
  return draft;
}
