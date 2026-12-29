"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { authClient, requireUser } from "@/lib/supabase";
import { terms, exerciseId, train } from "./model";
async function session(owner: string) {
  const user = await requireUser();
  if (owner !== user.id) redirect("/");
  const client = await authClient();
  if (!client) redirect("/login");
  return client;
}
export async function mark(
  owner: string,
  id: string,
  kind: "view" | "star" | "unstar",
) {
  if (!exerciseId(id) || !["view", "star", "unstar"].includes(kind))
    return false;
  const client = await session(owner);
  const { error } = await client.rpc("mark_exercise", { target: id, kind });
  if (!error && kind !== "view") revalidatePath("/train");
  return !error;
}
export async function write(owner: string, _: string, form: FormData) {
  const client = await session(owner);
  const get = (k: string) => String(form.get(k) ?? "").trim();
  const id = get("id");
  const revision = Number(get("revision"));
  const archive = get("intent") === "archive";
  if (
    (id &&
      (!exerciseId(id) ||
        !id.startsWith("personal-") ||
        !Number.isSafeInteger(revision))) ||
    (!id && archive)
  )
    return "Invalid exercise.";
  const payload: Record<string, string | string[] | number | boolean> = id
    ? { id, revision, archive }
    : {};
  if (!archive) {
    const name = get("name"),
      instructions = get("instructions"),
      notes = get("notes");
    if (
      name.length < 2 ||
      name.length > 100 ||
      /\p{Cc}/u.test(name) ||
      instructions.length > 2000 ||
      notes.length > 1000
    )
      return "Check the name and note lengths.";
    Object.assign(payload, { name, instructions, notes });
    for (const [key, options] of Object.entries({
      category: terms.categories,
      pattern: terms.patterns,
      mechanics: terms.mechanics,
      difficulty: terms.difficulty,
      laterality: terms.laterality,
    })) {
      if (!Object.hasOwn(options, get(key))) return "Choose a valid " + key;
      payload[key] = get(key);
    }
    for (const [key, options] of Object.entries({
      primary_muscles: terms.muscles,
      secondary_muscles: terms.muscles,
      equipment: terms.equipment,
      metrics: terms.metrics,
    })) {
      const values = form.getAll(key).map(String);
      if (
        (!values.length && key !== "secondary_muscles") ||
        values.some((x) => !Object.hasOwn(options, x)) ||
        new Set(values).size !== values.length
      )
        return "Select valid " + key.replaceAll("_", " ") + ".";
      payload[key] = values;
    }
    if (
      form
        .getAll("primary_muscles")
        .some((v) => form.getAll("secondary_muscles").includes(v))
    )
      return "Keep primary and secondary muscles separate.";
    if (
      form.getAll("metrics").includes("assistance") &&
      form.getAll("metrics").some((v) => v === "weight" || v === "added")
    )
      return "Choose assistance separately from resistance or added weight.";
  }
  const { data, error } = await client.rpc("write_custom_exercise", {
    payload,
  });
  if (error)
    return error.code === "23505"
      ? "You already have an exercise with that name."
      : error.code === "PT409"
        ? "This exercise changed. Reload before editing."
        : "Could not save. Check the fields and try again.";
  revalidatePath("/train");
  redirect(train({ scope: "mine" }, archive ? {} : { open: data }));
}
