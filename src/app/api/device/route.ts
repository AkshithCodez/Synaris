import { authClient, currentUser } from "@/lib/supabase";
const response = (status: number, data: unknown = null) =>
  Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
export async function POST(req: Request) {
  if (
    req.headers.get("x-synaris") !== "device" ||
    req.headers.get("sec-fetch-site") === "cross-site"
  )
    return response(403);
  try {
    const user = await currentUser(),
      client = await authClient(true);
    if (!user || !client) return response(401);
    if (Number(req.headers.get("content-length")) > 2600000)
      return response(413);
    const { owner, packet, full } = await req.json();
    if (owner !== user.id || (packet && packet.owner !== owner))
      return response(403);
    const { error, data } = packet
      ? await client.rpc("device_apply", { packet })
      : await client.rpc("device_read", { full_cache: full === true });
    if (!error && data) return response(200, data);
    const code = error?.code ?? "";
    return response(
      code === "PT409"
        ? 409
        : code === "42501" || code.startsWith("PGRST30")
          ? 401
          : code === "PT422" || code === "P0001" || /^(22|23)/.test(code)
            ? 422
            : 503,
    );
  } catch {
    return response(503);
  }
}
