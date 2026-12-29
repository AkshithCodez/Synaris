import type { Detail as Definition } from "../exercises/model";
import type { State, Saved, Day } from "../training/model";
import type { Fitness } from "../training/parts";
import type { Data, Change } from "../progress/analytics";
import type { History, Detail, Session, Write, Begin } from "../workouts/model";

export type Recovery = {
  id: string;
  day: string;
  revision: number;
  answers: Record<string, number>;
  notes: string;
};
export type Basic = { owner: string; zone: string; recovery: Recovery[] };
export type Snapshot = Basic & {
  fitness: Fitness;
  schedule: State;
  nextWeek: State["week"];
  history: History;
  progress: Data;
  details: Record<string, Detail>;
  templates: (Saved & { day: Day })[];
  catalog: (Definition & { recent: boolean })[];
};
export type BodyChange = Extract<Change, { op: "measure" | "delete" }> & {
  zone: string;
};
export type Packet = {
  id: string;
  owner: string;
  entity: string;
  schema: 1;
  base: number;
  created: number;
  depends: string[];
} & (
  | { kind: "workout"; payload: Write; start?: Session }
  | { kind: "measurement"; payload: BodyChange }
  | {
      kind: "recovery";
      payload: Omit<Recovery, "id" | "revision"> & { op: "save" | "delete" };
    }
);
export type Job = {
  packet: Packet;
  state: "pending" | "sending" | "retry" | "auth" | "conflict" | "failed";
  attempts: number;
  after: number;
  error?: string;
};
export type DeviceRPC = {
  device_read: { Args: { full_cache: boolean }; Returns: Basic | Snapshot };
  device_apply: { Args: { packet: Packet }; Returns: boolean };
};
export const today = (zone: string) =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: zone }).format(new Date());
export function currentSchedule(c: Snapshot) {
  const date = today(c.zone);
  return {
    ...c.schedule,
    today: date,
    week: [...c.schedule.week, ...c.nextWeek],
    commitment:
      c.progress.commitments.find((x) => x.start <= date)?.days ?? null,
  };
}
export function localSession(c: Snapshot, o: Begin, id: string): Session {
  const schedule = currentSchedule(c),
    slot = schedule.week.find((x) => x.date === schedule.today);
  const source = o.origin ? c.details[o.origin] : undefined;
  let planned: Day | undefined;
  if (o.mode === "Freestyle")
    planned = { name: "Freestyle", type: "Train", items: [] };
  if (
    o.mode === "Scheduled" &&
    slot?.assignment === o.assignment &&
    slot?.day?.type !== "Rest"
  )
    planned = slot?.day ?? undefined;
  if (o.mode === "Template")
    planned = c.templates.find((t) => t.seq === o.version)?.day;
  if (o.mode === "Repeat" && source?.actual) {
    planned = {
      name: source.actual.name,
      type: source.session.planned.type,
      items: source.actual.items.flatMap((i) => {
        const previous = i.sets.filter((z) => z.done);
        return previous.length
          ? [
              {
                ex: i.ex,
                block: previous[0]!.kind,
                group: i.group,
                optional: false,
                side: i.ex.laterality === "one",
                notes: i.notes,
                rx: { sets: previous.length, ...previous[0]!.values },
                previous,
              },
            ]
          : [];
      }),
    };
  }
  if (!planned || planned.items.some((i) => !i.ex?.metrics))
    throw Error("Missing source");
  return {
    id,
    mode: o.mode,
    started: new Date().toISOString(),
    zone: c.zone,
    local_day: schedule.today,
    commitment: schedule.commitment,
    revision: 0,
    state: "active",
    offline: true,
    planned,
    assignment: o.assignment ?? null,
    plan_version: o.mode === "Scheduled" ? slot!.version : (o.version ?? null),
    origin_session: o.origin,
    origin_revision: source?.session.revision,
  };
}
export function outcome(
  code: number,
  attempts: number,
): Pick<Job, "state" | "after" | "error"> {
  if (code === 401 || code === 403)
    return {
      state: "auth",
      after: 0,
      error: "Sign in to the original account to continue.",
    };
  if (code === 409)
    return {
      state: "conflict",
      after: 0,
      error: "The server record or source changed. Review both copies.",
    };
  if (code === 422 || code === 413 || code === 400)
    return {
      state: "failed",
      after: 0,
      error:
        "Rejected. Check dates, limits and archived exercises. Export before discarding.",
    };
  if (attempts >= 5)
    return {
      state: "failed",
      after: 0,
      error: "Retries paused. Check the connection and retry manually.",
    };
  return {
    state: "retry",
    after: Date.now() + 2000 * 2 ** (attempts - 1),
    error: "Connection interrupted. Retry scheduled.",
  };
}
export function eligible(j: Job, all: Job[], manual: boolean) {
  return (
    !j.packet.depends.some((id) => all.some((x) => x.packet.id === id)) &&
    (j.state === "pending" ||
      j.state === "sending" ||
      j.state === "auth" ||
      (j.state === "retry" && (manual || j.after <= Date.now())) ||
      (manual && j.state === "failed"))
  );
}
