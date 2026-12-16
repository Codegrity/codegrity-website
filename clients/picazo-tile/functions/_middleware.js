// Keeps the *.pages.dev test address out of Google, so only picazotileandstone.com gets indexed.
export async function onRequest({ request, next }) {
  const res = await next();
  if (new URL(request.url).hostname.endsWith(".pages.dev")) {
    const out = new Response(res.body, res);
    out.headers.set("x-robots-tag", "noindex, nofollow");
    return out;
  }
  return res;
}
