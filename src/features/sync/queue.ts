import { database, restore } from "../workouts/storage";
import type { Live } from "../workouts/model";
import {
  eligible,
  outcome,
  type Packet,
  type Job,
  type Snapshot,
  type Basic,
} from "./model";
export const access = "synaris-trusted";
export type Cache = { time: number; data: Snapshot };
export const signal = () => window.dispatchEvent(new Event("queue-change"));
export async function read<T>(owner: string, store: string) {
  const db = await database();
  return new Promise<T | undefined>((resolve, reject) => {
    const req = db.transaction(store).objectStore(store).get(owner);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
export async function snapshot(owner: string) {
  if (localStorage.getItem(access) !== owner) return;
  const c = await read<Cache>(owner, "snapshots");
  if (
    c &&
    c.data?.owner === owner &&
    c.time > Date.now() - 7 * 86400000 &&
    Array.isArray(c.data.catalog) &&
    c.data.progress?.logs &&
    c.data.schedule?.week
  )
    return c;
}
function validate(owner: string, list: Job[]) {
  if (
    !Array.isArray(list) ||
    list.some(
      (x) =>
        x?.packet?.owner !== owner ||
        x.packet.schema !== 1 ||
        !Array.isArray(x.packet.depends) ||
        !x.packet.id ||
        !["pending", "sending", "retry", "auth", "conflict", "failed"].includes(
          x.state,
        ) ||
        !["workout", "measurement", "recovery"].includes(x.packet.kind) ||
        !x.packet.payload ||
        !Number.isInteger(x.attempts),
    )
  )
    throw Error("Unsupported local data");
  return list;
}
export async function jobs(owner: string) {
  return validate(owner, (await read<Job[]>(owner, "queue")) ?? []);
}
async function change(
  owner: string,
  fn: (list: Job[], tx: IDBTransaction) => void,
) {
  const db = await database();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(["queue", "drafts", "snapshots"], "readwrite"),
      store = tx.objectStore("queue"),
      req = store.get(owner);
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error ?? Error("Local write interrupted"));
    req.onsuccess = () => {
      try {
        const list = validate(owner, req.result ?? []);
        fn(list, tx);
        store.put(list, owner);
      } catch {
        tx.abort();
      }
    };
  });
  signal();
}
export async function removeCache(owner: string) {
  if (localStorage.getItem(access) === owner) localStorage.removeItem(access);
  await change(owner, (_, tx) => tx.objectStore("snapshots").delete(owner));
}
export async function enqueue(packet: Packet, draft?: Live) {
  await change(packet.owner, (list, tx) => {
    if (draft) {
      const store = tx.objectStore("drafts"),
        req = store.get(packet.owner);
      req.onsuccess = () => {
        if (
          req.result?.pending?.command !== packet.id ||
          req.result?.stamp !== draft.stamp
        )
          tx.abort();
        else store.delete(packet.owner);
      };
    }
    if (list.some((j) => j.packet.id === packet.id)) return;
    const prior = list.findLast((j) => j.packet.entity === packet.entity);
    list.push({
      packet: { ...packet, depends: prior ? [prior.packet.id] : [] },
      attempts: 0,
      state: "pending",
      after: 0,
    });
  });
}
export async function recover(owner: string) {
  const d = await restore(owner);
  if (d?.pending) {
    const p = d.pending;
    await enqueue(
      {
        kind: "workout",
        owner,
        schema: 1,
        id: p.command,
        entity: p.id,
        base: p.base,
        payload: p,
        start: d.session.offline ? d.session : undefined,
        created: Date.now(),
        depends: [],
      },
      d,
    );
  }
}
export async function discard(owner: string, id: string) {
  await change(owner, (list) => {
    const i = list.findIndex((x) => x.packet.id === id);
    if (
      i < 0 ||
      list[i]!.state === "sending" ||
      list.some((x) => x.packet.depends.includes(id))
    )
      throw Error("Dependency");
    list.splice(i, 1);
  });
}
async function request(owner: string, packet?: Packet, full = false) {
  return fetch("/api/device", {
    method: "POST",
    cache: "no-store",
    headers: { "Content-Type": "application/json", "x-synaris": "device" },
    body: JSON.stringify({ owner, packet, full }),
    signal: AbortSignal.timeout(18000),
  });
}
export async function pull(owner: string, full: boolean) {
  const r = await request(owner, undefined, full);
  if (!r.ok)
    throw Error(r.status === 401 || r.status === 403 ? "auth" : "network");
  const data: Basic | Snapshot = await r.json();
  if (data.owner !== owner) throw Error("auth");
  const time = Date.now();
  if (full && !("catalog" in data)) throw Error("Incomplete snapshot");
  if (full && "catalog" in data && localStorage.getItem(access) === owner) {
    try {
      await change(owner, (_, tx) =>
        tx.objectStore("snapshots").put({ data, time }, owner),
      );
    } catch {
      await caches.delete("synaris-media-v1");
      await change(owner, (_, tx) =>
        tx.objectStore("snapshots").put({ data, time }, owner),
      );
    }
  }
  return { data, time };
}
export async function drain(owner: string, manual = false) {
  const run = async () => {
    const done: Packet[] = [];
    if (!navigator.onLine) return done;
    let list = await jobs(owner);
    for (const job of list) {
      if (!eligible(job, list, manual)) continue;
      const p = job.packet;
      const update = (patch: Partial<Job> | null) =>
        change(owner, (rows) => {
          const i = rows.findIndex((x) => x.packet.id === p.id);
          if (i < 0) throw Error("Missing job");
          if (patch) Object.assign(rows[i]!, patch);
          else rows.splice(i, 1);
        });
      const attempts = manual ? 1 : job.attempts + 1;
      await update({ state: "sending", attempts });
      const status = await request(owner, p)
        .then(async (r) =>
          r.status === 200 ? ((await r.json()) === true ? 200 : 503) : r.status,
        )
        .catch(() => 0);
      if (status === 200) {
        await update(null);
        done.push(p);
        list = list.filter((j) => j !== job);
      } else {
        const result = outcome(status, attempts);
        await update(result);
        if (result.state === "auth" || result.state === "retry" || !status)
          break;
      }
    }
    return done;
  };
  return navigator.locks
    ? navigator.locks.request("synaris-sync-" + owner, run)
    : run();
}
