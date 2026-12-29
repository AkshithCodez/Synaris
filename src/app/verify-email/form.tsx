"use client";
import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import {
  ArrowLeft,
  LoaderCircle,
  Mail,
  MailCheck,
  RefreshCw,
} from "lucide-react";
import { resendVerificationEmail, type AuthState } from "../actions";
import { Button } from "@/components/ui/button";
import { RESEND_COOLDOWN_SECONDS } from "@/lib/auth-validation";

export function VerifyEmailForm({ initialEmail }: { initialEmail: string }) {
  const [state, action, busy] = useActionState<AuthState, FormData>(
    resendVerificationEmail,
    {},
  );
  const [email, setEmail] = useState(initialEmail);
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
        Email verification
      </p>
      <h1 className="font-display text-[clamp(2rem,4vw,2.65rem)] leading-tight font-bold tracking-[-.045em]">
        Check your inbox
      </h1>
      <p className="mt-3 text-[15px] leading-6 break-words text-muted-foreground">
        {initialEmail ? (
          <>
            If an account is waiting for confirmation at{" "}
            <strong className="text-foreground">{initialEmail}</strong>, open
            the verification link in that email to activate your account and
            start onboarding.
          </>
        ) : (
          "Open the verification link sent to your email address to activate your account and continue to onboarding."
        )}
      </p>

      <div className="mt-6 flex items-start gap-3 rounded-2xl border border-border bg-card p-4 text-sm text-muted-foreground">
        <MailCheck
          size={20}
          className="mt-0.5 shrink-0 text-accent"
          aria-hidden
        />
        <p>
          Didn’t see it? Check your spam or promotions folder. Verification
          links expire after a short window for security.
        </p>
      </div>

      <form action={action} className="mt-6 space-y-4">
        <div>
          <label htmlFor="verify-email" className="text-sm font-medium">
            Email address
          </label>
          <div className="relative mt-2">
            <Mail
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted-foreground"
              size={19}
            />
            <input
              id="verify-email"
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
            <>Resend available in {cooldown}s</>
          ) : (
            <>
              <RefreshCw size={18} aria-hidden />
              Resend verification email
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
