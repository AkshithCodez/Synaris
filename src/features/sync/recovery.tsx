import { useState } from "react";
import { today, type Recovery, type Basic, type Packet } from "./model";
import { Chart } from "../progress/charts";
const labels = {
  sleep: "Sleep hours",
  quality: "Sleep quality",
  energy: "Energy",
  soreness: "Muscle soreness",
  fatigue: "General fatigue",
  stress: "Stress",
  readiness: "Readiness to train",
};
const keys = Object.entries(labels);
export function RecoveryPanel({
  data,
  submit,
}: {
  data: Basic;
  submit: (p: Packet) => Promise<void>;
}) {
  const [date, setDate] = useState(today(data.zone)),
    [metric, pick] = useState("sleep"),
    [busy, wait] = useState(false),
    [message, say] = useState("");
  const entry = data.recovery.find((x) => x.day === date);
  async function save(form?: FormData) {
    if (!form && !confirm("Delete this private check-in?")) return;
    const answers: Recovery["answers"] = {};
    for (const [key] of keys) {
      const n = form?.get(key);
      if (n) answers[key] = Number(n);
    }
    const notes = String(form?.get("notes") ?? "").trim();
    if (form && !notes && !Object.keys(answers).length) {
      say("Add a rating or a note.");
      return;
    }
    wait(true);
    try {
      await submit({
        kind: "recovery",
        owner: data.owner,
        entity: entry?.id ?? crypto.randomUUID(),
        schema: 1,
        id: crypto.randomUUID(),
        depends: [],
        created: Date.now(),
        base: entry?.revision ?? 0,
        payload: { day: date, answers, notes, op: form ? "save" : "delete" },
      });
      say("Check sync status for confirmation.");
    } catch {
      say("Check pending entries and available storage before trying again.");
    } finally {
      wait(false);
    }
  }
  return (
    <section className="analytics">
      <div className="hero">
        <div>
          <span className="eyebrow">Private · optional</span>
          <h2>Daily check-in</h2>
          <p>
            Record how you feel. There’s no score or attendance credit. Rest if
            you feel ill, injured or too tired to train.
          </p>
        </div>
        <label>
          Check-in date
          <input
            type="date"
            required
            min="1900-01-01"
            max={today(data.zone)}
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              say("");
            }}
          />
        </label>
      </div>
      <form
        className="box"
        key={date + "-" + entry?.revision}
        onSubmit={(e) => {
          e.preventDefault();
          void save(new FormData(e.currentTarget));
        }}
      >
        <h3>{entry ? "Edit check-in" : "How do you feel?"}</h3>
        <p>Use 1 for very low and 5 for very high. Leave anything blank.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {keys.map(([key, label]) => (
            <label key={key}>
              {label}
              {key === "sleep" ? (
                <input
                  name={key}
                  type="number"
                  inputMode="decimal"
                  min="0"
                  max="24"
                  step="0.1"
                  defaultValue={entry?.answers[key]}
                />
              ) : (
                <select name={key} defaultValue={entry?.answers[key] ?? ""}>
                  <option value="">Skip</option>
                  {[1, 2, 3, 4, 5].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              )}
            </label>
          ))}
        </div>
        <label>
          Check-in notes
          <textarea name="notes" maxLength={1000} defaultValue={entry?.notes} />
        </label>
        <div className="row">
          <button
            disabled={busy || !date || date > today(data.zone)}
            className="primary"
          >
            Save check-in
          </button>
          {entry && (
            <button type="button" disabled={busy} onClick={() => save()}>
              Delete check-in
            </button>
          )}
        </div>
        {message && <p role="status">{message}</p>}
      </form>
      <label>
        Trend
        <select value={metric} onChange={(e) => pick(e.target.value)}>
          {keys.map(([k, l]) => (
            <option key={k} value={k}>
              {l}
            </option>
          ))}
        </select>
      </label>
      <Chart
        title="Reported values"
        unit={metric === "sleep" ? "hours" : "/ 5"}
        points={data.recovery
          .flatMap((x) =>
            x.answers[metric] != null
              ? [{ day: x.day, value: x.answers[metric] }]
              : [],
          )
          .reverse()}
      />
      <h3>Confirmed history</h3>
      {data.recovery.map((x) => (
        <button
          key={x.id}
          onClick={() => {
            setDate(x.day);
            say("");
            document.querySelector("dialog")?.scrollTo(0, 0);
          }}
        >
          {x.day} ·{" "}
          {keys
            .filter(([k]) => x.answers[k] != null)
            .map(([k, l]) => l + " " + x.answers[k])
            .join(" · ") || "Notes"}
        </button>
      ))}
    </section>
  );
}
