import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Dumbbell,
  Plus,
  ShieldCheck,
} from "lucide-react";
import { Suspense } from "react";
import { authClient, requireUser } from "@/lib/supabase";
import type { Profile } from "@/features/profile/model";
import { EmptyState, Loading } from "@/components/ui/states";
import { StarButton, SearchPanel, Seen, PersonalForm } from "./controls";
import { Anatomy } from "./anatomy";
import { Demonstration } from "./media";
import {
  alternatives,
  exerciseId,
  filtersFor,
  terms,
  train,
  type Filters,
  type Detail,
  type Exercise,
} from "./model";

type Props = {
  params: Record<string, string | string[] | undefined>;
  fitness: Profile["fitness"];
};
const backStyle =
  "inline-flex min-h-11 items-center gap-2 py-2 text-sm font-medium text-accent";
const heading = "font-display text-2xl font-bold tracking-tight";
const gear = (e: Pick<Exercise, "equipment">) =>
  e.equipment.map((k) => terms.equipment[k]).join(" · ");
function DetailView({
  exercise: e,
  fitness,
  owner,
  filters,
}: {
  exercise: Detail;
  fitness: Profile["fitness"];
  owner: string;
  filters: Filters;
}) {
  const suggestions = alternatives(e, fitness);
  const variations = e.related.filter((r) => r.variation);
  return (
    <article>
      <Seen owner={owner} id={e.id} />
      <Link className={backStyle} href={train(filters)}>
        <ArrowLeft size={16} />
        Exercise library
      </Link>
      <div className="mt-2 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-accent">
            {terms.categories[e.category]} · {terms.difficulty[e.difficulty]}
            {e.verification === "pending" && " · Pending review"}
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight break-words sm:text-4xl">
            {e.name}
          </h1>
          <p className="mt-2 text-muted-foreground">{gear(e)}</p>
        </div>
        <StarButton owner={owner} id={e.id} name={e.name} value={e.favorite} />
      </div>
      {e.personal && (
        <Link href={train(filters, { edit: e.id })} className={backStyle}>
          Edit private exercise <ArrowRight size={16} />
        </Link>
      )}
      <div className="mt-6 grid items-start gap-6 md:grid-cols-[minmax(0,1.65fr)_minmax(295px,1fr)]">
        <div className="min-w-0 space-y-6">
          <Demonstration key={e.id} media={e.media} />
          {e.description && <p>{e.description}</p>}
          <section>
            <h2 className={heading}>How to perform</h2>
            <ol className="mt-4 space-y-4">
              {e.steps.map((step, i) => (
                <li key={i} className="flex gap-3 leading-6">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#302049] text-sm text-accent">
                    {i + 1}
                  </span>
                  <span className="min-w-0 break-words">{step}</span>
                </li>
              ))}
            </ol>
            {!e.steps.length && (
              <p className="text-muted-foreground">
                {e.instructions_status === "pending"
                  ? "Instructions pending — factual metadata only until reviewed guidance is added."
                  : "No instructions added."}
              </p>
            )}
          </section>
          {e.notes && (
            <p className="whitespace-pre-wrap break-words">
              <strong>Private notes</strong>
              <br />
              {e.notes}
            </p>
          )}
          {e.mistakes.length > 0 && (
            <section>
              <h2 className={heading}>Common mistakes</h2>
              <p className="mt-2">{e.mistakes.join(". ")}.</p>
            </section>
          )}
          <section className="rounded-xl border border-border bg-card p-5">
            <h2 className="mb-2 flex items-center gap-2 font-semibold">
              <ShieldCheck size={18} aria-hidden className="text-accent" />
              Safety
            </h2>
            {e.safety ||
              "Personal exercise. Check technique with a qualified coach and stop if you feel pain."}
          </section>
        </div>
        <aside className="min-w-0 space-y-5">
          <Anatomy exercise={e} />
          <dl className="space-y-4 rounded-2xl border border-border p-5 text-sm">
            {Object.entries({
              Movement: terms.patterns[e.pattern],
              Mechanics: terms.mechanics[e.mechanics],
              Execution: terms.laterality[e.laterality],
              Tracking: e.metrics.map((k) => terms.metrics[k]).join(" · "),
            }).map(([k, v]) => (
              <div key={k}>
                <dt className="mb-1 text-muted-foreground">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
      <div className="mt-8 grid gap-6 border-t border-border pt-6 sm:grid-cols-2">
        <section>
          <h2 className={heading}>Alternatives</h2>
          {suggestions === null ? (
            <p className="mt-3">
              Suggestions are paused because your profile includes exercise
              restrictions or injury notes. Review options with a qualified
              professional.
            </p>
          ) : (
            <>
              <p className="my-3 text-sm text-muted-foreground">
                Matched by movement, muscles, equipment and difficulty. These
                are not medical substitutes.
              </p>
              {suggestions.map((r) => (
                <Link
                  prefetch={false}
                  key={r.id}
                  href={train(filters, { open: r.id })}
                  className="block rounded-xl bg-card px-4 py-3 mb-2 break-words text-accent"
                >
                  {r.name}
                  <span className="block text-sm text-muted-foreground">
                    {r.reason} · {gear(r)}
                  </span>
                </Link>
              ))}
              {!suggestions.length && (
                <p>No matching alternatives for this profile.</p>
              )}
            </>
          )}
        </section>
        <section>
          <h2 className={heading}>Variations</h2>
          {variations.length ? (
            <>
              <p className="my-3 text-sm text-muted-foreground">
                Related entries for reference only, without a suitability
                assessment.
              </p>
              {variations.map((r) => (
                <Link
                  key={r.id}
                  prefetch={false}
                  href={train(filters, { open: r.id })}
                  className="block py-3 text-accent"
                >
                  {r.name} →
                </Link>
              ))}
            </>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">
              No linked variations yet.
            </p>
          )}
        </section>
      </div>
      <footer className="mt-6 text-sm text-muted-foreground">
        {e.source} · {e.license} · {e.attribution}
        {!e.personal && " · Trainer review pending"}
      </footer>
    </article>
  );
}
export function Library(props: Props) {
  return (
    <Suspense key={JSON.stringify(props.params)} fallback={<Loading />}>
      <Results {...props} />
    </Suspense>
  );
}
async function Results({ params, fitness }: Props) {
  const user = await requireUser();
  const client = await authClient();
  if (!client) throw Error("Library unavailable");
  const filters = filtersFor(params);
  if (params.create === "1") return <PersonalForm owner={user.id} />;
  const target = params.edit || params.open;
  if (target) {
    const result =
      typeof target === "string" && exerciseId(target)
        ? await client.rpc("exercise_detail", { target })
        : null;
    if (result?.error) throw Error("Could not load exercise");
    if (!result?.data || (params.edit && !result.data.personal))
      return (
        <EmptyState icon={Dumbbell} title="Exercise unavailable">
          <Link className={backStyle} href="/train">
            Back to library
          </Link>
        </EmptyState>
      );
    return params.edit ? (
      <PersonalForm owner={user.id} initial={result.data} />
    ) : (
      <DetailView
        exercise={result.data}
        owner={user.id}
        fitness={fitness}
        filters={filters}
      />
    );
  }
  const { data, error } = await client.rpc("browse_exercises", { filters });
  if (error || !data) throw Error("Could not load library");
  const page = Number(filters.page || 1);
  const last = Math.ceil(data.total / 12);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-bold tracking-tight">
            Train
          </h1>
          <p className="mt-2 text-muted-foreground">
            Exercise library · Starter collection
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/train?live=1"
            className="inline-flex min-h-12 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-white"
          >
            Log workout
          </Link>
          <Link
            href="/train?planner=1"
            className="inline-flex min-h-12 items-center rounded-xl bg-secondary px-4 text-sm font-semibold text-accent"
          >
            Weekly plans
          </Link>
          <Link
            href="/train?create=1"
            className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-white"
          >
            <Plus size={17} />
            New exercise
          </Link>
        </div>
      </div>
      <SearchPanel key={JSON.stringify(filters)} filters={filters} />
      <p role="status" className="mb-3 text-sm text-muted-foreground">
        {data.total} {data.total === 1 ? "exercise" : "exercises"}
        {filters.scope === "recent" ? " · Last viewed first" : ""}
      </p>
      {!data.items.length ? (
        <EmptyState
          title={
            filters.scope === "favorites"
              ? "No matching favorites"
              : "No exercises here yet"
          }
          icon={Dumbbell}
        >
          <p>Try another search or add a private exercise.</p>
          <Link className={backStyle} href="/train">
            Browse all
          </Link>
        </EmptyState>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {data.items.map((e) => (
            <div
              key={e.id}
              className="flex min-w-0 items-center rounded-2xl border border-secondary bg-card pr-2 hover:border-border"
            >
              <Link
                href={train(filters, { open: e.id })}
                prefetch={false}
                className="flex min-w-0 flex-1 items-center gap-3 rounded-xl p-3"
              >
                <Anatomy exercise={e} mini />
                <div className="min-w-0">
                  <span className="text-xs font-semibold text-accent">
                    {e.personal ? "Private · " : ""}
                    {terms.difficulty[e.difficulty]}
                  </span>
                  <h2 className="font-display text-lg font-bold leading-snug break-words">
                    {e.name}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {e.primary_muscles.map((k) => terms.muscles[k]).join(", ")}{" "}
                    · {gear(e)}
                  </p>
                </div>
              </Link>
              <StarButton
                owner={user.id}
                id={e.id}
                value={e.favorite}
                name={e.name}
              />
            </div>
          ))}
        </div>
      )}
      {last > 1 && (
        <nav
          className="mt-5 flex items-center justify-center gap-5"
          aria-label="Pages"
        >
          {page > 1 && (
            <Link
              className={backStyle}
              href={train(filters, { page: String(page - 1) })}
            >
              <ArrowLeft size={16} />
              Previous
            </Link>
          )}
          <span>
            {page} / {last}
          </span>
          {page < last && (
            <Link
              className={backStyle}
              href={train(filters, { page: String(page + 1) })}
            >
              Next
              <ChevronRight size={16} />
            </Link>
          )}
        </nav>
      )}
    </>
  );
}
