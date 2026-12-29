"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { authClient, requireUser } from "@/lib/supabase";
import { validate, toPayload, type Draft, type Issue } from "./model";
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
