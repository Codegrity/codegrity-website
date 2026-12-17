// The bathroom designer: the finish options Cleo offers, the prompt, and the call to Google's image model.
// Option values are whitelisted here, so nothing a visitor types ever reaches the prompt.

export const OPTIONS = {
  material: {
    porcelain: { label: "Porcelain", prompt: "large-format porcelain tile with a smooth matte finish and thin grout lines" },
    ceramic: { label: "Ceramic", prompt: "glazed ceramic tile with crisp, even grout lines" },
    stone: { label: "Natural stone", prompt: "polished natural stone tile, marble-style, with soft natural veining" },
    travertine: { label: "Travertine", prompt: "honed travertine tile with its natural pitted texture, laid in a classic pattern" },
    slate: { label: "Slate", prompt: "natural cleft slate tile with its textured, layered surface" },
  },
  color: {
    light: { label: "Bright white", prompt: "a bright white and light cream color palette" },
    warm: { label: "Warm beige", prompt: "a warm beige, sand and cream color palette" },
    gray: { label: "Soft gray", prompt: "a soft gray and greige color palette" },
    dark: { label: "Dark and bold", prompt: "a dark charcoal and deep slate color palette, dramatic but bright enough to see" },
  },
  shower: {
    walkin: { label: "Walk-in with glass", prompt: "a walk-in tiled shower with frameless clear glass, a tiled niche and a tiled floor" },
    tub: { label: "Tub with tile surround", prompt: "a bathtub with a full tiled surround up to the ceiling" },
    keep: { label: "Keep my layout", prompt: "exactly the shower and tub layout the room has now, re-tiled. If the room has no shower or tub (a half bath or powder room), do not add one: tile the floor and add a tiled accent wall or wainscot behind the sink instead" },
  },
  fixtures: {
    black: { label: "Matte black", prompt: "matte black" },
    nickel: { label: "Brushed nickel", prompt: "brushed nickel" },
    gold: { label: "Brushed gold", prompt: "brushed gold" },
    chrome: { label: "Chrome", prompt: "polished chrome" },
  },
};

export function readPicks(input) {
  const picks = {};
  for (const key of Object.keys(OPTIONS)) {
    const v = input && input[key];
    if (!OPTIONS[key][v]) return null;
    picks[key] = v;
  }
  return picks;
}

export function picksText(picks) {
  return Object.keys(OPTIONS).map((k) => OPTIONS[k][picks[k]].label).join(", ");
}

export function buildPrompt(picks) {
  const o = (k) => OPTIONS[k][picks[k]].prompt;
  return [
    "Edit this homeowner's photo of their bathroom to show the same room after a professional tile and stone remodel. This is an edit of their photo, not a new image.",
    "Keep the exact same camera angle, framing, room size and shape, walls, ceiling, mirror, window and door positions, and keep the toilet, sink and vanity where they are, so the homeowner instantly recognizes their own room.",
    `Floors and shower walls: ${o("material")}, in ${o("color")}.`,
    `Shower: ${o("shower")}.`,
    `Faucets, shower head, drain and cabinet hardware in ${o("fixtures")}.`,
    "Replace dated finishes such as carpet, old laminate counters and builder-grade fixtures with clean, modern ones that suit the new tile. Keep it realistic for a real remodel: no structural changes, no extra windows.",
    "Photorealistic, natural daylight, clean grout lines, like a professional real estate photo.",
    "No text, logos, watermarks, people or pets in the image.",
  ].join(" ");
}

// Returns { mime, b64 } of the new image, or throws.
export async function designBathroom(env, photo, picks) {
  if (env.MOCK_AI === "1") {
    await new Promise((r) => setTimeout(r, 1200));
    return { mime: photo.mime, b64: photo.b64, mock: true };
  }
  if (!env.GEMINI_API_KEY) throw new Error("GEMINI_API_KEY is not set");
  const model = env.GEMINI_MODEL || "gemini-nano-banana-2.1";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const contents = [{ role: "user", parts: [{ inline_data: { mime_type: photo.mime, data: photo.b64 } }, { text: buildPrompt(picks) }] }];

  // 1K output keeps each design at about 3 cents. If a model rejects imageConfig, retry once without it.
  const attempts = [
    { responseModalities: ["IMAGE"], imageConfig: { imageSize: "1K" } },
    { responseModalities: ["TEXT", "IMAGE"] },
  ];
  let lastErr;
  for (const generationConfig of attempts) {
    const r = await fetch(url, {
      method: "POST",
      headers: { "x-goog-api-key": env.GEMINI_API_KEY, "content-type": "application/json" },
      body: JSON.stringify({ contents, generationConfig }),
    });
    const bodyText = await r.text();
    if (!r.ok) {
      lastErr = new Error(`Gemini ${r.status}: ${bodyText.slice(0, 400)}`);
      if (r.status === 400) continue; // config not accepted: try the plain request
      throw lastErr;
    }
    const j = JSON.parse(bodyText);
    const parts = (j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || [];
    for (const p of parts) {
      const d = p.inlineData || p.inline_data;
      if (d && d.data) return { mime: d.mimeType || d.mime_type || "image/png", b64: d.data };
    }
    const reason = (j.candidates && j.candidates[0] && j.candidates[0].finishReason) || (j.promptFeedback && j.promptFeedback.blockReason) || "no image returned";
    throw new Error(`Gemini returned no image (${reason})`);
  }
  throw lastErr;
}
