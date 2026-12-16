// GET /api/reviews -> approved reviews for the homepage, newest first, with the average.
import { json } from "../../_lib/util.js";

export async function onRequestGet({ env }) {
  const { results } = await env.DB.prepare(
    "SELECT id, created_at, name, city, rating, body, photos FROM reviews WHERE status = 'approved' ORDER BY created_at DESC LIMIT 50"
  ).all();
  const reviews = results.map((r) => ({
    name: shortName(r.name),
    city: r.city || "",
    rating: r.rating,
    body: r.body,
    date: r.created_at.slice(0, 10),
    photos: JSON.parse(r.photos || "[]").map((k) => "/photos/" + k.replace(/^reviews\//, "")),
  }));
  const avg = reviews.length ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10 : 0;
  return new Response(JSON.stringify({ count: reviews.length, average: avg, reviews }), {
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=60" },
  });
}

// "Maria Gonzalez" -> "Maria G." for privacy.
function shortName(n) {
  const p = String(n).trim().split(/\s+/);
  return p.length > 1 ? `${p[0]} ${p[p.length - 1][0].toUpperCase()}.` : p[0];
}
