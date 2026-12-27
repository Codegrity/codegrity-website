// POST /api/reviews/submit  { t, name, city, rating, body, photos: [dataURL...up to 5] }
// Saves the review as pending, screens photos, stores the OK ones, and emails Cleo approve/remove links.
import { json, clean, esc, parseDataUrl } from "../../_lib/util.js";
import { sign, screenPhotos } from "../../_lib/reviews.js";
import { sendLead } from "../../_lib/email.js";
import { findInvite } from "./invite.js";

export async function onRequestPost({ request, env, waitUntil }) {
  let b;
  try {
    b = await request.json();
  } catch {
    return json({ error: "bad_request", message: "Something went wrong. Please try again." }, 400);
  }
  const inv = await findInvite(env, String(b.t || ""));
  if (!inv) return json({ error: "invalid", message: "This review link has expired or was already used. Text Cleo for a new one." }, 404);

  const name = clean(b.name, 60);
  const city = clean(b.city, 60);
  const rating = parseInt(b.rating, 10);
  const text = String(b.body || "").replace(/[\u0000-\u0008\u000b-\u001f]/g, "").trim().slice(0, 3000);
  if (!(rating >= 1 && rating <= 5)) return json({ error: "rating", message: "Please pick a star rating." }, 400);
  if (!name) return json({ error: "name", message: "Please add your name." }, 400);
  if (text.length < 10) return json({ error: "body", message: "Please write a few words about your project." }, 400);
  const photos = (Array.isArray(b.photos) ? b.photos : []).slice(0, 5).map((p) => parseDataUrl(p, 4 * 1024 * 1024)).filter(Boolean);

  // Mark the link used first, so a double tap can't post twice.
  const now = new Date().toISOString();
  const claim = await env.DB.prepare("UPDATE review_invites SET used_at = ? WHERE token = ? AND used_at IS NULL").bind(now, inv.token).run();
  if (!claim.meta || claim.meta.changes !== 1) return json({ error: "invalid", message: "This review was already sent. Thank you!" }, 409);

  const screen = await screenPhotos(env, photos);
  const ok = screen.ok;
  const keys = [];
  for (let i = 0; i < photos.length; i++) {
    if (!ok[i]) continue;
    const key = `reviews/${inv.token}-${i + 1}.${photos[i].mime === "image/png" ? "png" : "jpg"}`;
    const bytes = Uint8Array.from(atob(photos[i].b64), (c) => c.charCodeAt(0));
    await env.PHOTOS.put(key, bytes, { httpMetadata: { contentType: photos[i].mime, cacheControl: "public, max-age=2592000" } });
    keys.push(key);
  }
  const flagged = photos.length - keys.length;

  const res = await env.DB.prepare(
    "INSERT INTO reviews (invite_token, created_at, name, city, rating, body, photos, flagged) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
  ).bind(inv.token, now, name, city || null, rating, text, JSON.stringify(keys), flagged).run();
  const id = res.meta.last_row_id;

  waitUntil(emailCleo(env, new URL(request.url).origin, { id, name, city, rating, text, photos, ok, flagged, screenError: screen.error }));
  return json({ ok: true, googleReviewUrl: env.GOOGLE_REVIEW_URL || "" });
}

async function emailCleo(env, origin, r) {
  const sig = await sign(env, r.id);
  const link = (action) => `${origin}/api/reviews/decide?id=${r.id}&a=${action}&s=${sig}`;
  const stars = "★★★★★".slice(0, r.rating) + "☆☆☆☆☆".slice(0, 5 - r.rating);
  const attachments = r.photos.map((p, i) => ({ filename: `review-photo-${i + 1}${r.ok[i] ? "" : "-held-back"}.${p.mime === "image/png" ? "png" : "jpg"}`, content: p.b64 }));
  const btn = (href, label, bg) => `<a href="${href}" style="display:inline-block;background:${bg};color:#fff;text-decoration:none;font-weight:bold;padding:12px 18px;border-radius:8px;margin:4px 8px 4px 0">${label}</a>`;
  const html = `
    <div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.5;color:#15171c">
      <p style="font-size:20px;font-weight:bold;margin:0 0 8px">New review for your website</p>
      <p style="font-size:22px;color:#e6a100;margin:0">${stars}</p>
      <p style="margin:4px 0 12px"><b>${esc(r.name)}</b>${r.city ? `, ${esc(r.city)}` : ""}</p>
      <p style="margin:0 0 12px;white-space:pre-wrap;background:#f4f6fa;padding:12px;border-radius:8px">${esc(r.text)}</p>
      ${r.photos.length ? `<p style="margin:0 0 12px;color:#5b616e;font-size:14px">${r.photos.length} photo${r.photos.length > 1 ? "s" : ""} attached.${r.flagged ? ` ${r.flagged} held back by the automatic check and won't be shown.` : ""}</p>` : ""}
      ${r.screenError ? `<p style="margin:0 0 12px;font-size:12px;color:#8a5a00;background:#fff4d6;padding:8px;border-radius:6px">Photo check couldn't run (for Codegrity): ${esc(r.screenError)}</p>` : ""}
      <p style="margin:0 0 6px">${btn(link("approve"), "Approve and show it", "#1f7bff")}</p>
      <p style="margin:12px 0 0;font-size:14px;color:#5b616e">Only remove a review if it's spam, has bad language or isn't about your work. Honest reviews, including lower ratings, need to stay up (FTC rules).</p>
      <p style="margin:6px 0 0">${btn(link("remove"), "Remove (spam or bad language)", "#6b7280")}</p>
    </div>`;
  const text = `New review: ${r.rating} stars from ${r.name}${r.city ? ", " + r.city : ""}\n\n${r.text}\n\nApprove: ${link("approve")}\nRemove (spam/bad language only): ${link("remove")}`;
  return sendLead(env, { subject: `Action needed: approve ${r.name}'s ${r.rating}-star review`, html, text, attachments });
}
