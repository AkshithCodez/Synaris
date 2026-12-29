import type { Movement, Day } from "../training/model";
import type { Mark, Values, Round } from "../workouts/model";

export const measures = {
  weight: "Body weight",
  chest: "Chest",
  waist: "Waist",
  hips: "Hips",
  neck: "Neck",
  shoulders: "Shoulders",
  leftArm: "Left upper arm",
  rightArm: "Right upper arm",
  leftForearm: "Left forearm",
  rightForearm: "Right forearm",
  leftThigh: "Left thigh",
  rightThigh: "Right thigh",
  leftCalf: "Left calf",
  rightCalf: "Right calf",
  fat: "Body fat (self-reported)",
};
export type Measure = keyof typeof measures;
export type Reading = {
  id: string;
  time: string;
  reading: Partial<Record<Measure, number>>;
  source: string;
  revision: number;
  notes: string;
};
export type Run = {
  day: string;
  started: string;
  name: string;
  mode: string;
  state: string;
  revision: number;
  id: string;
  elapsed: number;
  items: { ex: Movement; sets: Pick<Round, "kind" | "values" | "side">[] }[];
};
export type Target = {
  exercise: string;
  version: number;
  limb: string;
  metric: string;
  goal: number;
};
export type RecordPoint = Mark & {
  id: string;
  day: string;
  previous: number | null;
};
export type Data = {
  today: string;
  time: string;
  zone: string;
  units: "metric" | "imperial";
  goals: string[];
  weight: number;
  target: number | null;
  profileRevision: number;
  logs: Reading[];
  targets: Target[];
  sessions: Run[];
  marks: RecordPoint[];
  commitments: { start: string; days: number }[];
  assignments: {
    seq: number;
    version: number;
    starts: string;
    through: string | null;
    positions: number[];
  }[];
  plans: Record<string, Day[]>;
};
export type Change =
  | {
      op: "measure";
      time: string;
      reading: Reading["reading"];
      id?: string;
      revision?: number;
      notes: string;
    }
  | { op: "delete"; id: string; revision: number }
  | { op: "targetWeight"; profileRevision: number; goal: number | null }
  | ({ op: "target"; goal: number | null } & Omit<Target, "goal">);
export type ProgressRPC = {
  progress_read: { Args: Record<never, never>; Returns: Data };
  progress_write: { Args: { payload: Change }; Returns: undefined };
};
export type Period = { from: string; to: string };
export type Point = { day: string; value: number; id?: string; label?: string };
export const ranges = [
  "This week",
  "Previous week",
  "Last 7 days",
  "Last 30 days",
  "Last 90 days",
  "Last 6 months",
  "Last year",
  "All time",
  "Custom",
];
export const shift = (day: string, n: number) =>
  new Date(Date.parse(day) + 86400000 * n).toISOString().slice(0, 10);
export const monday = (day: string) =>
  shift(day, -((new Date(day).getUTCDay() + 6) % 7));
export const month = (day: string) => day.slice(0, 7) + "-01";
export function months(day: string, n: number) {
  const d = new Date(month(day));
  d.setUTCMonth(d.getUTCMonth() + n);
  const last = new Date(d);
  last.setUTCMonth(last.getUTCMonth() + 1, 0);
  d.setUTCDate(Math.min(last.getUTCDate(), Number(day.slice(-2))));
  return d.toISOString().slice(0, 10);
}
export const within = (d: string, p: Period) => d >= p.from && d <= p.to;
export function period(data: Data, label: string): Period {
  const to = data.today,
    m = monday(to);
  switch (label) {
    case "This week":
      return { from: m, to: shift(m, 6) };
    case "Previous week":
      return { from: shift(m, -7), to: shift(m, -1) };
    case "Last year":
      return { from: shift(months(to, -12), 1), to };
    case "Last 6 months":
      return { from: shift(months(to, -6), 1), to };
    case "All time":
      return {
        from: [
          to,
          data.sessions[0]?.day,
          data.logs.at(-1)?.time.slice(0, 10),
          data.assignments.at(-1)?.starts,
          data.commitments.at(-1)?.start,
        ]
          .filter((s): s is string => !!s)
          .sort()[0]!,
        to,
      };
    default:
      return { from: shift(to, 1 - Number(label.split(" ")[1] || 30)), to };
  }
}
export const goalFor = (data: Data, day: string) =>
  data.commitments.find((c) => c.start <= day)?.days;
