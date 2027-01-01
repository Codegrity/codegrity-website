# SEO log for codegrity.com

Each scheduled SEO run appends a dated entry: scores, what changed (with commit SHA), what was deferred and why.
Earlier entries are the record of decisions; later runs should not redo or reverse them without PJ's approval.

## 2026-12-08 (first run)

### Scores
- Google PageSpeed Insights API: unreachable this run (WebFetch returned client_error for all four URLs; shell has no route to googleapis.com). No official baseline yet.
- Substitute: local Lighthouse 12, mobile emulation, served from the repo with external requests (Google Fonts, gtag) blocked, so performance is optimistic and best-practices loses 4 points only for those blocked requests.
  - / : perf 99, a11y 100, best practices 96, SEO 100
  - /local : perf 100, a11y 100, best practices 96, SEO 100
  - /checkup : perf 100, a11y 100, best practices 96, SEO 100
  - /services : perf 100, a11y 100, best practices 96, SEO 100
- Previous run: none.

### Audit (21 indexable pages + 404)
- Passed everywhere: exactly one H1, no heading-level skips, canonical matches path, OG image set, all images have alt, no broken internal links, JSON-LD parses, viewport present, sitemap lists all 21 indexable pages and no noindex page, robots.txt blocks /tools, /demos, /p, /gfour, /YouAreNotAlone.
- No oversized images (largest are OG images at ~175 to 220 KB).
- Issues found: title and description lengths outside targets (below), and horizontal scroll at 390 px on the .NET checklist post.

### Changed (commit 191aa38, Vercel deploy: success)
1. work/dailyprimestore title 78 -> 59 chars: "Case Study: DailyPrimeStore AI Content Pipeline | Codegrity".
2. ai-opportunity-audit title 74 -> 61: "AI Opportunity Audit for Small Businesses, $1,500 | Codegrity" (price and audience kept).
3. blog/dotnet-framework-migration-checklist title 73 -> 57: ".NET Framework and .NET 8 Migration Checklist | Codegrity".
4. blog/taking-over-a-software-project title 72 -> 61, brand added: "Taking Over a Software Project: The First 30 Days | Codegrity".
5. css/site.css: `.article code` gets `overflow-wrap: anywhere` so long inline code wraps; fixes 554 px horizontal scroll on the .NET post at 390 px. Desktop look unchanged.

### Deferred (next runs, in this order)
- blog/index title "Blog | Codegrity" (16 chars) is too short. Proposed: "Blog: Software, Modernization and Automation | Codegrity" (56), taken from its own description.
- Titles slightly long: checkup (68), ai-automation (67), local (63), work (63). contact title short (36).
- Descriptions over ~165 chars: about (179), project-rescue (178), services (175), checkup (170), ai-opportunity-audit (170), work/dailyprimestore (170), fractional-cto (168), integrations (167), how-we-use-ai (167), legacy-modernization (166), blog/taking-over (166).
- Retry PageSpeed API for an official baseline.

### Flagged for PJ (content, not changed)
- The .NET checklist post says .NET 8 and 9 "reach end of support on November 10, 2026"; that date has passed, so the wording is now out of date.

## 2026-12-08 (follow-up, approved by PJ in the session)
- PJ approved: update the .NET post for the passed deadline, and add 2 to 3 blog posts on topics the service pages already cover.
- blog/dotnet-framework-migration-checklist: wording now past tense ("reached end of support on November 10, 2026"), table row "Ended", byline and JSON-LD dateModified set to 2026-12-08. Description updated in pages.json and on the blog index card.
- New posts (written only from claims on /fractional-cto, /project-rescue and /integrations; no new facts, clients or results):
  - /blog/do-you-need-a-fractional-cto
  - /blog/why-production-bugs-keep-coming-back
  - /blog/signs-your-systems-need-an-integration
- Added to tools/pages.json (type article, priority 0.7) and to the top of /blog; sitemap now 24 URLs.
- Not done yet: service pages do not link to the new posts.

## 2026-12-08 (follow-up 2, requested by PJ)
- PJ asked for all blog dates to be today. All 7 posts now show Published December 8, 2026 (byline, blog index, JSON-LD datePublished/dateModified). The .NET "Updated" line was removed as redundant. In-text "as of" dates on prices and sources were left unchanged. Do not re-date posts again without PJ asking.

