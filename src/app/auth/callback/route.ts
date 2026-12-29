import { NextResponse, type NextRequest } from "next/server";
import { authClient, getRequestOrigin } from "@/lib/supabase";
import { safeRedirectPath } from "@/lib/auth-validation";

const noStore = { "Cache-Control": "private, no-store" };

function loginError(origin: string, code: string) {
  const url = new URL("/login", origin);
  url.searchParams.set("error", code);
  return NextResponse.redirect(url, { headers: noStore });
}

export async function GET(request: NextRequest) {
  const origin = await getRequestOrigin();
  const params = request.nextUrl.searchParams;
  const oauthError = params.get("error");
  if (oauthError) {
    const normalized =
      oauthError === "access_denied"
        ? "access_denied"
        : oauthError === "signup_disabled"
          ? "signup_disabled"
          : "exchange_failed";
    return loginError(origin, normalized);
  }

  const code = params.get("code");
  if (!code) {
    return loginError(origin, "invalid_callback");
  }

  const next = safeRedirectPath(params.get("next"), "/");
  const client = await authClient(true);
  if (!client) {
    return loginError(origin, "config");
  }

  const { data, error } = await client.auth.exchangeCodeForSession(code);
  if (error || !data.user || !data.session) {
    return loginError(origin, "exchange_failed");
  }

  if (next === "/reset-password") {
    return NextResponse.redirect(new URL("/reset-password", origin), {
      headers: noStore,
    });
  }

  const { data: profile } = await client.rpc("my_fitness_profile", {});
  const destination =
    profile && !profile.fitness ? "/onboarding" : safeRedirectPath(next, "/");

  return NextResponse.redirect(new URL(destination, origin), {
    headers: noStore,
  });
}
