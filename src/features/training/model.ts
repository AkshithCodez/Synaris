import type { Detail } from "../exercises/model";
export type Movement = Pick<
  Detail,
  | "id"
  | "revision"
  | "name"
  | "primary_muscles"
  | "secondary_muscles"
  | "metrics"
  | "equipment"
  | "laterality"
  | "difficulty"
>;
export type Entry = {
  ex: Movement;
  rx: Record<string, number>;
  block: string;
  group: string;
  optional: boolean;
  side: boolean;
  notes: string;
};
export type Day = {
  name: string;
  type: "Rest" | "Train" | "Recovery";
  items: Entry[];
};
export type Draft = {
  entity?: string;
  name: string;
  kind: "workout" | "plan";
  days: Day[];
};
export type Saved = Required<Omit<Draft, "days">> & { seq: number };
export type Event = {
  seq: number;
  version: number;
  name: string;
  action: string;
  starts: string | null;
  through: string | null;
  recorded_at: string;
  positions: number[] | null;
};
export type State = {
  today: string;
  monday: string;
  commitment: number | null;
  base: number;
  saved: Saved[];
  history: Event[];
  week: {
    date: string;
    name: string | null;
    entity: string | null;
    day: Day | null;
    version: number | null;
    assignment: number | null;
    source: number | null;
  }[];
};
export type Mutation =
  | ({ op: "save" } & Draft)
  | { op: "archive"; entity: string }
  | { op: "activate"; entity: string; starts: string }
  | { op: "temporary"; starts: string; positions: number[] };
export type TrainingRPC = {
  training_read: {
    Args: {
      options: {
        week?: string;
        offset?: number;
        templates?: boolean;
        version?: number;
      };
    };
    Returns: State | Draft | { templates: Saved[] } | null;
  };
  training_write: {
    Args: { payload: Mutation & { base: number } };
    Returns: number;
  };
  training_movements: { Args: { ids: string[] }; Returns: Movement[] };
};
export const weekdays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
export const rest = (): Day => ({ name: "Rest", type: "Rest", items: [] });
export const blank = (): Draft => ({
  kind: "plan",
  name: "My weekly plan",
  days: Array.from({ length: 7 }, rest),
});
export const shift = (date: string, n: number) =>
  new Date(Date.parse(date) + n * 86400000).toISOString().slice(0, 10);
export function entry(ex: Movement): Entry {
  const rx: Entry["rx"] = {
    sets: ex.metrics.includes("reps") ? 3 : 1,
    rest: 60,
  };
  if (ex.metrics.includes("reps")) rx.reps = 8;
  if (ex.metrics.includes("time"))
    rx.time =
      ex.metrics.includes("pace") || ex.metrics.includes("speed") ? 600 : 30;
  else if (ex.metrics.includes("distance")) rx.distance = 1;
  return {
    ex,
    rx,
    block: "Working",
    group: "",
    notes: "",
    side: ex.laterality === "one",
    optional: false,
  };
}
export function summary(days: Day[]) {
  const items = days.flatMap((d) => d.items),
    count = (type: string) => days.filter((d) => d.type === type).length;
  let sets = 0,
    seconds = 0;
  for (const { rx, side, block } of items) {
    const rounds = rx.sets || 1,
      total = rounds + (rx.warmup || 0);
    if (!["Warm-up", "Cooldown"].includes(block)) sets += rounds;
    seconds +=
      total *
        (rx.time ||
          (rx.reps
            ? rx.reps * 3
            : (rx.distance || 0) * (rx.pace || 3600 / (rx.speed || 5)) || 30)) *
        (side ? 2 : 1) +
      (total - 1) * (rx.rest || 0);
  }
  return {
    sets,
    minutes: Math.ceil(seconds / 60),
    training: count("Train"),
    rest: count("Rest"),
    recovery: count("Recovery"),
    count: items.length,
    muscles: [...new Set(items.flatMap((i) => i.ex.primary_muscles))],
    secondary: [...new Set(items.flatMap((i) => i.ex.secondary_muscles))],
    gear: [...new Set(items.flatMap((i) => i.ex.equipment))],
  };
}
export function scale(key: string, imperial: boolean) {
  if (!imperial) return 1;
  if (["weight", "added", "assistance"].includes(key)) return 0.45359237;
  if (["speed", "distance"].includes(key)) return 1.609344;
  if (key === "pace") return 1 / 1.609344;
  return 1;
}
export function relocate<T>(list: T[], from: number, to: number) {
  const copy = list.slice();
  if (from >= 0 && to >= 0 && to < list.length && from < list.length)
    copy.splice(to, 0, ...copy.splice(from, 1));
  return copy;
}
export function exchange<T>(
  list: T[],
  from: number,
  to: number,
  duplicate = false,
) {
  const copy = list.slice();
  copy[to] = list[from]!;
  if (!duplicate) copy[from] = list[to]!;
  return copy;
}
