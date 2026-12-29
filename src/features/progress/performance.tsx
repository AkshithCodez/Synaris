import { useState } from "react";
import { Marks } from "../workouts/display";
import { scale } from "../training/model";
import { terms } from "../exercises/model";
import {
  cardio,
  config,
  group,
  known,
  resistance,
  rows,
  rowKey,
  targetMatch,
  total,
  trend,
  type SetRow,
  type Data,
  type Target,
} from "./analytics";
import { Chart, Tiles, fmt, type Scope } from "./charts";
const labels: Record<string, string> = {
  weight: "Resistance",
  reps: "Repetitions",
  sets: "Working sets",
  volume: "Best set volume",
  sessionVolume: "Session volume",
  estimate: "Estimated 1RM",
  single: "Performed single",
  assistance: "Least assistance",
  added: "Added load",
  level: "Resistance level",
  time: "Duration",
  distance: "Distance",
  pace: "Fastest pace",
  speed: "Speed",
  incline: "Incline",
  heart: "Recorded heart rate",
  intensity: "Intensity",
  rpe: "RPE",
  rir: "RIR",
};
function unit(k: string, imp: boolean) {
  const mass = imp ? "lb" : "kg",
    dist = imp ? "mi" : "km";
  return (
    (
      {
        weight: mass,
        added: mass,
        assistance: mass,
        volume: mass + "·reps",
        sessionVolume: mass + "·reps",
        estimate: mass,
        single: mass,
        time: "sec",
        distance: dist,
        speed: dist + "/h",
        pace: "sec/" + dist,
        heart: "bpm",
        incline: "%",
        intensity: "%",
        sets: "sets",
        reps: "reps",
        level: "level",
      } as Record<string, string>
    )[k] || labels[k]!
  );
}
const factor = (k: string, imp: boolean) =>
  scale(
    ["volume", "single", "sessionVolume", "estimate"].includes(k)
      ? "weight"
      : k,
    imp,
  );
