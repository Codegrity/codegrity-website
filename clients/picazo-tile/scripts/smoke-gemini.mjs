// One real designer call against Google, to confirm the model name and request format before launch.
// Usage: GEMINI_API_KEY=... node scripts/smoke-gemini.mjs [photo.jpg]
import { readFileSync, writeFileSync } from "node:fs";
import { designBathroom } from "../functions/_lib/designer.js";

const file = process.argv[2] || new URL("../public/img/gold-bath-before.jpg", import.meta.url).pathname;
const env = { GEMINI_API_KEY: process.env.GEMINI_API_KEY, GEMINI_MODEL: process.env.GEMINI_MODEL || "gemini-nano-banana-2.1" };
const photo = { mime: "image/jpeg", b64: readFileSync(file).toString("base64") };
const picks = { material: "travertine", color: "warm", shower: "walkin", fixtures: "black" };

const t = Date.now();
try {
  const out = await designBathroom(env, photo, picks);
  writeFileSync("smoke-out.png", Buffer.from(out.b64, "base64"));
  console.log(`OK in ${((Date.now() - t) / 1000).toFixed(1)}s with ${env.GEMINI_MODEL}: wrote smoke-out.png (${out.mime})`);
} catch (e) {
  console.error("FAILED:", e.message);
  process.exit(1);
}
