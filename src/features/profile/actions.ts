"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { authClient, requireUser } from "@/lib/supabase";
import { isReservedUsername } from "@/lib/auth-validation";
import { validate, toPayload, type Draft, type Issue } from "./model";

export async function checkUsername(candidate: string): Promise<{
  available: boolean | null;
  message: string;
}> {
  await requireUser();
  const normalized = candidate.trim().toLowerCase();
  if (!/^[a-z][a-z0-9_]{2,23}$/.test(normalized)) {
    return {
      available: false,
      message:
        "Use 3–24 letters, digits or underscores starting with a letter.",
    };
  }
  if (isReservedUsername(normalized)) {
    return {
      available: false,
      message: "That username is reserved. Try another.",
    };
  }
  const client = await authClient();
  if (!client) {
    return { available: null, message: "Availability check unavailable." };
  }
  const { data, error } = await client.rpc("check_username_available", {
    candidate: normalized,
  });
  if (error || typeof data !== "boolean") {
    return {
      available: null,
      message: "Availability check unavailable right now.",
    };
  }
  return data
    ? { available: true, message: "Username is available." }
    : { available: false, message: "That username is taken. Try another." };
}
export async function save(
  draft: Draft,
  revision: number,
  draftOwner: string,
): Promise<Issue> {
  const user = await requireUser();
  // A different account may have signed in from another tab.
  if (user.id !== draftOwner) redirect("/");
  const problem = validate(draft);
  if (problem) return problem;
  if (!Number.isSafeInteger(revision) || revision < 0 || revision > 2147483647)
    return { step: 0, message: "Reload to get the current profile." };
  const client = await authClient();
  if (!client) redirect("/login");
  const { error } = await client.rpc("save_fitness_profile", {
    payload: toPayload(draft),
    expected_revision: revision,
  });
  if (error) {
    if (error.code === "23505")
      return { step: 0, message: "That username is taken. Try another." };
    if (error.code === "PT409")
      return {
        step: 0,
        message:
          "Your profile changed in another window. Reload before editing.",
      };
    return {
      step: 4,
      message:
        "We couldn't save your profile. Check your connection and try again.",
    };
  }
  revalidatePath("/", "layout");
  redirect("/");
}
