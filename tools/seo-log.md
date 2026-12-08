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
