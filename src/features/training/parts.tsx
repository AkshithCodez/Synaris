import { useEffect, useRef, type ReactNode } from "react";
import { terms } from "../exercises/model";
import { summary, type Day, type Movement } from "./model";
import type { Profile } from "../profile/model";
export type Fitness = Pick<
  NonNullable<Profile["fitness"]>,
  | "experience"
  | "duration_min"
  | "units"
  | "zone"
  | "equipment"
  | "injuries"
  | "exercise_restrictions"
>;
export function Dialog({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="planner"
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <header className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-border bg-card px-4 py-3">
        <h2>{title}</h2>
        <button onClick={close}>Close</button>
      </header>
      <div className="grid min-w-0 gap-4 p-4 sm:p-6">{children}</div>
    </dialog>
  );
}
export function caution(
  ex: Pick<Movement, "difficulty" | "equipment">,
  f: Fitness,
) {
  const missing = ex.equipment.filter(
    (k) =>
      k !== "bw" &&
      !f.equipment.includes(k === "cable" ? "Cable" : terms.equipment[k]),
  );
  return [
    missing.length
      ? "Check availability of " +
        missing.map((k) => terms.equipment[k]).join(", ")
      : "",
    ["Beginner", "Intermediate", "Advanced"].indexOf(f.experience) <
    ["easy", "mid", "hard"].indexOf(ex.difficulty)
      ? "Above profile level"
      : "",
  ]
    .filter(Boolean)
    .join(" · ");
}
export function Guidance({ fitness: f }: { fitness: Fitness }) {
  return (
    <div className="text-sm text-muted-foreground">
      <p>
        {f.experience} · {f.duration_min} min preference ·{" "}
        {f.equipment.join(", ")}
      </p>
      {Boolean(f.injuries || f.exercise_restrictions) && (
        <p className="warning">
          Review each movement against your declared restrictions before
          planning. Automatic alternatives are off.
        </p>
      )}
    </div>
  );
}
export function Stats({ days, goal }: { days: Day[]; goal?: number | null }) {
  const s = summary(days);
  return (
    <section className="grid gap-3" aria-label="Planned totals">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          [s.training, "Training days"],
          ["~" + s.minutes + " min", "Estimated"],
          [s.count, "Exercises"],
          [s.sets, "Working sets"],
        ].map(([v, label]) => (
          <div key={label} className="rounded-xl bg-secondary p-3">
            <strong className="block text-xl">{v}</strong>
            <span className="text-sm text-muted-foreground">{label}</span>
          </div>
        ))}
      </div>
      <p className="text-sm">
        {s.rest} rest · {s.recovery} recovery
        {goal != null && " · " + goal + " committed"}
      </p>
      {goal != null && goal !== s.training && (
        <p className="warning">
          Planned training differs from your commitment. Saving keeps your
          commitment unchanged.
        </p>
      )}
      {goal === 7 && (
        <p className="warning">
          Seven committed days can include qualifying active recovery. Vary
          intensity and allow rest.
        </p>
      )}
      <div className="grid gap-1 text-sm text-muted-foreground">
        <p>
          Primary · {s.muscles.map((k) => terms.muscles[k]).join(", ") || "—"}
        </p>
        <p>
          Secondary ·{" "}
          {s.secondary.map((k) => terms.muscles[k]).join(", ") || "—"}
        </p>
        <p>
          Equipment · {s.gear.map((k) => terms.equipment[k]).join(", ") || "—"}
        </p>
      </div>
    </section>
  );
}
