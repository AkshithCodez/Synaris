import { NextResponse, type NextRequest } from "next/server";
import { clientForRequest } from "@/lib/supabase";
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
  if (
    !claims &&
    request.method === "GET" &&
    request.nextUrl.pathname !== "/login"
  ) {
    const login = NextResponse.redirect(new URL("/login", request.url));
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
    "/train",
    "/progress",
    "/play",
    "/nutrition",
    "/onboarding",
    "/profile",
  ],
};
