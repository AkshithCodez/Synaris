"use server";
import { redirect } from "next/navigation";
import { authClient } from "@/lib/supabase";
import { flags } from "@/lib/config";
export type SignInState = { email?: string; error?: string };
export async function signIn(
  _: SignInState,
  form: FormData,
): Promise<SignInState> {
  const email = String(form.get("email") ?? "").trim();
  if (email.length > 254 || !/^\S+@[^@\s]+\.[^@\s]+$/.test(email))
    return { error: "Enter a valid email address." };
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
  redirect("/");
}
export async function signOut() {
  const client = await authClient(true);
  if (client) {
    const { error } = await client.auth.signOut({ scope: "local" });
    if (error) throw new Error("Could not sign out");
  }
  redirect("/login");
}
