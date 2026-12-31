// POST /api/estimate  { name, phone, project, timing, message, photos: [dataURL, ...up to 3], turnstile }
// Emails Cleo the estimate request with any photos attached.
import { json, clean, phoneDigits, prettyPhone, esc, parseDataUrl, verifyTurnstile, clientIp } from "../_lib/util.js";
import { sendLead } from "../_lib/email.js";

export async function onRequestPost({ request, env }) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "bad_request", message: "Something went wrong. Please try again." }, 400);
  }
  if (clean(body.website)) return json({ ok: true }); // hidden honeypot field filled in: a bot

  const name = clean(body.name, 80);
  const phone = phoneDigits(body.phone);
  const message = String(body.message || "").replace(/[\u0000-\u0008\u000b-\u001f]/g, "").trim().slice(0, 2000);
  const PROJECTS = ["Shower", "Full bathroom", "Floors", "Backsplash", "Something else"];
  const TIMINGS = ["As soon as possible", "In the next 1 to 3 months", "Just planning"];
  const project = PROJECTS.includes(body.project) ? body.project : "";
  const timing = TIMINGS.includes(body.timing) ? body.timing : "";
  const summary = [project, timing].filter(Boolean).join(", ");
  if (!name) return json({ error: "name", message: "Please add your name." }, 400);
  if (!phone) return json({ error: "phone", message: "Please add a 10-digit phone number." }, 400);

  const photos = (Array.isArray(body.photos) ? body.photos : []).slice(0, 3).map((p) => parseDataUrl(p, 4 * 1024 * 1024)).filter(Boolean);

  const ip = clientIp(request);
  if (!(await verifyTurnstile(env, body.turnstile, ip))) {
    return json({ error: "bot", message: "We couldn't verify the request. Please refresh the page and try again." }, 403);
  }

  await env.DB.prepare("INSERT INTO estimates (created_at, ip, name, phone, message, photos) VALUES (?, ?, ?, ?, ?, ?)")
    .bind(new Date().toISOString(), ip, name, phone, [project && `Project: ${project}`, timing && `Timing: ${timing}`, message].filter(Boolean).join("\n"), photos.length)
    .run();

  const p = prettyPhone(phone);
  const html = `
    <div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.5;color:#15171c">
      <p style="font-size:20px;font-weight:bold;margin:0 0 8px">New estimate request</p>
      ${summary ? `<p style="margin:0 0 10px;font-size:18px;font-weight:bold;color:#1f7bff">${esc(summary)}</p>` : ""}
      <p style="margin:0"><b>${esc(name)}</b></p>
      <p style="margin:0 0 12px"><a href="tel:+1${phone}">${p}</a> &middot; <a href="sms:+1${phone}">Text them</a></p>
      ${message ? `<p style="margin:0 0 12px;white-space:pre-wrap">${esc(message)}</p>` : ""}
      ${photos.length ? `<p style="margin:0;color:#5b616e;font-size:14px">${photos.length} photo${photos.length > 1 ? "s" : ""} attached.</p>` : ""}
    </div>`;
  const text = `New estimate request\n${summary ? summary + "\n" : ""}${name}\n${p}\n${message}${photos.length ? `\n${photos.length} photo(s) attached.` : ""}`;
  const attachments = photos.map((ph, i) => ({ filename: `photo-${i + 1}.${ph.mime === "image/png" ? "png" : "jpg"}`, content: ph.b64 }));
  const sent = await sendLead(env, { subject: `Estimate request${summary ? ` (${summary})` : ""}: ${name}, ${p}`, html, text, attachments });
  if (!sent.ok && !sent.skipped) {
    return json({ error: "email", message: "We couldn't send that just now. Please call or text (817) 317-1913." }, 502);
  }
  return json({ ok: true });
}