export function planned(data: Data, day: string) {
  const base = data.assignments.find((a) => !a.through && a.starts <= day);
  if (!base) return;
  const row =
    data.assignments.find(
      (a) =>
        a.through &&
        a.starts <= day &&
        a.through >= day &&
        a.seq > base.seq &&
        a.starts >= base.starts,
    ) || base;
  return data.plans[row.version]?.[
    row.positions[(new Date(day).getUTCDay() + 6) % 7]!
  ];
}
export function pct(before: number, after: number) {
  return before > 0 ? ((after - before) * 100) / before : null;
}
export function bodyFactor(k: Measure, imp: boolean) {
  return !imp || k === "fat" ? 1 : k === "weight" ? 0.45359237 : 2.54;
}
export const bodyUnit = (k: Measure, imp: boolean) =>
  k === "fat" ? "%" : k === "weight" ? (imp ? "lb" : "kg") : imp ? "in" : "cm";
export const sum = (ns: number[]) => ns.reduce((n, v) => n + v, 0);
export const mean = (ns: number[]) => (ns.length ? sum(ns) / ns.length : null);
export function group<T>(items: T[], key: (x: T) => string) {
  const result = new Map<string, T[]>();
  for (const i of items) {
    const k = key(i);
    if (!result.has(k)) result.set(k, []);
    result.get(k)!.push(i);
  }
  return result;
}
export function daily(logs: Reading[], k: Measure): Point[] {
  return [
    ...group(
      logs.filter((l) => l.reading[k] != null),
      (l) => l.time.slice(0, 10),
    ),
  ]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([day, rows]) => ({
      day,
      value: mean(rows.map((l) => l.reading[k]!))!,
    }));
}
export function average(points: Point[], rolling = false): Point[] {
  if (!rolling)
    return [...group(points, (p) => monday(p.day))].map(([day, rows]) => ({
      day,
      value: mean(rows.map((r) => r.value))!,
    }));
  let start = 0,
    total = 0;
  return points.map((p, i) => {
    total += p.value;
    while (points[start]!.day < shift(p.day, -6))
      total -= points[start++]!.value;
    return { day: p.day, value: total / (i - start + 1) };
  });
}
export const working = (kind: string) =>
  ![
    "warm-up",
    "warmup",
    "warm up",
    "cooldown",
    "cool-down",
    "cool down",
  ].includes(kind.trim().toLowerCase());
export const cardio = (e: Movement) =>
  e.metrics.some((k) => ["speed", "pace", "incline"].includes(k));
export const resistance = (e: Movement) =>
  e.metrics.includes("weight") &&
  e.metrics.includes("reps") &&
  !cardio(e) &&
  !e.metrics.some((k) =>
    ["assistance", "body", "added", "time", "distance"].includes(k),
  );
export function volume(ex: Movement, v: Values) {
  return resistance(ex) && v.weight != null && v.reps != null
    ? v.weight * v.reps
    : null;
}
export type SetRow = {
  day: string;
  id: string;
  ex: Movement;
  side: string;
  values: Values;
  kind: string;
};
export const rowKey = (r: SetRow) => [r.ex.id, r.ex.revision, r.side].join(":");
export function rows(sessions: Run[], includeWarmups = false): SetRow[] {
  return sessions.flatMap((s) =>
    s.items.flatMap((i) =>
      i.sets
        .filter((z) => includeWarmups || working(z.kind))
        .map((z) => ({ day: s.day, id: s.id, ex: i.ex, ...z })),
    ),
  );
}
export const known = (ns: (number | null | undefined)[]) =>
  ns.filter((n): n is number => n != null && Number.isFinite(n));
