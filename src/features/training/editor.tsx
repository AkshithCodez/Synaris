import { useState, useRef, useEffect } from "react";
import { ArrowUp, ArrowDown, GripVertical } from "lucide-react";
import type { Profile } from "../profile/model";
import {
  weekdays,
  rest,
  entry,
  exchange,
  relocate,
  summary,
  type Day,
  type Draft,
  type State,
  type Mutation,
  type Saved,
} from "./model";
import { Guidance, Stats, Dialog, caution } from "./parts";
import { version, workoutPage } from "./actions";
import { Picker } from "./picker";
import { Prescription, targets } from "./prescription";

export function Week({
  days,
  active,
  onDay,
  dates,
}: {
  days: (Day | null)[];
  active: number;
  onDay: (i: number) => void;
  dates?: string[];
}) {
  return (
    <div className="week">
      {days.map((d, i) => (
        <button
          key={i}
          aria-label={weekdays[i] + " " + (d?.name || "Unassigned")}
          className={d?.type.toLowerCase()}
          aria-pressed={i === active}
          onClick={() => onDay(i)}
        >
          <span className="text-xs font-medium text-muted-foreground">
            {weekdays[i]!.slice(0, 3)} {dates?.[i]?.slice(-2)}
          </span>
          <span>{d?.name || "—"}</span>
          {d && (d.items.length > 0 || d.name !== d.type) && (
            <small className="text-xs font-normal text-muted-foreground">
              {d.items.length ? summary([d]).minutes + " min" : d.type}
            </small>
          )}
        </button>
      ))}
    </div>
  );
}
export function ReadDay({ day, imperial }: { day: Day; imperial: boolean }) {
  return (
    <section className="panel">
      <h3>
        {day.name} · {day.type}
      </h3>
      {day.items.map((e, i) => (
        <div key={i}>
          <p className="text-accent">
            {i + 1}. {e.ex.name} · {e.block} {e.group}
            {e.optional ? " · Optional" : ""}
            {e.side ? " · Per side" : ""}
          </p>
          <p className="text-sm">{targets(e, imperial)}</p>
          <p>{e.notes}</p>
        </div>
      ))}
    </section>
  );
}
type Props = {
  initial: Draft;
  owner: string;
  state: State;
  profile: Profile;
  close: () => void;
  commit: (p: Mutation, keep?: boolean) => Promise<boolean>;
  error: string;
  busy: boolean;
};
export function Editor({
  initial,
  owner,
  state,
  profile,
  close,
  commit,
  error,
  busy,
}: Props) {
  const [draft, set] = useState(initial),
    [i, choose] = useState(0),
    [dest, to] = useState(1),
    [pick, picker] = useState<number | null>(null),
    [opened, expand] = useState(-1),
    [review, show] = useState(false),
    [notice, say] = useState(""),
    [serial, reset] = useState(0);
  const drag = useRef(-1),
    dirty = useRef(!initial.entity);
  const f = profile.fitness!,
    imperial = f.units === "imperial",
    weekly = draft.kind === "plan",
    day = draft.days[i]!,
    items = day.items;
  const [workouts, list] = useState<Saved[]>(),
    [offset, step] = useState(0),
    [loading, request] = useState(false);
  async function browse(n: number) {
    request(true);
    try {
      list(await workoutPage(owner, n));
      step(n);
    } catch {
      say("Workout templates unavailable.");
    } finally {
      request(false);
    }
  }
  async function applyTemplate(seq: number) {
    if (items.length && !confirm("Replace this day?")) return;
    request(true);
    try {
      const w = await version(owner, seq);
      change(w.days[0]!);
      expand(-1);
    } catch {
      say("Workout unavailable.");
    } finally {
      list(undefined);
      request(false);
    }
  }
  function update(next: Draft) {
    dirty.current = true;
    set(next);
    say("");
  }
  function switchDay(n: number) {
    choose(n);
    to((n + 1) % 7);
    expand(-1);
    reset((v) => v + 1);
  }
  function change(d: Day) {
    update({ ...draft, days: draft.days.map((v, j) => (j === i ? d : v)) });
  }
  function discard() {
    if (!busy && (!dirty.current || confirm("Discard unsaved changes?"))) {
      dirty.current = false;
      close();
    }
  }
  useEffect(() => {
    function unload(e: BeforeUnloadEvent) {
      if (dirty.current) {
        e.preventDefault();
        e.returnValue = true;
      }
    }
    function back() {
      if (dirty.current && !confirm("Discard unsaved changes?")) {
        history.pushState(history.state, "", location.href);
        return;
      }
      dirty.current = false;
      close();
    }
    const previous = history.state;
    history.pushState({ ...previous, trainingEditor: true }, "", location.href);
    window.addEventListener("beforeunload", unload);
    window.addEventListener("popstate", back);
    return () => {
      window.removeEventListener("beforeunload", unload);
      window.removeEventListener("popstate", back);
      if (history.state?.trainingEditor) history.back();
    };
  }, [close]);
  function reorder(from: number, target: number) {
    change({ ...day, items: relocate(items, from, target) });
    expand(-1);
    say("Moved to position " + (target + 1));
  }
  async function submit(asWorkout = false) {
    const data: Draft = asWorkout
      ? { kind: "workout", name: day.name, days: [day] }
      : draft;
    for (const d of data.days) {
      if (
        !data.name.trim() ||
        !d.name.trim() ||
        (!d.items.length && d.type === "Train")
      ) {
        say(
          "Name the plan and each day, and add exercises to every training day.",
        );
        return;
      }
      for (const { ex, rx } of d.items) {
        if (
          !rx.sets ||
          rx.rest === undefined ||
          rx.rest < 0 ||
          (ex.metrics.includes("reps") && !rx.reps) ||
          (ex.metrics.includes("time") && !rx.time) ||
          (rx.max != null && rx.max < (rx.reps || 0)) ||
          (rx.rpe != null && rx.rir != null) ||
          (rx.assistance != null && rx.added != null)
        ) {
          say(
            "Check targets for " +
              ex.name +
              ". Use one effort and one load type.",
          );
          return;
        }
      }
    }
    if (
      data.days.some((d) =>
        d.items.some(
          (e) => caution(e.ex, f) || f.injuries || f.exercise_restrictions,
        ),
      ) &&
      !confirm(
        "This routine needs a restriction, difficulty or equipment check. Save for planning?",
      )
    )
      return;
    if (await commit({ op: "save", ...data }, asWorkout)) {
      if (asWorkout) say("Workout saved for reuse.");
      else {
        dirty.current = false;
        close();
      }
    }
  }
  return (
    <Dialog title={weekly ? "Weekly plan" : "Workout template"} close={discard}>
      <Guidance fitness={f} />
      <label>
        {weekly ? "Plan name" : "Template name"}
        <input
          maxLength={80}
          value={draft.name}
          onChange={(e) => update({ ...draft, name: e.target.value })}
        />
      </label>
      {weekly && <Week days={draft.days} active={i} onDay={switchDay} />}
      {review ? (
        <>
          {draft.days.map((d, j) => (
            <div key={j}>
              {weekly && <p className="mb-2 text-accent">{weekdays[j]}</p>}
              <ReadDay day={d} imperial={imperial} />
            </div>
          ))}
        </>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <label>
              Day type
              <select
                value={day.type}
                onChange={(e) => {
                  const type = e.target.value as Day["type"];
                  if (
                    type === "Rest" &&
                    items.length &&
                    !confirm("Remove these exercises and make this a rest day?")
                  )
                    return;
                  change(
                    type === "Rest"
                      ? rest()
                      : {
                          ...day,
                          type,
                          name:
                            day.type === "Rest"
                              ? type === "Train"
                                ? "Workout"
                                : "Active recovery"
                              : day.name,
                        },
                  );
                }}
              >
                <option>Train</option>
                <option>Recovery</option>
                {weekly && <option>Rest</option>}
              </select>
            </label>
            <label>
              Workout category
              <input
                maxLength={80}
                value={day.name}
                onChange={(e) => change({ ...day, name: e.target.value })}
              />
            </label>
          </div>
          {weekly && (
            <>
              <div className="row">
                <label>
                  Destination
                  <select
                    value={dest}
                    onChange={(e) => to(Number(e.target.value))}
                  >
                    {weekdays.map(
                      (w, j) =>
                        j !== i && (
                          <option key={w} value={j}>
                            {w}
                          </option>
                        ),
                    )}
                  </select>
                </label>
                <button
                  onClick={() => {
                    update({ ...draft, days: exchange(draft.days, i, dest) });
                    switchDay(dest);
                  }}
                >
                  {draft.days[dest]?.type === "Rest" ? "Move" : "Swap"}
                </button>
                <button
                  onClick={() => {
                    if (
                      draft.days[dest]?.type === "Rest" ||
                      confirm("Replace destination day?")
                    ) {
                      update({
                        ...draft,
                        days: exchange(draft.days, i, dest, true),
                      });
                      switchDay(dest);
                    }
                  }}
                >
                  Duplicate day
                </button>
              </div>
              <button disabled={loading || busy} onClick={() => browse(0)}>
                Use saved workout
              </button>
              {workouts && (
                <Dialog
                  title="Saved workouts"
                  close={() => {
                    if (!loading) list(undefined);
                  }}
                >
                  {workouts.map((w) => (
                    <button
                      key={w.seq}
                      disabled={loading}
                      onClick={() => applyTemplate(w.seq)}
                    >
                      {w.name} · v{w.seq}
                    </button>
                  ))}
                  {!workouts.length && (
                    <p>
                      {offset
                        ? "End of results."
                        : "Save a workout to use it across multiple plans."}
                    </p>
                  )}
                  {offset > 0 && (
                    <button
                      disabled={loading}
                      onClick={() => browse(offset - 20)}
                    >
                      Previous
                    </button>
                  )}
                  {workouts.length === 20 && (
                    <button
                      disabled={loading}
                      onClick={() => browse(offset + 20)}
                    >
                      More
                    </button>
                  )}
                </Dialog>
              )}
            </>
          )}
          {items.map((row, j) => (
            <section
              key={[serial, i, j, row.ex.id].join("-")}
              className="panel"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (drag.current >= 0) reorder(drag.current, j);
                drag.current = -1;
              }}
            >
              <div className="row">
                <span
                  draggable
                  onDragStart={(e) => {
                    drag.current = j;
                    e.dataTransfer.setData("text/plain", String(j));
                  }}
                  onDragEnd={() => (drag.current = -1)}
                  className="cursor-grab text-muted-foreground"
                >
                  <GripVertical aria-hidden />
                </span>
                <h3 className="flex-1">
                  {j + 1}. {row.ex.name}
                </h3>
                <button
                  aria-label={"Move up " + row.ex.name}
                  disabled={!j}
                  onClick={() => reorder(j, j - 1)}
                >
                  <ArrowUp size={17} />
                </button>
                <button
                  aria-label={"Move down " + row.ex.name}
                  disabled={j === items.length - 1}
                  onClick={() => reorder(j, j + 1)}
                >
                  <ArrowDown size={17} />
                </button>
              </div>
              <p className="text-sm text-accent">
                {row.block} {row.group} · {targets(row, imperial)}
                {row.side ? " · Per side" : ""}
                {row.optional ? " · Optional" : ""}
              </p>
              {caution(row.ex, f) && (
                <p className="warning">{caution(row.ex, f)}</p>
              )}
              <div className="row">
                <button
                  aria-expanded={opened === j}
                  onClick={() => expand(opened === j ? -1 : j)}
                >
                  Targets
                </button>
                <button onClick={() => picker(j)}>Replace</button>
                <button
                  onClick={() => {
                    change({ ...day, items: items.filter((_, n) => n !== j) });
                    expand(-1);
                  }}
                >
                  Remove
                </button>
              </div>
              {opened === j && (
                <Prescription
                  value={row}
                  imperial={imperial}
                  change={(e) =>
                    change({
                      ...day,
                      items: items.map((v, n) => (n === j ? e : v)),
                    })
                  }
                />
              )}
            </section>
          ))}
          <div className="row">
            <button disabled={items.length >= 30} onClick={() => picker(-1)}>
              + Add exercises
            </button>
            {weekly && !!items.length && (
              <button disabled={busy} onClick={() => submit(true)}>
                Save as workout
              </button>
            )}
          </div>
        </>
      )}
      <Stats days={draft.days} goal={weekly ? state.commitment : null} />
      {weekly && (
        <p className="text-sm text-muted-foreground">
          Compared with week of {state.monday}. Saving creates a version.
          Activate separately to change your calendar.
        </p>
      )}
      <footer className="sticky bottom-0 grid gap-2 border-t border-border bg-card py-3">
        {(error || notice) && (
          <p role="status" className="warning">
            {error || notice}
          </p>
        )}
        <div className="row justify-between">
          <button onClick={() => show(!review)}>
            {review ? "Edit" : weekly ? "Preview week" : "Preview workout"}
          </button>
          <button className="primary" disabled={busy} onClick={() => submit()}>
            {weekly ? "Save plan" : "Save workout"}
          </button>
        </div>
      </footer>
      {pick !== null && (
        <Picker
          owner={owner}
          category={day.name}
          fitness={f}
          replace={pick >= 0}
          close={() => picker(null)}
          add={(ex) => {
            if (items.length >= 30 && pick < 0) {
              picker(null);
              say("30 exercises per day maximum.");
              return;
            }
            const row = entry(ex);
            change({
              ...day,
              ...(day.type === "Rest"
                ? {
                    type: "Train" as const,
                    name: day.name === "Rest" ? "Workout" : day.name,
                  }
                : {}),
              items:
                pick < 0
                  ? [...items, row]
                  : items.map((v, n) => (n === pick ? row : v)),
            });
            expand(-1);
            if (pick >= 0 || items.length >= 29) picker(null);
          }}
        />
      )}
    </Dialog>
  );
}
