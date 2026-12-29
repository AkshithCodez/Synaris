"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  authClient,
  currentUser,
  getRequestOrigin,
  requireUser,
} from "@/lib/supabase";
import { flags } from "@/lib/config";
import {
  getAuthCallbackUrl,
  safeRedirectPath,
  validateEmail,
  validatePassword,
} from "@/lib/auth-validation";

export type AuthState = {
  email?: string;
  error?: string;
  success?: string;
  unverified?: boolean;
};

export type SignInState = AuthState;

function mapAuthError(
  error: { message?: string; status?: number; code?: string } | null,
) {
  if (!error) return "Authentication could not be completed. Please try again.";
  if (error.status === 429) {
    return "Too many attempts. Please wait a minute and try again.";
  }
  if (!error.status || error.status >= 500) {
    return "Authentication is temporarily unavailable. Please try again shortly.";
  }
  if (
    error.code === "email_not_confirmed" ||
    /email not confirmed/i.test(error.message ?? "")
  ) {
    return "Please verify your email address before signing in.";
  }
  if (
    error.code === "over_email_send_rate_limit" ||
    /rate limit/i.test(error.message ?? "")
  ) {
    return "Please wait before requesting another email.";
  }
  if (
    error.code === "signup_disabled" ||
    /signups? not allowed/i.test(error.message ?? "")
  ) {
    return "New account registration is currently closed.";
  }
  if (error.code === "weak_password") {
    return "Choose a stronger password with at least 8 characters, including a letter and a number.";
  }
  return "Invalid email or password. Check your details and try again.";
}

export async function signInWithPassword(
  _: AuthState,
  form: FormData,
): Promise<AuthState> {
  const email = String(form.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(form.get("password") ?? "");
  const next = safeRedirectPath(String(form.get("next") ?? ""), "/");

  const emailError = validateEmail(email);
  if (emailError) return { email, error: emailError };
  if (!password) return { email, error: "Enter your password." };

  const client = await authClient(true);
  if (!client) {
    return {
      email,
      error:
        "Sign-in needs a Supabase connection. See the setup guide in the repository.",
    };
  }

  const { data, error } = await client.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user || !data.session) {
    const unverified =
      error?.code === "email_not_confirmed" ||
      /email not confirmed/i.test(error?.message ?? "");
    return {
      email,
      unverified,
      error: mapAuthError(error),
    };
  }

  const { data: profile } = await client.rpc("my_fitness_profile", {});
  revalidatePath("/", "layout");
  redirect(profile && !profile.fitness ? "/onboarding" : next);
}

