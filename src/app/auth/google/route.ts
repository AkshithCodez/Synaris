import { NextResponse, type NextRequest } from "next/server";
import { authClient, getRequestOrigin } from "@/lib/supabase";
import { getAuthCallbackUrl, safeRedirectPath } from "@/lib/auth-validation";

export async function GET(request: NextRequest) {
  const next = safeRedirectPath(request.nextUrl.searchParams.get("next"), "/");
  const origin = await getRequestOrigin();
  const client = await authClient(true);
  if (!client) {
    const target = new URL("/login?error=config", origin);
    return NextResponse.redirect(target, {
      headers: { "Cache-Control": "private, no-store" },
    });
  }

  const redirectTo = getAuthCallbackUrl(origin, next);

  const { data, error } = await client.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo,
      queryParams: {
        prompt: "select_account",
      },
    },
  });

  if (error || !data?.url) {
    const target = new URL("/login?error=oauth_start", origin);
    return NextResponse.redirect(target, {
      headers: { "Cache-Control": "private, no-store" },
    });
  }

  return NextResponse.redirect(data.url, {
    headers: { "Cache-Control": "private, no-store" },
  });
}
