// Lead emails to Cleo, sent through Resend. Without a RESEND_API_KEY (local dev) the email is logged instead.

export async function sendLead(env, { subject, html, text, attachments = [] }) {
  const to = (env.LEAD_TO || "").split(",").map((s) => s.trim()).filter((s) => s && !s.startsWith("REPLACE"));
  const bcc = (env.LEAD_BCC || "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!env.RESEND_API_KEY || !to.length) {
    console.log("[lead email, not sent: no RESEND_API_KEY or LEAD_TO]", JSON.stringify({ to, bcc, subject, text, attachments: attachments.map((a) => a.filename) }));
    return { ok: false, skipped: true };
  }
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({ from: env.LEAD_FROM, to, bcc: bcc.length ? bcc : undefined, subject, html, text, attachments }),
  });
  if (!r.ok) console.error("[lead email failed]", r.status, await r.text());
  return { ok: r.ok };
}
