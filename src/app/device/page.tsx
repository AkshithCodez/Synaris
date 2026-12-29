"use client";
import { useEffect, useState } from "react";
import { Device, useDevice } from "@/features/sync/provider";
import { currentSchedule } from "@/features/sync/model";
import { snapshot, access, type Cache } from "@/features/sync/queue";
import { Logger } from "@/features/workouts/logger";
import { Progress } from "@/features/progress/dashboard";
function Tools() {
  const { cache: c } = useDevice();
  const [tab, go] = useState("Train");
  if (!c) return null;
  const schedule = currentSchedule(c);
  return (
    <>
      <nav className="mb-6 flex gap-4 text-accent">
        {["Train", "Schedule", "Progress"].map((x) => (
          <button
            className="min-h-11"
            aria-pressed={tab === x}
            key={x}
            onClick={() => go(x)}
          >
            {x}
          </button>
        ))}
        <button onClick={() => location.replace("/")} className="my-auto">
          Home
        </button>
      </nav>
      {tab === "Train" ? (
        <Logger
          owner={c.owner}
          fitness={c.fitness}
          schedule={schedule}
          initial={c.history}
        />
      ) : tab === "Progress" ? (
        <Progress owner={c.owner} initial={c.progress} photos={false} />
      ) : (
        <div className="planner grid gap-4">
          <h1>Saved schedule</h1>
          <p>{schedule.commitment ?? "—"} days per week · Edit online</p>
          {schedule.week.map((x) => (
            <details className="panel" key={x.date}>
              <summary>
                {x.date} · {x.day?.type ?? "Unassigned"} · {x.day?.name}
              </summary>
              <p>
                Version {x.version} · Assignment {x.assignment}
              </p>
              {x.day?.items.map((i, j) => (
                <p key={j}>
                  {i.ex.name} ·{" "}
                  {Object.entries(i.rx)
                    .map(([k, v]) => k + " " + v)
                    .join(" · ")}
                </p>
              ))}
            </details>
          ))}
        </div>
      )}
    </>
  );
}
export default function Offline() {
  const [boot, load] = useState<Cache>();
  useEffect(() => {
    async function init() {
      if (navigator.onLine) {
        location.replace("/");
        return;
      }
      const id = localStorage.getItem(access);
      if (id && id === localStorage.getItem("synaris-current")) {
        const data = await snapshot(id);
        if (data) load(data);
      }
    }
    init().catch(() => {});
  }, []);
  return (
    <main className="mx-auto max-w-5xl px-5 py-8">
      <p className="mb-5 font-display text-xl font-bold tracking-widest">
        SYNARIS
      </p>
      {boot ? (
        <Device owner={boot.data.owner} boot={boot}>
          <Tools />
        </Device>
      ) : (
        <>
          <h1 className="text-3xl font-bold">You&apos;re offline</h1>
          <p>
            Reconnect to sign in or refresh trusted device access. Your local
            drafts stay on this device.
          </p>
          <button className="text-accent" onClick={() => location.replace("/")}>
            Try again
          </button>
        </>
      )}
    </main>
  );
}