## 2026-12-08 (follow-up 3, PJ correction)
- PJ meant NOT bunched up: dates should look like roughly a post a week. Replaces follow-up 2.
- Dates now: cheap development Feb 17 (original, modified Oct 19); taking over Oct 20; AI cost Oct 27; .NET Nov 3 (updated Dec 8); fractional CTO Nov 17; production bugs Nov 24; integrations Dec 8. Blog index sorted newest first.
- Future posts: date them about a week after the latest post, and keep the index newest first. Do not re-date existing posts without PJ asking.

## 2026-12-11 (scheduled run)

### Scores
- PageSpeed Insights API: unreachable again (WebFetch permission not granted for googleapis.com in an unattended run). Still no official baseline.
- Substitute: local Lighthouse 12, mobile, external fonts/icons/gtag blocked (same method as 2026-12-08).
  - / : perf 100 (was 99), a11y 100, best practices 96, SEO 100
  - /local : perf 99 (was 100, noise), a11y 100, best practices 96, SEO 100
  - /checkup : perf 100, a11y 100, best practices 96, SEO 100
  - /services : perf 100, a11y 100, best practices 96, SEO 100
- Remaining Lighthouse flags (console errors, render-blocking, cache TTL) come from the blocked external requests in this sandbox, not site code.

### Audit (24 indexable pages + 404)
- Passed: one H1 each, no heading skips, canonicals correct, OG image, alt text, width/height on images, internal links resolve, JSON-LD parses, viewport, no duplicate titles/descriptions, sitemap 24 URLs with no noindex pages, robots.txt blocks noindex areas. New Picazo preview lives under /demos (blocked, not in sitemap).
- Only issues: title/description lengths from the deferred list.

### Changed (commit 8cd8182)
1. blog/index title 16 -> 56: "Blog: Software, Modernization and Automation | Codegrity" (as proposed last run).
2. contact title 36 -> 53: "Book a Call with an Engineer | Codegrity, McKinney TX" (matches H1).
3. ai-automation title 67 -> 61: "Small Business AI Automation in Dallas-Fort Worth | Codegrity" (same keywords, reordered).
4. about description 179 -> 146: dropped "with trusted developers on call" (still stated on the page).
5. project-rescue description 178 -> 160: dropped "for US businesses".
- sitemap lastmod for these 5 pages moved to 2026-12-11 by the build.

### Deferred (next runs, in this order)
- checkup title 68: no shorter wording found that keeps "Free Business Checkup" plus all three items; consider "Free Business Checkup: Email, Website, Google Listing | Codegrity" (65) or accept as is.
- Titles: local (63), work (63), services (62) slightly long; leave unless a clean shortening appears.
- Descriptions over ~165: services (175), checkup (170), ai-opportunity-audit (170), work/dailyprimestore (170), fractional-cto (168), integrations (167), how-we-use-ai (167), legacy-modernization (166), blog/taking-over (166).
- Service pages still do not link to the three new blog posts (content change, flagged to PJ).
- Retry PageSpeed API.

## 2026-12-15 (scheduled run)

### Scores
- PageSpeed Insights API: unreachable again (WebFetch asks for approval, nobody there in an unattended run). Still no official baseline. Live pages could not be fetched either, for the same reason; deploy confirmed by Vercel status only.
- Substitute: local Lighthouse 12, mobile, fonts/icons/gtag blocked.
  - / : perf 99 (was 100), a11y 100, best practices 100 (was 96), SEO 100
  - /local : perf 99 (same), a11y 100, best practices 100 (was 96), SEO 100
  - /checkup : perf 99 (was 100), a11y 100, best practices 100 (was 96), SEO 100
  - /services : perf 99 (was 100), a11y 100, best practices 100 (was 96), SEO 100
- The differences are not site changes: perf is noise, and best practices rose because external requests were blocked inside Lighthouse this time, so they no longer log console errors.

### Audit (24 indexable pages + 404)
- Passed: unique titles/descriptions, one H1 each, no heading skips, canonicals, OG images, alt text, image width/height, internal links and #anchors, JSON-LD parses, viewport, sitemap 24 URLs matching pages.json, robots.txt, no horizontal scroll on any indexable page at 1440 and 390.
- FAQPage schema compared with visible FAQ text: matches everywhere. Homepage questions are worded slightly differently ("Where is Codegrity located?" vs visible "Where are you located?"), answers match; left as is.