function describe(row: SetRow) {
  return (
    row.ex.name +
    " · " +
    row.side +
    " · v" +
    row.ex.revision +
    " · " +
    row.ex.equipment.map((k) => terms.equipment[k]).join(", ")
  );
}
function measures(row: SetRow, all: SetRow[]) {
  const ids: string[] = row.ex.metrics.filter((k) => k !== "body");
  for (const k of ["added", "assistance", "rpe", "rir", "heart", "intensity"])
    if (all.some((x) => x.values[k] != null) && !ids.includes(k)) ids.push(k);
  if (resistance(row.ex))
    ids.push("estimate", "single", "volume", "sessionVolume");
  if (
    cardio(row.ex) &&
    !ids.includes("pace") &&
    all.some((x) => x.values.distance && x.values.time)
  )
    ids.push("pace");
  return [...ids, "sets"];
}
function exercises(data: Data, includeWarmups = false) {
  return [...group(rows(data.sessions, includeWarmups), rowKey).values()].sort(
    (a, b) => a[0]!.ex.name.localeCompare(b[0]!.ex.name),
  );
}
function Choice({
  options,
  value,
  change,
}: {
  options: SetRow[][];
  value: string;
  change: (k: string) => void;
}) {
  return (
    <label>
      Exercise and configuration
      <select value={value} onChange={(e) => change(e.target.value)}>
        {options.map(([r]) => (
          <option key={rowKey(r!)} value={rowKey(r!)}>
            {describe(r!)}
          </option>
        ))}
      </select>
    </label>
  );
}
export function Performance({
  scope: s,
  section,
}: {
  scope: Scope;
  section: string;
}) {
  const [selection, select] = useState(s.exercise || "");
  const options = exercises(s.data, section === "Exercises").filter(([r]) =>
    section === "Strength"
      ? resistance(r!.ex)
      : section === "Cardio"
        ? cardio(r!.ex)
        : true,
  );
  const current = options.find(([r]) => rowKey(r!) === selection) ?? options[0];
  return (
    <>
      <h2>{section}</h2>
      {section === "Cardio" && (
        <>
          <Tiles
            items={[
              ["Cardio sessions", new Set(s.r.aerobic.map((x) => x.id)).size],
              [
                "Recorded minutes",
                s.r.cardioTime == null ? "—" : fmt(s.r.cardioTime / 60),
              ],
              [
                "Total distance",
                s.r.distance == null
                  ? "—"
                  : fmt(s.r.distance / scale("distance", s.imp)) +
                    " " +
                    unit("distance", s.imp),
              ],
            ]}
          />
          <p>
            Totals include recorded activities. Pace and speed stay separate by
            movement and configuration.
          </p>
          {[...group(s.r.aerobic, rowKey)].map(([k, a]) => {
            const time = total(a.map((x) => x.values.time)),
              distance = total(a.map((x) => x.values.distance));
            return (
              <button key={k} onClick={() => select(k)}>
                {describe(a[0]!)} · {fmt(time == null ? null : time / 60)} min ·{" "}
                {fmt(
                  distance == null ? null : distance / scale("distance", s.imp),
                )}{" "}
                {unit("distance", s.imp)}
              </button>
            );
          })}
        </>
      )}
      {!current ? (
        <p className="box">
          No matching working sets yet. Finish a workout to see performance
          here.
        </p>
      ) : (
        <>
          <Choice
            options={options}
            value={rowKey(current[0]!)}
            change={select}
          />
          <Series key={rowKey(current[0]!)} s={s} all={current} />
        </>
      )}
    </>
  );
}
function Series({ s, all }: { s: Scope; all: SetRow[] }) {
  const first = all[0]!,
    options = measures(first, all);
  const [metric, set] = useState(options[0]!),
    [condition, filter] = useState("");
  const sets = s.r.sets.filter((x) => rowKey(x) === rowKey(first)),
    conditions = [
      ...new Set(
        sets
          .filter(
            (r) =>
              r.values[metric] != null ||
              (metric === "pace" && r.values.time && r.values.distance),
          )
          .map((x) => config(x, metric)),
      ),
    ].filter(Boolean);
  const selected = conditions.includes(condition) ? condition : conditions[0];
  const ref = new Set(sets.map((x) => x.id));
  const marks = s.data.marks.filter(
    (m) =>
      m.exercise === first.ex.id && m.side_name === first.side && ref.has(m.id),
  );
  const points =
    metric === "estimate"
      ? marks
          .filter((m) => m.category === "Estimated 1RM kg")
          .map((m) => ({ id: m.id, day: m.day, value: m.score }))
      : trend(sets, metric, selected);
  function conditionLabel(c: string) {
    return c.replace(
      /(distance|weight|assistance|added|level|incline) ([0-9.\-]+)/g,
      (_, key, v) =>
        key +
        " " +
        fmt(Number(v) / factor(key, s.imp)) +
        " " +
        unit(key, s.imp),
    );
  }
  return (
    <>
      <Tiles
        items={[
          ["Sessions", ref.size],
          ["Training days", new Set(sets.map((x) => x.day)).size],
          ["Working sets", sets.length],
        ]}
      />
      <div className="two">
        <label>
          Performance metric
          <select
            value={metric}
            onChange={(e) => {
              set(e.target.value);
              filter("");
            }}
          >
            {options.map((k) => (
              <option value={k} key={k}>
                {labels[k]}
              </option>
            ))}
          </select>
        </label>
        {selected && (
          <label>
            Compare at
            <select value={selected} onChange={(e) => filter(e.target.value)}>
              {conditions.map((c) => (
                <option key={c} value={c}>
                  {conditionLabel(c)}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <Chart
        key={metric + selected}
        title={labels[metric]! + " · " + first.ex.name}
        points={points.map((p) => ({
          ...p,
          value: p.value / factor(metric, s.imp),
        }))}
        unit={unit(metric, s.imp)}
        open={s.open}
        bar={["sets", "sessionVolume"].includes(metric)}
      />
      <p>
        {metric === "estimate"
          ? "Calculated from 2–10 reps. This is an estimate, not a lifting target."
          : metric === "single"
            ? "Recorded sets of exactly one repetition."
            : metric === "pace" || metric === "assistance"
              ? "Lowest comparable recorded value per session."
              : ["sessionVolume", "sets"].includes(metric)
                ? "Session totals across working sets."
                : "Highest recorded value per session."}{" "}
        Each side and definition version has a separate series.
      </p>
      <h3>Record history · exercise and side</h3>
      {marks.some((m) => m.previous == null || m.score > m.previous) ? (
        marks
          .filter((m) => m.previous == null || m.score > m.previous)
          .reverse()
          .map((m, i) => (
            <div className="box" key={i}>
              <button onClick={() => s.open(m.id)}>{m.day}</button>
              <Marks marks={[m]} imperial={s.imp} />
            </div>
          ))
      ) : (
        <p>No records for this selection.</p>
      )}
    </>
  );
}
export function Records({ scope: s }: { scope: Scope }) {
  const [id, pick] = useState(""),
    [category, select] = useState(""),
    [sort, order] = useState("Newest");
  const names = new Map(
    s.r.sessions.flatMap((run) =>
      run.items.map((i) => [i.ex.id, i.ex.name] as const),
    ),
  );
  const marks = s.r.marks.filter(
    (m) => (!id || id === m.exercise) && (!category || m.category === category),
  );
  if (sort === "Newest") marks.reverse();
  if (sort === "Exercise")
    marks.sort((a, b) =>
      names.get(a.exercise)!.localeCompare(names.get(b.exercise)!),
    );
  return (
    <>
      <h2>Personal records</h2>
      <div className="two">
        <label>
          Exercise
          <select value={id} onChange={(e) => pick(e.target.value)}>
            <option value="">All exercises</option>
            {[...names].map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label>
          Record category
          <select value={category} onChange={(e) => select(e.target.value)}>
            <option value="">All categories</option>
            {[...new Set(s.r.marks.map((m) => m.category))].map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
      </div>
      <label>
        Order
        <select value={sort} onChange={(e) => order(e.target.value)}>
          {["Newest", "Oldest", "Exercise"].map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
      </label>
      <p>
        Includes first results. Records follow exercise identity and side across
        revisions. Lower assistance and faster pace use the smallest comparable
        value.
      </p>
      {!marks.length && (
        <p className="box">No matching records in this period.</p>
      )}
      <div className="timeline">
        {marks.map((m, i) => (
          <article key={i} className="box">
            <div className="row justify-between">
              <strong>{names.get(m.exercise)}</strong>
              <button onClick={() => s.open(m.id)}>{m.day}</button>
            </div>
            <Marks marks={[m]} imperial={s.imp} />
            {m.previous == null ? (
              <p>First recorded result</p>
            ) : (
              <>
                <p>Previous record</p>
                <Marks marks={[{ ...m, score: m.previous }]} imperial={s.imp} />
              </>
            )}
          </article>
        ))}
      </div>
    </>
  );
}
export function Goals({ scope: s }: { scope: Scope }) {
  const { data, imp } = s,
    options = exercises(data).filter(([x]) =>
      x!.ex.metrics.some((k) =>
        ["reps", "weight", "added", "time", "distance"].includes(k),
      ),
    );
  const [sel, select] = useState(""),
    [k, set] = useState(""),
    [msg, say] = useState("");
  const current = options.find(([x]) => rowKey(x!) === sel) ?? options[0],
    sample = current?.[0];
  const keys = sample
    ? measures(sample, current!).filter((key) =>
        ["reps", "weight", "added", "time", "distance"].includes(key),
      )
    : [];
  const field = keys.includes(k) ? k : keys[0]!,
    weight = data.logs.find((l) => l.reading.weight != null)?.reading.weight,
    first = data.logs.filter((l) => l.reading.weight != null).at(-1)
      ?.reading.weight;
  const toDisplay = (n: number) => fmt(n / factor("weight", imp));
  async function target(g: Omit<Target, "goal">, goal: number | null) {
    say((await s.save({ op: "target", ...g, goal })) || "Targets updated.");
  }
  return (
    <>
      <h2>Personal goals</h2>
      <p>{data.goals.join(" · ")}</p>
      <p>
        Weight alone cannot establish fat loss, muscle gain or recomposition.
        Review measurements alongside your training. No direction is inherently
        better.
      </p>
      <div className="row">
        {[
          ...new Set(
            data.goals.map((g) =>
              g === "Strength"
                ? "Strength"
                : g === "Endurance"
                  ? "Cardio"
                  : g === "General fitness"
                    ? "Consistency"
                    : "Body",
            ),
          ),
        ].map((g) => (
          <button key={g} onClick={() => s.go(g)}>
            Explore {g.toLowerCase()}
          </button>
        ))}
      </div>
      <form
        className="box"
        key={data.profileRevision}
        onSubmit={async (e) => {
          e.preventDefault();
          const value = new FormData(e.currentTarget).get("goal");
          say(
            (await s.save({
              op: "targetWeight",
              profileRevision: data.profileRevision,
              goal: value ? Number(value) * factor("weight", imp) : null,
            })) || "Weight target updated.",
          );
        }}
      >
        <label>
          Weight target ({unit("weight", imp)})
          <input
            type="number"
            inputMode="decimal"
            step="any"
            name="goal"
            defaultValue={
              data.target == null
                ? ""
                : Number((data.target / factor("weight", imp)).toFixed(2))
            }
          />
        </label>
        {data.target != null && weight != null && (
          <>
            <p>
              Latest {toDisplay(weight)} ·{" "}
              {toDisplay(Math.abs(data.target - weight))} {unit("weight", imp)}{" "}
              from target
            </p>
            {first != null && first !== data.target && (
              <progress
                aria-label="Distance closed from first recorded weight"
                max={1}
                value={Math.max(
                  0,
                  1 -
                    Math.abs(weight - data.target) /
                      Math.abs(first - data.target),
                )}
              />
            )}
          </>
        )}
        <button>Save weight target</button>
        <p>
          Leave blank to clear. Target distance is measured from your first
          historical weight.
        </p>
      </form>
      {sample && (
        <form
          className="box"
          onSubmit={(e) => {
            e.preventDefault();
            void target(
              {
                exercise: sample.ex.id,
                version: sample.ex.revision,
                limb: sample.side,
                metric: field,
              },
              Number(new FormData(e.currentTarget).get("amount")) *
                factor(field, imp),
            );
          }}
        >
          <h3>Single-set target</h3>
          <Choice options={options} value={rowKey(sample)} change={select} />
          <label>
            Target metric
            <select value={field} onChange={(e) => set(e.target.value)}>
              {keys.map((id) => (
                <option key={id} value={id}>
                  {labels[id]}
                </option>
              ))}
            </select>
          </label>
          <label>
            Target ({unit(field, imp)})
            <input
              key={field + sel}
              type="number"
              name="amount"
              required
              step={field === "reps" ? 1 : "any"}
              min="0.001"
              inputMode="decimal"
            />
          </label>
          <button>Save exercise target</button>
        </form>
      )}
      <p role="status">{msg}</p>
      {data.targets.map((g, i) => {
        const a = options.find(([x]) => targetMatch(g, x!)),
          ns = known(a?.map((r) => r.values[g.metric]) || []),
          high = ns.length ? Math.max(...ns) : null;
        return (
          <article className="box" key={i}>
            <h3>{a ? describe(a[0]!) : "No remaining logged sets"}</h3>
            <p>
              {labels[g.metric]} · All-time best{" "}
              {fmt(high == null ? null : high / factor(g.metric, imp))} /{" "}
              {fmt(g.goal / factor(g.metric, imp))} {unit(g.metric, imp)}
            </p>
            {high != null && (
              <progress
                aria-label={labels[g.metric]}
                value={Math.min(high, g.goal)}
                max={g.goal}
              />
            )}
            <button
              onClick={() => {
                if (confirm("Remove this target?")) void target(g, null);
              }}
            >
              Remove target
            </button>
          </article>
        );
      })}
    </>
  );
}
