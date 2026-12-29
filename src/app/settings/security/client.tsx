"use client";
import { useActionState, useState } from "react";
import {
  CheckCircle2,
  KeyRound,
  LoaderCircle,
  LockKeyhole,
  LogOut,
  Mail,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import {
  changePassword,
  requestAccountDeletion,
  requestPasswordReset,
  type AuthState,
} from "@/app/actions";
import { Button } from "@/components/ui/button";
import { PasswordField } from "@/components/auth/password-field";
import { Logout } from "@/features/sync/logout";

export function SecuritySettings({
  owner,
  email,
  emailVerified,
  providers,
}: {
  owner: string;
  email: string;
  emailVerified: boolean;
  providers: string[];
}) {
  const hasPassword = providers.includes("email");
  const hasGoogle = providers.includes("google");

  return (
    <div className="mt-8 space-y-6">
      {/* Private Email & Connected Methods */}
      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold">
          <Mail size={20} className="text-accent" aria-hidden />
          Private email &amp; sign-in methods
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Your email is strictly private for sign-in and recovery. It is never
          shown on your public player profile or username search.
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-secondary bg-background p-4">
          <div className="min-w-0">
            <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
              Account email
            </p>
            <p className="mt-1 break-all font-medium text-foreground">
              {email || "Unavailable"}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-foreground">
            <CheckCircle2
              size={14}
              className={emailVerified ? "text-[#62df98]" : "text-amber-400"}
              aria-hidden
            />
            {emailVerified ? "Verified" : "Unverified"}
          </span>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <MethodCard
            label="Email & password"
            connected={hasPassword}
            detail="Primary credential & recovery"
          />
          <MethodCard
            label="Google Sign-In"
            connected={hasGoogle}
            detail="OAuth 2.0 with PKCE"
          />
        </div>

        <p className="mt-4 text-xs text-muted-foreground">
          Planned future enhancements: Two-factor authentication (TOTP/MFA) and
          Apple Sign-In.
        </p>
      </section>

      {/* Change Password & Recovery */}
      <ChangePasswordSection email={email} hasPassword={hasPassword} />

      {/* Sessions */}
      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold">
          <LogOut size={20} className="text-accent" aria-hidden />
          Active sessions
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Sign out from this browser or revoke every active Synaris session on
          all devices. Unsynced local drafts remain isolated to your account ID
          after a warning.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Logout owner={owner} scope="local">
            <Button variant="ghost" className="border border-border">
              <LogOut size={16} aria-hidden />
              Sign out this device
            </Button>
          </Logout>
          <Logout owner={owner} scope="global">
            <Button
              variant="ghost"
              className="border border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <LogOut size={16} aria-hidden />
              Sign out all devices
            </Button>
          </Logout>
        </div>
      </section>

      {/* Account Deletion */}
      <DeleteAccountSection hasPassword={hasPassword} />
    </div>
  );
}

function MethodCard({
  label,
  connected,
  detail,
}: {
  label: string;
  connected: boolean;
  detail: string;
}) {
  return (
    <div className="rounded-xl border border-secondary bg-background p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="font-medium">{label}</span>
        <span
          className={
            connected
              ? "text-xs font-semibold text-[#62df98]"
              : "text-xs text-muted-foreground"
          }
        >
          {connected ? "Connected" : "Not linked"}
        </span>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
    </div>
  );
}

function ChangePasswordSection({
  email,
  hasPassword,
}: {
  email: string;
  hasPassword: boolean;
}) {
  const [state, action, busy] = useActionState<AuthState, FormData>(
    changePassword,
    {},
  );
  const [resetState, resetAction, resetBusy] = useActionState<
    AuthState,
    FormData
  >(requestPasswordReset, {});
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <h2 className="flex items-center gap-2 font-display text-xl font-bold">
        <KeyRound size={20} className="text-accent" aria-hidden />
        {hasPassword ? "Change password" : "Set a password"}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {hasPassword
          ? "Update your password to keep your account secure."
          : "Add a password to sign in with email as well as Google."}
      </p>

      <form action={action} className="mt-5 space-y-4">
        {hasPassword && (
          <PasswordField
            id="sec-current-password"
            name="currentPassword"
            label="Current password"
            autoComplete="current-password"
          />
        )}
        <PasswordField
          id="sec-new-password"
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
          id="sec-confirm-password"
          name="confirmPassword"
          label="Confirm new password"
          autoComplete="new-password"
          placeholder="Re-enter your new password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          minLength={8}
        />

        {!busy && state.error && (
          <p role="alert" className="text-sm text-destructive">
            {state.error}
          </p>
        )}
        {!busy && state.success && (
          <p aria-live="polite" className="text-sm text-[#62df98]">
            {state.success}
          </p>
        )}

        <Button disabled={busy} className="min-h-12">
          {busy ? (
            <>
              <LoaderCircle className="animate-spin" size={16} aria-hidden />
              Updating…
            </>
          ) : (
            <>
              <LockKeyhole size={16} aria-hidden />
              {hasPassword ? "Update password" : "Save password"}
            </>
          )}
        </Button>
      </form>

      {email && (
        <form
          action={resetAction}
          className="mt-5 border-t border-secondary pt-5"
        >
          <input type="hidden" name="email" value={email} />
          <p className="text-sm text-muted-foreground">
            Forgot your current password? We can send a recovery link to your
            private account email.
          </p>
          {!resetBusy && resetState.error && (
            <p role="alert" className="mt-2 text-sm text-destructive">
              {resetState.error}
            </p>
          )}
          {!resetBusy && resetState.success && (
            <p aria-live="polite" className="mt-2 text-sm text-[#62df98]">
              {resetState.success}
            </p>
          )}
          <Button
            variant="ghost"
            disabled={resetBusy}
            className="mt-3 border border-border"
          >
            {resetBusy ? "Sending…" : "Send password recovery email"}
          </Button>
        </form>
      )}
    </section>
  );
}

