// Small helpers shared by the API routes.

export function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

// Texas calendar day and month, so "3 a day" resets at midnight for Cleo's customers, not UTC.
export function texasDate(d = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
  return { day: parts, month: parts.slice(0, 7) };
}

export function clean(s, max = 200) {
  return String(s == null ? "" : s).replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
}

// US phone: keep 10 digits (drop a leading 1). Returns "" when it isn't a usable number.
export function phoneDigits(s) {
  let d = String(s || "").replace(/\D/g, "");
  if (d.length === 11 && d[0] === "1") d = d.slice(1);
  return d.length === 10 ? d : "";
}

export function prettyPhone(d) {
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// "data:image/jpeg;base64,AAAA" -> { mime, b64 }. Only JPEG/PNG/WebP, and only up to maxBytes.
export function parseDataUrl(s, maxBytes = 6 * 1024 * 1024) {
  const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(s || ""));
  if (!m) return null;
  if (m[2].length * 0.75 > maxBytes) return null;
  return { mime: m[1], b64: m[2] };
}

export async function verifyTurnstile(env, token, ip) {
  if (!env.TURNSTILE_SECRET) return true; // not set up yet (local dev): skip
  if (!token) return false;
  const form = new FormData();
  form.append("secret", env.TURNSTILE_SECRET);
  form.append("response", token);
  if (ip) form.append("remoteip", ip);
  try {
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form });
    const j = await r.json();
    return !!j.success;
  } catch {
    return false;
  }
}

export function clientIp(request) {
  return request.headers.get("cf-connecting-ip") || "";
}
