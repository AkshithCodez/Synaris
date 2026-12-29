"use client";
import {
  useEffect,
  useState,
  useRef,
  useContext,
  createContext,
  useCallback,
  type ReactNode,
} from "react";
import { CloudCheck, CloudOff, RefreshCw, Moon } from "lucide-react";
import { Dialog } from "../training/parts";
import { restore } from "../workouts/storage";
import {
  jobs,
  pull,
  drain,
  discard,
  enqueue,
  recover,
  snapshot,
  removeCache,
  access,
  type Cache,
} from "./queue";
import { RecoveryPanel } from "./recovery";
import type { Basic, Job, Packet, Snapshot } from "./model";
import "../training/planner.css";
import "../progress/progress.css";

const Context = createContext<{
  cache?: Snapshot;
  submit: (p: Packet) => Promise<void>;
  sync: (manual?: boolean) => Promise<Packet[]>;
  version: number;
} | null>(null);
export const useDevice = () => useContext(Context)!;
const storageError =
  "Local storage unavailable, incompatible or full. Keep this tab open, close other tabs and free space. Do not clear site data.";
export function Device({
  owner,
  children,
  boot,
}: {
  owner: string;
  children: ReactNode;
  boot?: Cache;
}) {
  const [online, setOnline] = useState(true),
    [queue, list] = useState<Job[]>([]),
    [basic, report] = useState<Basic | undefined>(boot?.data),
    [cache, setCache] = useState(boot),
    [busy, wait] = useState(false),
    [draft, local] = useState(false),
    [message, say] = useState(""),
    [space, estimate] = useState(""),
    [panel, show] = useState(""),
    [version, update] = useState(0),
    [stamp, time] = useState(boot?.time ?? 0);
  const refreshed = useRef(false);
  const tail = useRef(Promise.resolve<Packet[]>([]));
  const inspect = useCallback(async () => {
    try {
      list(await jobs(owner));
      local(!!(await restore(owner)));
    } catch {
      say(storageError);
    }
  }, [owner]);
  const sync = useCallback(
    (manual = false) => {
      const task = tail.current.then(async () => {
        wait(true);
        say("");
        let done: Packet[] = [];
        try {
          await recover(owner);
          if (!navigator.onLine) return done;
          done = await drain(owner, manual);
          const full = localStorage.getItem(access) === owner;
          const result = await pull(owner, full);
          if (
            full &&
            "catalog" in result.data &&
            localStorage.getItem(access) === owner
          )
            setCache({ data: result.data, time: result.time });
          report(result.data);
          time(result.time);
          if (done.length || manual || refreshed.current) update((x) => x + 1);
          refreshed.current = true;
        } catch (e) {
          say(
            e instanceof Error && e.message === "auth"
              ? "Authentication required. Sign in again with the original account."
              : e instanceof DOMException ||
                  (e instanceof Error && /local|draft/i.test(e.message))
                ? storageError
                : "Refresh failed. Check your connection. Last confirmed data may be stale.",
          );
        } finally {
          await inspect();
          wait(false);
        }
        return done;
      });
      tail.current = task;
      return task;
    },
    [owner, inspect],
  );
  useEffect(() => {
    let alive = true;
    function connectivity() {
      setOnline(navigator.onLine);
      if (navigator.onLine && document.visibilityState !== "hidden")
        void sync();
    }
    function switched(e: StorageEvent) {
      if (
        (e.key === "synaris-current" && e.newValue !== owner) ||
        (boot && e.key === access && e.newValue !== owner)
      )
        location.replace(navigator.onLine ? "/login" : "/offline.html");
    }
    function restored(e: PageTransitionEvent) {
      if (e.persisted && localStorage.getItem("synaris-current") !== owner)
        location.replace(navigator.onLine ? "/login" : "/offline.html");
    }
    window.addEventListener("pageshow", restored);
    async function init() {
      try {
        const prior = localStorage.getItem(access);
        if (prior && prior !== owner) await removeCache(prior);
        localStorage.setItem("synaris-current", owner);
        const c = await snapshot(owner);
        if (!alive) return;
        if (c) {
          setCache(c);
          report(c.data);
          time(c.time);
        }
        if (navigator.storage?.estimate) {
          const { usage, quota } = await navigator.storage.estimate();
          if (quota) {
            estimate(
              Math.max(0, Math.floor((quota - (usage ?? 0)) / 1048576)) +
                " MB estimated free",
            );
            if ((usage ?? 0) > quota * 0.9)
              await caches.delete("synaris-media-v1");
          }
        }
      } catch {
        say(storageError);
      }
      if (alive) {
        setOnline(navigator.onLine);
        void sync();
      }
    }
    void init();
    window.addEventListener("storage", switched);
    window.addEventListener("online", connectivity);
    window.addEventListener("offline", connectivity);
    document.addEventListener("visibilitychange", connectivity);
    window.addEventListener("queue-change", inspect);
    window.addEventListener("draft-change", inspect);
    return () => {
      alive = false;
      window.removeEventListener("pageshow", restored);
      window.removeEventListener("storage", switched);
      window.removeEventListener("online", connectivity);
      window.removeEventListener("offline", connectivity);
      document.removeEventListener("visibilitychange", connectivity);
      window.removeEventListener("queue-change", inspect);
      window.removeEventListener("draft-change", inspect);
    };
  }, [owner, inspect, sync, boot]);
  useEffect(() => {
    const due = queue.filter(
      (x) =>
        x.state === "retry" &&
        !x.packet.depends.some((id) => queue.some((j) => j.packet.id === id)),
    );
    if (!due.length || !online || busy) return;
    const t = setTimeout(
      () => void sync(),
      Math.max(500, Math.min(...due.map((x) => x.after)) - Date.now()),
    );
    return () => clearTimeout(t);
  }, [queue, busy, online, sync]);
  async function submit(p: Packet) {
    if (
      p.owner !== owner ||
      queue.some(
        (x) =>
          x.packet.entity === p.entity ||
          (p.kind === "recovery" &&
            x.packet.kind === "recovery" &&
            x.packet.payload.day === p.payload.day),
      )
    )
      throw Error("Pending");
    try {
      await enqueue(p);
    } catch {
      say(storageError);
      throw Error("Storage");
    }
    await sync();
  }
  async function enable() {
    if (
      !confirm(
        "Trusted device only. Anyone using this browser may see your cached fitness data offline for up to seven days. Browser storage is not guaranteed or encrypted by Synaris. Enable?",
      )
    )
      return;
    try {
      localStorage.setItem(access, owner);
      await navigator.storage?.persist?.().catch(() => false);
      await sync(true);
    } catch {
      say(storageError);
    }
  }
  async function clear() {
    if (
      !confirm(
        (draft || queue.length ? "Unsynced work stays on this device. " : "") +
          "Remove the replaceable offline copy?",
      )
    )
      return;
    await removeCache(owner);
    setCache(undefined);
    if (boot) location.replace("/offline.html");
  }
  const problem = queue.some((x) => x.error);
  const when = stamp ? new Date(stamp).toLocaleString() : "Never";
  const full = cache?.data;
  return (
    <Context.Provider value={{ cache: full, sync, submit, version }}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3 text-sm">
        <button
          className="flex min-h-11 items-center gap-2 text-left text-accent"
          onClick={() => show("Sync and storage")}
        >
          {!online ? (
            <CloudOff size={17} />
          ) : busy ? (
            <RefreshCw size={17} />
          ) : (
            <CloudCheck size={17} />
          )}
          <span>
            {online ? "Online" : "Offline"} ·{" "}
            {busy
              ? "Syncing…"
              : queue.length
                ? queue.length + " pending"
                : stamp
                  ? "Confirmed copy"
                  : "Sync settings"}
            {draft ? " · Local draft" : ""}
            {problem ? " · Review" : ""}
          </span>
        </button>
        <button
          className="flex min-h-11 items-center gap-2"
          onClick={() => show("Recovery")}
        >
          <Moon size={16} />
          Recovery
        </button>
        {(boot || !online || queue.length > 0) && (
          <p className="w-full text-xs text-muted-foreground">
            Cached view · Last refresh {when} ·{" "}
            {queue.filter((x) => x.packet.kind === "workout").length} workouts
            and {queue.filter((x) => x.packet.kind === "measurement").length}{" "}
            measurements pending
          </p>
        )}
        {message && (
          <p className="w-full text-amber-200" role="alert">
            {message}
          </p>
        )}
        {!online && full && !boot && (
          <button
            onClick={() => location.replace("/device")}
            className="text-accent"
          >
            Open offline tools
          </button>
        )}
      </div>
      {panel && (
        <Dialog title={panel} close={() => show("")}>
          {panel === "Recovery" ? (
            basic ? (
              <RecoveryPanel data={basic} submit={submit} />
            ) : (
              <p>Connect once to load your check-ins.</p>
            )
          ) : (
            <>
              <div className="row">
                <button
                  className="primary"
                  disabled={!online || busy}
                  onClick={() => sync(true)}
                >
                  Sync now
                </button>
                {full ? (
                  <button onClick={clear}>Remove offline copy</button>
                ) : (
                  <button disabled={!online || busy} onClick={enable}>
                    Enable offline access
                  </button>
                )}
              </div>
              <p>
                {online ? "Online" : "Offline"} · Last successful refresh {when}
              </p>
              <p>
                {full
                  ? "Offline access enabled · " +
                    full.catalog.length +
                    " cached exercises · refreshed " +
                    new Date(cache!.time).toLocaleString()
                  : "Enable on a private device to reopen offline, start workouts and see cached history."}
              </p>
              <p>
                {space} · Browser data may be evicted. Sync before clearing site
                data. Drafts stay on this device.
              </p>
              {message && <p role="alert">{message}</p>}
              {(message.includes("Authentication") ||
                queue.some((x) => x.state === "auth")) && (
                <button onClick={() => location.replace("/login")}>
                  Sign in again
                </button>
              )}
              {(queue.length > 0 || draft) && (
                <button
                  onClick={async () => {
                    if (
                      !confirm(
                        "Export private unsynced entries as unencrypted JSON? Keep this file secure.",
                      )
                    )
                      return;
                    const url = URL.createObjectURL(
                      new Blob(
                        [
                          JSON.stringify(
                            {
                              jobs: await jobs(owner),
                              draft: await restore(owner),
                            },
                            null,
                            2,
                          ),
                        ],
                        { type: "application/json" },
                      ),
                    );
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = "synaris-recovery.json";
                    a.click();
                    setTimeout(() => URL.revokeObjectURL(url), 5000);
                  }}
                >
                  Export local work
                </button>
              )}
              {queue.map(({ packet: p, state, error, attempts }) => (
                <article
                  className="grid gap-2 rounded-xl border border-border p-4"
                  key={p.id}
                >
                  <p className="text-xs uppercase tracking-wider text-accent">
                    {p.kind} · {p.payload.op} · {state}
                  </p>
                  <h3>
                    {p.kind === "workout"
                      ? p.payload.actual?.name || "Workout"
                      : p.kind === "recovery"
                        ? p.payload.day
                        : p.payload.op === "measure"
                          ? p.payload.time.replace("T", " ")
                          : "Delete measurement"}
                  </h3>
                  {p.kind === "workout" && p.payload.actual && (
                    <p>
                      {p.payload.actual.items.reduce(
                        (n, i) => n + i.sets.filter((z) => z.done).length,
                        0,
                      )}{" "}
                      completed sets
                    </p>
                  )}
                  {p.kind === "measurement" &&
                    p.payload.op === "measure" &&
                    p.payload.reading.weight != null && (
                      <p>{p.payload.reading.weight} kg</p>
                    )}
                  <p>
                    Attempts {attempts} · {new Date(p.created).toLocaleString()}
                  </p>
                  {error && <p className="warning">{error}</p>}
                  <details>
                    <summary>Review local changes</summary>
                    <pre
                      className="max-h-56 overflow-auto text-xs"
                      tabIndex={0}
                    >
                      {JSON.stringify(p, null, 2)}
                    </pre>
                  </details>
                  {state === "conflict" && (
                    <details>
                      <summary>Confirmed version</summary>
                      <pre
                        className="max-h-56 overflow-auto text-xs"
                        tabIndex={0}
                      >
                        {JSON.stringify(
                          (p.kind === "recovery"
                            ? basic?.recovery.find(
                                (x) => x.day === p.payload.day,
                              )
                            : p.kind === "workout"
                              ? full?.details[p.entity]
                              : full?.progress.logs.find(
                                  (x) => x.id === p.entity,
                                )) ??
                            "Unavailable or deleted. Check online history.",
                          null,
                          2,
                        )}
                      </pre>
                    </details>
                  )}
                  {(state === "failed" || state === "conflict") && (
                    <button
                      disabled={busy}
                      onClick={async () => {
                        if (
                          confirm(
                            "Keep server history and discard this local change? Export first to retain a copy.",
                          )
                        ) {
                          try {
                            await discard(owner, p.id);
                            await sync(true);
                          } catch {
                            say("Resolve dependent entries first.");
                          }
                        }
                      }}
                    >
                      Keep server version
                    </button>
                  )}
                </article>
              ))}
            </>
          )}
        </Dialog>
      )}
      {children}
    </Context.Provider>
  );
}
