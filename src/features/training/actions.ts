"use server";
import { authClient, requireUser } from "@/lib/supabase";
import { filtersFor, exerciseId, type Filters } from "../exercises/model";
import { starterIDs, makePlan, starters } from "./starters";
import type { Mutation, State, Draft } from "./model";
async function connection(owner: string) {
  const user = await requireUser(),
    client = await authClient();
  if (!client || user.id !== owner) throw Error("Account changed");
  return client;
}
export async function loadSchedule(owner: string, week?: string, offset = 0) {
  const client = await connection(owner);
  const { data, error } = await client.rpc("training_read", {
    options: { week, offset },
  });
  if (error || !data || !("week" in data)) throw Error("Schedule unavailable");
  return data as State;
}
export async function workoutPage(owner: string, offset: number) {
  const { data, error } = await (
    await connection(owner)
  ).rpc("training_read", { options: { templates: true, offset } });
  if (error || !data || !("templates" in data))
    throw Error("Unable to load templates");
  return data.templates;
}
export async function version(owner: string, seq: number) {
  const { data, error } = await (
    await connection(owner)
  ).rpc("training_read", { options: { version: seq } });
  if (error || !data || !("days" in data)) throw Error("Version unavailable");
  const { entity, days, kind, name } = data;
  return { entity, days, kind, name } as Draft;
}
export async function save(owner: string, base: number, change: Mutation) {
  const { error } = await (
    await connection(owner)
  ).rpc("training_write", { payload: { ...change, base } });
  if (!error) return "";
  if (error.code === "PT409")
    return "Schedule changed in another window. Reload before editing again.";
  if (error.code === "PT423")
    return "Switch to another plan before archiving an active or scheduled plan.";
  if (error.code === "PT422")
    return "An exercise changed or was archived. Replace it before saving.";
  return "Check each training day, exercise targets and effective dates. Temporary moves require one plan for the remaining week.";
}
export async function starter(owner: string, name: string) {
  if (!Object.hasOwn(starters, name)) throw Error("Unknown template");
  const { data, error } = await (
    await connection(owner)
  ).rpc("training_movements", { ids: starterIDs(name) });
  if (error || !data) throw Error("Template unavailable");
  return makePlan(name, data);
}
export async function search(owner: string, filters: Filters) {
  const { data, error } = await (
    await connection(owner)
  ).rpc("browse_exercises", { filters: filtersFor(filters) });
  if (error || !data) throw Error("Library unavailable");
  return data;
}
export async function preview(owner: string, id: string) {
  if (!exerciseId(id)) throw Error("Invalid exercise");
  const { data, error } = await (
    await connection(owner)
  ).rpc("exercise_detail", { target: id });
  if (error || !data) throw Error("Exercise unavailable");
  const {
    revision,
    name,
    equipment,
    metrics,
    primary_muscles,
    secondary_muscles,
    difficulty,
    laterality,
  } = data;
  return {
    detail: data,
    movement: {
      id,
      revision,
      name,
      equipment,
      metrics,
      primary_muscles,
      secondary_muscles,
      difficulty,
      laterality,
    },
  };
}
