"use client";
import { useState, useCallback } from "react";
import Link from "next/link";
import { CalendarDays, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import type { Profile } from "../profile/model";
import { loadSchedule, save, starter, version } from "./actions";
import {
  blank,
  exchange,
  shift,
  weekdays,
  type Draft,
  type Mutation,
  type State,
  type Day,
  type Saved,
  type Event,
} from "./model";
import { starters } from "./starters";
import { Dialog, Guidance, Stats, caution } from "./parts";
import { Editor, ReadDay, Week } from "./editor";
import "./planner.css";

export function Planner({
  owner,
  profile,
  initial,
}: {
  owner: string;
  profile: Profile;
  initial: State;
}) {
  const [state, set] = useState(initial),
    [index, choose] = useState(
      initial.week.findIndex((d) => d.date === initial.today),
    ),
    [offset, page] = useState(0);
  const [tab, show] = useState("Saved"),
    [busy, wait] = useState(false),
    [message, say] = useState(""),
    [error, warn] = useState("");
  const [templates, list] = useState(false),
    [edit, open] = useState<Draft>(),
    [past, view] = useState<Draft>(),
    [activation, activate] = useState<{ draft: Draft; item: Saved }>(),
    [date, when] = useState(initial.today);
  const [swap, move] = useState<number>(),
    [dest, to] = useState(0);
  const close = useCallback(() => {
    open(undefined);
    warn("");
  }, []);
  const f = profile.fitness!,
    imperial = f.units === "imperial",
    week = state.week,
    days = week.map((w) => w.day),
    selected = week[index]!,
    dates = week.map((w) => w.date),
    start = state.monday < state.today ? state.today : state.monday;
  const future = week
    .map((w, i) => (w.date >= start && w.day ? i : -1))
    .filter((n) => n >= 0);
  async function run(fn: () => Promise<void>) {
    wait(true);
    warn("");
    say("");
    try {
      await fn();
    } catch {
      warn("Unable to load the schedule. Refresh and check your connection.");
    } finally {
      wait(false);
    }
  }
  async function refresh(monday: string, skip = 0) {
    const next = await loadSchedule(owner, monday, skip);
    set(next);
    page(skip);
    choose(
      Math.max(
        0,
        next.week.findIndex((w) => w.date === next.today),
      ),
    );
  }
  async function commit(p: Mutation, keep = false) {
    let ok = false;
    await run(async () => {
      const issue = await save(owner, state.base, p);
      if (issue) {
        warn(issue);
        return;
      }
      await refresh(p.op === "activate" ? p.starts : state.monday);
      if (p.op === "activate") choose((new Date(p.starts).getUTCDay() + 6) % 7);
      ok = true;
      show("Saved");
      activate(undefined);
      move(undefined);
      if (!keep)
        say(
          p.op === "activate"
            ? "Plan assigned from " + p.starts
            : p.op === "temporary"
              ? "This week was rescheduled."
              : p.op === "archive"
                ? "Archived. History retained."
                : "Version saved.",
        );
    });
    return ok;
  }
  function load(item: Saved, mode: string) {
    run(async () => {
      const data = await version(owner, item.seq);
      if (mode === "Activate") {
        when(start);
        activate({ draft: data, item });
      } else if (mode === "Duplicate")
        open({
          ...data,
          entity: undefined,
          name: data.name.slice(0, 70) + " copy",
        });
      else open(data);
    });
  }
  function history(e: Event) {
    run(async () => {
      const v = await version(owner, e.version);
      view({ ...v, days: e.positions?.map((i) => v.days[i]!) || v.days });
    });
  }
  const count = tab === "History" ? state.history.length : state.saved.length;
  const swapped = swap === undefined ? days : exchange(days, swap, dest);
  return (
    <div className="planner grid gap-6">
      <div className="row justify-between">
        <div>
          <Link className="text-sm text-accent" href="/train">
            ← Exercise library
          </Link>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight">
            Weekly plans
          </h1>
        </div>
        <button
          className="primary"
          onClick={() => {
            list(true);
            warn("");
          }}
        >
          <Plus size={18} />
          New plan
        </button>
      </div>
      {!edit && !activation && swap === undefined && error && (
        <p className="warning" role="alert">
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="text-accent">
          {message}
        </p>
      )}
      <section className="grid min-w-0 gap-4">
        <div className="row justify-between">
          <div>
            <h2 className="flex items-center gap-2">
              <CalendarDays className="text-accent" size={21} />
              Week of {state.monday}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Planned only · {f.zone}
            </p>
          </div>
          <div className="row">
            <button
              aria-label="Previous week"
              disabled={busy}
              onClick={() => run(() => refresh(shift(state.monday, -7)))}
            >
              <ChevronLeft size={18} />
            </button>
            <button
              disabled={busy}
              onClick={() => run(() => refresh(state.today))}
            >
              Today
            </button>
            <button
              aria-label="Next week"
              disabled={busy}
              onClick={() => run(() => refresh(shift(state.monday, 7)))}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
        <Week days={days} dates={dates} active={index} onDay={choose} />
        <div className="row justify-between">
          <h3>
            {weekdays[index]} · {selected.date} ·{" "}
            {selected.name
              ? selected.name + " v" + selected.version
              : "No assigned plan"}
          </h3>
          {future.includes(index) &&
            future.length > 1 &&
            future.every((j) => week[j]!.version === selected.version) && (
              <button
                onClick={() => {
                  move(index);
                  to(future.find((j) => j !== index)!);
                  warn("");
                }}
              >
                Reschedule this week
              </button>
            )}
        </div>
        {selected.day && <ReadDay day={selected.day} imperial={imperial} />}
        <Stats
          days={days.filter((d): d is Day => !!d)}
          goal={state.commitment}
        />
        <p className="text-sm text-muted-foreground">
          Rest and active recovery are listed separately. Coverage describes
          planned movements only.
          {profile.next_days != null &&
            " Commitment changes to " +
              profile.next_days +
              " days from " +
              profile.next_week +
              "."}
        </p>
      </section>
      <section className="grid min-w-0 gap-3 border-t border-border pt-5">
        <div className="row justify-between">
          <div className="row">
            {["Saved", "History"].map((t) => (
              <button
                key={t}
                disabled={busy}
                aria-pressed={t === tab}
                onClick={() => {
                  show(t);
                  if (offset) run(() => refresh(state.monday));
                }}
              >
                {t}
              </button>
            ))}
          </div>
          <button
            onClick={() =>
              open({
                name: "My workout",
                kind: "workout",
                days: [{ type: "Train", name: "Workout", items: [] }],
              })
            }
          >
            New workout
          </button>
        </div>
        {tab === "Saved"
          ? state.saved.map((item) => (
              <article className="panel" key={item.seq}>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-accent">
                    {item.kind} · v{item.seq}
                    {item.seq === selected.version ? " · Assigned" : ""}
                  </p>
                  <h2>{item.name}</h2>
                </div>
                <div className="row">
                  {(item.kind === "plan"
                    ? ["Activate", "Edit", "Duplicate"]
                    : ["Edit", "Duplicate"]
                  ).map((k) => (
                    <button
                      key={k}
                      className={k === "Activate" ? "primary" : ""}
                      disabled={busy}
                      onClick={() => load(item, k)}
                    >
                      {k}
                    </button>
                  ))}
                  <button
                    disabled={busy}
                    onClick={() => {
                      if (
                        confirm(
                          "Archive " + item.name + "? History will remain.",
                        )
                      )
                        commit({ op: "archive", entity: item.entity });
                    }}
                  >
                    Archive
                  </button>
                </div>
              </article>
            ))
          : state.history.map((e) => (
              <article key={e.seq} className="panel">
                <h3>
                  {e.name} · v{e.version}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {e.action} ·{" "}
                  {e.starts
                    ? "Effective " +
                      e.starts +
                      (e.through ? " through " + e.through : "")
                    : "Saved " + e.recorded_at.slice(0, 10) + " UTC"}
                </p>
                <button disabled={busy} onClick={() => history(e)}>
                  View snapshot
                </button>
              </article>
            ))}
        {!count && (
          <p className="panel">
            {offset
              ? "End of results."
              : "No entries yet. Create a weekly plan or a reusable workout."}
          </p>
        )}
        <div className="row">
          {offset > 0 && (
            <button
              disabled={busy}
              onClick={() => run(() => refresh(state.monday, offset - 20))}
            >
              Previous results
            </button>
          )}
          {count === 20 && (
            <button
              disabled={busy}
              onClick={() => run(() => refresh(state.monday, offset + 20))}
            >
              More results
            </button>
          )}
        </div>
      </section>
      {templates && (
        <Dialog
          title="Start a weekly plan"
          close={() => {
            if (!busy) list(false);
          }}
        >
          <Guidance fitness={f} />
          <p className="text-sm">
            Editable examples only. Check movement suitability and equipment
            before activating.
          </p>
          <button
            className="primary"
            disabled={busy}
            onClick={() => {
              list(false);
              open(blank());
            }}
          >
            Custom routine
          </button>
          <div className="grid gap-3 sm:grid-cols-2">
            {Object.entries(starters).map(([name, split]) => (
              <button
                key={name}
                disabled={busy}
                onClick={() =>
                  run(async () => {
                    const plan = await starter(owner, name);
                    list(false);
                    open(plan);
                  })
                }
              >
                <span className="grid gap-1 py-2">
                  {name}
                  <span className="text-xs font-normal text-muted-foreground">
                    {split.filter((s) => s && !s.startsWith("~")).length}{" "}
                    training days
                  </span>
                </span>
              </button>
            ))}
          </div>
          {error && <p role="alert">{error}</p>}
        </Dialog>
      )}
      {edit && (
        <Editor
          initial={edit}
          state={state}
          profile={profile}
          owner={owner}
          close={close}
          commit={commit}
          error={error}
          busy={busy}
        />
      )}
      {past && (
        <Dialog title={past.name} close={() => view(undefined)}>
          {past.days.map((d, i) => (
            <div key={i}>
              {past.kind === "plan" && <p>{weekdays[i]}</p>}
              <ReadDay day={d} imperial={imperial} />
            </div>
          ))}
        </Dialog>
      )}
      {activation && (
        <Dialog
          title={"Activate " + activation.item.name}
          close={() => activate(undefined)}
        >
          <label>
            Effective date · {f.zone}
            <input
              type="date"
              min={state.today}
              max={shift(state.today, 730)}
              value={date}
              onChange={(e) => when(e.target.value)}
            />
          </label>
          <p>
            Replaces the active plan from this date until the next scheduled
            change. Past dates stay fixed.
          </p>
          {activation.draft.days.map((d, i) => (
            <p key={i}>
              {weekdays[i]} · {d.name} · {d.items.length} exercises
            </p>
          ))}
          <Guidance fitness={f} />
          {activation.draft.days.some((d) =>
            d.items.some((e) => caution(e.ex, f)),
          ) && (
            <p className="warning">
              Some movements exceed your profile level or require unlisted
              equipment. Review before activating.
            </p>
          )}
          <Stats
            days={activation.draft.days}
            goal={
              profile.next_week && date >= profile.next_week
                ? (profile.next_days ?? profile.current_days)
                : profile.current_days
            }
          />
          {error && <p role="alert">{error}</p>}
          <button
            disabled={busy || !date || date < state.today}
            className="primary"
            onClick={() =>
              commit({
                op: "activate",
                entity: activation.item.entity,
                starts: date,
              })
            }
          >
            Confirm activation
          </button>
        </Dialog>
      )}
      {swap !== undefined && (
        <Dialog title="Temporary swap" close={() => move(undefined)}>
          <label>
            Swap {weekdays[swap]} with
            <select value={dest} onChange={(e) => to(Number(e.target.value))}>
              {future
                .filter((j) => j !== swap)
                .map((j) => (
                  <option key={j} value={j}>
                    {weekdays[j]}
                  </option>
                ))}
            </select>
          </label>
          <p>
            Only this week changes. Your regular plan resumes after {dates[6]}.
          </p>
          {swapped.map((d, i) => (
            <p key={i}>
              {weekdays[i]} · {d?.name || "Unassigned"}
            </p>
          ))}
          {error && <p role="alert">{error}</p>}
          <button
            className="primary"
            disabled={busy}
            onClick={() =>
              commit({
                op: "temporary",
                starts: week[future[0]!]!.date,
                positions: exchange(
                  week.map((w, i) =>
                    w.version === selected.version ? (w.source ?? i) : i,
                  ),
                  swap,
                  dest,
                ),
              })
            }
          >
            Confirm swap
          </button>
        </Dialog>
      )}
    </div>
  );
}
