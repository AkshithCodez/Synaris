import Link from "next/link";
import {
  Pencil,
  CalendarDays,
  Clock3,
  Target,
  ShieldCheck,
} from "lucide-react";
import type { Profile } from "./model";
export function ProfileHome({ profile: p }: { profile: Profile }) {
  const f = p.fitness;
  if (!f) return null;
  return (
    <section className="mt-6 overflow-hidden rounded-3xl border border-border bg-card sm:grid sm:grid-cols-[33%_1fr]">
      <div
        aria-hidden
        className="h-40 bg-[url(/ascent.svg)] bg-cover bg-position-[center_41%] sm:h-auto"
      />
      <div className="p-5 sm:p-8">
        <p className="flex items-center gap-2 text-sm font-medium text-accent">
          <ShieldCheck size={17} aria-hidden />
          Profile complete
        </p>
        <h2 className="mt-2 font-display text-3xl font-bold tracking-tight break-words">
          {p.display_name}
        </h2>
        <p className="mt-1 break-all text-sm text-muted-foreground">
          @{p.username}
        </p>
        <div className="my-5 space-y-3 border-y border-border py-5 text-[15px]">
          <p className="flex items-center gap-3">
            <CalendarDays aria-hidden size={18} className="text-accent" />{" "}
            {p.current_days} days per week
          </p>
          {p.next_days && (
            <p className="text-sm text-muted-foreground">
              Changes to {p.next_days} days on {p.next_week}.
            </p>
          )}
          <p className="flex items-center gap-3">
            <Clock3 aria-hidden size={18} className="text-accent" />
            {f.duration_min} minutes per workout
          </p>
          <p className="flex items-center gap-3">
            <Target aria-hidden size={18} className="shrink-0 text-accent" />
            {f.goals.join(" · ")}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            Username lookup {p.discoverable ? "on" : "off"}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/settings/security"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-medium text-foreground hover:border-accent"
            >
              <ShieldCheck size={16} aria-hidden />
              Security
            </Link>
            <Link
              href="/profile"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-white hover:bg-[#6d37dc]"
            >
              <Pencil size={16} aria-hidden />
              Edit profile
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
