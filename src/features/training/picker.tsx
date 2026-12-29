import { useDevice } from "../sync/provider";
import type { Snapshot } from "../sync/model";
function fromCache(c: Snapshot, id: string) {
  const detail = c.catalog.find((x) => x.id === id);
  if (!detail) return Promise.reject(Error("Unavailable"));
  const {
    revision,
    name,
    equipment,
    metrics,
    primary_muscles,
    secondary_muscles,
    difficulty,
    laterality,
  } = detail;
  return Promise.resolve({
    detail,
    movement: {
      id,
      revision,
      name,
      equipment,
      metrics,
      primary_muscles,
      secondary_muscles,
      difficulty,
      laterality,
    },
  });
}
function cachedSearch(c: Snapshot, f: Filters) {
  const results = c.catalog.filter(
    (x) =>
      (!f.q ||
        [x.name, ...x.aliases]
          .join(" ")
          .toLowerCase()
          .includes(f.q.toLowerCase())) &&
      (!f.gear || x.equipment.some((k) => k === f.gear)) &&
      (!f.muscle ||
        [...x.primary_muscles, ...x.secondary_muscles].some(
          (k) => k === f.muscle,
        )) &&
      (!f.category || x.category === f.category) &&
      (!f.difficulty || x.difficulty === f.difficulty) &&
      (f.scope === "mine"
        ? x.personal
        : f.scope === "favorites"
          ? x.favorite
          : f.scope === "recent"
            ? x.recent
            : true),
  );
  const i = (Number(f.page || 1) - 1) * 12;
  return Promise.resolve({
    items: results.slice(i, i + 12),
    total: results.length,
  });
}
import { useState, useEffect } from "react";
import {
  alternatives,
  facets,
  scopes,
  terms,
  type Filters,
  type Page,
} from "../exercises/model";
import { Demonstration } from "../exercises/media";
import { Anatomy } from "../exercises/anatomy";
import { Dialog, Guidance, caution, type Fitness } from "./parts";
import { preview, search } from "./actions";
import type { Movement } from "./model";
export function Picker({
  owner,
  fitness,
  category,
  add,
  close,
  replace,
  initialId,
}: {
  owner: string;
  fitness: Fitness;
  category: string;
  add: (m: Movement) => void;
  close: () => void;
  replace: boolean;
  initialId?: string;
}) {
  const { cache } = useDevice();
  const [filters, filter] = useState<Filters>({
    category: /^push\b/i.test(category)
      ? "Push"
      : /^pull\b/i.test(category)
        ? "Pull"
        : "",
  });
  const [page, list] = useState<Page>(),
    [selected, select] = useState<Awaited<ReturnType<typeof preview>>>(),
    [status, say] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!initialId) return;
    let live = true;
    (!navigator.onLine && cache
      ? fromCache(cache, initialId)
      : preview(owner, initialId)
    )
      .then((result) => {
        if (live) select(result);
      })
      .catch(() => {
        if (live) say("Original preview unavailable. Search below.");
      });
    return () => {
      live = false;
    };
  }, [owner, initialId, cache]);
  useEffect(() => {
    let live = true;
    const timer = setTimeout(() => {
      (!navigator.onLine && cache
        ? cachedSearch(cache, filters)
        : search(owner, filters)
      )
        .then((data) => {
          if (live) list(data);
        })
        .catch(() => {
          if (live) say("Unable to load exercises. Try changing a filter.");
        });
    }, 180);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [owner, filters, cache]);
  function change(patch: Filters) {
    list(undefined);
    filter({ ...filters, page: "1", ...patch });
  }
  async function choose(id: string, insert = false) {
    setBusy(true);
    try {
      const result =
        selected?.detail.id === id
          ? selected
          : await (!navigator.onLine && cache
              ? fromCache(cache, id)
              : preview(owner, id));
      if (!insert) {
        select(result);
        say("");
        return;
      }
      const warning = caution(result.movement, fitness);
      if (
        (warning || fitness.injuries || fitness.exercise_restrictions) &&
        !confirm(
          [
            warning,
            "Check your restrictions and equipment. Include this exercise?",
          ]
            .filter(Boolean)
            .join("\n"),
        )
      )
        return;
      add(result.movement);
      say(result.movement.name + " added");
      select(undefined);
    } catch {
      say("Exercise unavailable. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  const d = selected?.detail,
    options = d ? alternatives(d, fitness) : null,
    n = Number(filters.page || 1);
  return (
    <Dialog
      title={replace ? "Replace exercise" : "Choose exercises"}
      close={close}
    >
      <Guidance fitness={fitness} />
      <div className="row sticky top-[72px] z-10 justify-between bg-card py-2">
        <span role="status" className="text-sm text-accent">
          {status}
        </span>
        <button className="primary" onClick={close}>
          Done
        </button>
      </div>
      {d ? (
        <>
          <div className="row">
            <button onClick={() => select(undefined)}>Back to results</button>
            <button
              className="primary"
              disabled={busy}
              onClick={() => choose(d.id, true)}
            >
              Use exercise
            </button>
          </div>
          <h3>{d.name}</h3>
          <p>{d.equipment.map((k) => terms.equipment[k]).join(", ")}</p>
          <Demonstration key={d.id} media={d.media} />
          <ol className="list-decimal pl-5">
            {d.steps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
          <p>{d.safety}</p>
          <div className="row">
            <Anatomy exercise={d} mini />
            <div>
              Primary ·{" "}
              {d.primary_muscles.map((k) => terms.muscles[k]).join(", ")}
              <br />
              Secondary ·{" "}
              {d.secondary_muscles.map((k) => terms.muscles[k]).join(", ") ||
                "—"}
            </div>
          </div>
          <h3>Alternatives</h3>
          {options?.length ? (
            options.map((o) => (
              <button key={o.id} disabled={busy} onClick={() => choose(o.id)}>
                {o.name} · {o.reason}
              </button>
            ))
          ) : (
            <p>No eligible alternatives.</p>
          )}
        </>
      ) : (
        <>
          <label>
            Search library
            <input
              type="search"
              value={filters.q || ""}
              onChange={(e) => change({ q: e.target.value })}
            />
          </label>
          <div className="row">
            {Object.entries(scopes).map(([k, v]) => (
              <button
                key={k}
                aria-pressed={(filters.scope || "all") === k}
                onClick={() => change({ scope: k })}
              >
                {v}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {Object.entries(facets)
              .filter(([k]) =>
                ["category", "muscle", "gear", "difficulty"].includes(k),
              )
              .map(([k, [label, choices]]) => (
                <label key={k}>
                  {label}
                  <select
                    value={filters[k] || ""}
                    onChange={(e) => change({ [k]: e.target.value })}
                  >
                    <option value="">All</option>
                    {Object.entries(choices).map(([key, v]) => (
                      <option key={key} value={key}>
                        {v}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
          </div>
          {!page ? (
            <p>Loading exercises…</p>
          ) : !page.total ? (
            <p>
              {navigator.onLine
                ? "No exercises match."
                : "No cached match. Reconnect to search the full library."}
            </p>
          ) : (
            page.items.map((ex) => (
              <div key={ex.id} className="row border-t border-border pt-3">
                <div className="min-w-36 flex-1">
                  <h3>{ex.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {ex.primary_muscles.map((k) => terms.muscles[k]).join(", ")}{" "}
                    · {ex.equipment.map((k) => terms.equipment[k]).join(", ")}
                  </p>
                  <p className="warning">{caution(ex, fitness)}</p>
                </div>
                <button disabled={busy} onClick={() => choose(ex.id)}>
                  Preview
                </button>
                <button
                  disabled={busy}
                  aria-label={"Add " + ex.name}
                  className="primary"
                  onClick={() => choose(ex.id, true)}
                >
                  Add
                </button>
              </div>
            ))
          )}
          <div className="row">
            {n > 1 && (
              <button onClick={() => change({ page: String(n - 1) })}>
                Previous
              </button>
            )}
            {page && page.total > 12 * n && (
              <button onClick={() => change({ page: String(n + 1) })}>
                Next
              </button>
            )}
          </div>
        </>
      )}
    </Dialog>
  );
}
