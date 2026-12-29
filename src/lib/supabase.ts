import "server-only";
import type { ProgressRPC } from "@/features/progress/analytics";
import type { WorkoutRPC } from "@/features/workouts/model";
import type { TrainingRPC } from "@/features/training/model";
import type { CatalogRPC } from "@/features/exercises/model";
import { cache } from "react";
import { createServerClient, type CookieMethodsServer } from "@supabase/ssr";
import { headers, cookies } from "next/headers";
import { redirect } from "next/navigation";
import { configuration } from "./config";
import { safeRedirectPath } from "./auth-validation";
import type { Profile, toPayload } from "@/features/profile/model";
type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string | null;
          created_at: string;
          username: string | null;
          discoverable: boolean;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: import("@/features/sync/model").DeviceRPC &
      ProgressRPC &
      WorkoutRPC &
      CatalogRPC &
      TrainingRPC & {
        my_fitness_profile: { Args: Record<never, never>; Returns: Profile };
        check_username_available: {
          Args: { candidate: string };
          Returns: boolean;
        };
        save_fitness_profile: {
          Args: {
            payload: ReturnType<typeof toPayload>;
            expected_revision: number;
          };
          Returns: undefined;
        };
      };
  };
};
export function clientForRequest(
  adapter: CookieMethodsServer,
  secure: boolean,
) {
  const config = configuration();
  if (!config) return null;
  return createServerClient<Database>(config.url, config.key, {
    cookies: adapter,
    cookieOptions: { httpOnly: true, sameSite: "lax", secure, path: "/" },
    global: {
      fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
    },
  });
}
export async function authClient(writable = false) {
  const jar = await cookies();
  return clientForRequest(
    {
      getAll: () => jar.getAll(),
      setAll(changes) {
        // The proxy persists refreshes before a read-only Server Component renders.
        if (writable)
          for (const { name, value, options } of changes)
            jar.set(name, value, options);
      },
    },
    process.env.NODE_ENV === "production",
  );
}
export const currentUser = cache(async function currentUser() {
  const client = await authClient();
  if (!client) return null;
  const { data, error } = await client.auth.getUser();
  if (error && error.status && error.status >= 500)
    throw new Error("Authentication temporarily unavailable");
  return error ? null : data.user;
});
export async function getRequestOrigin(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto =
    h.get("x-forwarded-proto") ??
    (host && /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) ? "http" : "https");
  if (!host) return "http://localhost:3000";
  return `${proto}://${host}`;
}
export async function requireUser(returnTo?: string) {
  const user = await currentUser();
  if (!user) {
    const safe = returnTo ? safeRedirectPath(returnTo, "") : "";
    redirect(
      safe && safe !== "/"
        ? `/login?next=${encodeURIComponent(safe)}`
        : "/login",
    );
  }
  return user;
}
export async function readOwnProfile() {
  await requireUser();
  const client = await authClient();
  if (!client) redirect("/login");
  const { data, error } = await client.rpc("my_fitness_profile", {});
  if (error || !data) throw new Error("Profile unavailable");
  return data;
}
