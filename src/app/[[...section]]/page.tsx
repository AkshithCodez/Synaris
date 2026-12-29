import Link from "next/link";
import { Progress } from "@/features/progress/dashboard";
import { readProgress } from "@/features/progress/actions";
import { photosEnabled } from "@/features/progress/vault";
import { Logger } from "@/features/workouts/logger";
import { historyPage } from "@/features/workouts/actions";
import { Planner } from "@/features/training/planner";
import { loadSchedule } from "@/features/training/actions";
import { Library } from "@/features/exercises/library";
import { notFound, redirect } from "next/navigation";
import { ProfileEditor } from "@/features/profile/editor";
import { ProfileHome } from "@/features/profile/home";
import {
  House,
  Dumbbell,
  ChartNoAxesCombined,
  Swords,
  Utensils,
  LogOut,
} from "lucide-react";
import { Brand } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/states";
import { readOwnProfile, requireUser } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import { Logout } from "@/features/sync/logout";
import { Device } from "@/features/sync/provider";

const sections = [
  {
    href: "/",
    label: "Home",
    icon: House,
    detail: "",
  },
  {
    href: "/train",
    label: "Train",
    icon: Dumbbell,
    detail: "Exercise library",
  },
  {
    href: "/progress",
    label: "Progress",
    icon: ChartNoAxesCombined,
    detail: "Your training history and personal records will appear here.",
  },
  {
    href: "/play",
    label: "Play",
    icon: Swords,
    detail:
      "Solo and team challenges, friends, guilds and rewards will appear here.",
  },
  {
    href: "/nutrition",
    label: "Nutrition",
    icon: Utensils,
    detail: "Optional meal and hydration tracking will appear here.",
  },
];
export default async function Shell({
  params,
  searchParams,
}: {
  params: Promise<{ section?: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { section } = await params;
  const active = sections.find(
    (s) => s.href === "/" + (section ?? []).join("/"),
  );
  const path = section?.join("/");
  const editor = path === "onboarding" || path === "profile";
  if (!editor && !active) notFound();
  const profile = await readOwnProfile();
  if (!profile.fitness && path !== "onboarding") redirect("/onboarding");
  if (profile.fitness && path === "onboarding") redirect("/");
  const owner = (await requireUser()).id;
  if (editor)
    return (
      <>
        <header className="mx-auto flex max-w-5xl items-center justify-between px-5 pt-[max(env(safe-area-inset-top),1.25rem)]">
          <Brand />
          <Logout owner={owner}>
            <Button variant="ghost" className="px-2">
              <LogOut size={17} aria-hidden />
              Sign out
            </Button>
          </Logout>
        </header>
        {profile.fitness ? (
          <div className="mx-auto max-w-5xl px-5">
            <Device owner={owner}>
              <ProfileEditor profile={profile} owner={owner} />
            </Device>
          </div>
        ) : (
          <ProfileEditor profile={profile} owner={owner} />
        )}
      </>
    );
  if (!active) notFound();
  const home = active.href === "/";
  const planning =
    active.href === "/train" && (await searchParams).planner === "1";
  const logging = active.href === "/train" && (await searchParams).live === "1";

  return (
    <div className="min-h-dvh pb-28">
      <a href="#content" className="sr-only focus:not-sr-only">
        Skip to content
      </a>
      <header className="border-b border-secondary bg-background pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-8">
          <Brand />
          <nav
            aria-label="Primary"
            className="fixed inset-x-0 bottom-0 z-10 flex justify-around border-t border-secondary bg-background pt-2 pb-[max(8px,env(safe-area-inset-bottom))] lg:static lg:gap-2 lg:border-0 lg:py-0"
          >
            {sections.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                aria-current={href === active.href ? "page" : undefined}
                className={cn(
                  "flex min-h-12 flex-1 flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium text-muted-foreground hover:bg-card lg:flex-row lg:gap-2 lg:px-4 lg:text-sm",
                  href === active.href && "bg-[#211832] text-accent",
                )}
              >
                <Icon size={20} aria-hidden />
                {label}
              </Link>
            ))}
          </nav>
          <Logout owner={owner}>
            <Button variant="ghost" className="px-2">
              <LogOut size={17} aria-hidden />
              Sign out
            </Button>
          </Logout>
        </div>
      </header>
      <main
        id="content"
        className="mx-auto max-w-5xl px-5 pt-8 sm:px-8 sm:pt-16"
      >
        <Device key={owner} owner={owner}>
          {active.href === "/progress" ? (
            <Progress
              key={owner}
              owner={owner}
              initial={await readProgress(owner)}
              photos={photosEnabled(owner)}
            />
          ) : active.href === "/train" ? (
            logging ? (
              <Logger
                key={owner}
                owner={owner}
                fitness={profile.fitness!}
                schedule={await loadSchedule(owner)}
                initial={await historyPage(owner)}
              />
            ) : planning ? (
              <Planner
                owner={owner}
                profile={profile}
                initial={await loadSchedule(owner)}
              />
            ) : (
              <Library params={await searchParams} fitness={profile.fitness} />
            )
          ) : (
            <>
              <h1 className="font-display text-4xl font-bold tracking-tight">
                {active.label}
              </h1>
              {home ? (
                <ProfileHome profile={profile} />
              ) : (
                <div className="mt-6 overflow-hidden rounded-3xl border border-secondary bg-card">
                  <div aria-hidden className="panorama h-40 sm:h-56" />
                  <EmptyState
                    icon={active.icon}
                    title={active.label + " is coming later"}
                  >
                    {active.detail}
                  </EmptyState>
                </div>
              )}
            </>
          )}
        </Device>
      </main>
    </div>
  );
}
