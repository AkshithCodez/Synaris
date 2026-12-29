"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import {
  ArrowRight,
  KeyRound,
  LoaderCircle,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { signIn, signInWithPassword, type AuthState } from "../actions";
import { Button } from "@/components/ui/button";
import { GoogleButton } from "@/components/auth/google-button";
import { PasswordField } from "@/components/auth/password-field";
import { brand } from "@/lib/brand";

export function LoginForm({
  allowSignup,
  next = "/",
  initialError,
}: {
  allowSignup: boolean;
  next?: string;
  initialError?: string;
}) {
  const [mode, setMode] = useState<"password" | "otp">("password");
  const [otpAttempt, setOtpAttempt] = useState(0);

  return (
    <div>
      <p className="mb-4 flex items-center gap-3 text-xs font-semibold tracking-[.2em] text-accent uppercase">
        <span className="size-2 rotate-45 bg-accent" />
        {allowSignup ? "Account access" : "Private access"}
      </p>
      <h1 className="font-display text-[clamp(2rem,4vw,2.65rem)] leading-tight font-bold tracking-[-.045em]">
        Sign in to {brand}
      </h1>
      <p className="mt-3 text-[15px] leading-6 text-muted-foreground">
        {mode === "password"
          ? "Continue with Google or sign in with your email and password."
          : "Enter your email to receive a one-time sign-in code."}
      </p>

      {initialError && (
        <p
          role="alert"
          className="mt-5 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {initialError}
        </p>
      )}

      <div className="mt-7">
        <GoogleButton next={next} />
      </div>

      <div className="my-6 flex items-center gap-3 text-xs font-medium tracking-wider text-muted-foreground uppercase">
        <span className="h-px flex-1 bg-border" />
        <span>or</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      {mode === "password" ? (
        <PasswordLoginForm next={next} />
      ) : (
        <OtpLoginAttempt
          key={otpAttempt}
          next={next}
          allowSignup={allowSignup}
          restart={() => setOtpAttempt((x) => x + 1)}
        />
      )}

      <div className="mt-5 text-center">
        <button
          type="button"
          onClick={() => setMode(mode === "password" ? "otp" : "password")}
          className="min-h-11 px-2 text-sm text-muted-foreground hover:text-accent"
        >
          {mode === "password"
            ? "Use a one-time email code instead"
            : "Sign in with password instead"}
        </button>
      </div>

      <div className="mt-6 flex items-center justify-between gap-3 border-t border-secondary pt-6 text-sm text-muted-foreground">
        <span className="flex items-center gap-2">
          <ShieldCheck size={18} className="shrink-0 text-accent" aria-hidden />
          {allowSignup ? "New to Synaris?" : "Invited members only"}
        </span>
        {allowSignup ? (
          <Link
            href="/signup"
            className="font-semibold text-accent hover:underline"
          >
            Create account
          </Link>
        ) : (
          <Link
            href="/signup"
            className="text-muted-foreground hover:text-foreground hover:underline"
          >
            Registration status
          </Link>
        )}
      </div>
    </div>
  );
}

function PasswordLoginForm({ next }: { next: string }) {
  const [state, action, busy] = useActionState<AuthState, FormData>(
    signInWithPassword,
    {},
  );
  const [email, setEmail] = useState("");

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <div>
        <label htmlFor="login-email" className="text-sm font-medium">
          Email address
        </label>
        <div className="relative mt-2">
          <Mail
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted-foreground"
            size={19}
          />
          <input
            id="login-email"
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
        id="login-password"
        name="password"
        label="Password"
        autoComplete="current-password"
      />

      <div className="flex justify-end">
        <Link
          href="/forgot-password"
          className="min-h-9 inline-flex items-center text-sm text-accent hover:underline"
        >
          Forgot password?
        </Link>
      </div>

      {!busy && state.error && (
        <div
          role="alert"
          className="space-y-2 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          <p>{state.error}</p>
          {state.unverified && state.email && (
            <Link
              href={`/verify-email?email=${encodeURIComponent(state.email)}`}
              className="inline-block font-semibold text-accent hover:underline"
            >
              Resend verification email
            </Link>
          )}
        </div>
      )}

      <Button disabled={busy} className="h-14 w-full text-base">
        {busy ? (
          <>
            <LoaderCircle className="animate-spin" aria-hidden />
            Signing in…
          </>
        ) : (
          <>
            Sign in
            <ArrowRight size={19} aria-hidden />
          </>
        )}
      </Button>
    </form>
  );
}

function OtpLoginAttempt({
  next,
  allowSignup,
  restart,
}: {
  next: string;
  allowSignup: boolean;
  restart: () => void;
}) {
  const [state, action, busy] = useActionState<AuthState, FormData>(signIn, {});
  const verifying = !!state.email;
  const Icon = verifying ? KeyRound : Mail;

  return (
    <form action={action}>
      <input type="hidden" name="next" value={next} />
      {verifying && <input name="email" type="hidden" value={state.email} />}
      <p
        aria-live="polite"
        className="mb-4 text-sm leading-6 break-words text-muted-foreground"
      >
        {verifying ? (
          <>
            {allowSignup
              ? "We sent a code to "
              : "If you have access, a code is on its way to "}
            <strong className="text-foreground">{state.email}</strong>.
          </>
        ) : (
          "Optional one-time code fallback for email access."
        )}
      </p>
      <label htmlFor="credential" className="text-sm font-medium">
        {verifying ? "Verification code" : "Email address"}
      </label>
      <div className="relative mt-2">
        <Icon
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted-foreground"
          size={19}
        />
        <input
          key={String(verifying)}
          id="credential"
          className="h-14 w-full rounded-xl border border-border bg-card pr-4 pl-12 text-base placeholder:text-[#938fa7] focus:border-accent"
          required
          name={verifying ? "code" : "email"}
          type={verifying ? "text" : "email"}
          inputMode={verifying ? "numeric" : "email"}
          autoComplete={verifying ? "one-time-code" : "email"}
          maxLength={verifying ? 10 : 254}
          pattern={verifying ? "[0-9]{6,10}" : undefined}
          placeholder={verifying ? "Enter code" : "you@example.com"}
        />
      </div>
      {!busy && state.error && (
        <p className="mt-3 text-sm text-destructive" role="alert">
          {state.error}
        </p>
      )}
      <Button disabled={busy} className="mt-5 h-14 w-full text-base">
        {busy ? (
          <>
            <LoaderCircle className="animate-spin" aria-hidden />
            Please wait…
          </>
        ) : (
          <>
            {verifying ? "Verify and sign in" : "Send sign-in code"}
            <ArrowRight size={19} aria-hidden />
          </>
        )}
      </Button>
      {verifying && (
        <Button
          type="button"
          variant="ghost"
          className="mt-3 w-full"
          disabled={busy}
          onClick={restart}
        >
          Use another email or request a new code
        </Button>
      )}
    </form>
  );
}
