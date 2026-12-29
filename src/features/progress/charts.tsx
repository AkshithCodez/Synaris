import { useState } from "react";
import {
  pct,
  type Point,
  type Data,
  type Report,
  type Period,
  type Change,
} from "./analytics";
export type Scope = {
  data: Data;
  r: Report;
  p: Period;
  imp: boolean;
  open: (id: string) => void;
  save: (c: Change) => Promise<string>;
  go: (name: string, id?: string) => void;
  exercise?: string;
};
export const fmt = (n: number | null | undefined, places = 2) =>
  n == null || !Number.isFinite(n)
    ? "—"
    : n.toLocaleString("en-US", { maximumFractionDigits: places });
export const units = (value: number | null, unit: string) =>
  value == null
    ? "—"
    : fmt(value) + " " + (unit === "days" && value === 1 ? "day" : unit);
export const signed = (n: number) => (n > 0 ? "+" + fmt(n) : fmt(n));
export function Tiles({
  items,
}: {
  items: [string, string | number, string?][];
}) {
  return (
    <div className="tiles">
      {items.map(([label, value, hint]) => (
        <div key={label}>
          <span>{label}</span>
          <strong>{value}</strong>
          {hint && <small>{hint}</small>}
        </div>
      ))}
    </div>
  );
}
export function Chart({
  title,
  points,
  unit,
  bar = false,
  open,
  measured = false,
}: {
  title: string;
  points: Point[];
  unit: string;
  bar?: boolean;
  open?: (id: string) => void;
  measured?: boolean;
}) {
  const [pick, set] = useState<number>();
  if (!points.length)
    return (
      <section className="box">
        <h3>{title}</h3>
        <p>No recorded values in this period.</p>
      </section>
    );
  const ix = pick != null && points[pick] ? pick : points.length - 1,
    selected = points[ix]!,
    first = points[0]!,
    last = points.at(-1)!;
  const low = points.reduce(
      (min, p) => Math.min(min, p.value),
      bar ? 0 : Infinity,
    ),
    high = points.reduce(
      (max, p) => Math.max(max, p.value),
      bar ? 0 : -Infinity,
    );
  const pad =
      high === low ? Math.max(1, Math.abs(high) * 0.02) : (high - low) * 0.12,
    min = bar ? low : low - pad,
    max =
      bar && unit === "days"
        ? Math.max(2, Math.ceil(high / 2) * 2)
        : high + pad;
  const start = Date.parse(first.day),
    span = Date.parse(last.day) - start;
  function x(i: number) {
    return (
      8 +
      484 *
        (bar
          ? (i + 0.5) / points.length
          : span
            ? (Date.parse(points[i]!.day) - start) / span
            : points.length > 1
              ? i / (points.length - 1)
              : 0.5)
    );
  }
  const y = (v: number) => 150 - (142 * (v - min)) / (max - min);
  const before = points.at(-2),
    change = before && !bar ? pct(before.value, last.value) : null;
  return (
    <section className="box">
      <h3>{title}</h3>
      <div className="row justify-between">
        <strong className="text-2xl">{units(selected.value, unit)}</strong>
        <span>{selected.label || selected.day}</span>
      </div>
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-2">
        <div className="flex flex-col justify-between text-xs text-muted-foreground">
          <span>{fmt(max)}</span>
          <span>{fmt((max + min) / 2)}</span>
          <span>{fmt(min)}</span>
        </div>
        <svg
          role="img"
          aria-label={
            title +
            " in " +
            unit +
            " · " +
            points.length +
            " observations. Use the slider or data table to inspect."
          }
          viewBox="0 0 500 160"
          preserveAspectRatio="none"
          className="h-40 w-full cursor-crosshair"
          onClick={(e) => {
            const b = e.currentTarget.getBoundingClientRect(),
              target = (500 * (e.clientX - b.left)) / b.width;
            set(
              points.reduce(
                (best, _, j) =>
                  Math.abs(x(j) - target) < Math.abs(x(best) - target)
                    ? j
                    : best,
                0,
              ),
            );
          }}
        >
          {[8, 79, 150].map((v) => (
            <path
              key={v}
              d={"M0 " + v + "H500"}
              stroke="#464257"
              strokeDasharray="5 5"
            />
          ))}
          {bar ? (
            points.map((p, i) => (
              <rect
                key={i}
                x={x(i) - 165 / points.length}
                width={330 / points.length}
                height={Math.abs(y(0) - y(p.value))}
                y={Math.min(y(0), y(p.value))}
                rx="3"
                fill={i === ix ? "#57dfc9" : "#9865ff"}
              />
            ))
          ) : (
            <>
              <polyline
                points={points.map((v, i) => x(i) + "," + y(v.value)).join(" ")}
                stroke="#b38aff"
                strokeWidth="3"
                fill="none"
                vectorEffect="non-scaling-stroke"
              />
              {points.length < 120 &&
                points.map((v, i) => (
                  <circle
                    key={i}
                    cx={x(i)}
                    cy={y(v.value)}
                    r="4"
                    fill="#b38aff"
                  />
                ))}
              <path
                d={"M" + x(ix) + " 6V154"}
                stroke="#66ebce"
                strokeDasharray="4 4"
              />
              <circle cx={x(ix)} cy={y(selected.value)} r="6" fill="#57dfc9" />
            </>
          )}
        </svg>
      </div>
      <div className="row justify-between text-xs text-muted-foreground">
        <span>{first.day}</span>
        <span>{unit}</span>
        <span>{last.day}</span>
      </div>
      {points.length > 1 ? (
        <>
          <input
            type="range"
            aria-label={"Inspect " + title}
            min={0}
            max={points.length - 1}
            value={ix}
            aria-valuetext={selected.day + " " + units(selected.value, unit)}
            onChange={(e) => set(+e.target.value)}
          />
          {bar && unit === "days" ? (
            <p>
              Weeks start Monday. Bars count only days in the selected range
              through today.
            </p>
          ) : (
            <p>
              Latest {units(last.value, unit)} · Previous{" "}
              {units(before!.value, unit)}
              {change != null && " · " + signed(change) + "%"}
            </p>
          )}
        </>
      ) : (
        <p>One observation. A trend needs at least two.</p>
      )}
      {measured && (
        <p>
          Points represent recorded days only. No values are filled between
          them.
        </p>
      )}
      {open && selected.id && (
        <button onClick={() => open(selected.id!)}>Inspect workout</button>
      )}
      <details>
        <summary>Data table · {points.length}</summary>
        <div className="scroll" tabIndex={0}>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>{unit}</th>
              </tr>
            </thead>
            <tbody>
              {points.map((p, i) => (
                <tr key={i}>
                  <td>
                    {open && p.id ? (
                      <button onClick={() => open(p.id!)}>{p.day}</button>
                    ) : (
                      p.day
                    )}
                  </td>
                  <td>{fmt(p.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
