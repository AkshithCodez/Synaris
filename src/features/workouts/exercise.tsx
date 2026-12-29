import { snapshot } from "../sync/queue";
import { useState } from "react";
import { Plus, Check, Undo2 } from "lucide-react";
import { scale } from "../training/model";
import { targets } from "../training/prescription";
import { preview } from "../training/actions";
import { Demonstration } from "../exercises/media";
import type { Detail } from "../exercises/model";
import {
  round,
  fields,
  valid,
  type Item,
  type Round,
  type Live,
  type Comparison,
} from "./model";
import { Marks, describe } from "./display";
function Instructions({ id, owner }: { id: string; owner: string }) {
  const [info, show] = useState<Detail | null>(),
    [loading, wait] = useState(false);
  return (
    <details
      onToggle={(e) => {
        if (e.currentTarget.open && !info && !loading) {
          wait(true);
          (navigator.onLine
            ? preview(owner, id)
            : snapshot(owner).then((c) => ({
                detail: c?.data.catalog.find((x) => x.id === id) ?? null,
              }))
          )
            .then((r) => show(r.detail))
            .catch(() => show(null))
            .finally(() => wait(false));
        }
      }}
    >
      <summary className="cursor-pointer py-3 text-accent">
        Instructions and demonstration
      </summary>
      {info ? (
        <>
          <Demonstration media={info.media} />
          <ol className="list-decimal p-5">
            {info.steps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
          <p>{info.safety}</p>
        </>
      ) : (
        <p>
          {loading
            ? "Loading…"
            : "Preview unavailable. Reconnect or check the library."}
        </p>
      )}
    </details>
  );
}
const kinds = [
  "Working",
  "Warm-up",
  "Drop set",
  "Superset",
  "Circuit",
  "Cooldown",
  "Group",
  "Timed",
];
export function Exercise({
  item,
  l,
  owner,
  previous,
  imperial,
  change,
  replace,
  remove,
  up,
  down,
}: {
  item: Item;
  l: Live;
  owner: string;
  previous?: Comparison;
  imperial: boolean;
  change: (x: Item, rest?: number) => void;
  replace: () => void;
  remove: () => void;
  up?: () => void;
  down?: () => void;
}) {
  const [error, issue] = useState(""),
    [serial, reset] = useState(0);
  const p = item.origin === null ? null : l.session.planned.items[item.origin],
    old = previous?.previous[item.ex.id];
  const best = previous?.records.filter((m) => m.exercise === item.ex.id);
  const labels = fields(item.ex, imperial),
    timed =
      item.ex.metrics.includes("time") && !item.ex.metrics.includes("reps");
  const hasDone = item.sets.some((z) => z.done);
  function edit(z: Round, rest?: number) {
    issue("");
    change(
      { ...item, sets: item.sets.map((s) => (s.id === z.id ? z : s)) },
      rest,
    );
  }
  function add(z: Round) {
    change({ ...item, sets: [...item.sets, z] });
  }
  return (
    <section className="grid min-w-0 gap-3">
      <div>
        <h2>{item.ex.name}</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {p
            ? "Planned · " +
              p.ex.name +
              " · " +
              p.block +
              " " +
              p.group +
              " · " +
              targets(p, imperial) +
              (p.side ? " · Per side" : "") +
              (p.optional ? " · Optional" : "")
            : "Added during session"}
        </p>
        {p?.notes && <p>{p.notes}</p>}
      </div>
      <div className="row">
        <button disabled={hasDone} onClick={replace}>
          Replace
        </button>
        <button
          disabled={hasDone}
          onClick={() => change({ ...item, skipped: !item.skipped })}
        >
          {item.skipped ? "Restore exercise" : "Skip exercise"}
        </button>
        <button onClick={remove}>Remove</button>
        {up && <button onClick={up}>Move up</button>}
        {down && <button onClick={down}>Move down</button>}
      </div>
      {hasDone && (
        <p className="text-xs text-muted-foreground">
          Undo completed sets to replace or skip this movement.
        </p>
      )}
      <Instructions owner={owner} id={item.ex.id} />
      {old ? (
        <div className="grid gap-2 rounded-xl bg-secondary p-3 text-sm">
          <strong>Previous · {old.local_day}</strong>
          {old.sets.map((s, i) => (
            <p key={s.id}>
              {i + 1}. {describe(s, item, imperial)}
            </p>
          ))}
          {old.notes && <p>{old.notes}</p>}
          {best?.length ? (
            <details>
              <summary className="cursor-pointer py-2">Previous bests</summary>
              <Marks marks={best} imperial={imperial} />
            </details>
          ) : null}
          <button
            disabled={item.skipped || hasDone}
            onClick={() => {
              if (
                item.sets.some((z) =>
                  Object.keys(z.values).some((k) => k !== "rest"),
                ) &&
                !confirm("Replace unfinished values with previous sets?")
              )
                return;
              change({
                ...item,
                sets: old.sets.map((z) => round(z.kind, z.values, z.side)),
              });
              reset(serial + 1);
            }}
          >
            Copy previous sets
          </button>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          {previous
            ? "No earlier performance found."
            : "Previous performance unavailable."}
        </p>
      )}
      {!item.skipped && (
        <>
          <label>
            Group label
            <input
              value={item.group}
              maxLength={40}
              placeholder="Superset or circuit group"
              onChange={(e) => change({ ...item, group: e.target.value })}
            />
          </label>
          {item.sets.map((s, i) => (
            <div
              key={s.id + "-" + serial}
              className={"panel " + (s.done ? "logged" : "")}
            >
              <div className="row justify-between">
                <strong>
                  {timed ? "Round" : "Set"} {i + 1} ·{" "}
                  {s.done ? "Completed" : "Open"}
                </strong>
                <button
                  aria-label={"Remove set " + (i + 1)}
                  onClick={() => {
                    if (!s.done || confirm("Remove completed set?"))
                      change({
                        ...item,
                        sets: item.sets.filter((z) => z !== s),
                      });
                  }}
                >
                  Remove set
                </button>
              </div>
              {s.done ? (
                <p>{describe(s, item, imperial)}</p>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <label>
                      Set type
                      <select
                        value={kinds.includes(s.kind) ? s.kind : "Other"}
                        onChange={(e) =>
                          edit({
                            ...s,
                            kind:
                              e.target.value === "Other" ? "" : e.target.value,
                          })
                        }
                      >
                        {[...kinds, "Other"].map((k) => (
                          <option key={k}>{k}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Side
                      <select
                        value={s.side}
                        onChange={(e) => edit({ ...s, side: e.target.value })}
                      >
                        <option>Both</option>
                        <option>Left</option>
                        <option>Right</option>
                      </select>
                    </label>
                    {!kinds.includes(s.kind) && (
                      <label>
                        Custom type
                        <input
                          maxLength={40}
                          value={s.kind}
                          onChange={(e) => edit({ ...s, kind: e.target.value })}
                        />
                      </label>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {Object.entries(labels).map(([k, label]) => (
                      <label key={k}>
                        {label}
                        <input
                          inputMode={
                            ["reps", "heart"].includes(k)
                              ? "numeric"
                              : "decimal"
                          }
                          type="number"
                          step="any"
                          defaultValue={
                            s.values[k] == null
                              ? ""
                              : Number(
                                  (s.values[k]! / scale(k, imperial)).toFixed(
                                    4,
                                  ),
                                )
                          }
                          placeholder={
                            k === "rest" ? String(p?.rx.rest ?? l.rest) : "—"
                          }
                          onChange={(event) => {
                            const values = { ...s.values };
                            if (event.target.value === "") delete values[k];
                            else
                              values[k] =
                                Number(event.target.value) * scale(k, imperial);
                            edit({ ...s, values });
                          }}
                        />
                      </label>
                    ))}
                  </div>
                </>
              )}
              {error === s.id && (
                <p className="warning" role="alert">
                  Check the set type and actual values. Enter positive reps or a
                  measured result. Use one load type, RPE 1–10 and RIR 0–10.
                </p>
              )}
              <button
                className={s.done ? "" : "primary"}
                onClick={() => {
                  if (s.done) {
                    edit({ ...s, done: false });
                    return;
                  }
                  if (!s.kind.trim() || !valid(item.ex, s.values)) {
                    issue(s.id);
                    return;
                  }
                  const rest = s.values.rest ?? p?.rx.rest ?? l.rest;
                  edit({ ...s, done: true }, rest);
                }}
              >
                {s.done ? (
                  <>
                    <Undo2 size={17} />
                    Undo completion
                  </>
                ) : (
                  <>
                    <Check size={18} />
                    Complete {timed ? "round" : "set"}
                  </>
                )}
              </button>
            </div>
          ))}
          <div className="row">
            <button
              disabled={item.sets.length >= 200}
              onClick={() => add(round(p?.block))}
            >
              <Plus size={16} />
              Add {timed ? "round" : "set"}
            </button>
            {!!item.sets.length && (
              <button
                disabled={item.sets.length >= 200}
                onClick={() => {
                  const z = item.sets.at(-1)!;
                  add(round(z.kind, z.values, z.side));
                }}
              >
                Copy last set
              </button>
            )}
          </div>
        </>
      )}
      <label>
        Exercise notes
        <textarea
          maxLength={1000}
          value={item.notes}
          onChange={(e) => change({ ...item, notes: e.target.value })}
        />
      </label>
    </section>
  );
}
