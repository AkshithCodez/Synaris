"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import { jobs } from "../sync/queue";
import { useDevice } from "../sync/provider";
import { localSession } from "../sync/model";
import Link from "next/link";
import { Dumbbell, Play, Plus, Pause, CloudCheck } from "lucide-react";
import { Dialog, type Fitness } from "../training/parts";
import { Picker } from "../training/picker";
import { relocate, type State, type Saved, shift } from "../training/model";
import { workoutPage } from "../training/actions";
import { detail, historyPage, send, start } from "./actions";
import { persist, restore } from "./storage";
import {
  clock,
  left,
  createLive,
  movement,
  pause,
  stats,
  timer,
  times,
  uuid,
  valid,
  type Actual,
  type Begin,
  type Comparison,
  type Detail,
  type History,
  type Live,
  type Query,
  type Write,
} from "./model";
import { Timing } from "./timer";
import { Summary } from "./display";
import { Exercise } from "./exercise";
import "../training/planner.css";
import "./live.css";

export function Logger({
  owner,
  fitness,
  schedule,
  initial,
}: {
  owner: string;
  fitness: Fitness;
  schedule: State;
  initial: History;
}) {
  const { cache, sync, version } = useDevice();
  const [pending, tracking] = useState<string>();
  const [live, setLive] = useState<Live>(),
    [ready, loaded] = useState(false),
    [busy, wait] = useState(false),
    [status, label] = useState("Checking device…"),
    [error, warn] = useState("");
  const [now, tick] = useState(0),
    [index, focus] = useState(0),
    [picker, pick] = useState<"add" | "replace">();
  const [history, list] = useState(initial),
    [query, filter] = useState<Query>({}),
    [past, view] = useState<Detail>(),
    [templates, choose] = useState<Saved[]>(),
    [offset, step] = useState(0);
  const [comparison, compare] = useState<Comparison>(),
    [review, show] = useState<Actual>(),
    [earned, awards] = useState<Comparison["earned"]>();
  const latest = useRef<Live | undefined>(undefined),
    queue = useRef(Promise.resolve()),
    dirty = useRef(false),
    blocked = useRef(false),
    sending = useRef(false);
  const today = schedule.week.find((w) => w.date === schedule.today),
    imperial = fitness.units === "imperial";
  const items = live?.actual.items || [],
    item = items[index],
    editing = !!live?.session.revision;
  const ids = JSON.stringify([...new Set(items.map((x) => x.ex.id))]);
  const sid = live?.session.id;
  const [connected, online] = useState(true);
  const store = useCallback(
    (next?: Live) => {
      const before = latest.current;
      const newer = next
        ? { ...next, stamp: (before?.stamp ?? 0) + 1 }
        : undefined;
      latest.current = newer;
      setLive(newer);
      dirty.current = true;
      label("Saving locally…");
      const job = queue.current.then(async () => {
        if (blocked.current) throw Error("Draft blocked");
        await persist(owner, before, newer);
        if (latest.current === newer) {
          dirty.current = false;
          label(
            newer?.pending
              ? "Pending sync"
              : newer
                ? "Saved locally"
                : "Server confirmed",
          );
        }
      });
      queue.current = job.catch(() => {
        blocked.current = true;
        label("Local save failed");
        warn(
          "Storage unavailable or another tab changed this draft. Keep this page open and check the other tab before reloading.",
        );
      });
      return job;
    },
    [owner],
  );
  function patch(change: Partial<Live>) {
    const current = latest.current;
    if (!current || current.pending || blocked.current) return;
    if ("timer" in change || "paused" in change) tick(Date.now());
    void store({ ...current, ...change }).catch(() => {});
  }
  function actual(change: Partial<Actual>) {
    const current = latest.current;
    if (current) patch({ actual: { ...current.actual, ...change } });
  }
  function select(n: number) {
    focus(n);
    document.getElementById("movement")?.scrollIntoView({ block: "start" });
  }
  async function run(fn: () => Promise<void>) {
    wait(true);
    warn("");
    try {
      await fn();
    } catch {
      warn(
        "Request failed. Reconnect and refresh to check your saved session.",
      );
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    if (!version || !navigator.onLine) return;
    let alive = true;
    historyPage(owner)
      .then((h) => {
        if (!alive) return;
        list(h);
        if (
          pending &&
          h.rows.some((r) => r.id === pending) &&
          !latest.current
        ) {
          detail(owner, { id: pending })
            .then((r) => {
              if (alive) {
                view(r);
                tracking(undefined);
                label("Server confirmed");
              }
            })
            .catch(() => {});
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [version, owner, pending]);
  useEffect(() => {
    let alive = true;
    function connectivity() {
      online(navigator.onLine);
    }
    function protect(e: BeforeUnloadEvent) {
      if (dirty.current) {
        e.preventDefault();
        e.returnValue = true;
      }
    }
    window.addEventListener("online", connectivity);
    window.addEventListener("offline", connectivity);
    window.addEventListener("beforeunload", protect);
    async function init() {
      const local = await restore(owner);
      if (!alive) return;
      tick(Date.now());
      online(navigator.onLine);
      if (local?.pending) {
        tracking(local.session.id);
        label("Pending sync");
        void sync();
      } else if (local) {
        latest.current = local;
        setLive(local);
        label(local.pending ? "Pending sync" : "Recovered locally");
        if (
          !local.session.offline &&
          navigator.onLine &&
          local.session.revision === 0 &&
          initial.open !== local.session.id
        ) {
          label("Sync conflict");
          warn(
            "This workout is no longer active on the server. Review your device copy before clearing it.",
          );
        }
      } else if (initial.open && navigator.onLine) {
        const data = await detail(owner, { id: initial.open });
        if (!alive) return;
        if (
          !data.session.revision &&
          !(await jobs(owner)).some((j) => j.packet.entity === initial.open)
        ) {
          await store(createLive(data.session));
          warn(
            "The server has an open session but this device has no saved sets. Use the original device if you logged sets there.",
          );
        }
      } else label("Server confirmed");
      if (alive) loaded(true);
    }
    init().catch(() => {
      if (alive)
        warn(
          "Could not recover workout storage. Allow IndexedDB and reload before starting.",
        );
    });
    return () => {
      alive = false;
      window.removeEventListener("online", connectivity);
      window.removeEventListener("offline", connectivity);
      window.removeEventListener("beforeunload", protect);
    };
  }, [owner, store, sync, initial.open]);
  useEffect(() => {
    if (!sid) return;
    const handle = setInterval(() => tick(Date.now()), 500);
    return () => clearInterval(handle);
  }, [sid]);
  useEffect(() => {
    if (!sid || !connected || latest.current?.session.offline) return;
    let alive = true;
    detail(owner, { id: sid, exercises: JSON.parse(ids) })
      .then((r) => {
        if (alive) compare(r);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [owner, sid, ids, connected]);
  function begin(options: Begin) {
    run(async () => {
      const session =
        !navigator.onLine && cache
          ? localSession(cache, options, uuid())
          : await start(owner, { ...options, id: uuid() });
      tracking(undefined);
      view(undefined);
      choose(undefined);
      focus(0);
      tick(Date.now());
      compare(undefined);
      show(undefined);
      await store({ ...createLive(session), localStart: Date.now() });
      window.scrollTo(0, 0);
    });
  }
  async function finalize(op: Write["op"], data?: Actual) {
    if (!live || sending.current) return;
    const command: Write = {
      id: live.session.id,
      base: live.session.revision,
      op,
      command: uuid(),
      actual: data,
    };
    const frozen = { ...live, actual: data ?? live.actual, pending: command };
    show(undefined);
    try {
      if (live.session.offline && op === "discard") {
        await store(undefined);
        label("Local workout discarded");
        return;
      }
      await store(frozen);
      sending.current = true;
      wait(true);
      const sent = await sync();
      if (await restore(owner)) {
        warn("Local completion retained. Check storage before retrying.");
        return;
      }
      latest.current = undefined;
      setLive(undefined);
      focus(0);
      pick(undefined);
      compare(undefined);
      filter({});
      const ok = sent.some((p) => p.id === command.command);
      label(ok ? "Server confirmed" : "Pending sync");
      if (!ok && (op === "finish" || op === "correct")) tracking(command.id);
      if (ok) {
        list(await historyPage(owner));
        if (op !== "discard" && op !== "delete")
          view(await detail(owner, { id: command.id }));
      }
      window.scrollTo(0, 0);
    } catch {
      warn("Check sync status and refresh history.");
    } finally {
      sending.current = false;
      wait(false);
    }
  }
  function check() {
    if (!live) return;
    const data = { ...live.actual, ...times(live, Date.now()) };
    if (!data.name.trim() || !stats(data).count) {
      warn("Name the workout and complete at least one set before reviewing.");
      return;
    }
    for (const x of data.items)
      if (
        x.sets.some((s) => !s.kind.trim() || (s.done && !valid(x.ex, s.values)))
      ) {
        warn("Check the sets for " + x.ex.name);
        return;
      }
    warn("");
    awards(undefined);
    show(data);
    if (navigator.onLine && !live.session.offline)
      detail(owner, { id: live.session.id, preview: data })
        .then((r) => awards(r.earned))
        .catch(() => {});
  }
  function browse(options: Query) {
    run(async () => {
      if (!navigator.onLine && cache) {
        const rows = cache.history.rows.filter(
          (x) =>
            (!options.day || options.day === x.local_day) &&
            (!options.mode || options.mode === x.mode) &&
            (!options.exercise ||
              cache.details[x.id]?.actual?.items.some((i) =>
                i.ex.name
                  .toLowerCase()
                  .includes(options.exercise!.toLowerCase()),
              )),
        );
        list({ ...cache.history, rows: rows.slice(options.offset ?? 0) });
      } else list(await historyPage(owner, options));
      filter(options);
    });
  }
  function menu(n: number) {
    run(async () => {
      choose(
        !navigator.onLine && cache
          ? cache.templates.slice(n, n + 20)
          : await workoutPage(owner, n),
      );
      step(n);
    });
  }
  const count = live ? stats(live.actual).count : 0;
  const total = items.reduce((n, x) => n + (x.skipped ? 0 : x.sets.length), 0);
  return (
    <div className="planner logger grid min-w-0 gap-5">
      <div className="row justify-between">
        <Link prefetch={false} href="/train" className="text-sm text-accent">
          ← Train
        </Link>
        <span role="status" className="row text-sm text-muted-foreground">
          {status === "Server confirmed" && <CloudCheck size={17} />}
          {status}
          {!connected ? " · Offline" : ""}
        </span>
      </div>
      {error && (
        <p role="alert" className="warning">
          {error}
        </p>
      )}
      {status === "Sync conflict" && (
        <button
          onClick={() => {
            if (
              confirm(
                "Clear only the conflicting device copy and reload server state?",
              )
            )
              store(undefined)
                .then(() => location.reload())
                .catch(() => {});
          }}
        >
          Clear local copy
        </button>
      )}
      {!ready ? (
        <p>Loading workout…</p>
      ) : live ? (
        <section className="grid min-w-0 gap-4">
          <div>
            <p className="text-sm text-accent">
              {live.session.local_day} · {live.session.mode} · {count}{" "}
              {count === 1 ? "set" : "sets"} complete
            </p>
            <h1 className="font-display text-3xl font-bold">
              {editing ? "Correct workout" : live.actual.name || "Live workout"}
            </h1>
          </div>
          {live.pending ? (
            <>
              <p>
                Your request is saved on this device. Reconnect to confirm it.
              </p>
              <button
                className="primary"
                disabled={busy || (!connected && !cache)}
                onClick={async () => {
                  await sync(true);
                  location.reload();
                }}
              >
                Retry sync
              </button>
              <Summary
                actual={live.actual}
                session={live.session}
                imperial={imperial}
              />
            </>
          ) : (
            <>
              {!editing && (
                <>
                  <div className="tracker row justify-between rounded-xl border border-border bg-card px-3 py-1 text-sm">
                    <strong>
                      {count} / {total} {total === 1 ? "set" : "sets"}
                    </strong>
                    <span className="text-xs text-muted-foreground">
                      {connected ? "" : "Offline · "}
                      {status === "Saved locally"
                        ? "Local"
                        : status === "Saving locally…"
                          ? "Saving…"
                          : live.paused
                            ? "Paused"
                            : "Live"}
                    </span>
                    <button
                      className="tabular-nums"
                      onClick={() =>
                        document
                          .getElementById("timing")
                          ?.scrollIntoView({ block: "center" })
                      }
                    >
                      {live.timer
                        ? "Rest " +
                          clock(Math.ceil(left(live.timer, now) / 1000) * 1000)
                        : clock(times(live, now).active)}
                    </button>
                  </div>
                  <div id="timing">
                    <Timing l={live} now={now} patch={patch} />
                  </div>
                </>
              )}
              <div className="row">
                {!editing && (
                  <button onClick={() => patch(pause(live, Date.now()))}>
                    {live.paused ? (
                      <>
                        <Play size={16} />
                        Resume workout
                      </>
                    ) : (
                      <>
                        <Pause size={16} />
                        Pause workout
                      </>
                    )}
                  </button>
                )}
                <button className="primary" disabled={busy} onClick={check}>
                  Review workout
                </button>
              </div>
              <details className="panel">
                <summary className="cursor-pointer py-1">
                  Workout name and notes
                </summary>
                <label>
                  Workout name
                  <input
                    maxLength={100}
                    value={live.actual.name}
                    onChange={(e) => actual({ name: e.target.value })}
                  />
                </label>
                <label>
                  Workout notes
                  <textarea
                    maxLength={2000}
                    value={live.actual.notes}
                    onChange={(e) => actual({ notes: e.target.value })}
                  />
                </label>
              </details>
              {live.paused ? (
                <p>Workout paused. Active time is stopped.</p>
              ) : (
                <>
                  <div id="movement" className="grid gap-3">
                    <div className="row justify-between">
                      <h2>Exercises · {items.length}</h2>
                      <button
                        className="primary"
                        disabled={(!connected && !cache) || items.length >= 80}
                        onClick={() => pick("add")}
                      >
                        <Plus size={17} />
                        Add exercise
                      </button>
                    </div>
                    {!connected && !cache && (
                      <p className="warning">
                        Existing movements are available. Reconnect for the
                        exercise library.
                      </p>
                    )}
                    {!!items.length && (
                      <div className="row">
                        {items.map((x, j) => (
                          <button
                            key={x.id}
                            aria-pressed={index === j}
                            onClick={() => select(j)}
                          >
                            {j + 1}. {x.ex.name} ·{" "}
                            {x.skipped
                              ? "Skipped"
                              : x.sets.filter((z) => z.done).length +
                                "/" +
                                x.sets.length}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  {item ? (
                    <Exercise
                      key={item.id}
                      l={live}
                      item={item}
                      owner={owner}
                      previous={comparison}
                      imperial={imperial}
                      change={(x, rest) => {
                        const update: Partial<Live> = {
                          actual: {
                            ...live.actual,
                            items: items.map((v) => (v === item ? x : v)),
                          },
                        };
                        if (!editing && rest !== undefined)
                          update.timer =
                            rest > 0 ? timer(rest, Date.now()) : null;
                        patch(update);
                      }}
                      replace={() => pick("replace")}
                      remove={() => {
                        if (confirm("Remove this movement and its sets?")) {
                          actual({ items: items.filter((v) => v !== item) });
                          focus(Math.max(0, index - 1));
                        }
                      }}
                      up={
                        index > 0 && !item.sets.some((z) => z.done)
                          ? () => {
                              actual({
                                items: relocate(items, index, index - 1),
                              });
                              focus(index - 1);
                            }
                          : undefined
                      }
                      down={
                        index < items.length - 1 &&
                        !item.sets.some((z) => z.done)
                          ? () => {
                              actual({
                                items: relocate(items, index, index + 1),
                              });
                              focus(index + 1);
                            }
                          : undefined
                      }
                    />
                  ) : (
                    <p className="panel">
                      Add an exercise to start logging sets.
                    </p>
                  )}
                </>
              )}
              <div className="row justify-between">
                <button
                  disabled={busy}
                  onClick={() => {
                    if (editing) {
                      if (confirm("Discard this correction?"))
                        run(async () => {
                          await store(undefined);
                          focus(0);
                          compare(undefined);
                        });
                    } else if (
                      confirm(
                        "Discard this unfinished workout and its recorded sets?",
                      )
                    )
                      void finalize("discard");
                  }}
                >
                  {editing ? "Cancel correction" : "Discard workout"}
                </button>
                <button disabled={busy} onClick={check}>
                  Finish and review
                </button>
              </div>
            </>
          )}
          {picker && (
            <Picker
              owner={owner}
              fitness={fitness}
              category=""
              replace={picker === "replace"}
              initialId={picker === "replace" ? item?.ex.id : undefined}
              close={() => pick(undefined)}
              add={(ex) => {
                const current = latest.current!.actual.items;
                if (picker === "replace" && item) {
                  if (
                    !confirm(
                      "Replace this exercise and reset its unfinished sets? The original plan is preserved.",
                    )
                  )
                    return;
                  actual({
                    items: current.map((x) =>
                      x.id === item.id
                        ? { ...movement(ex, item.origin), group: item.group }
                        : x,
                    ),
                  });
                  pick(undefined);
                } else if (current.length < 80) {
                  actual({ items: [...current, movement(ex)] });
                  focus(current.length);
                  if (current.length === 79) pick(undefined);
                }
              }}
            />
          )}
          {review && (
            <Dialog title="Review workout" close={() => show(undefined)}>
              <p className="text-sm text-muted-foreground">
                Time captured at review. Only completed sets count. Return to
                edit before confirming.
              </p>
              <Summary
                actual={review}
                session={live.session}
                earned={earned}
                imperial={imperial}
              />
              <button
                className="primary"
                disabled={busy}
                onClick={() => finalize(editing ? "correct" : "finish", review)}
              >
                {editing ? "Save correction" : "Confirm completion"}
              </button>
            </Dialog>
          )}
        </section>
      ) : (
        <>
          <section className="grid min-w-0 gap-4">
            <h1 className="font-display text-4xl font-bold">Log workout</h1>
            <div className="start-panel grid gap-4 rounded-3xl border border-border p-5">
              <div className="row text-sm text-accent">
                <Dumbbell size={20} />
                {schedule.today} · {fitness.zone}
              </div>
              <h2>{today?.day?.name || "Train your way"}</h2>
              <p className="text-sm text-muted-foreground">
                {today?.day
                  ? today.day.type +
                    " · " +
                    today.day.items.length +
                    " planned exercises"
                  : "No workout scheduled today"}
              </p>
              {today?.assignment && today.day?.type !== "Rest" && (
                <button
                  className="primary"
                  disabled={busy || (!connected && !cache)}
                  onClick={() =>
                    begin({ mode: "Scheduled", assignment: today.assignment! })
                  }
                >
                  Start scheduled workout
                </button>
              )}
              <div className="row">
                <button
                  className="primary"
                  disabled={busy || (!connected && !cache)}
                  onClick={() => begin({ mode: "Freestyle" })}
                >
                  <Play size={17} />
                  Start freestyle
                </button>
                <button
                  disabled={busy || (!connected && !cache)}
                  onClick={() => menu(0)}
                >
                  From template
                </button>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              {cache
                ? "Offline starts enabled."
                : "Enable offline access in Sync settings before disconnecting."}{" "}
              Active sets are stored in this browser until synced. Use a trusted
              device.
            </p>
          </section>
          <section className="grid min-w-0 gap-3">
            <h2>Workout history</h2>
            {!connected && (
              <p>
                Cached results only. Reconnect to delete or load older entries.
              </p>
            )}
            <form
              className="grid gap-3 sm:grid-cols-3"
              onSubmit={(e) => {
                e.preventDefault();
                browse(
                  Object.fromEntries(new FormData(e.currentTarget)) as Query,
                );
              }}
            >
              <label>
                Workout date
                <input
                  key={query.day}
                  type="date"
                  name="day"
                  defaultValue={query.day}
                />
              </label>
              <label>
                Workout type
                <select name="mode">
                  <option value="">All types</option>
                  {["Scheduled", "Freestyle", "Template", "Repeat"].map((k) => (
                    <option key={k}>{k}</option>
                  ))}
                </select>
              </label>
              <label>
                Exercise name
                <input type="search" maxLength={100} name="exercise" />
              </label>
              <div className="row sm:col-span-3">
                <button disabled={busy} className="primary">
                  Filter history
                </button>
                {[-1, 1].map((n) => (
                  <button
                    type="button"
                    key={n}
                    disabled={busy}
                    onClick={() =>
                      browse({
                        ...query,
                        offset: 0,
                        day: shift(query.day || schedule.today, n),
                      })
                    }
                  >
                    {n === 1 ? "Next day" : "Previous day"}
                  </button>
                ))}
              </div>
            </form>
            {!history.rows.length ? (
              <p className="panel">No workouts found.</p>
            ) : (
              history.rows.map((r) => (
                <article key={r.id} className="panel">
                  <p className="text-sm text-accent">
                    {r.local_day} · {r.mode} · {r.state} · v{r.revision}
                  </p>
                  <h3>{r.name}</h3>
                  <p>
                    {r.set_count} {r.set_count === 1 ? "set" : "sets"} ·{" "}
                    {clock(r.elapsed)}
                  </p>
                  <button
                    disabled={busy}
                    onClick={() =>
                      run(async () =>
                        view(
                          !navigator.onLine && cache
                            ? cache.details[r.id]
                            : await detail(owner, { id: r.id }),
                        ),
                      )
                    }
                  >
                    View workout
                  </button>
                </article>
              ))
            )}
            <div className="row">
              {!!query.offset && (
                <button
                  onClick={() =>
                    browse({ ...query, offset: query.offset! - 12 })
                  }
                >
                  Previous results
                </button>
              )}
              {connected && history.rows.length === 12 && (
                <button
                  onClick={() =>
                    browse({ ...query, offset: (query.offset || 0) + 12 })
                  }
                >
                  Next results
                </button>
              )}
            </div>
          </section>
          {templates && (
            <Dialog title="Choose workout" close={() => choose(undefined)}>
              {!templates.length && (
                <p>No templates here. Save a workout in Weekly plans.</p>
              )}
              {templates.map((t) => (
                <button
                  disabled={busy}
                  key={t.seq}
                  onClick={() => begin({ mode: "Template", version: t.seq })}
                >
                  {t.name} · v{t.seq}
                </button>
              ))}
              {offset > 0 && (
                <button onClick={() => menu(offset - 20)}>Previous</button>
              )}
              {connected && templates.length === 20 && (
                <button onClick={() => menu(offset + 20)}>More</button>
              )}
              {error && <p className="warning">{error}</p>}
            </Dialog>
          )}
          {past?.actual && (
            <Dialog title="Workout summary" close={() => view(undefined)}>
              <p className="text-sm text-accent">
                Server confirmed · {past.session.state} · Revision{" "}
                {past.session.revision}
              </p>
              <Summary
                session={past.session}
                actual={past.actual}
                earned={past.earned}
                imperial={imperial}
              />
              <div className="row">
                <button
                  className="primary"
                  disabled={busy}
                  onClick={() =>
                    begin({ mode: "Repeat", origin: past.session.id })
                  }
                >
                  Repeat workout
                </button>
                <button
                  disabled={busy}
                  onClick={() =>
                    run(async () => {
                      await store(createLive(past.session, past.actual!));
                      focus(0);
                      view(undefined);
                      compare(past);
                    })
                  }
                >
                  Correct workout
                </button>
                <button
                  disabled={busy || !connected}
                  onClick={() => {
                    if (
                      confirm(
                        "Delete this workout from history? A private audit revision is retained.",
                      )
                    )
                      run(async () => {
                        const result = await send(owner, {
                          id: past.session.id,
                          base: past.session.revision,
                          op: "delete",
                          command: uuid(),
                        });
                        if (result !== "ok") throw Error("Refresh");
                        view(undefined);
                        list(await historyPage(owner, query));
                        await sync(true);
                      });
                  }}
                >
                  Delete workout
                </button>
              </div>
              {error && <p role="alert">{error}</p>}
            </Dialog>
          )}
        </>
      )}
    </div>
  );
}
