import { useState } from "react";
import { Anatomy } from "../exercises/anatomy";
import { terms, type Muscle } from "../exercises/model";
import { scale } from "../training/model";
import { Marks } from "../workouts/display";
import {
  distribution,
  group,
  goalFor,
  mean,
  monday,
  month,
  months,
  report,
  resistance,
  rowKey,
  shift,
  sum,
  total,
  volume,
  type Period,
  type Report,
} from "./analytics";
import { Chart, fmt, signed, Tiles, type Scope } from "./charts";
export function vol(s: Scope, n: number | null) {
  return n == null
    ? "—"
    : fmt(n / scale("weight", s.imp), 1) +
        " " +
        (s.imp ? "lb" : "kg") +
        "·reps";
}
export function Overview({ s }: { s: Scope }) {
  const { r, data: d, imp } = s;
  const week = monday(d.today),
    current = report(d, { from: week, to: shift(week, 6) }),
    goal = goalFor(d, d.today),
    weight = d.logs.find((l) => l.reading.weight != null);
  const recent = [...r.sessions].reverse().slice(0, 3),
    direct = distribution(r).filter((x) => x.direct > 0);
  const w = weight?.reading.weight ?? d.weight;
  return (
    <>
      <section className="hero">
        <div>
          <p className="eyebrow">This week · {week}</p>
          <h2>
            {current.daysActive} <small>of {goal ?? "—"} committed days</small>
          </h2>
          <div className="weekstrip">
            {current.days.map(({ day, runs, plan }) => (
              <button
                aria-label={
                  day +
                  " · " +
                  runs.length +
                  " sessions · " +
                  (plan?.type || "No plan")
                }
                className={runs.length ? "hit" : day === d.today ? "today" : ""}
                key={day}
                onClick={() =>
                  runs.length ? s.open(runs.at(-1)!.id) : s.go("Consistency")
                }
              >
                <small>
                  {new Date(day).toLocaleDateString("en-US", {
                    weekday: "short",
                    timeZone: "UTC",
                  })}
                </small>
                {day.slice(-2)}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col justify-center gap-2">
          <span className="eyebrow">
            {weight ? "Latest weight" : "Profile weight"}
          </span>
          <strong className="text-3xl">
            {fmt(w / scale("weight", imp))} {imp ? "lb" : "kg"}
          </strong>
          <span className="text-sm text-muted-foreground">
            {weight?.time.slice(0, 10) || "No dated weight"}
            {d.target != null
              ? " · Target " + fmt(d.target / scale("weight", imp))
              : ""}
          </span>
          <button onClick={() => s.go("Body")}>Body measurements →</button>
        </div>
      </section>
      <p>
        Activity includes partial sessions and counts each day once. Attendance
        eligibility is undecided.
      </p>
      <Tiles
        items={[
          [
            "Completed workouts",
            r.completed,
            r.sessions.length - r.completed + " partial",
          ],
          [
            "Workout days",
            r.daysActive,
            r.complete + " with a completed session",
          ],
          ["Total time", fmt(r.duration, 1) + " min", "Elapsed"],
          ["Working sets", r.sets.length],
          ["Resistance volume", vol(s, r.volume)],
          ["Personal records", r.marks.length, "Includes first results"],
          [
            "Cardio time",
            r.cardioTime == null ? "—" : fmt(r.cardioTime / 60, 1) + " min",
          ],
          ["Direct targets", direct.length, "Muscle groups"],
        ]}
      />
      {!r.sessions.length && (
        <section className="box">
          <h3>No workouts in this period</h3>
          <p>
            Confirmed workouts will appear here. Try a wider date range or log a
            workout in Train.
          </p>
        </section>
      )}
      <div className="two">
        <Chart
          title="Weight · daily average"
          measured
          points={r.weights.map((p) => ({
            ...p,
            value: p.value / scale("weight", imp),
          }))}
          unit={imp ? "lb" : "kg"}
        />
        <Chart
          title="Workout days per week"
          bar
          unit="days"
          points={[
            ...group(
              r.days.filter((x) => !x.future),
              (x) => monday(x.day),
            ),
          ].map(([day, ds]) => ({
            day,
            value: ds.filter((x) => x.runs.length).length,
          }))}
        />
      </div>
      <div className="two">
        <section className="box">
          <h3>Recent workouts</h3>
          {recent.map((x) => (
            <button key={x.id} onClick={() => s.open(x.id)}>
              {x.day} · {x.name} · {x.state}
            </button>
          ))}
          <button onClick={() => s.go("Consistency")}>
            Activity calendar →
          </button>
        </section>
        <section className="box">
          <h3>Latest highlights</h3>
          {r.marks
            .slice(-2)
            .reverse()
            .map((m, i) => (
              <div key={i}>
                <p>
                  {m.day} ·{" "}
                  {
                    r.sessions
                      .find((x) => x.id === m.id)
                      ?.items.find((x) => x.ex.id === m.exercise)?.ex.name
                  }
                </p>
                <Marks marks={[m]} imperial={imp} />
              </div>
            ))}
          {!r.marks.length && <p>No new personal records.</p>}
          <button onClick={() => s.go("Records")}>All records →</button>
        </section>
      </div>
      <section className="box">
        <h3>Explore performance</h3>
        <div className="row">
          {["Strength", "Exercises", "Cardio", "Muscles", "Goals"].map((k) => (
            <button key={k} onClick={() => s.go(k)}>
              {k}
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
export function Volume({ s }: { s: Scope }) {
  const [by, set] = useState("Workout"),
    [choice, select] = useState("");
  const { r } = s,
    options = group(
      r.sets.filter((z) => resistance(z.ex)),
      rowKey,
    );
  const sets = choice ? options.get(choice) || [] : r.sets;
  const chunks = group(sets, (x) =>
    by === "Workout" ? x.id : by === "Week" ? monday(x.day) : month(x.day),
  );
  const points = [...chunks].flatMap(([key, rows]) => {
    const value = total(rows.map((z) => volume(z.ex, z.values)));
    return value == null
      ? []
      : [
          {
            day: by === "Workout" ? rows[0]!.day : key,
            id: by === "Workout" ? key : undefined,
            value: value / scale("weight", s.imp),
          },
        ];
  });
  return (
    <>
      <h2>Training volume</h2>
      <Tiles
        items={[
          ["Working sets", r.sets.length],
          ["Recorded reps", fmt(r.reps, 0)],
          ["Recorded volume", vol(s, r.volume)],
          ["Scheduled volume", vol(s, r.plannedVolume), "Known targets only"],
          ["Scheduled sets", r.plannedSets, "Includes optional work"],
        ]}
      />
      <p>
        Schedule totals include all assigned dates in range, including upcoming
        days. Volume counts conventional external resistance × recorded
        repetitions. No bodyweight, assisted or cardio tonnage.
      </p>
      <div className="two">
        <label>
          Group by
          <select value={by} onChange={(e) => set(e.target.value)}>
            {["Workout", "Week", "Month"].map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
        <label>
          Exercise
          <select value={choice} onChange={(e) => select(e.target.value)}>
            <option value="">All comparable resistance</option>
            {[...options].map(([k, a]) => (
              <option key={k} value={k}>
                {a[0]!.ex.name} · {a[0]!.side} · v{a[0]!.ex.revision}
              </option>
            ))}
          </select>
        </label>
      </div>
      <Chart
        title={by + " volume"}
        points={points}
        unit={s.imp ? "lb·reps" : "kg·reps"}
        bar
        open={s.open}
      />
      <details className="box">
        <summary>Counting conventions</summary>
        <p>
          Use the entered weight once, including per-dumbbell or machine stack
          values. One unilateral row counts once. Log left and right separately.
          Each completed drop, circuit or superset row counts once. Warm-ups and
          cooldowns are excluded. Planned per-side targets count both sides.
          Ranges use the minimum prescribed reps. Machine totals describe logged
          loads, not equivalent forces.
        </p>
      </details>
    </>
  );
}
export function Muscles({ s }: { s: Scope }) {
  const all = distribution(s.r),
    [chosen, select] = useState<Muscle>(),
    selected = chosen ?? all[0]?.m;
  const primary = all.filter((x) => x.direct).map((x) => x.m),
    secondary = all.filter((x) => x.secondary).map((x) => x.m);
  const maximum = Math.max(1, ...all.map((x) => x.direct + x.secondary));
  return (
    <>
      <h2>Muscle coverage</h2>
      <p>
        Violet shows direct working sets. Teal shows secondary involvement. A
        set may involve several muscles but counts once in the workout total.
        Direct color takes priority on the map.
      </p>
      {!all.length ? (
        <p className="box">No muscle assignments in this range.</p>
      ) : (
        <>
          <div className="two">
            <Anatomy
              exercise={{
                primary_muscles: primary,
                secondary_muscles: secondary,
              }}
            />
            <section className="box">
              <h3>{s.r.sets.length} working sets</h3>
              {all.map((x) => (
                <button
                  key={x.m}
                  className="muscle"
                  aria-pressed={selected === x.m}
                  onClick={() => select(x.m)}
                >
                  <strong>{terms.muscles[x.m]}</strong>
                  <span className="flex h-2 overflow-hidden rounded-full bg-background">
                    <span
                      style={{
                        width: (100 * x.direct) / maximum + "%",
                        background: "#b68cff",
                      }}
                    />
                    <span
                      style={{
                        width: (100 * x.secondary) / maximum + "%",
                        background: "#53d8c7",
                      }}
                    />
                  </span>
                  <small>
                    {x.direct} direct · {x.secondary} secondary · {x.days} days
                    · {x.planned} planned direct
                  </small>
                </button>
              ))}
            </section>
          </div>
          {selected && (
            <Chart
              title={terms.muscles[selected] + " · weekly direct sets"}
              bar
              unit="sets"
              points={[
                ...group(
                  s.r.days.filter((d) => !d.future),
                  (d) => monday(d.day),
                ),
              ].map(([day, days]) => ({
                day,
                value: s.r.sets.filter(
                  (z) =>
                    days.some((d) => d.day === z.day) &&
                    z.ex.primary_muscles.includes(selected),
                ).length,
              }))}
            />
          )}
        </>
      )}
    </>
  );
}
export function Consistency({ s }: { s: Scope }) {
  const { r, p } = s,
    [cursor, set] = useState(month(p.to)),
    [selected, choose] = useState("");
  const first = month(cursor),
    days = r.days.filter((x) => month(x.day) === first),
    sel =
      days.find((x) => x.day === selected) ||
      days.find((d) => d.runs.length) ||
      days[0];
  const tags = (x: Report["days"][number]) =>
    [
      x.plan?.type || "Unscheduled",
      x.complete ? "Completed" : "",
      x.partial ? "Partial" : "",
      x.unscheduled ? "Off-plan session" : "",
      x.future ? "Upcoming" : "",
    ]
      .filter(Boolean)
      .join(" · ");
  const [by, groupBy] = useState("Week");
  return (
    <>
      <h2>Consistency</h2>
      <Tiles
        items={[
          ["Completed days", r.complete],
          ["Training scheduled", r.scheduled],
          [
            "Planned rest",
            r.days.filter((x) => x.plan?.type === "Rest").length,
          ],
          [
            "Active recovery",
            r.days.filter((x) => x.plan?.type === "Recovery").length,
          ],
          ["Partial sessions", r.sessions.length - r.completed],
          ["Off-plan days", r.days.filter((x) => x.unscheduled).length],
        ]}
      />
      <section className="box">
        <div className="row justify-between">
          <button
            disabled={first <= month(p.from)}
            onClick={() => set(months(first, -1))}
          >
            Previous month
          </button>
          <strong>{first.slice(0, 7)}</strong>
          <button
            disabled={first >= month(p.to)}
            onClick={() => set(months(first, 1))}
          >
            Next month
          </button>
        </div>
        <div className="heat">
          {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => (
            <small key={d}>{d}</small>
          ))}
          {days.map((x, i) => (
            <button
              key={x.day}
              aria-pressed={sel === x}
              title={tags(x)}
              aria-label={
                x.day + " " + tags(x) + " " + x.runs.length + " sessions"
              }
              style={{
                gridColumn: i
                  ? undefined
                  : ((new Date(x.day).getUTCDay() + 6) % 7) + 1,
              }}
              className={
                x.runs.length > 1
                  ? "multi"
                  : x.complete
                    ? "hit"
                    : x.partial
                      ? "some"
                      : ""
              }
              onClick={() => choose(x.day)}
            >
              {x.day.slice(-2)}
              <small>
                {x.plan?.type === "Rest"
                  ? "R"
                  : x.plan?.type === "Recovery"
                    ? "A"
                    : x.plan
                      ? "T"
                      : "·"}
              </small>
            </button>
          ))}
        </div>
        <p>
          Violet completed · Teal multiple sessions · Amber partial only. T
          training, R rest, A recovery. No missed days or attendance credits are
          inferred.
        </p>
        {sel && (
          <>
            <h3>
              {sel.day} · {tags(sel)}
            </h3>
            <p>
              {sel.plan?.name} · {sel.runs.length} sessions
            </p>
            {sel.runs.map((x) => (
              <button key={x.id} onClick={() => s.open(x.id)}>
                {x.name} · {x.state}
              </button>
            ))}
          </>
        )}
      </section>
      <label>
        History
        <select value={by} onChange={(e) => groupBy(e.target.value)}>
          <option>Week</option>
          <option>Month</option>
        </select>
      </label>
      <div className="scroll" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th>{by}</th>
              <th>Active days</th>
              <th>Sessions</th>
              {by === "Week" && <th>Commitment</th>}
            </tr>
          </thead>
          <tbody>
            {[
              ...group(r.days, (x) =>
                by === "Week" ? monday(x.day) : month(x.day),
              ),
            ]
              .reverse()
              .map(([date, ds]) => (
                <tr key={date}>
                  <td>{date}</td>
                  <td>{ds.filter((x) => x.runs.length).length}</td>
                  <td>{sum(ds.map((x) => x.runs.length))}</td>
                  {by === "Week" && <td>{goalFor(s.data, date) ?? "—"}</td>}
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
export function Weekly({
  s,
  change,
}: {
  s: Scope;
  change: (p: Period) => void;
}) {
  const start = monday(s.p.from),
    end = shift(start, 6),
    prior = shift(start, -7),
    current = end > s.data.today;
  const a = report(s.data, { from: start, to: end }),
    b = report(s.data, {
      from: prior,
      to: shift(current ? s.data.today : end, -7),
    });
  const priorPlan = current
    ? report(s.data, { from: prior, to: shift(start, -1) })
    : b;
  const lines = (x: Report, date: string, plan = x) => [
    goalFor(s.data, date) ?? "—",
    x.daysActive,
    x.completed,
    plan.scheduled,
    fmt(x.duration, 1),
    vol(s, x.volume),
    x.sets.length,
    plan.plannedSets,
    x.marks.length,
    x.weightChange == null
      ? "—"
      : signed(x.weightChange / scale("weight", s.imp)),
    x.cardioTime == null ? "—" : fmt(x.cardioTime / 60, 1),
    x.distance == null ? "—" : fmt(x.distance / scale("distance", s.imp)),
    distribution(x)
      .filter((m) => m.direct)
      .map((m) => terms.muscles[m.m])
      .join(", ") || "—",
  ];
  const va = lines(a, start),
    vb = lines(b, prior, priorPlan);
  const weeklyWeight = mean(a.weights.map((x) => x.value));
  return (
    <>
      <div className="row justify-between">
        <button onClick={() => change({ from: prior, to: shift(start, -1) })}>
          Earlier week
        </button>
        <h2>{start}</h2>
        <button
          disabled={end >= s.data.today}
          onClick={() => change({ from: shift(start, 7), to: shift(end, 7) })}
        >
          Later week
        </button>
      </div>
      <p>
        {current
          ? "Actuals compare the same elapsed weekdays. Plans cover both full weeks"
          : "Monday through Sunday in " + s.data.zone}
        . Weekly weight mean ·{" "}
        {weeklyWeight == null
          ? "—"
          : fmt(weeklyWeight / scale("weight", s.imp)) +
            (s.imp ? " lb" : " kg")}
      </p>
      <div className="scroll" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th>Measure</th>
              <th>{start}</th>
              <th>{prior}</th>
            </tr>
          </thead>
          <tbody>
            {[
              "Commitment",
              "Active days",
              "Completed sessions",
              "Scheduled days",
              "Total min",
              "Resistance volume",
              "Working sets",
              "Planned sets",
              "Records incl. firsts",
              "Weight change " + (s.imp ? "lb" : "kg"),
              "Cardio min",
              "Distance " + (s.imp ? "mi" : "km"),
              "Direct muscles",
            ].map((label, i) => (
              <tr key={label}>
                <th>{label}</th>
                <td>{va[i]}</td>
                <td>{vb[i]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {a.days.map((x) => (
        <article className="box" key={x.day}>
          <strong>
            {x.day} · {x.plan?.name || "No plan"}
          </strong>
          {x.runs.map((run) => (
            <button key={run.id} onClick={() => s.open(run.id)}>
              {run.name} · {run.state}
            </button>
          ))}
        </article>
      ))}
    </>
  );
}
