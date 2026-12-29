"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  startTransition,
  useActionState,
  useEffect,
  useState,
  useTransition,
} from "react";
import {
  Star,
  SlidersHorizontal,
  Search,
  LockKeyhole,
  ArrowLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  facets,
  scopes,
  sorts,
  terms,
  train,
  type Filters,
  type Detail,
} from "./model";
import { mark, write } from "./actions";

const field =
  "min-h-12 w-full rounded-xl border border-[#595669] bg-background px-3 py-2 text-base font-normal";
function Select({
  name,
  label,
  values,
  value,
  all = false,
}: {
  name: string;
  label: string;
  values: Record<string, string>;
  value?: string;
  all?: boolean;
}) {
  return (
    <label className="grid min-w-0 gap-2 text-sm font-semibold">
      {label}
      <select
        name={name}
        className={field}
        defaultValue={value}
        required={!all}
      >
        {all && <option value="">All</option>}
        {Object.entries(values).map(([k, v]) => (
          <option key={k} value={k}>
            {v}
          </option>
        ))}
      </select>
    </label>
  );
}
export function SearchPanel({ filters }: { filters: Filters }) {
  const router = useRouter();
  const count = Object.keys(facets).filter((k) => filters[k]).length;
  const [open, setOpen] = useState(count > 0);
  const [busy, start] = useTransition();
  return (
    <div>
      <form
        role="search"
        className="mt-6"
        onSubmit={(e) => {
          e.preventDefault();
          const params = Object.fromEntries(
            [...new FormData(e.currentTarget)].map(([k, v]) => [
              k,
              String(v).trim(),
            ]),
          );
          start(() =>
            router.replace(train({ scope: filters.scope || "" }, params), {
              scroll: false,
            }),
          );
        }}
      >
        <div className="flex gap-2">
          <div className="relative flex-1">
            <input
              type="search"
              aria-label="Search exercises"
              name="q"
              placeholder="Search exercises or aliases"
              maxLength={100}
              defaultValue={filters.q}
              className={cn(field, "pr-12")}
            />
            <button
              aria-label="Search"
              className="absolute inset-y-0 right-0 grid w-12 place-items-center text-accent"
            >
              <Search size={20} />
            </button>
          </div>
          <Button
            variant="ghost"
            className="border border-border px-3 text-foreground"
            type="button"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            aria-label="Filters"
          >
            <SlidersHorizontal size={18} />
            <span className="hidden sm:inline">Filters</span>
            {count || null}
          </Button>
        </div>
        <div hidden={!open}>
          <div className="mt-4 grid grid-cols-1 gap-4 rounded-2xl border border-border bg-card p-4 min-[410px]:grid-cols-2 lg:grid-cols-4">
            {Object.entries(facets).map(([k, [label, values]]) => (
              <Select
                key={k}
                name={k}
                label={label}
                values={values}
                value={filters[k]}
                all
              />
            ))}
            {filters.scope !== "recent" && (
              <Select
                name="sort"
                label="Sort by"
                values={sorts}
                value={filters.sort}
              />
            )}
            <div className="flex items-end gap-4">
              <Link href="/train" className="py-3 text-sm text-accent">
                Reset
              </Link>
              <Button className="flex-1">Apply</Button>
            </div>
          </div>
        </div>
        {busy && <span role="status">Searching…</span>}
      </form>
      <nav aria-label="Library views" className="my-5 flex flex-wrap gap-1">
        {Object.entries(scopes).map(([k, v]) => (
          <Link
            key={k}
            scroll={false}
            prefetch={false}
            className="rounded-lg px-2.5 py-3 text-sm font-medium text-muted-foreground hover:bg-secondary aria-[current=page]:bg-[#302049] aria-[current=page]:text-[#dfcbff]"
            aria-current={(filters.scope || "all") === k ? "page" : undefined}
            href={train(filters, { scope: k, page: "" })}
          >
            {v}
          </Link>
        ))}
      </nav>
    </div>
  );
}
export function StarButton({
  owner,
  id,
  value,
  name,
}: {
  owner: string;
  id: string;
  value: boolean;
  name: string;
}) {
  const [pending, start] = useTransition();
  const [error, setError] = useState(false);
  return (
    <div>
      <button
        type="button"
        className="grid size-11 place-items-center rounded-lg text-muted-foreground hover:bg-secondary aria-pressed:text-[#ffd270]"
        aria-label={"Favorite " + name}
        aria-pressed={value}
        disabled={pending}
        onClick={() =>
          start(async () =>
            setError(!(await mark(owner, id, value ? "unstar" : "star"))),
          )
        }
      >
        <Star aria-hidden fill={value ? "currentColor" : "none"} size={20} />
      </button>
      {error && <span role="alert">Retry</span>}
    </div>
  );
}
export function Seen({ owner, id }: { owner: string; id: string }) {
  const [error, setError] = useState(false);
  useEffect(() => {
    void mark(owner, id, "view")
      .then((ok) => setError(!ok))
      .catch(() => setError(true));
  }, [owner, id]);
  return error ? <p role="status">Recent view could not be saved.</p> : null;
}
function Checks({
  name,
  label,
  values,
  selected = [],
}: {
  name: string;
  label: string;
  values: Record<string, string>;
  selected?: string[];
}) {
  return (
    <fieldset>
      <legend className="mb-3 font-semibold">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {Object.entries(values).map(([k, v]) => (
          <label
            className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-border px-3 text-sm has-checked:border-accent has-checked:bg-[#302049]"
            key={k}
          >
            <input
              type="checkbox"
              className="size-4 accent-primary"
              name={name}
              value={k}
              defaultChecked={selected.includes(k)}
            />
            {v}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
export function PersonalForm({
  owner,
  initial: e,
}: {
  owner: string;
  initial?: Detail;
}) {
  const [error, action, pending] = useActionState(write.bind(null, owner), "");
  const [archive, setArchive] = useState(false);
  const back = e ? train({ open: e.id }) : "/train";
  return (
    <div className="mx-auto max-w-3xl">
      <Link
        href={back}
        className="inline-flex items-center gap-2 py-3 text-sm text-accent"
      >
        <ArrowLeft size={16} />
        Cancel
      </Link>
      <h1 className="font-display text-3xl font-bold">
        {e ? "Edit exercise" : "New exercise"}
      </h1>
      <p className="mt-3 flex gap-2 text-sm text-muted-foreground">
        <LockKeyhole size={17} />
        Private to your account
      </p>
      <form
        className="mt-6 space-y-6"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          if (archive) form.set("intent", "archive");
          startTransition(() => action(form));
        }}
      >
        {e && (
          <>
            <input type="hidden" name="id" value={e.id} />
            <input type="hidden" name="revision" value={e.revision} />
          </>
        )}
        <fieldset disabled={pending || archive} className="min-w-0 space-y-7">
          <label className="grid gap-2 font-semibold">
            Exercise name
            <input
              name="name"
              defaultValue={e?.name}
              required
              minLength={2}
              maxLength={100}
              className={field}
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              name="pattern"
              label="Movement"
              values={terms.patterns}
              value={e?.pattern}
            />
            <Select
              name="category"
              label="Category"
              values={terms.categories}
              value={e?.category}
            />
            <Select
              name="mechanics"
              label="Mechanics"
              values={terms.mechanics}
              value={e?.mechanics}
            />
            <Select
              name="laterality"
              label="Execution"
              values={terms.laterality}
              value={e?.laterality}
            />
            <Select
              name="difficulty"
              label="Difficulty"
              values={terms.difficulty}
              value={e?.difficulty}
            />
          </div>
          <Checks
            name="equipment"
            label="Required equipment"
            values={terms.equipment}
            selected={e?.equipment}
          />
          <Checks
            name="primary_muscles"
            label="Primary muscles"
            values={terms.muscles}
            selected={e?.primary_muscles}
          />
          <Checks
            name="secondary_muscles"
            label="Secondary muscles (optional)"
            values={terms.muscles}
            selected={e?.secondary_muscles}
          />
          <Checks
            name="metrics"
            label="Tracking metrics"
            values={terms.metrics}
            selected={e?.metrics}
          />
          <label className="grid gap-2 font-semibold">
            Instructions (one step per line)
            <textarea
              className={field}
              name="instructions"
              maxLength={2000}
              defaultValue={e?.steps.join("\n")}
              rows={4}
            />
          </label>
          <label className="grid gap-2 font-semibold">
            Private notes
            <textarea
              name="notes"
              className={field}
              maxLength={1000}
              defaultValue={e?.notes}
            />
          </label>
        </fieldset>
        {error && (
          <p role="alert" className="text-destructive">
            {error}
          </p>
        )}
        {archive && (
          <p>This will hide this exercise while keeping its original ID.</p>
        )}
        <div className="flex flex-wrap justify-between gap-2">
          {e && (
            <Button
              variant="ghost"
              type="button"
              disabled={pending}
              onClick={() => setArchive(!archive)}
            >
              {archive ? "Keep exercise" : "Archive"}
            </Button>
          )}
          <Button disabled={pending} type="submit">
            {pending
              ? "Saving…"
              : archive
                ? "Confirm archive"
                : "Save exercise"}
          </Button>
        </div>
      </form>
    </div>
  );
}
