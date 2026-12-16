// Review helpers: signed approve links, one-time invite tokens, and photo screening.

const enc = new TextEncoder();

async function hmacKey(secret) {
  return crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
}
function b64url(buf) {
  return btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

// Signature for "review <id>" so only links we emailed can approve or remove it.
export async function sign(env, id) {
  if (!env.REVIEW_SECRET) throw new Error("REVIEW_SECRET is not set");
  return b64url(await crypto.subtle.sign("HMAC", await hmacKey(env.REVIEW_SECRET), enc.encode(`review ${id}`)));
}
export async function verify(env, id, sig) {
  if (!sig) return false;
  const good = await sign(env, id);
  if (good.length !== sig.length) return false;
  let diff = 0;
  for (let i = 0; i < good.length; i++) diff |= good.charCodeAt(i) ^ sig.charCodeAt(i);
  return diff === 0;
}

export function newToken() {
  const b = new Uint8Array(12);
  crypto.getRandomValues(b);
  return b64url(b);
}

// Same check for the admin password, without leaking timing.
export function passwordOk(env, given) {
  const want = env.ADMIN_PASSWORD || "";
  given = String(given || "");
  if (!want || want.length !== given.length) return false;
  let diff = 0;
  for (let i = 0; i < want.length; i++) diff |= want.charCodeAt(i) ^ given.charCodeAt(i);
  return diff === 0;
}

// Asks a low-cost Gemini model whether each photo is a normal photo of home remodeling work.
// Returns an array of booleans (true = OK to show). If screening can't run, every photo is held back
// and Cleo still sees them in his email, so nothing inappropriate can reach the site by accident.
export async function screenPhotos(env, photos) {
  if (!photos.length) return [];
  if (env.MOCK_AI === "1") return photos.map(() => true);
  if (!env.GEMINI_API_KEY) return photos.map(() => false);
  const model = env.SCREEN_MODEL || "gemini-3.5-flash-lite";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const parts = [];
  photos.forEach((p, i) => {
    parts.push({ text: `Photo ${i + 1}:` });
    parts.push({ inline_data: { mime_type: p.mime, data: p.b64 } });
  });
  parts.push({
    text:
      "These photos were uploaded with a customer review for a tile and bathroom remodeling company, to be shown publicly on its website. " +
      "For each photo, decide if it is OK to publish. OK means a normal photo of a room, tile, a shower, a bathroom, a kitchen, a floor or other home remodeling work. " +
      "NOT OK means nudity or partial nudity, sexual content, violence, gore, drugs, hate symbols, offensive gestures or text, a photo where a person is the main subject, screenshots, documents or anything unrelated to home remodeling. " +
      'Reply only with JSON: {"ok":[true or false for each photo, in order]}',
  });
  try {
    const r = await fetch(url, {
      method: "POST",
      headers: { "x-goog-api-key": env.GEMINI_API_KEY, "content-type": "application/json" },
      body: JSON.stringify({ contents: [{ role: "user", parts }], generationConfig: { responseMimeType: "application/json", temperature: 0 } }),
    });
    if (!r.ok) throw new Error(`screen ${r.status}: ${(await r.text()).slice(0, 300)}`);
    const j = await r.json();
    const text = j.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
    const ok = JSON.parse(text).ok;
    if (!Array.isArray(ok) || ok.length !== photos.length) throw new Error("screen: bad answer " + text.slice(0, 200));
    return ok.map((v) => v === true);
  } catch (e) {
    console.error("[photo screening failed]", e.message);
    return photos.map(() => false);
  }
}
