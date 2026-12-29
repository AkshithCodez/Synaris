import "server-only";
import { createClient } from "@supabase/supabase-js";
import { requireUser } from "@/lib/supabase";
import { configuration } from "@/lib/config";
export function photosEnabled(id: string) {
  return (
    process.env.PROGRESS_PHOTOS === "true" &&
    !!id &&
    !!configuration() &&
    !!process.env.PROGRESS_PHOTO_STORAGE_KEY?.startsWith("sb_secret_") &&
    (process.env.PROGRESS_PHOTO_USERS ?? "")
      .split(",")
      .map((s) => s.trim())
      .includes(id)
  );
}
export async function vault(owner: string) {
  if (!photosEnabled(owner) || (await requireUser()).id !== owner)
    throw Error("Unavailable");
  const db = createClient(
    configuration()!.url,
    process.env.PROGRESS_PHOTO_STORAGE_KEY!,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
      global: {
        fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
      },
    },
  );
  return db.storage.from("synaris-progress-private");
}
