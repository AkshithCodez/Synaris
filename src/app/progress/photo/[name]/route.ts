import { currentUser } from "@/lib/supabase";
import { vault, photosEnabled } from "@/features/progress/vault";
import { allowedName } from "@/features/progress/image";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  const user = await currentUser(),
    { name } = await params;
  const headers = {
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
    "Cross-Origin-Resource-Policy": "same-origin",
  };
  const missing = () => new Response(null, { status: 404, headers });
  if (!user || !photosEnabled(user.id) || !allowedName(name)) return missing();
  const { data, error } = await (
    await vault(user.id)
  ).download(user.id + "/" + name);
  if (error || !data) return missing();
  return new Response(data, {
    headers: { ...headers, "Content-Type": "image/jpeg" },
  });
}
