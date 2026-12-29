import { NextResponse, type NextRequest } from "next/server";
import { clientForRequest } from "@/lib/supabase";
import { safeRedirectPath } from "@/lib/auth-validation";

const PUBLIC_PATHS = [
  "/login",
  "/signup",
  "/verify-email",
  "/forgot-password",
  "/auth/callback",
  "/auth/google",
];

function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.some(
    (p) => pathname === p || pathname.startsWith(p + "/"),
  );
}

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const client = clientForRequest(
    {
      getAll: () => request.cookies.getAll(),
      setAll(changes, headers) {
        for (const { name, value } of changes) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of changes)
          response.cookies.set(name, value, options);
        for (const [key, value] of Object.entries(headers))
          response.headers.set(key, value);
      },
    },
    process.env.NODE_ENV === "production",
  );
  const claims =
    client &&
    request.cookies.getAll().some(({ name }) => name.startsWith("sb-"))
      ? (await client.auth.getClaims()).data?.claims
      : null;

  const { pathname, search } = request.nextUrl;
  if (!claims && request.method === "GET" && !isPublicPath(pathname)) {
    const loginUrl = new URL("/login", request.url);
    const next = safeRedirectPath(pathname + search, "");
    if (next && next !== "/") {
      loginUrl.searchParams.set("next", next);
    }
    const login = NextResponse.redirect(loginUrl);
    for (const cookie of response.cookies.getAll()) login.cookies.set(cookie);
    response = login;
  }
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: [
    "/",
    "/login",
    "/signup",
    "/verify-email",
    "/forgot-password",
    "/reset-password",
    "/auth/callback",
    "/auth/google",
    "/train",
    "/progress",
    "/play",
    "/nutrition",
    "/onboarding",
    "/profile",
    "/settings/:path*",
  ],
};
