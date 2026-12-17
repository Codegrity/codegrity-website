# picazotileandstone.com

Cleo Picazo's website, built and hosted by Codegrity on Cloudflare Pages (Codegrity's account).
Test address: https://picazo-tile.pages.dev (kept out of Google). Pushes to `main` deploy automatically.
Status (Dec 17): real AI designs on, picazotileandstone.com on Cloudflare DNS, Resend domain verified, secrets set.
Not part of codegrity.com: `clients/` is excluded from the Vercel deploy in `.vercelignore`.

- `public/`: the site (one page for now: gallery, before/after, bathroom designer, estimate form, service areas)
- `functions/api/design.js`: the bathroom designer (Google image model, limits, lead email)
- `functions/api/estimate.js`: the estimate form (lead email with photos)
- `functions/api/reviews/*`, `public/review/`, `public/admin/`: the review system. Cleo opens `/admin` on his phone,
  creates a one-time link per customer and texts it. Customers rate, write and add up to 5 photos; photos are screened
  by `SCREEN_MODEL`; Cleo gets an email with Approve / Remove buttons (each opens a confirm page, so email link scanners
  can't approve anything). Remove asks for a reason (spam, bad language, unrelated): honest reviews must stay up (FTC).
  Approved reviews show on the homepage; the section stays hidden until the first one.
- `schema.sql`: D1 tables for leads and designer usage

## Limits the agreement promises
3 designs per person per Texas day (same phone or same connection), 300 per month for the whole site.
Changing them: `DAILY_PER_PERSON` and `MONTHLY_CAP` in `wrangler.toml`. A capped or failed design still emails Cleo the lead.

## Run it locally
```
npm install
npm run db:local
npm run dev        # http://localhost:8788, .dev.vars sets MOCK_AI=1 (returns the uploaded photo, no AI cost)
```

## One-time setup (PJ)
1. **Cloudflare** (Codegrity account): Workers & Pages > Create > Pages > Connect to Git > `Codegrity/codegrity-website`.
   Root directory `clients/picazo-tile`, build command none, output `public`. Build watch paths: `clients/picazo-tile/*`.
2. **D1 + R2**: `npx wrangler d1 create picazotileandstone`, paste the id into `wrangler.toml`, then `npm run db:remote`.
   R2: `npx wrangler r2 bucket create picazo-tile-photos` (R2 needs a card on the Cloudflare account; free up to 10 GB).
3. **Google AI** (aistudio.google.com, signed in as Codegrity): create an API key on a project with billing on.
   In Google Cloud Billing, add a budget alert at $25/month. The 300/month cap in our code is the real spending limit (about $10/month at 1K images).
4. **Resend**: add domain `picazotileandstone.com`, add its DNS records in Cloudflare, create an API key.
5. **Turnstile** (Cloudflare dashboard): add a widget for `picazotileandstone.com` and the pages.dev address. Put the site key in `TURNSTILE_SITE_KEY`.
6. **Secrets** in Pages > Settings > Variables: `GEMINI_API_KEY`, `RESEND_API_KEY`, `TURNSTILE_SECRET`,
   `ADMIN_PASSWORD` (give it to Cleo), `REVIEW_SECRET` (any long random string). Set `LEAD_TO` to Cleo's email,
   and `GOOGLE_REVIEW_URL` once we have his Google review link.
7. **Smoke test** the real model once: `GEMINI_API_KEY=... npm run smoke` (writes `smoke-out.png`).
8. **Domain at launch**: in Cloudflare add `picazotileandstone.com` as a site, switch Namecheap nameservers to Cloudflare's, then add it as the Pages custom domain.
