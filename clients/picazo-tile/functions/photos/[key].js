// GET /photos/<token>-<n>.jpg -> a review photo, only once its review is approved.
export async function onRequestGet({ params, env }) {
  const key = String(params.key || "");
  const m = /^([A-Za-z0-9_-]{10,40})-[1-5]\.(jpg|png)$/.exec(key);
  if (!m) return new Response("Not found", { status: 404 });
  const ok = await env.DB.prepare("SELECT 1 FROM reviews WHERE invite_token = ? AND status = 'approved'").bind(m[1]).first();
  if (!ok) return new Response("Not found", { status: 404 });
  const obj = await env.PHOTOS.get("reviews/" + key);
  if (!obj) return new Response("Not found", { status: 404 });
  return new Response(obj.body, {
    headers: { "content-type": obj.httpMetadata?.contentType || "image/jpeg", "cache-control": "public, max-age=86400" },
  });
}