function DeleteAccountSection({ hasPassword }: { hasPassword: boolean }) {
  const [state, action, busy] = useActionState<AuthState, FormData>(
    requestAccountDeletion,
    {},
  );
  const [confirmation, setConfirmation] = useState("");

  return (
    <section className="rounded-2xl border border-destructive/40 bg-card p-5 sm:p-6">
      <h2 className="flex items-center gap-2 font-display text-xl font-bold text-destructive">
        <ShieldAlert size={20} aria-hidden />
        Delete account
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Account erasure permanently removes your profile, private fitness data,
        and linked sessions in accordance with retention requirements. This
        action cannot be undone.
      </p>

      <form action={action} className="mt-5 space-y-4">
        {hasPassword && (
          <PasswordField
            id="del-password"
            name="currentPassword"
            label="Verify current password"
            autoComplete="current-password"
            required={false}
          />
        )}
        <div>
          <label htmlFor="del-confirm" className="text-sm font-medium">
            Type <span className="font-mono text-destructive">DELETE</span> to
            confirm
          </label>
          <input
            id="del-confirm"
            name="confirmation"
            type="text"
            autoComplete="off"
            value={confirmation}
            onChange={(e) => setConfirmation(e.target.value)}
            placeholder="DELETE"
            className="mt-2 h-12 w-full rounded-xl border border-border bg-background px-4 text-base placeholder:text-[#938fa7] focus:border-destructive"
          />
        </div>

        {!busy && state.error && (
          <p role="alert" className="text-sm text-destructive">
            {state.error}
          </p>
        )}
        {!busy && state.success && (
          <p aria-live="polite" className="text-sm text-amber-200">
            {state.success}
          </p>
        )}

        <Button
          disabled={busy || confirmation.trim() !== "DELETE"}
          variant="ghost"
          className="border border-destructive/50 text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          {busy ? (
            <>
              <LoaderCircle className="animate-spin" size={16} aria-hidden />
              Verifying…
            </>
          ) : (
            <>
              <Trash2 size={16} aria-hidden />
              Request account deletion
            </>
          )}
        </Button>
      </form>
    </section>
  );
}
