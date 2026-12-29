"use server";
import { authClient, requireUser } from "@/lib/supabase";
import type { Begin, Write, Query } from "./model";
async function client(owner: string) {
  const user = await requireUser(),
    db = await authClient();
  if (!db || user.id !== owner) throw Error("Session changed");
  return db;
}
export async function historyPage(owner: string, options: Query = {}) {
  const { data, error } = await (
    await client(owner)
  ).rpc("workout_read", { options });
  if (error || !data || !("rows" in data)) throw Error("History unavailable");
  return data;
}
export async function detail(owner: string, options: Query) {
  const { data, error } = await (
    await client(owner)
  ).rpc("workout_read", { options });
  if (error || !data || !("session" in data))
    throw Error("Session unavailable");
  return data;
}
export async function start(owner: string, request: Begin & { id: string }) {
  const { data, error } = await (
    await client(owner)
  ).rpc("workout_begin", { request });
  if (error || !data) throw Error("Unable to start");
  return data;
}
export async function send(owner: string, request: Write) {
  const { error, data } = await (
    await client(owner)
  ).rpc("workout_write", { request });
  if (!error && data) return "ok";
  if (error?.code === "PT409") return "conflict";
  if (error?.code === "PT422") return "movement";
  if (error?.code === "P0001" || error?.code?.startsWith("22"))
    return "invalid";
  return "retry";
}
