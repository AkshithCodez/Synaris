import type { Day, Movement, Entry } from "../training/model";
export type Mode = "Scheduled" | "Template" | "Freestyle" | "Repeat";
export type Session = {
  offline?: boolean;
  origin_session?: string;
  origin_revision?: number;
  id: string;
  started: string;
  local_day: string;
  zone: string;
  commitment: number | null;
  mode: Mode;
  plan_version: number | null;
  assignment: number | null;
  planned: Day;
  revision: number;
  state: string;
};
export type Values = Record<string, number>;
export type Round = {
  id: string;
  kind: string;
  side: string;
  done: boolean;
  values: Values;
};
export type Item = {
  id: string;
  origin: number | null;
  ex: Movement;
  group: string;
  notes: string;
  skipped: boolean;
  sets: Round[];
};
export type Actual = {
  name: string;
  notes: string;
  elapsed: number;
  active: number;
  items: Item[];
};
export type Mark = {
  exercise: string;
  side_name: string;
  category: string;
  score: number;
};
export type Comparison = {
  previous: Record<string, { local_day: string; notes: string; sets: Round[] }>;
  records: Mark[];
  earned: Mark[];
};
export type Detail = Comparison & { session: Session; actual: Actual | null };
export type History = {
  open: string | null;
  rows: {
    id: string;
    name: string;
    revision: number;
    elapsed: number;
    mode: Mode;
    local_day: string;
    set_count: number;
    state: string;
  }[];
};
export type Query = {
  day?: string;
  mode?: string;
  exercise?: string;
  offset?: number;
  id?: string;
  preview?: Actual;
  exercises?: string[];
};
export type Begin = {
  mode: Mode;
  name?: string;
  version?: number;
  assignment?: number;
  origin?: string;
};
export type Write = {
  id: string;
  command: string;
  base: number;
  op: "finish" | "discard" | "correct" | "delete";
  actual?: Actual;
};
export type WorkoutRPC = {
  workout_begin: {
    Args: { request: Begin & { id: string } };
    Returns: Session;
  };
  workout_write: { Args: { request: Write }; Returns: number };
  workout_read: { Args: { options: Query }; Returns: History | Detail | null };
};
export type Timer = {
  until: number | null;
  remaining: number;
  duration: number;
};
export type Live = {
  localStart?: number;
  session: Session;
  actual: Actual;
  paused: number | null;
  inactive: number;
  timer: Timer | null;
  rest: number;
  sound: boolean;
  vibrate: boolean;
  pending: Write | null;
  stamp: number;
};
export const uuid = () => crypto.randomUUID();
export function round(
  kind = "Working",
  values: Values = {},
  side = "Both",
): Round {
  return { id: uuid(), kind, side, values, done: false };
}
export function movement(
  ex: Movement,
  origin: number | null = null,
  p?: Entry & { previous?: Round[] },
): Item {
  const sets =
    p?.previous?.map((z) => round(z.kind, z.values, z.side)) ||
    Array.from({ length: (p?.rx.sets ?? 1) + (p?.rx.warmup ?? 0) }, (_, i) =>
      round(i < (p?.rx.warmup ?? 0) ? "Warm-up" : p?.block),
    );
  return {
    id: uuid(),
    ex,
    origin,
    sets,
    notes: "",
    skipped: false,
    group: p?.group || "",
  };
}
export function createLive(session: Session, actual?: Actual): Live {
  return {
    session,
    actual: actual ?? {
      name: session.planned.name,
      notes: "",
      elapsed: 0,
      active: 0,
      items: session.planned.items.map((e, i) => movement(e.ex, i, e)),
    },
    paused: null,
    inactive: 0,
    timer: null,
    rest: 90,
    sound: false,
    vibrate: false,
    pending: null,
    stamp: 0,
  };
}
export function times(l: Live, now: number) {
  if (l.session.revision || l.pending)
    return { active: l.actual.active, elapsed: l.actual.elapsed };
  const start = l.localStart ?? Date.parse(l.session.started);
  return {
    elapsed: Math.max(0, now - start),
    active: Math.max(0, (l.paused ?? now) - start - l.inactive),
  };
}
export function pause(l: Live, now: number): Live {
  return l.paused === null
    ? { ...l, paused: now }
    : {
        ...l,
        paused: null,
        inactive: l.inactive + Math.max(0, now - l.paused),
      };
}
export function timer(seconds: number, now: number): Timer {
  const duration = Math.max(0, Math.round(seconds * 1000));
  return { duration, until: now + duration, remaining: duration };
}
export function left(t: Timer, now: number) {
  return t.until === null ? t.remaining : Math.max(0, t.until - now);
}
export function adjust(
  t: Timer,
  now: number,
  action: number | "pause" | "reset",
): Timer {
  if (action === "reset") return timer(t.duration / 1000, now);
  const remaining = Math.max(
    0,
    left(t, now) + (typeof action === "number" ? action * 1000 : 0),
  );
  return {
    ...t,
    remaining,
    until: (action === "pause") !== (t.until === null) ? null : now + remaining,
  };
}
export function clock(ms: number) {
  const secs = Math.floor(Math.max(0, ms) / 1000);
  return [Math.floor(secs / 3600), Math.floor(secs / 60) % 60, secs % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}
export const cardio = (ex: Movement) =>
  ex.metrics.some((k) => ["pace", "speed", "incline"].includes(k));
export function fields(ex: Movement, imperial: boolean) {
  const mass = imperial ? "lb" : "kg",
    dist = imperial ? "mi" : "km";
  const labels: Record<string, string> = {
    weight: "Weight " + mass,
    reps: "Reps",
    added: "Added " + mass,
    assistance: "Assistance " + mass,
    time: "Duration sec",
    distance: "Distance " + dist,
    speed: "Speed " + dist + "/h",
    incline: "Incline %",
    level: "Level",
    pace: "Pace sec/" + dist,
  };
  const result: Record<string, string> = {};
  for (const k of ex.metrics) if (labels[k]) result[k] = labels[k]!;
  if (ex.metrics.includes("body"))
    Object.assign(result, {
      added: labels.added,
      assistance: labels.assistance,
    });
  if (cardio(ex) || ex.metrics.includes("distance"))
    Object.assign(result, {
      heart: "Heart rate bpm",
      intensity: "Intensity %",
    });
  result.rest = "Rest sec";
  result.rpe = "RPE";
  if (ex.metrics.includes("reps")) result.rir = "RIR";
  return result;
}
export function valid(ex: Movement, v: Values) {
  const allowed = fields(ex, false);
  if (v.assistance != null && (v.added != null || v.weight != null))
    return false;
  if (ex.metrics.includes("reps") && !v.reps) return false;
  for (const [k, n] of Object.entries(v)) {
    if (
      !Object.hasOwn(allowed, k) ||
      !Number.isFinite(n) ||
      n < (k === "incline" ? -100 : k === "rpe" ? 1 : 0) ||
      n >
        (
          {
            heart: 400,
            intensity: 100,
            rpe: 10,
            rir: 10,
            incline: 100,
          } as Values
        )[k]! ||
      n > 1000000 ||
      (["reps", "heart"].includes(k) && !Number.isInteger(n)) ||
      (["pace", "heart"].includes(k) && !n)
    )
      return false;
  }
  return ex.metrics.some(
    (k) =>
      !["body", "assistance", "added", "incline"].includes(k) &&
      (v[k] ?? 0) > 0,
  );
}
export function stats(actual: Actual) {
  const performed = actual.items.filter((i) => i.sets.some((s) => s.done));
  let reps = 0,
    volume = 0,
    time = 0,
    distance = 0,
    count = 0;
  for (const item of performed)
    for (const { done, values: v } of item.sets)
      if (done) {
        count++;
        if (item.ex.metrics.includes("reps")) reps += v.reps || 0;
        if (
          item.ex.metrics.includes("weight") &&
          item.ex.metrics.includes("reps") &&
          !cardio(item.ex) &&
          !item.ex.metrics.includes("assistance") &&
          !item.ex.metrics.includes("body") &&
          v.assistance == null
        )
          volume += (v.weight || 0) * (v.reps || 0);
        if (cardio(item.ex)) {
          time += v.time || 0;
          distance += v.distance || 0;
        }
      }
  return {
    count,
    reps,
    volume,
    time,
    distance,
    performed: performed.length,
    skipped: actual.items.filter((i) => i.skipped).length,
    muscles: [
      ...new Set(
        performed.flatMap((i) => [
          ...i.ex.primary_muscles,
          ...i.ex.secondary_muscles,
        ]),
      ),
    ],
  };
}
