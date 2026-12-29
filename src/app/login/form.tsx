"use client";
import { useActionState, useState } from "react";
import {
  ArrowRight,
  Mail,
  ShieldCheck,
  KeyRound,
  LoaderCircle,
} from "lucide-react";
import { signIn, type SignInState } from "../actions";
import { Button } from "@/components/ui/button";
import { brand } from "@/lib/brand";
export function LoginForm({ allowSignup }: { allowSignup: boolean }) {
  const [attempt, setAttempt] = useState(0);
  return (
    <Attempt
      key={attempt}
      restart={() => setAttempt(attempt + 1)}
      allowSignup={allowSignup}
    />
  );
}
function Attempt({
  restart,
  allowSignup,
}: {
  restart: () => void;
  allowSignup: boolean;
}) {
  const [state, action, busy] = useActionState<SignInState, FormData>(
    signIn,
    {},
  );
  const verifying = !!state.email;
  const Icon = verifying ? KeyRound : Mail;
  return (
    <section className="w-full max-w-[400px]">
      <p className="mb-4 flex items-center gap-3 text-xs font-semibold tracking-[.2em] text-accent uppercase">
        <span className="size-2 rotate-45 bg-accent" />
        {allowSignup ? "Account access" : "Private access"}
      </p>
      <h1 className="font-display text-[clamp(2rem,4vw,2.65rem)] leading-tight font-bold tracking-[-.045em]">
        {verifying ? "Check your inbox" : "Sign in to " + brand}
      </h1>
      <p
        aria-live="polite"
        className="mt-3 text-[15px] leading-6 break-words text-muted-foreground"
      >
        {verifying ? (
          <>
            {allowSignup
              ? "We sent a code to "
              : "If you have access, a code is on its way to "}
            <strong className="text-foreground">{state.email}</strong>.
          </>
        ) : (
          "Enter your email to receive a one-time sign-in code."
        )}
      </p>
      <form action={action} className="mt-8">
        {verifying && <input name="email" type="hidden" value={state.email} />}
        <label htmlFor="credential" className="text-sm font-medium">
          {verifying ? "Verification code" : "Email address"}
        </label>
        <div className="relative mt-2">
          <Icon
            aria-hidden
            className="absolute top-1/2 left-4 -translate-y-1/2 text-muted-foreground"
            size={19}
          />
          <input
            key={String(verifying)}
            id="credential"
            className="h-14 w-full rounded-xl border border-border bg-card pr-4 pl-12 placeholder:text-[#938fa7] focus:border-accent"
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
      <div className="mt-8 flex items-center gap-3 border-t border-secondary pt-6 text-sm text-muted-foreground">
        <ShieldCheck size={20} className="shrink-0 text-accent" aria-hidden />
        {allowSignup
          ? "New here? Your first code creates your account."
          : "Access is limited to invited members."}
      </div>
    </section>
  );
}
