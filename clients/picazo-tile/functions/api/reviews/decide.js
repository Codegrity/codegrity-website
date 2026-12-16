// GET  /api/reviews/decide?id=&a=approve|remove&s=SIG  -> a confirm page (email scanners open links, so GET changes nothing)
// POST /api/reviews/decide  (form from that page)       -> applies it
import { esc } from "../../_lib/util.js";
import { verify } from "../../_lib/reviews.js";

const REASONS = { spam: "Spam or fake", language: "Bad language", unrelated: "Not about my work" };

function page(title, inner) {
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(title)}</title>
<style>body{font-family:Arial,sans-serif;background:#f4f6fa;color:#15171c;margin:0;padding:24px 16px}main{max-width:520px;margin:0 auto;background:#fff;border-radius:14px;padding:22px;box-shadow:0 10px 30px -20px rgba(0,0,0,.3)}h1{font-size:22px;margin:0 0 10px}.stars{color:#e6a100;font-size:22px}.body{background:#f4f6fa;border-radius:8px;padding:12px;white-space:pre-wrap}button{font:bold 16px Arial;border:0;border-radius:10px;padding:14px 18px;color:#fff;background:#1f7bff;width:100%;margin-top:14px;cursor:pointer}button.gray{background:#6b7280}label{display:block;margin:8px 0}.note{font-size:14px;color:#5b616e}a{color:#1f7bff}</style></head><body><main>${inner}</main></body></html>`,
    { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } }
  );
}

async function load(env, id, sig) {
  if (!/^\d+$/.test(String(id)) || !(await verify(env, id, sig))) return null;
  return env.DB.prepare("SELECT * FROM reviews WHERE id = ?").bind(id).first();
}

export async function onRequestGet({ request, env }) {
  const q = new URL(request.url).searchParams;
  const id = q.get("id"), a = q.get("a"), s = q.get("s");
  const r = await load(env, id, s);
  if (!r) return page("Link not valid", "<h1>This link isn't valid</h1><p>Use the buttons in the review email.</p>");
  const stars = "★★★★★".slice(0, r.rating) + "☆☆☆☆☆".slice(0, 5 - r.rating);
  const head = `<p class="stars">${stars}</p><p><b>${esc(r.name)}</b>${r.city ? ", " + esc(r.city) : ""}</p><p class="body">${esc(r.body)}</p>`;
  const status = r.status === "approved" ? "<p class='note'>This review is showing on your site now.</p>" : r.status === "removed" ? "<p class='note'>This review was removed.</p>" : "";
  const hidden = `<input type="hidden" name="id" value="${esc(id)}"><input type="hidden" name="s" value="${esc(s)}">`;
  if (a === "remove") {
    const opts = Object.entries(REASONS).map(([k, v], i) => `<label><input type="radio" name="reason" value="${k}"${i ? "" : " checked"}> ${v}</label>`).join("");
    return page("Remove review", `<h1>Remove this review?</h1>${head}${status}<form method="post">${hidden}<input type="hidden" name="a" value="remove"><p><b>Why?</b></p>${opts}<p class="note">Honest reviews, including lower ratings, have to stay up. Federal (FTC) rules don't allow hiding them.</p><button class="gray" type="submit">Remove it</button></form>`);
  }
  return page("Approve review", `<h1>Show this review on your site?</h1>${head}${status}<form method="post">${hidden}<input type="hidden" name="a" value="approve"><button type="submit">Approve and show it</button></form>`);
}

export async function onRequestPost({ request, env }) {
  const f = await request.formData();
  const id = f.get("id"), s = f.get("s"), a = f.get("a");
  const r = await load(env, id, s);
  if (!r) return page("Link not valid", "<h1>This link isn't valid</h1>");
  const now = new Date().toISOString();
  if (a === "approve") {
    await env.DB.prepare("UPDATE reviews SET status = 'approved', decided_at = ?, reason = NULL WHERE id = ?").bind(now, id).run();
    return page("Approved", `<h1>Done. It's on your site.</h1><p><a href="/#reviews">See your reviews</a></p>`);
  }
  if (a === "remove") {
    const reason = REASONS[f.get("reason")] ? f.get("reason") : "spam";
    await env.DB.prepare("UPDATE reviews SET status = 'removed', decided_at = ?, reason = ? WHERE id = ?").bind(now, reason, id).run();
    return page("Removed", `<h1>Removed.</h1><p class="note">Reason saved: ${esc(REASONS[reason])}.</p>`);
  }
  return page("Not done", "<h1>Nothing changed</h1>");
}
