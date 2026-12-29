import Link from "next/link";
import { ArrowLeft, LogOut, ShieldCheck } from "lucide-react";
import { Brand } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Logout } from "@/features/sync/logout";
import { requireUser } from "@/lib/supabase";
import { SecuritySettings } from "./client";

export default async function SecurityPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser("/settings/security");
  const params = await searchParams;
  const updated = params.updated === "password";
  const providers = Array.from(
    new Set(
      (user.identities ?? [])
        .map((id) => id.provider)
        .filter((p): p is string => typeof p === "string"),
    ),
  );
  if (providers.length === 0 && user.email) {
    providers.push("email");
  }

  return (
    <div className="min-h-dvh pb-20">
      <header className="border-b border-secondary bg-background pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-5 py-4">
          <Brand />
          <Logout owner={user.id}>
            <Button variant="ghost" className="px-2">
              <LogOut size={17} aria-hidden />
              Sign out
            </Button>
          </Logout>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 pt-8 sm:pt-12">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2 text-sm text-accent hover:underline"
        >
          <ArrowLeft size={16} aria-hidden />
          Back to Home
        </Link>

        <div className="mt-4 flex items-center gap-2 text-xs font-semibold tracking-[.18em] text-accent uppercase">
          <ShieldCheck size={16} aria-hidden />
          Account security
        </div>
        <h1 className="mt-2 font-display text-[clamp(1.85rem,4vw,2.5rem)] font-bold tracking-tight">
          Sign-in &amp; security
        </h1>
        <p className="mt-2 text-[15px] leading-6 text-muted-foreground">
          Manage your private authentication email, password, connected sign-in
          methods, and active sessions.
        </p>

        {updated && (
          <p
            aria-live="polite"
            className="mt-6 rounded-xl border border-[#62df98]/40 bg-[#62df98]/10 px-4 py-3 text-sm text-[#62df98]"
          >
            Your password was updated successfully.
          </p>
        )}

        <SecuritySettings
          owner={user.id}
          email={user.email ?? ""}
          emailVerified={Boolean(user.email_confirmed_at)}
          providers={providers}
        />
      </main>
    </div>
  );
}
