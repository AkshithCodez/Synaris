"use server";
import { vault } from "./vault";
import { poses, allowedName, cleanPhoto } from "./image";
import { readOwnProfile } from "@/lib/supabase";
export async function gallery(owner: string, offset: number) {
  const { data, error } = await (
    await vault(owner)
  ).list(owner, {
    limit: 20,
    offset: Math.max(0, Math.floor(offset)),
    sortBy: { column: "name", order: "desc" },
  });
  if (error) throw Error("Unavailable");
  return data.map((o) => o.name).filter(allowedName);
}
export async function upload(owner: string, form: FormData) {
  const store = await vault(owner),
    day = String(form.get("day")),
    pose = String(form.get("pose")),
    file = form.get("image");
  const profile = await readOwnProfile();
  const today = new Intl.DateTimeFormat("sv-SE", {
    timeZone: profile.fitness!.zone,
  }).format(new Date());
  if (
    !/^\d{4}-\d\d-\d\d$/.test(day) ||
    !Number.isFinite(Date.parse(day)) ||
    new Date(day).toISOString().slice(0, 10) !== day ||
    day > today ||
    !poses.includes(pose) ||
    form.get("consent") !== "on" ||
    !(file instanceof File)
  )
    throw Error("Invalid entry");
  const { error } = await store.upload(
    owner + "/" + day + "_" + pose + "_" + crypto.randomUUID() + ".jpg",
    await cleanPhoto(file),
    { contentType: "image/jpeg", cacheControl: "0", upsert: false },
  );
  if (error) throw Error("Upload failed");
}
export async function erase(owner: string, name: string) {
  if (!allowedName(name)) throw Error("Invalid name");
  const { error } = await (await vault(owner)).remove([owner + "/" + name]);
  if (error) throw Error("Delete failed");
}
