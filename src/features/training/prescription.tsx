import { scale, type Entry } from "./model";
export function fields(e: Entry, imperial: boolean) {
  const has = (key: Entry["ex"]["metrics"][number]) =>
    e.ex.metrics.includes(key);
  const weight = imperial ? "lb" : "kg",
    distance = imperial ? "mi" : "km";
  const keys: Record<string, string> = {
    sets: has("reps") ? "Working sets" : "Rounds",
  };
  if (has("reps"))
    Object.assign(keys, { reps: "Reps or minimum", max: "Maximum reps" });
  if (has("weight")) keys.weight = "Target " + weight;
  if (has("added") || has("body")) keys.added = "Added " + weight;
  if (has("assistance") || has("body"))
    keys.assistance = "Assistance " + weight;
  if (has("time")) keys.time = "Duration (sec)";
  if (has("distance")) keys.distance = "Distance (" + distance + ")";
  if (has("speed")) keys.speed = "Speed (" + distance + "/h)";
  if (has("pace")) keys.pace = "Pace (sec/" + distance + ")";
  if (has("level")) keys.level = "Resistance level";
  if (has("incline")) keys.incline = "Incline (%)";
  if (["distance", "time", "pace", "speed"].some((k) => k in keys))
    keys.intensity = "Intensity (%)";
  Object.assign(keys, {
    rest: "Rest (sec)",
    warmup: "Warm-up sets",
    rpe: "RPE (1–10)",
  });
  if (has("reps")) keys.rir = "Reps in reserve";
  return keys;
}
export function targets(e: Entry, imperial: boolean) {
  const labels = fields(e, imperial);
  const { sets, reps, max, rest } = e.rx;
  const amount =
    String(sets ?? "—") +
    (reps
      ? " × " + reps + (max ? "–" + max : "") + " reps"
      : sets === 1
        ? " round"
        : " rounds");
  const remaining = Object.entries(labels)
    .filter(([k]) => k in e.rx && !["sets", "rest", "reps", "max"].includes(k))
    .map(
      ([k, v]) => v + " " + Number((e.rx[k]! / scale(k, imperial)).toFixed(3)),
    );
  return [amount, ...remaining, rest != null ? rest + "s rest" : ""]
    .filter(Boolean)
    .join(" · ");
}
export function Prescription({
  value: e,
  change,
  imperial,
}: {
  value: Entry;
  change: (e: Entry) => void;
  imperial: boolean;
}) {
  return (
    <div className="grid gap-3">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <label>
          Block
          <select
            value={e.block}
            onChange={(event) => change({ ...e, block: event.target.value })}
          >
            {[
              "Working",
              "Superset",
              "Drop set",
              "Circuit",
              "Warm-up",
              "Cooldown",
              "Group",
            ].map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </label>
        <label>
          Group label
          <input
            placeholder="e.g. A"
            value={e.group}
            maxLength={40}
            onChange={(event) => change({ ...e, group: event.target.value })}
          />
        </label>
        {Object.entries(fields(e, imperial)).map(([key, label]) => {
          const factor = scale(key, imperial),
            required = ["sets", "rest", "reps", "time"].includes(key);
          return (
            <label key={key}>
              {label}
              {required ? " *" : ""}
              <input
                type="number"
                step={
                  ["sets", "warmup", "reps", "max", "rir"].includes(key)
                    ? 1
                    : "any"
                }
                inputMode="decimal"
                defaultValue={
                  e.rx[key] == null
                    ? ""
                    : Number((e.rx[key]! / factor).toFixed(4))
                }
                onChange={(event) => {
                  const rx = { ...e.rx };
                  if (event.target.value === "") delete rx[key];
                  else rx[key] = Number(event.target.value) * factor;
                  change({ ...e, rx });
                }}
              />
            </label>
          );
        })}
      </div>
      <p className="text-xs text-muted-foreground">
        * Required. Use one effort measure. Match block and group labels to link
        exercises.
      </p>
      <div className="row">
        {(["optional", "side"] as const).map((k) => (
          <label key={k} className="row">
            <input
              type="checkbox"
              checked={e[k]}
              onChange={() => change({ ...e, [k]: !e[k] })}
            />
            {k === "side" ? "Per side" : "Optional"}
          </label>
        ))}
      </div>
      <label>
        Exercise notes
        <textarea
          maxLength={600}
          value={e.notes}
          onChange={(event) => change({ ...e, notes: event.target.value })}
        />
      </label>
    </div>
  );
}
