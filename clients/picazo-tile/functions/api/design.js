// POST /api/design  { name, phone, picks: {material,color,shower,fixtures}, photo: dataURL, turnstile }
// Makes one design, enforces the daily and monthly limits, and emails Cleo the lead with both photos.
import { json, texasDate, clean, phoneDigits, prettyPhone, esc, parseDataUrl, verifyTurnstile, clientIp } from "../_lib/util.js";
import { readPicks, picksText, designBathroom } from "../_lib/designer.js";
import { sendLead } from "../_lib/email.js";

export async function onRequestPost({ request, env, waitUntil }) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "bad_request", message: "Something went wrong. Please try again." }, 400);
  }

  const name = clean(body.name, 80);
  const phone = phoneDigits(body.phone);
  const picks = readPicks(body.picks);
  const photo = parseDataUrl(body.photo);
  if (!name) return json({ error: "name", message: "Please add your name." }, 400);
  if (!phone) return json({ error: "phone", message: "Please add a 10-digit phone number." }, 400);
  if (!picks) return json({ error: "picks", message: "Please pick your finishes." }, 400);
  if (!photo) return json({ error: "photo", message: "Please add a photo of your bathroom (JPG or PNG)." }, 400);

  const ip = clientIp(request);
  if (!(await verifyTurnstile(env, body.turnstile, ip))) {
    return json({ error: "bot", message: "We couldn't verify the request. Please refresh the page and try again." }, 403);
  }

  const { day, month } = texasDate();
  const perPerson = parseInt(env.DAILY_PER_PERSON || "3", 10);
  const cap = parseInt(env.MONTHLY_CAP || "300", 10);
  const now = new Date().toISOString();
  const record = (status) =>
    env.DB.prepare("INSERT INTO designs (created_at, day, month, ip, name, phone, picks, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
      .bind(now, day, month, ip, name, phone, JSON.stringify(picks), status)
      .run();

  // Same phone number or same connection counts toward the 3 a day.
  const usedToday = await env.DB.prepare(
    "SELECT COUNT(*) AS n FROM designs WHERE day = ? AND status = 'ok' AND (phone = ? OR (ip != '' AND ip = ?))"
  ).bind(day, phone, ip).first();
  if (usedToday.n >= perPerson) {
    return json({ error: "daily_limit", message: `You've made ${perPerson} designs today, the daily limit. Come back tomorrow for more, or call Cleo at (817) 317-1913 to talk through your ideas.` }, 429);
  }

  const lead = { name, phone, picks, photo };
  const usedMonth = await env.DB.prepare("SELECT COUNT(*) AS n FROM designs WHERE month = ? AND status = 'ok'").bind(month).first();
  if (usedMonth.n >= cap) {
    await record("capped");
    waitUntil(emailLead(env, lead, null, "Designer was at its monthly limit, so no design was made. Call them back."));
    return json({ error: "monthly_limit", message: "The designer is taking a short break. We got your photo and picks, and Cleo will reach out to talk through your design." }, 429);
  }

  let design;
  try {
    design = await designBathroom(env, photo, picks);
  } catch (e) {
    console.error("[design failed]", e && e.message);
    await record("failed");
    waitUntil(emailLead(env, lead, null, "The design didn't generate this time. The customer still wants a call."));
    return json({ error: "ai_failed", message: "We couldn't create your design this time. We got your photo and picks, and Cleo will reach out. You can also try again with a different photo." }, 502);
  }

  await record("ok");
  waitUntil(emailLead(env, lead, design, ""));
  return json({ image: `data:${design.mime};base64,${design.b64}`, mock: !!design.mock, left: perPerson - usedToday.n - 1 });
}

function emailLead(env, lead, design, note) {
  const p = prettyPhone(lead.phone);
  const picks = picksText(lead.picks);
  const ext = (m) => (m === "image/png" ? "png" : m === "image/webp" ? "webp" : "jpg");
  const attachments = [{ filename: `bathroom-before.${ext(lead.photo.mime)}`, content: lead.photo.b64 }];
  if (design) attachments.push({ filename: `bathroom-design.${ext(design.mime)}`, content: design.b64 });
  const html = `
    <div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.5;color:#15171c">
      <p style="font-size:20px;font-weight:bold;margin:0 0 8px">New bathroom design request</p>
      ${note ? `<p style="background:#fff4d6;padding:10px 12px;border-radius:8px">${esc(note)}</p>` : ""}
      <p style="margin:0"><b>${esc(lead.name)}</b></p>
      <p style="margin:0 0 12px"><a href="tel:+1${lead.phone}">${p}</a> &middot; <a href="sms:+1${lead.phone}">Text them</a></p>
      <p style="margin:0 0 12px"><b>Picked:</b> ${esc(picks)}</p>
      <p style="margin:0;color:#5b616e;font-size:14px">Their bathroom photo${design ? " and the design they saw are" : " is"} attached.</p>
    </div>`;
  const text = `New bathroom design request\n${note ? note + "\n" : ""}${lead.name}\n${p}\nPicked: ${picks}\nPhotos attached.`;
  return sendLead(env, { subject: `Bathroom design request: ${lead.name}, ${p}`, html, text, attachments });
}