export const total = (ns: (number | null | undefined)[]) => {
  const values = known(ns);
  return values.length ? sum(values) : null;
};
export function calendar(data: Data, range: Period) {
  const by = group(data.sessions, (r) => r.day);
  const list = [];
  for (let day = range.from; day <= range.to; day = shift(day, 1)) {
    const plan = planned(data, day),
      runs = by.get(day) || [];
    list.push({
      day,
      plan,
      runs,
      partial: runs.some((r) => r.state === "partial"),
      complete: runs.some((r) => r.state === "completed"),
      unscheduled: runs.some((r) => r.mode !== "Scheduled"),
      future: day > data.today,
    });
  }
  return list;
}
export function report(data: Data, p: Period) {
  const days = calendar(data, p),
    sessions = days.flatMap((d) => d.runs),
    sets = rows(sessions);
  const plans = days
    .flatMap((d) => d.plan?.items || [])
    .filter((i) => working(i.block));
  const aerobic = sets.filter((s) => cardio(s.ex));
  const scheduled = days.filter((d) => d.plan?.type === "Train").length;
  const marks = data.marks.filter(
    (m) => within(m.day, p) && (m.previous == null || m.score > m.previous),
  );
  const weights = daily(data.logs, "weight").filter((x) => within(x.day, p));
  const plannedVolumes = plans.map((i) => {
    const v = volume(i.ex, i.rx);
    return v == null ? null : v * (i.rx.sets || 1) * (i.side ? 2 : 1);
  });
  return {
    days,
    sessions,
    sets,
    plans,
    scheduled,
    aerobic,
    marks,
    weights,
    weightChange:
      weights.length >= 2 ? weights.at(-1)!.value - weights[0]!.value : null,
    daysActive: days.filter((d) => d.runs.length).length,
    complete: days.filter((d) => d.complete).length,
    completed: sessions.filter((s) => s.state === "completed").length,
    duration: sum(sessions.map((s) => s.elapsed)) / 60000,
    volume: total(sets.map((z) => volume(z.ex, z.values))),
    reps: total(sets.map((z) => z.values.reps)),
    plannedVolume: total(plannedVolumes),
    plannedSets: sum(plans.map((i) => (i.rx.sets || 1) * (i.side ? 2 : 1))),
    cardioTime: total(aerobic.map((z) => z.values.time)),
    distance: total(aerobic.map((z) => z.values.distance)),
  };
}
export type Report = ReturnType<typeof report>;
export function distribution(r: Report) {
  const all = [...r.sets, ...r.plans];
  return [
    ...new Set(
      all.flatMap((x) => [...x.ex.primary_muscles, ...x.ex.secondary_muscles]),
    ),
  ]
    .map((m) => {
      const direct = r.sets.filter((x) => x.ex.primary_muscles.includes(m)),
        secondary = r.sets.filter((x) => x.ex.secondary_muscles.includes(m));
      return {
        m,
        direct: direct.length,
        secondary: secondary.length,
        days: new Set([...direct, ...secondary].map((x) => x.day)).size,
        planned: sum(
          r.plans
            .filter((x) => x.ex.primary_muscles.includes(m))
            .map((x) => (x.rx.sets || 1) * (x.side ? 2 : 1)),
        ),
      };
    })
    .sort((a, b) => b.direct - a.direct);
}
export function trend(
  sets: SetRow[],
  metric: string,
  condition?: string,
): Point[] {
  const points: Point[] = [];
  for (const [id, grouped] of group(sets, (s) => s.id)) {
    const use = grouped.filter(
      (x) => !condition || config(x, metric) === condition,
    );
    if (!use.length) continue;
    const ns = known(
      use.map(({ ex, values: v }) =>
        metric === "volume" || metric === "sessionVolume"
          ? volume(ex, v)
          : metric === "single"
            ? v.reps === 1
              ? v.weight
              : null
            : metric === "pace" && v.distance && v.time
              ? v.time / v.distance
              : v[metric],
      ),
    );
    if (metric === "sets")
      points.push({ id, day: use[0]!.day, value: use.length });
    else if (ns.length)
      points.push({
        id,
        day: use[0]!.day,
        value:
          metric === "sessionVolume"
            ? sum(ns)
            : ["pace", "assistance"].includes(metric)
              ? Math.min(...ns)
              : Math.max(...ns),
      });
  }
  return points;
}
export function config(row: SetRow, metric: string) {
  const v = row.values;
  if (metric === "reps")
    return (
      ["weight", "added", "assistance", "level"]
        .filter((k) => v[k] != null)
        .map((k) => k + " " + v[k])
        .join(", ") || "No load recorded"
    );
  if (metric === "assistance")
    return v.reps != null ? v.reps + " reps" : "Reps unknown";
  if (["pace", "speed"].includes(metric))
    return ["distance", "incline", "level"]
      .map((k) => k + " " + (v[k] ?? "—"))
      .join(", ");
  return "";
}
export const targetMatch = (g: Omit<Target, "goal">, r: SetRow) =>
  g.exercise === r.ex.id && g.version === r.ex.revision && g.limb === r.side;
