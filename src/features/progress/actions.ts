"use server";
import { authClient, requireUser } from "@/lib/supabase";
import type { Change } from "./analytics";
import { revalidatePath } from "next/cache";
async function own(owner: string) {
  const client = await authClient();
  if (!client || (await requireUser()).id !== owner)
    throw Error("Account changed");
  return client;
}
export async function readProgress(owner: string) {
  const { data, error } = await (await own(owner)).rpc("progress_read");
  if (error || !data) throw Error("Progress unavailable");
  return data;
}
export async function writeProgress(owner: string, payload: Change) {
  const { error } = await (await own(owner)).rpc("progress_write", { payload });
  if (error)
    return error.code === "PT409"
      ? "This value changed in another tab. Refresh before editing."
      : "Check dates, values and units. Measurements cannot be in the future.";
  revalidatePath("/progress");
  revalidatePath("/profile");
  revalidatePath("/");
  return "";
}
