import { useState } from "react";
import { Dialog } from "../training/parts";
import {
  average,
  daily,
  within,
  measures,
  bodyUnit,
  bodyFactor,
  type Reading,
  type Measure,
} from "./analytics";
import { Chart, Tiles, fmt, signed, type Scope } from "./charts";
const keys = Object.keys(measures) as Measure[];
export function Body({ scope: s }: { scope: Scope }) {
  const { data: d, imp, p } = s,
    [editing, edit] = useState<Reading | null>(),
    [metric, metricSet] = useState<Measure>("weight"),
    [option, optionSet] = useState("Daily"),
    [error, warn] = useState(""),
    [busy, wait] = useState(false);
  const unit = bodyUnit(metric, imp),
    factor = bodyFactor(metric, imp),
    series = daily(d.logs, metric),
    values = series.filter((r) => within(r.day, p)),
    last = values.at(-1),
    first = values[0];
  const displayed =
    option === "Daily"
      ? values
      : option === "Weekly"
        ? average(values)
        : average(series, true).filter((x) => within(x.day, p));
  const logs = d.logs.filter((l) => within(l.time.slice(0, 10), p));
  const scale = (k: Measure, v: number) =>
    Number((v / bodyFactor(k, imp)).toFixed(2));
  async function submit(form: FormData) {
    const reading: Reading["reading"] = {};
    for (const k of keys) {
      const value = String(form.get(k) || "");
      if (value) {
        const original = editing?.reading[k];
        reading[k] =
          original != null && scale(k, original) === Number(value)
            ? original
            : Math.round(Number(value) * bodyFactor(k, imp) * 100) / 100;
      }
    }
    if (!Object.keys(reading).length) {
      warn("Enter at least one measurement.");
      return;
    }
    wait(true);
    const problem = await s.save({
      op: "measure",
      time: String(form.get("time")),
      notes: String(form.get("notes")),
      reading,
      id: editing?.id,
      revision: editing?.revision,
    });
    warn(problem);
    wait(false);
    if (!problem) edit(undefined);
  }
  return (
    <>
      <div className="row justify-between">
        <h2>Body measurements</h2>
        <button
          className="primary"
          onClick={() => {
            warn("");
            edit(null);
          }}
        >
          Log measurement
        </button>
      </div>
      <div className="two">
        <label>
          Measurement
          <select
            value={metric}
            onChange={(e) => metricSet(e.target.value as Measure)}
          >
            {keys.map((k) => (
              <option key={k} value={k}>
                {measures[k]}
              </option>
            ))}
          </select>
        </label>
        <label>
          View
          <select value={option} onChange={(e) => optionSet(e.target.value)}>
            <option value="Daily">Daily mean</option>
            <option value="Weekly">Weekly average</option>
            <option value="Rolling">7-day moving average</option>
          </select>
        </label>
      </div>
      <Tiles
        items={[
          [
            "Latest daily mean",
            last ? fmt(last.value / factor) + " " + unit : "—",
          ],
          [
            "Change",
            first && last && values.length > 1
              ? signed((last.value - first.value) / factor) + " " + unit
              : "—",
          ],
          ["Recorded days", values.length],
        ]}
      />
      <Chart
        key={metric + option}
        title={measures[metric] + " · " + option}
        points={displayed.map((x) => ({ ...x, value: x.value / factor }))}
        unit={unit}
        measured
      />
      <p>
        Multiple entries on a day share one daily mean. Weeks start Monday.
        Moving averages include available days in the trailing seven days.
      </p>
      <section className="box">
        <h3>Latest readings · all dates</h3>
        <div className="two">
          {keys.map((k) => {
            const log = d.logs.find((l) => l.reading[k] != null);
            return (
              log && (
                <button key={k} onClick={() => metricSet(k)}>
                  {measures[k]} · {scale(k, log.reading[k]!)} {bodyUnit(k, imp)}{" "}
                  · {log.time.slice(0, 10)}
                </button>
              )
            );
          })}
        </div>
      </section>
      <h3>History · {d.zone}</h3>
      {editing === undefined && error && <p role="alert">{error}</p>}
      {!logs.length && <p>No measurements for these dates.</p>}
      {logs.map((l) => (
        <article className="box" key={l.id}>
          <strong>
            {l.time.replace("T", " ")} · {l.source}
          </strong>
          <p>
            {keys
              .filter((k) => l.reading[k] != null)
              .map(
                (k) =>
                  measures[k] +
                  " " +
                  scale(k, l.reading[k]!) +
                  " " +
                  bodyUnit(k, imp),
              )
              .join(" · ")}
          </p>
          {l.notes && <p>{l.notes}</p>}
          <div className="row">
            <button
              onClick={() => {
                warn("");
                edit(l);
              }}
            >
              Edit
            </button>
            <button
              disabled={busy}
              onClick={async () => {
                if (
                  !confirm(
                    "Delete this measurement permanently? If this is the only weight, the required profile weight remains.",
                  )
                )
                  return;
                wait(true);
                warn(
                  await s.save({
                    op: "delete",
                    id: l.id,
                    revision: l.revision,
                  }),
                );
                wait(false);
              }}
            >
              Delete
            </button>
          </div>
        </article>
      ))}
      {editing !== undefined && (
        <Dialog
          title={editing ? "Edit reading" : "Log measurement"}
          close={() => {
            if (!busy) {
              edit(undefined);
              warn("");
            }
          }}
        >
          <form
            className="grid min-w-0 gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              void submit(new FormData(e.currentTarget));
            }}
          >
            <label>
              Measured at · {d.zone}
              <input
                type="datetime-local"
                name="time"
                required
                step="1"
                defaultValue={
                  editing?.time ||
                  new Intl.DateTimeFormat("sv-SE", {
                    timeZone: d.zone,
                    dateStyle: "short",
                    timeStyle: "medium",
                  })
                    .format(new Date())
                    .replace(" ", "T")
                }
              />
            </label>
            <div className="two">
              {keys.map((k) => (
                <label key={k}>
                  {measures[k]} ({bodyUnit(k, imp)})
                  <input
                    name={k}
                    type="number"
                    min="0"
                    step="0.01"
                    inputMode="decimal"
                    defaultValue={
                      editing?.reading[k] != null
                        ? scale(k, editing.reading[k]!)
                        : ""
                    }
                  />
                </label>
              ))}
            </div>
            <label>
              Measurement notes
              <textarea
                name="notes"
                maxLength={1000}
                defaultValue={editing?.notes}
              />
            </label>
            <p>
              Private to you. The latest weight updates your fitness profile.
              Body fat is self-reported.
            </p>
            {error && <p role="alert">{error}</p>}
            <button className="primary" disabled={busy}>
              Save reading
            </button>
          </form>
        </Dialog>
      )}
    </>
  );
}
