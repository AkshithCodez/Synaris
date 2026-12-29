"use client";
import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, LoaderCircle, Mail } from "lucide-react";
import { requestPasswordReset, type AuthState } from "../actions";
import { Button } from "@/components/ui/button";
import { RESEND_COOLDOWN_SECONDS } from "@/lib/auth-validation";

export function ForgotPasswordForm() {
  const [state, action, busy] = useActionState<AuthState, FormData>(
    requestPasswordReset,
    {},
  );
  const [email, setEmail] = useState("");
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (state.success) {
      const id = setTimeout(() => setCooldown(RESEND_COOLDOWN_SECONDS), 0);
      return () => clearTimeout(id);
    }
  }, [state.success]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((c) => Math.max(0, c - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  return (
    <div>
      <p className="mb-4 flex items-center gap-3 text-xs font-semibold tracking-[.2em] text-accent uppercase">
        <span className="size-2 rotate-45 bg-accent" />
        Account recovery
      </p>
      <h1 className="font-display text-[clamp(2rem,4vw,2.65rem)] leading-tight font-bold tracking-[-.045em]">
        Reset your password
      </h1>
      <p className="mt-3 text-[15px] leading-6 text-muted-foreground">
        Enter your account email and we’ll send a secure recovery link if it
        exists.
      </p>

      <form action={action} className="mt-8 space-y-4">
        <div>
          <label htmlFor="forgot-email" className="text-sm font-medium">
            Email address
          </label>
          <div className="relative mt-2">
            <Mail
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted-foreground"
              size={19}
            />
            <input
              id="forgot-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-14 w-full rounded-xl border border-border bg-card pr-4 pl-12 text-base placeholder:text-[#938fa7] focus:border-accent"
            />
          </div>
        </div>

        {!busy && state.error && (
          <p
            role="alert"
            className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            {state.error}
          </p>
        )}

        {!busy && state.success && (
          <p
            aria-live="polite"
            className="rounded-xl border border-[#62df98]/40 bg-[#62df98]/10 px-4 py-3 text-sm text-[#62df98]"
          >
            {state.success}
          </p>
        )}

        <Button
          disabled={busy || cooldown > 0}
          className="h-14 w-full text-base"
        >
          {busy ? (
            <>
              <LoaderCircle className="animate-spin" aria-hidden />
              Sending…
            </>
          ) : cooldown > 0 ? (
            <>Try again in {cooldown}s</>
          ) : (
            <>
              Send recovery link
              <ArrowRight size={19} aria-hidden />
            </>
          )}
        </Button>
      </form>

      <div className="mt-6 border-t border-secondary pt-6">
        <Link
          href="/login"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-accent hover:underline"
        >
          <ArrowLeft size={16} aria-hidden />
          Back to sign in
        </Link>
      </div>
    </div>
  );
}