### Changed (commit db8ff6d, Vercel deploy: success)
Meta descriptions only, same claims, shorter:
1. services 175 -> 161
2. checkup 170 -> 158
3. ai-opportunity-audit 170 -> 160
4. work/dailyprimestore 170 -> 163
5. fractional-cto 168 -> 162

### Deferred
- Descriptions 166 to 167: integrations, how-we-use-ai, legacy-modernization, blog/taking-over. Marginal; fine to leave.
- checkup title (68), local and work (63), services (62): accepted unless a clean shortening appears.
- For PJ (content): service pages do not link to the related blog posts (each of the three newer posts has one in-page link, from /blog); no page body links to /checkup (header and footer only).

## 2026-12-18 (scheduled run)

### Scores
- PageSpeed Insights API: unreachable again (WebFetch approval request timed out, nobody there). Still no official baseline. Live pages not fetched; deploy confirmed by Vercel status only.
- Substitute: local Lighthouse 12, mobile, external requests blocked.
  - / , /local , /checkup , /services : perf 98 (was 99), a11y 100, best practices 100, SEO 100 (all same as last run)
  - No indexable page content changed since last run, so the 1-point perf move is noise.
- First time Lighthouse was run beyond the four key pages (19 of 24 pages, not the other 5 blog posts). Only /contact was below 100 on accessibility (96).

### Audit (24 indexable pages + 404)
- Passed: unique titles/descriptions, one H1 each, no heading skips, canonicals, OG images, alt text, image width/height, internal links and anchors, JSON-LD parses, viewport, sitemap 24 URLs, robots.txt, no horizontal scroll at 1440 and 390.

### Changed (commit 54debf4, Vercel deploy: success)
1. contact: calendar container had an aria-label on a plain div (invalid); added role="region". Accessibility 96 -> 100 locally. No visual change.
2. tools/build.py: ignores the top-level clients/ folder. Since clients/picazo-tile was added, the build stopped with "Pages not listed in tools/pages.json". clients/ is in .vercelignore, so it is not part of this site.

### Deferred
- Titles (checkup 68, local and work 63, services 62) and descriptions at 166 to 167 (integrations, how-we-use-ai, legacy-modernization, blog/taking-over): accepted, leave.
- For PJ (content): the three newer posts are still linked in page bodies only from /blog; no page body links to /checkup (header and footer only).
- For PJ (setup): PageSpeed needs googleapis.com allowed for this task's network, or a manual run.

## 2026-12-22 (scheduled run)

### Scores
- PageSpeed Insights API: unreachable again (WebFetch approval request withdrawn, nobody there). Still no official baseline.
- Substitute: local Lighthouse 12, mobile, external requests blocked.
  - / , /local , /checkup , /services : perf 98, a11y 100, best practices 100, SEO 100 (all identical to 2026-12-18)
  - Remaining flags (text compression, cache TTL, render-blocking) come from the local python test server and blocked external fonts, not site code; Vercel serves compressed and cached.

### Audit (24 indexable pages + 404)
- No indexable page changed since the 2026-12-18 run (only this log was committed). Build reproduces with no diff.
- Passed: unique titles, one H1 each, canonicals, OG images, alt text, image width/height, internal links resolve, JSON-LD parses, sitemap 24 URLs, robots.txt. 404 has no og:image (noindex, accepted).

### Changed
- Nothing. No issues worth a change.

### Deferred
- Same as 2026-12-18: long titles (checkup 68, local and work 63, services 62) and descriptions at 166 to 167 accepted.
- For PJ (content): newer blog posts linked in page bodies only from /blog; no page body links to /checkup.
- For PJ (setup): PageSpeed needs googleapis.com allowed for this task, or a manual run.

## 2026-12-25 (scheduled run)

### Scores
- PageSpeed Insights API: unreachable again (WebFetch approval request withdrawn, nobody there). Still no official baseline.
- Substitute: local Lighthouse 12, mobile, external requests blocked.
  - / , /local , /checkup , /services : perf 98, a11y 100, best practices 100, SEO 100 (identical to 2026-12-22)

### Audit (24 indexable pages + 404)
- Changes since last run: Picazo Tile & Stone added to home and /work (2026-12-23), visit links for client sites.
- Found: work.html had a hand-edited meta/OG/Twitter description (221 chars) inside the generated seo region, out of sync with tools/pages.json; any build would have reverted it and dropped Picazo.
- Everything else passed: unique titles/descriptions, one H1 each, no heading skips, canonicals, OG images, alt text, image width/height, internal links and anchors, JSON-LD parses, viewport, sitemap 24 URLs, robots.txt, no horizontal scroll on / and /work at 1440 and 390.

