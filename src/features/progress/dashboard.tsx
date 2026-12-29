"use client";
import { useState, useEffect, useMemo } from "react";
import { useDevice } from "../sync/provider";
import { useRouter } from "next/navigation";
import { RefreshCw, Plus } from "lucide-react";
import { Dialog } from "../training/parts";
import { detail } from "../workouts/actions";
import { Summary } from "../workouts/display";
import { restore } from "../workouts/storage";
import type { Detail } from "../workouts/model";
import { Body } from "./body";
import { Records, Performance, Goals } from "./performance";
import { Consistency, Volume, Muscles, Overview, Weekly } from "./training";
import { Photos } from "./photos";
import type { Scope } from "./charts";
import { ranges, report, period, monday, shift, type Data } from "./analytics";
import { readProgress, writeProgress } from "./actions";
import "../training/planner.css";
import "./progress.css";

export function Progress({
  initial,
  owner,
  photos,
}: {
  initial: Data;
  owner: string;
  photos: boolean;
}) {
  const device = useDevice();
  const version = device.version;
  const router = useRouter();
  const [data, set] = useState(initial),
    [tab, select] = useState("Overview"),
    [label, choose] = useState("Last 30 days"),
    [custom, range] = useState(period(initial, "Last 30 days"));
  const [session, view] = useState<Detail>(),
    [msg, say] = useState(""),
    [busy, wait] = useState(false),
    [offline, flag] = useState(false),
    [draft, notice] = useState(""),
    [exercise, focus] = useState<string>();
  const p = useMemo(
    () =>
      label === "Custom" || tab === "Weekly" ? custom : period(data, label),
    [label, tab, custom, data],
  );
  const valid =
    !!p.from &&
    !!p.to &&
    p.from <= p.to &&
    p.from >= "1900-01-01" &&
    p.to <= shift(data.today, 6) &&
    p.to.length === 10;
  const r = useMemo(
    () => report(data, valid ? p : { from: data.today, to: data.today }),
    [data, p, valid],
  );
  useEffect(() => {
    function sync() {
      flag(!navigator.onLine);
      if (navigator.onLine)
        readProgress(owner)
          .then(set)
          .catch(() =>
            say("Refresh failed. Displaying the last confirmed data."),
          );
    }
    if (!navigator.onLine) sync();
    window.addEventListener("offline", sync);
    window.addEventListener("online", sync);
    restore(owner)
      .then((l) =>
        notice(
          l?.pending
            ? "Workout waiting to sync. Excluded from progress."
            : l
              ? "Local workout edits are excluded until confirmed."
              : "",
        ),
      )
      .catch(() => notice("Local workout status unavailable."));
    return () => {
      window.removeEventListener("offline", sync);
      window.removeEventListener("online", sync);
    };
  }, [owner, data]);
  useEffect(() => {
    if (version && navigator.onLine)
      readProgress(owner)
        .then(set)
        .catch(() => say("Refresh failed. Last confirmed view."));
  }, [owner, version]);
  function go(name: string, id?: string) {
    if (name === "Weekly") {
      const start = monday(data.today);
      range({ from: start, to: shift(start, 6) });
      choose("This week");
    }
    select(name);
    focus(id);
    say("");
  }
  async function refresh() {
    wait(true);
    say("");
    try {
      set(await readProgress(owner));
    } catch {
      say("Refresh failed. Displaying the last confirmed data.");
    } finally {
      wait(false);
    }
  }
  const s: Scope = {
    data,
    r,
    p,
    imp: data.units === "imperial",
    go,
    exercise,
    open: async (id) => {
      wait(true);
      say("");
      try {
        const result =
          !navigator.onLine && device.cache
            ? device.cache.details[id]
            : await detail(owner, { id });
        if (result?.actual) view(result);
        else throw Error();
      } catch {
        say("Workout unavailable. Refresh to check for changes.");
      } finally {
        wait(false);
      }
    },
    save: async (payload) => {
      if (payload.op === "measure" || payload.op === "delete") {
        try {
          await device.submit({
            schema: 1,
            id: crypto.randomUUID(),
            kind: "measurement",
            owner,
            entity: payload.id ?? crypto.randomUUID(),
            created: Date.now(),
            base: payload.revision ?? 0,
            depends: [],
            payload: { ...payload, zone: data.zone },
          });
          if (navigator.onLine) await refresh();
          else
            say("Measurement pending. Only confirmed readings appear below.");
          return "";
        } catch {
          return "Check pending changes and device storage before retrying.";
        }
      }
      if (!navigator.onLine) return "Reconnect to update targets.";
      try {
        const issue = await writeProgress(owner, payload);
        if (issue) return issue;
        await refresh();
        await device.sync(true);
        router.refresh();
        return "";
      } catch {
        return "Unable to confirm. Refresh before retrying.";
      }
    },
  };
  const tabs = [
    "Overview",
    "Body",
    "Strength",
    "Exercises",
    "Volume",
    "Muscles",
    "Cardio",
    "Consistency",
    "Records",
    "Weekly",
    "Goals",
    ...(photos ? ["Photos"] : []),
  ];
  return (
    <div className="planner analytics">
      <header className="row justify-between">
        <div>
          <h1 className="font-display text-4xl font-bold tracking-tight">
            Progress
          </h1>
          <p>
            {offline
              ? "Offline · last confirmed view"
              : "Server-confirmed records"}{" "}
            · {data.zone}
          </p>
        </div>
        <div className="row">
          <button
            disabled={busy}
            aria-label="Refresh progress"
            onClick={refresh}
          >
            <RefreshCw size={17} />
          </button>
          {tab === "Overview" && (
            <button className="primary" onClick={() => go("Body")}>
              <Plus size={17} />
              Measurements
            </button>
          )}
        </div>
      </header>
      {draft && <p className="warning">{draft}</p>}
      <nav aria-label="Progress sections" className="subnav">
        {tabs.map((k) => (
          <button key={k} aria-pressed={k === tab} onClick={() => go(k)}>
            {k}
          </button>
        ))}
      </nav>
      {!["Weekly", "Goals", "Photos"].includes(tab) && (
        <div className="range">
          <label>
            Date range
            <select
              value={label}
              onChange={(e) => {
                range(p);
                choose(e.target.value);
              }}
            >
              {ranges.map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </label>
          {label === "Custom" ? (
            <>
              <label>
                From
                <input
                  type="date"
                  value={p.from}
                  min="1900-01-01"
                  onChange={(e) => range({ ...p, from: e.target.value })}
                />
              </label>
              <label>
                Through
                <input
                  type="date"
                  value={p.to}
                  max={shift(data.today, 6)}
                  onChange={(e) => range({ ...p, to: e.target.value })}
                />
              </label>
            </>
          ) : (
            <p>
              {p.from} – {p.to}
            </p>
          )}
        </div>
      )}
      {busy && <p role="status">Refreshing…</p>}
      {msg && (
        <p role="alert" className="warning">
          {msg}
        </p>
      )}
      <div className="content" key={[tab, p.from, p.to].join("/")}>
        {!valid && tab !== "Goals" && tab !== "Photos" ? (
          <p role="alert">
            Choose a valid date range ending no more than six days ahead.
          </p>
        ) : tab === "Overview" ? (
          <Overview s={s} />
        ) : tab === "Body" ? (
          <Body scope={s} />
        ) : tab === "Volume" ? (
          <Volume s={s} />
        ) : tab === "Muscles" ? (
          <Muscles s={s} />
        ) : tab === "Consistency" ? (
          <Consistency s={s} />
        ) : tab === "Weekly" ? (
          <Weekly
            s={s}
            change={(next) => {
              range(next);
              choose("Custom");
            }}
          />
        ) : tab === "Records" ? (
          <Records scope={s} />
        ) : tab === "Goals" ? (
          <Goals scope={s} />
        ) : tab === "Photos" && photos ? (
          <Photos owner={owner} today={data.today} />
        ) : (
          <Performance scope={s} section={tab} />
        )}
      </div>
      {session?.actual && (
        <Dialog title="Workout detail" close={() => view(undefined)}>
          <Summary
            actual={session.actual}
            session={session.session}
            earned={session.earned}
            imperial={s.imp}
          />
        </Dialog>
      )}
    </div>
  );
}
