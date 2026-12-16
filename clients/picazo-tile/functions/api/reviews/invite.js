// POST /api/reviews/invite  { password, name, phone? }  -> { link }   (Cleo's admin page)
// GET  /api/reviews/invite?t=TOKEN                     -> { name }   (the review page checks its link)
import { json, clean, phoneDigits, clientIp } from "../../_lib/util.js";
import { newToken, passwordOk } from "../../_lib/reviews.js";

const DAYS_VALID = 60;

export async function onRequestPost({ request, env }) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "bad_request" }, 400);
  }
  if (!passwordOk(env, body.password)) {
    console.warn("[admin] wrong password from", clientIp(request));
    await new Promise((r) => setTimeout(r, 800));
    return json({ error: "password", message: "That password isn't right." }, 401);
  }
  if (body.check) return json({ ok: true }); // just signing in
  const name = clean(body.name, 60);
  if (!name) return json({ error: "name", message: "Add the customer's name." }, 400);
  const phone = phoneDigits(body.phone);
  const token = newToken();
  await env.DB.prepare("INSERT INTO review_invites (token, name, phone, created_at) VALUES (?, ?, ?, ?)")
    .bind(token, name, phone || null, new Date().toISOString())
    .run();
  const origin = new URL(request.url).origin;
  return json({ link: `${origin}/review/?t=${token}`, name, phone });
}

export async function onRequestGet({ request, env }) {
  const t = new URL(request.url).searchParams.get("t") || "";
  const inv = await findInvite(env, t);
  if (!inv) return json({ error: "invalid", message: "This review link has expired or was already used." }, 404);
  return json({ name: inv.name });
}

export async function findInvite(env, token) {
  if (!/^[A-Za-z0-9_-]{10,40}$/.test(token)) return null;
  const inv = await env.DB.prepare("SELECT * FROM review_invites WHERE token = ?").bind(token).first();
  if (!inv || inv.used_at) return null;
  if (Date.now() - Date.parse(inv.created_at) > DAYS_VALID * 86400000) return null;
  return inv;
}