### Changed (commit 811d6a8, Vercel deploy: success)
1. /work description moved into tools/pages.json and shortened to 158 chars, keeping Picazo (AI bathroom designer), GoalLine Payments, Step and Rail. Gritfolio and DailyPrimeStore remain on the page, just not in the snippet. Sitemap lastmod for / and /work updated by the build.

### Deferred
- Same as before: long titles (checkup 68, local and work 63, services 62) and descriptions at 166 to 167 accepted.
- For PJ (process): edit titles/descriptions in tools/pages.json, not in the HTML head, or the build overwrites them.
- For PJ (content): newer blog posts linked in page bodies only from /blog; no page body links to /checkup.
- For PJ (setup): PageSpeed needs googleapis.com allowed for this task, or a manual run.

## 2026-12-29 (scheduled run)

### Scores
- PageSpeed Insights API: failed again (client error from the API via WebFetch). Still no official baseline.
- Substitute: local Lighthouse 12, mobile, external requests blocked.
  - / , /local , /checkup , /services : perf 98, a11y 100, best practices 100, SEO 100 (identical to 2026-12-25)

### Audit (24 indexable pages + 404)
- Changes since last run: only noindex demo pages (/p/contractor-tools, /p/fox-den-construction), a clients/ email subject and a build script path. No indexable page changed; build reproduces with no diff.
- New /p pages carry noindex, are covered by robots.txt Disallow: /p/, and are not in the sitemap.
- Passed: unique titles and descriptions, one H1 each, canonicals, OG images, image alt and width/height, internal links resolve, JSON-LD parses, sitemap 24 URLs matching indexable pages, robots.txt.

### Changed
- Nothing. No issues worth a change.

### Deferred
- Same as before: long titles (checkup 68, local and work 63, services 62) and descriptions at 165 to 167 accepted.
- For PJ (content): newer blog posts linked in page bodies only from /blog; no page body links to /checkup.
- For PJ (setup): PageSpeed needs googleapis.com allowed for this task, or a manual run.

### Follow-up 2026-12-29 (PJ approved all three suggestions)
- Commit 83363ce: fractional-cto and integrations got a "Worth reading first" section linking the matching Dec 8 post; project-rescue's existing section now also links the production bugs post; /local links the Business Checkup in the "Free checkup" step; /services closer has one line linking /local and /checkup. Blurbs reuse the blog index wording.
- Checked: build clean, header/footer present, no horizontal scroll at 1440 and 390, local Lighthouse a11y and SEO 100 on all five pages.
- PageSpeed access is a setting only PJ can change (allow googleapis.com in network settings); not done by this run.
- Done, do not re-suggest: blog posts linked from service pages; in-body /checkup links.

## 2027-01-01 (scheduled run)

### Scores
- PageSpeed Insights API: unreachable again (WebFetch approval request withdrawn, nobody there). Still no official baseline.
- Substitute: local Lighthouse 12, mobile, external requests blocked (jsdelivr must be blocked too, or Ionicons logs a console error and best practices shows 96).
  - / , /local , /checkup , /services : perf 98, a11y 100, best practices 100, SEO 100 (identical to 2026-12-29)

### Audit (24 indexable pages + 404)
- Changes since last run: only clients/picazo-tile and noindex demo pages (/p/fox-den-construction updated, /p/hawkins-roofing added then removed). No indexable page content changed.
- Passed: unique titles and descriptions, one H1 each, canonicals, OG images, image alt and width/height, internal links resolve, JSON-LD parses, sitemap 24 URLs matching indexable pages, robots.txt, no horizontal scroll at 1440 and 390.
- Found: footer copyright still read 2026 on every page (build.py uses the current year, so a rebuild fixes it).

### Changed (commit a657801, Vercel deploy: success)
1. Rebuilt all pages so the footer reads "(c) 2027 Codegrity LLC". Side effect: every sitemap lastmod is now 2027-01-01 (lastmod comes from the git date). Expected, one-time each January.

### Deferred
- Same as before: long titles (checkup 68, local and work 63, services 62) and descriptions at 165 to 167 accepted.
- For PJ (setup): PageSpeed needs googleapis.com allowed for this task, or a manual run.
