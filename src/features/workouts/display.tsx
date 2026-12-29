import { terms } from "../exercises/model";
import { scale } from "../training/model";
import { targets } from "../training/prescription";
import {
  clock,
  fields,
  stats,
  type Round,
  type Actual,
  type Session,
  type Mark,
  type Item,
} from "./model";
const amount = (value: number) => Number(value.toFixed(3));
export function describe(s: Round, item: Item, imperial: boolean) {
  const labels = fields(item.ex, imperial);
  return [
    s.kind,
    s.side === "Both" ? "" : s.side,
    ...Object.entries(s.values)
      .filter(([k]) => labels[k])
      .map(([k, v]) => labels[k] + " " + amount(v / scale(k, imperial))),
  ]
    .filter(Boolean)
    .join(" · ");
}
export function Marks({
  marks,
  imperial,
}: {
  marks: Mark[];
  imperial: boolean;
}) {
  return (
    <ul className="grid gap-1 text-sm text-accent">
      {marks.map((m) => {
        let label = m.category,
          value = Math.abs(m.score);
        if (imperial) {
          if (label.startsWith("Pace")) {
            value /= scale("pace", true);
            label = label
              .replace("sec/km", "sec/mi")
              .replace(
                /([0-9.]+) km/,
                (_, n) => amount(Number(n) / scale("distance", true)) + " mi",
              );
          } else if (label.startsWith("Reps at"))
            label = label.replace(
              /([0-9.]+) kg/,
              (_, n) => amount(Number(n) / scale("weight", true)) + " lb",
            );
          else if (label.includes("kg")) {
            value /= scale("weight", true);
            label = label.replace("kg", "lb");
          } else if (label.includes("km")) {
            value /= scale("distance", true);
            label = label.replace("km", "mi");
          }
        }
        return (
          <li key={m.side_name + label}>
            {label} · {amount(value)}{" "}
            {m.side_name === "Both" ? "" : m.side_name}
          </li>
        );
      })}
    </ul>
  );
}
export function Summary({
  session: s,
  actual: a,
  earned,
  imperial,
}: {
  session: Session;
  actual: Actual;
  earned?: Mark[];
  imperial: boolean;
}) {
  const v = stats(a);
  return (
    <div className="grid min-w-0 gap-4">
      <div>
        <p className="text-sm text-accent">
          {s.local_day} · {s.mode} · {s.zone}
        </p>
        <h2>{a.name}</h2>
      </div>
      <section className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          ["Elapsed", clock(a.elapsed)],
          ["Active", clock(a.active)],
          ["Exercises", v.performed],
          ["Completed sets", v.count],
          ["Skipped", v.skipped],
          ["Repetitions", v.reps],
          ...(v.volume
            ? [
                [
                  "Resistance volume",
                  amount(v.volume / scale("weight", imperial)) +
                    (imperial ? " lb·reps" : " kg·reps"),
                ],
              ]
            : []),
          ...(v.time ? [["Cardio time", clock(v.time * 1000)]] : []),
          ...(v.distance
            ? [
                [
                  "Cardio distance",
                  amount(v.distance / scale("distance", imperial)) +
                    (imperial ? " mi" : " km"),
                ],
              ]
            : []),
        ].map(([k, n]) => (
          <div className="rounded-xl bg-secondary p-3" key={k}>
            <p className="text-xs text-muted-foreground">{k}</p>
            <strong className="text-lg">{n}</strong>
          </div>
        ))}
      </section>
      {a.notes && <p>{a.notes}</p>}
      <p className="text-sm text-muted-foreground">
        Muscles trained ·{" "}
        {v.muscles.map((k) => terms.muscles[k]).join(", ") || "—"}
      </p>
      <h3>Personal records</h3>
      {earned === undefined ? (
        <p>Record comparison needs a connection.</p>
      ) : earned.length ? (
        <>
          <p className="text-sm text-muted-foreground">
            Includes first recorded results. Estimated 1RM is a calculation, not
            a lifting target.
          </p>
          {[...new Set(earned.map((m) => m.exercise))].map((id) => (
            <div key={id}>
              <strong>{a.items.find((i) => i.ex.id === id)?.ex.name}</strong>
              <Marks
                marks={earned.filter((m) => m.exercise === id)}
                imperial={imperial}
              />
            </div>
          ))}
        </>
      ) : (
        <p>No new records.</p>
      )}
      <h3>Planned and performed</h3>
      {a.items.map((item) => {
        const p = item.origin === null ? null : s.planned.items[item.origin];
        return (
          <div className="panel" key={item.id}>
            <strong>
              {item.ex.name} {item.group}
            </strong>
            <p className="text-sm text-muted-foreground">
              {p
                ? "Planned · " + p.ex.name + " · " + targets(p, imperial)
                : "Added during workout"}
            </p>
            {item.skipped ? (
              <p>Skipped</p>
            ) : item.sets.some((z) => z.done) ? (
              item.sets.map(
                (z, i) =>
                  z.done && (
                    <p key={z.id}>
                      {i + 1}. {describe(z, item, imperial)}
                    </p>
                  ),
              )
            ) : (
              <p>No sets completed</p>
            )}
            {item.notes && <p>{item.notes}</p>}
          </div>
        );
      })}
      {s.planned.items.map(
        (p, i) =>
          !a.items.some((x) => x.origin === i) && (
            <p key={i}>{p.ex.name} · Removed from session</p>
          ),
      )}
    </div>
  );
}
