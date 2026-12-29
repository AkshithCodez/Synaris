import type { Live } from "./model";
const name = "synaris-live-v1";
let handle: Promise<IDBDatabase> | undefined;
export function database() {
  if (!handle)
    handle = new Promise((resolve, reject) => {
      const req = indexedDB.open(name, 2);
      req.onupgradeneeded = () => {
        for (const key of ["drafts", "queue", "snapshots"])
          if (!req.result.objectStoreNames.contains(key))
            req.result.createObjectStore(key);
      };
      req.onblocked = () => reject(Error("Close other tabs to upgrade"));
      req.onerror = () => {
        handle = undefined;
        reject(req.error);
      };
      req.onsuccess = () => {
        req.result.onversionchange = () => {
          req.result.close();
          handle = undefined;
        };
        resolve(req.result);
      };
    });
  return handle;
}
export async function restore(owner: string): Promise<Live | undefined> {
  const db = await database();
  return new Promise((resolve, reject) => {
    const req = db.transaction("drafts").objectStore("drafts").get(owner);
    req.onsuccess = () => {
      const x = req.result;
      if (
        x !== undefined &&
        (!x?.session?.id ||
          !Array.isArray(x.actual?.items) ||
          !x.session.planned?.items ||
          x.actual.items.some(
            (i: Live["actual"]["items"][number]) =>
              !i?.ex?.id || !Array.isArray(i.sets),
          ) ||
          !Number.isInteger(x.stamp))
      )
        reject(Error("Unreadable draft"));
      else resolve(x);
    };
    req.onerror = () => reject(req.error);
  });
}
export async function persist(
  owner: string,
  expected: Live | undefined,
  next: Live | undefined,
) {
  const db = await database();
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction("drafts", "readwrite"),
      store = tx.objectStore("drafts"),
      req = store.get(owner);
    tx.oncomplete = () => {
      window.dispatchEvent(new Event("draft-change"));
      resolve();
    };
    tx.onabort = () => {
      if (tx.error?.name === "QuotaExceededError")
        void caches.delete("synaris-media-v1");
      reject(tx.error || Error("Draft changed"));
    };
    req.onsuccess = () => {
      const prior: Live | undefined = req.result;
      if (
        prior?.session.id !== expected?.session.id ||
        prior?.stamp !== expected?.stamp
      ) {
        tx.abort();
        return;
      }
      if (next) store.put(next, owner);
      else store.delete(owner);
    };
  });
}
