"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { updatePassword, type AuthState } from "../actions";
import { Button } from "@/components/ui/button";
import { PasswordField } from "@/components/auth/password-field";

export function ResetPasswordForm() {
  const [state, action, busy] = useActionState<AuthState, FormData>(
    updatePassword,
    {},
  );
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  return (
    <div>
      <p className="mb-4 flex items-center gap-3 text-xs font-semibold tracking-[.2em] text-accent uppercase">
        <span className="size-2 rotate-45 bg-accent" />
        Set new password
      </p>
      <h1 className="font-display text-[clamp(2rem,4vw,2.65rem)] leading-tight font-bold tracking-[-.045em]">
        Choose a new password
      </h1>
      <p className="mt-3 text-[15px] leading-6 text-muted-foreground">
        Use a strong password you don’t use on other sites.
      </p>

      <form action={action} className="mt-8 space-y-4">
        <PasswordField
          id="reset-password"
          name="password"
          label="New password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          value={password}
          onChange={setPassword}
          showStrength
          minLength={8}
        />

        <PasswordField
          id="reset-confirm"
          name="confirmPassword"
          label="Confirm new password"
          autoComplete="new-password"
          placeholder="Re-enter your new password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          minLength={8}
        />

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
              Updating password…
            </>
          ) : (
            <>
              Save new password
              <ArrowRight size={19} aria-hidden />
            </>
          )}
        </Button>
      </form>

      <p className="mt-6 border-t border-secondary pt-6 text-center text-sm text-muted-foreground">
        <Link href="/" className="font-medium text-accent hover:underline">
          Skip and return home
        </Link>
      </p>
    </div>
  );
}
