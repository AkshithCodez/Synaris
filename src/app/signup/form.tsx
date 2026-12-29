"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { ArrowRight, LoaderCircle, Mail, ShieldAlert } from "lucide-react";
import { signUpWithPassword, type AuthState } from "../actions";
import { Button } from "@/components/ui/button";
import { GoogleButton } from "@/components/auth/google-button";
import { PasswordField } from "@/components/auth/password-field";
import { brand } from "@/lib/brand";

export function SignUpForm({ allowSignup }: { allowSignup: boolean }) {
  const [state, action, busy] = useActionState<AuthState, FormData>(
    signUpWithPassword,
    {},
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  return (
    <div>
      <p className="mb-4 flex items-center gap-3 text-xs font-semibold tracking-[.2em] text-accent uppercase">
        <span className="size-2 rotate-45 bg-accent" />
        {allowSignup ? "New account" : "Private pilot"}
      </p>
      <h1 className="font-display text-[clamp(2rem,4vw,2.65rem)] leading-tight font-bold tracking-[-.045em]">
        {allowSignup
          ? `Create your ${brand} account`
          : "Registration is closed"}
      </h1>
      <p className="mt-3 text-[15px] leading-6 text-muted-foreground">
        {allowSignup
          ? "You’ll choose your username and fitness goals right after verifying your email."
          : "Public sign-up is currently disabled while Synaris is in private testing."}
      </p>

      {!allowSignup ? (
        <div className="mt-7 space-y-5">
          <div className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4 text-sm text-muted-foreground">
            <ShieldAlert
              size={20}
              className="mt-0.5 shrink-0 text-accent"
              aria-hidden
            />
            <p>
              If you already have an invited account, return to sign in using
              email/password, Google, or a one-time code.
            </p>
          </div>
          <Link
            href="/login"
            className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 text-base font-semibold text-white hover:bg-[#6d37dc]"
          >
            Back to sign in
            <ArrowRight size={19} aria-hidden />
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-7">
            <GoogleButton next="/onboarding" label="Continue with Google" />
          </div>

          <div className="my-6 flex items-center gap-3 text-xs font-medium tracking-wider text-muted-foreground uppercase">
            <span className="h-px flex-1 bg-border" />
            <span>or register with email</span>
            <span className="h-px flex-1 bg-border" />
          </div>

          <form action={action} className="space-y-4">
            <div>
              <label htmlFor="signup-email" className="text-sm font-medium">
                Email address
              </label>
              <div className="relative mt-2">
                <Mail
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted-foreground"
                  size={19}
                />
                <input
                  id="signup-email"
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

            <PasswordField
              id="signup-password"
              name="password"
              label="Password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              value={password}
              onChange={setPassword}
              showStrength
              minLength={8}
            />

            <PasswordField
              id="signup-confirm"
              name="confirmPassword"
              label="Confirm password"
              autoComplete="new-password"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={setConfirmPassword}
              minLength={8}
            />

            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-secondary bg-card/60 p-3 text-sm text-muted-foreground">
              <input
                type="checkbox"
                name="terms"
                required
                className="mt-0.5 size-5 shrink-0 accent-primary"
              />
              <span>
                I acknowledge that my email stays private for authentication and
                account recovery, and my fitness data remains private by
                default.
              </span>
            </label>

            {!busy && state.error && (
              <p
                role="alert"
                className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
              >
                {state.error}
              </p>
            )}

            <Button disabled={busy} className="h-14 w-full text-base">
              {busy ? (
                <>
                  <LoaderCircle className="animate-spin" aria-hidden />
                  Creating account…
                </>
              ) : (
                <>
                  Create account
                  <ArrowRight size={19} aria-hidden />
                </>
              )}
            </Button>
          </form>

          <p className="mt-6 border-t border-secondary pt-6 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-accent hover:underline"
            >
              Sign in
            </Link>
          </p>
        </>
      )}
    </div>
  );
}