export async function signUpWithPassword(
  _: AuthState,
  form: FormData,
): Promise<AuthState> {
  if (!flags.allowSignup) {
    return {
      error:
        "New account registration is currently closed. Access is limited to invited members.",
    };
  }

  const email = String(form.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(form.get("password") ?? "");
  const confirmPassword = String(form.get("confirmPassword") ?? "");
  const accepted = form.get("terms") === "on";

  const emailError = validateEmail(email);
  if (emailError) return { email, error: emailError };

  const passwordError = validatePassword(password);
  if (passwordError) return { email, error: passwordError };

  if (password !== confirmPassword) {
    return { email, error: "Passwords do not match." };
  }
  if (!accepted) {
    return {
      email,
      error: "Acknowledge the privacy and terms notice to continue.",
    };
  }

  const client = await authClient(true);
  if (!client) {
    return {
      email,
      error:
        "Sign-up needs a Supabase connection. See the setup guide in the repository.",
    };
  }

  const origin = await getRequestOrigin();
  const emailRedirectTo = getAuthCallbackUrl(origin, "/onboarding");

  const { data, error } = await client.auth.signUp({
    email,
    password,
    options: { emailRedirectTo },
  });

  if (error) {
    if (error.status === 429 || !error.status || error.status >= 500) {
      return { email, error: mapAuthError(error) };
    }
    if (error.code === "signup_disabled" || error.code === "weak_password") {
      return { email, error: mapAuthError(error) };
    }
    // Minimize account enumeration for duplicate sign-ups.
    redirect(`/verify-email?email=${encodeURIComponent(email)}`);
  }

  if (data.session && data.user) {
    revalidatePath("/", "layout");
    redirect("/onboarding");
  }

  // Also covers identities.length === 0 (existing account obfuscation in Supabase).
  redirect(`/verify-email?email=${encodeURIComponent(email)}`);
}

export async function resendVerificationEmail(
  _: AuthState,
  form: FormData,
): Promise<AuthState> {
  const email = String(form.get("email") ?? "")
    .trim()
    .toLowerCase();
  const emailError = validateEmail(email);
  if (emailError) return { email, error: emailError };

  const client = await authClient(true);
  if (!client) {
    return {
      email,
      error:
        "Email verification needs a Supabase connection. See the setup guide in the repository.",
    };
  }

  const origin = await getRequestOrigin();
  const emailRedirectTo = getAuthCallbackUrl(origin, "/onboarding");

  const { error } = await client.auth.resend({
    type: "signup",
    email,
    options: { emailRedirectTo },
  });

  if (error && (error.status === 429 || !error.status || error.status >= 500)) {
    return { email, error: mapAuthError(error) };
  }

  // Keep response uniform to avoid account enumeration.
  return {
    email,
    success:
      "If that email is awaiting verification, a new verification link has been sent.",
  };
}

export async function requestPasswordReset(
  _: AuthState,
  form: FormData,
): Promise<AuthState> {
  const email = String(form.get("email") ?? "")
    .trim()
    .toLowerCase();
  const emailError = validateEmail(email);
  if (emailError) return { email, error: emailError };

  const client = await authClient(true);
  if (!client) {
    return {
      email,
      error:
        "Password recovery needs a Supabase connection. See the setup guide in the repository.",
    };
  }

  const origin = await getRequestOrigin();
  const redirectTo = getAuthCallbackUrl(origin, "/reset-password");

  const { error } = await client.auth.resetPasswordForEmail(email, {
    redirectTo,
  });

  if (error && (error.status === 429 || !error.status || error.status >= 500)) {
    return { email, error: mapAuthError(error) };
  }

  // Always return a non-enumerating confirmation message.
  return {
    email,
    success:
      "If an account exists for that email, a password reset link is on its way.",
  };
}

export async function updatePassword(
  _: AuthState,
  form: FormData,
): Promise<AuthState> {
  const user = await requireUser("/reset-password");
  if (!user) return { error: "Sign in through your recovery link first." };

  const password = String(form.get("password") ?? "");
  const confirmPassword = String(form.get("confirmPassword") ?? "");

  const passwordError = validatePassword(password);
  if (passwordError) return { error: passwordError };
  if (password !== confirmPassword) {
    return { error: "Passwords do not match." };
  }

  const client = await authClient(true);
  if (!client) {
    return { error: "Supabase connection unavailable." };
  }

  const { error } = await client.auth.updateUser({ password });
  if (error) {
    return { error: mapAuthError(error) };
  }

  const { data: profile } = await client.rpc("my_fitness_profile", {});
  revalidatePath("/", "layout");
  redirect(
    profile && !profile.fitness
      ? "/onboarding"
      : "/settings/security?updated=password",
  );
}

export async function changePassword(
  _: AuthState,
  form: FormData,
): Promise<AuthState> {
  const user = await requireUser("/settings/security");
  const currentPassword = String(form.get("currentPassword") ?? "");
  const password = String(form.get("password") ?? "");
  const confirmPassword = String(form.get("confirmPassword") ?? "");

  const passwordError = validatePassword(password);
  if (passwordError) return { error: passwordError };
  if (password !== confirmPassword) {
    return { error: "New passwords do not match." };
  }

  const client = await authClient(true);
  if (!client) return { error: "Supabase connection unavailable." };

  const hasPasswordIdentity = user.identities?.some(
    (id) => id.provider === "email",
  );
  if (hasPasswordIdentity && user.email) {
    if (!currentPassword) {
      return { error: "Enter your current password to confirm this change." };
    }
    const { error: reauthError } = await client.auth.signInWithPassword({
      email: user.email,
      password: currentPassword,
    });
    if (reauthError) {
      return { error: "Current password is incorrect." };
    }
  }

  const { error } = await client.auth.updateUser({ password });
  if (error) {
    return { error: mapAuthError(error) };
  }

  return { success: "Your password has been updated." };
}

export async function requestAccountDeletion(
  _: AuthState,
  form: FormData,
): Promise<AuthState> {
  const user = await requireUser("/settings/security");
  const confirmation = String(form.get("confirmation") ?? "").trim();
  const currentPassword = String(form.get("currentPassword") ?? "");

  if (confirmation !== "DELETE") {
    return { error: 'Type "DELETE" exactly to confirm account deletion.' };
  }

  const client = await authClient(true);
  if (!client) return { error: "Supabase connection unavailable." };

  const hasEmailIdentity = user.identities?.some(
    (id) => id.provider === "email",
  );
  if (hasEmailIdentity && user.email && currentPassword) {
    const { error: reauthError } = await client.auth.signInWithPassword({
      email: user.email,
      password: currentPassword,
    });
    if (reauthError) {
      return {
        error: "Password verification failed. Account was not changed.",
      };
    }
  }

  // Ordinary app runtimes never hold a service-role key, so direct auth.users deletion
  // cannot execute from this Server Action. Report this transparently until an isolated
  // erasure worker/endpoint is approved and configured.
  return {
    success:
      "Identity confirmed. Automated permanent account deletion is not yet enabled on this environment. Contact the project administrator to complete erasure.",
  };
}

/**
 * Optional Email OTP fallback retained for invited-member compatibility.
 * Primary authentication uses email/password and Google Sign-In.
 */
export async function signIn(
  _: SignInState,
  form: FormData,
): Promise<SignInState> {
  const email = String(form.get("email") ?? "")
    .trim()
    .toLowerCase();
  const emailError = validateEmail(email);
  if (emailError) return { error: emailError };
  const client = await authClient(true);
  if (!client)
    return {
      error:
        "Sign-in needs a Supabase connection. See the setup guide in the repository.",
    };
  if (!form.has("code")) {
    const { error } = await client.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: flags.allowSignup },
    });
    if (error && (error.status === 429 || !error.status || error.status >= 500))
      return { error: "Could not send a code. Wait a minute and try again." };
    // Keep unknown accounts indistinguishable in a closed pilot.
    return { email };
  }
  const token = String(form.get("code") ?? "").trim();
  if (!/^\d{6,10}$/.test(token))
    return { email, error: "Enter the numeric code from your email." };
  const { error, data } = await client.auth.verifyOtp({
    type: "email",
    email,
    token,
  });
  if (error || !data.user || !data.session)
    return {
      email,
      error: "That code was not accepted. Try again or request a new code.",
    };
  const next = safeRedirectPath(String(form.get("next") ?? ""), "/");
  const { data: profile } = await client.rpc("my_fitness_profile", {});
  redirect(profile && !profile.fitness ? "/onboarding" : next);
}

export async function signOut(scope: "local" | "global" = "local") {
  const user = await currentUser();
  const client = await authClient(true);
  if (client && user) {
    const { error } = await client.auth.signOut({ scope });
    if (error) throw new Error("Could not sign out");
  }
  redirect("/login");
}

export async function signOutAllDevices() {
  return signOut("global");
}
