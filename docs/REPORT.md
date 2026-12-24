# Aaj ka Bhav: frontend build report

Built 24 Dec 2026 (overnight run). Local only: git commits on `main`, no remote, no push, no deploy, no domain, no sign-ups, no AdSense application.

Run it: `cd ~/Downloads/knowledge/ad-sites/aaj-ka-bhav && npm run build && npm run preview` (then open http://127.0.0.1:4321). Sections: `npm test`, `npm run index && npx playwright test`, `npm run lh`.

## Status in one table

| Item | Result |
|---|---|
| `npm run build` (Astro + SEO lint) | passes, 0 errors, 9 warnings (see below) |
| Pages built | 3,871 (3,968 files, ceiling 15,000) |
| Vitest | 278 tests pass |
| Playwright (360x800 smoke, 3 pages per type, every calculator with odd inputs) | 120 pass |
| Lighthouse mobile, 3 pages per type | see `docs/lighthouse-table.md` (targets: Perf >= 95, A11y/BP/SEO = 100, LCP <= 2 s, CLS <= 0.05, TBT <= 150 ms) |
| Keyword ownership | `docs/keyword-ownership.csv`; lint rule 1 passes: no query has two owners in either language |
| `SITE_MODE=production` | builds only with real data; fixtures dropped; fails on empty sections and on constants flagged UNVERIFIED (override: `ALLOW_UNVERIFIED=1`) |

## Pages (en / hi)

| Section | en | hi | Notes |
|---|---|---|---|
| Home, trust (8), utility (calculators hub, sitemap, widgets) | 18 | 11 | embeds (7, noindex) and 404 are en only |
| Fuel | 111 | 111 | 8 hubs, 214 city pages only where a value exists (petrol 55, diesel 36, CNG 9, LPG 7) |
| Gold, silver | 2 | 2 | month history pages appear automatically once a month has 10+ days of data |
| IPO | 13 | 13 | hub, 10 company pages, allotment status, why-no-GMP |
| Mandi | 2,672 | 784 | real data of 23 Dec 2026: hub, 20 states, 1,794 markets (en only), 96 crops, crop x state; MSP |
| Holidays | 51 | 51 | hub, 12 months, 36 states, is-bank-open-today, stock-market holidays; plus 36 ICS files |
| Calculators | 16 | 16 | all 15 from spec section 9 (P1 and P2) |

Calculators: gold price, gold loan, old gold, silver price, tola to gram, fuel cost, petrol vs CNG vs EV, mileage, IPO lot, IPO listing gain, IPO allotment chance, share capital gains tax, crop value, crop profit, bank working days.

## What was built beyond pages
Design system (one 5 KB gzipped stylesheet, system fonts, dark mode), 20 shared components, calculator kit, zod-validated data loaders, one-query-one-page lint (9 rules plus GMP ban, JSON-LD, sitemap, size and ad-slot checks), GSC cannibalisation script (`scripts/gsc-cannibalization.ts`), sitemaps, robots, `_headers`, search index, manifest, 14 OG images, IndexNow script, ICS files, embeds and widgets page, adapters for gold (live) and mandi (data.gov.in, with checkpoints).

## Deviations from the prompt (and why)

1. **Phase 0 research agents were not run.** `research/india-niches-A.md` already covers the competitors; the search index was stale. `docs/FEATURES.md` is built from it and says so. Live SERP check for Hinglish queries is still open (DECISIONS D-07).
2. **No separate Phase 1 reviewer.** The Phase 2 reviewer read the whole site including the foundation. Its 15 findings were fixed (5 critical, 6 medium, tests added): working-day counts, all-India holiday logic, fixture mandi data on the production home page, links to dropped pages in nav/footer, IPO status tab, capital-gains exemption per year, ARIA, tap targets, contrast.
3. **Rich Results Test not run** (it is an online tool). The lint parses every JSON-LD block and checks FAQ questions are visible. Run the Rich Results Test on one page per type after deploy.
4. **Hindi market pages not built** (no verified Hindi mandi names; budget cut 1 in the spec). Hindi crop pages exist for 97+ crops with hand-written names.
5. **Trend charts and month history are empty today**: no free source of daily history, so history accumulates from the first daily run (gold, mandi snapshots). The code is tested with synthetic series.
6. A Lighthouse run on every Hindi page was not done (3 English pages per type).

## Needs the owner (full list in `docs/LAUNCH_CHECKLIST.md`)

- **Verify before launch (the production build refuses these until cleared):** gold and silver import duty 15% (from news reports, CBIC page unreachable); SEBI retail/sNII/bNII limits; MSP table (secondary sources only).
- **Holiday data is provisional.** RBI has not published 2027; NSE/BSE 2027 circulars not found. No regional holiday is mapped to a state, so state pages say "check with your branch". Replace the JSON when RBI publishes.
- **Fuel:** 22 capitals carry the state-level rate; diesel is missing for 19 non-capital cities; Kanpur, Kochi, Mysuru, Guwahati and others have no value yet.
- **Mandi:** the public sample key is shared and rate limited; use your own free data.gov.in key. Only one day of history exists.
- **Read 10 Hindi pages** (written by me, not reviewed by a native reader): `/hi/`, `/hi/petrol-price/lucknow/`, `/hi/gold-rate/`, `/hi/ipo/`, `/hi/bank-holidays/uttar-pradesh/`, `/hi/mandi-bhav/`, `/hi/mandi-bhav/crop/wheat/`, `/hi/gold-price-calculator/`, `/hi/about/`, `/hi/is-bank-open-today/`.
- Brand and domain (`SITE_NAME`, `SITE_URL`), operator name and email, WhatsApp and Telegram links, AdSense (ads stay off: `ADS_ENABLED=false`), CMP, Cloudflare Pages project, GSC and Bing verification.
- Month holiday URLs have no year (`/bank-holidays/january/`); say if you want `/january-2027/`.

## Warnings left in the lint
Two titles of 71 characters (one Hindi holiday state page), one Hindi FAQ schema text mismatch caused by quote escaping, and the seven constants flagged UNVERIFIED listed above.

## Folders
`docs/` (FEATURES, DECISIONS and per-section decisions, OPEN_ITEMS, LAUNCH_CHECKLIST, DATA_CONTRACT, BUILDER_GUIDE, lighthouse-table, keyword-ownership.csv, lint-report.txt), `src/sections/<section>/` (entries, views, calculators), `scripts/` (lint, adapters, OG, IndexNow, GSC), `data/manual/` (hand-maintained data), `../wt/p2-*` (finished builder worktrees, safe to delete with `git worktree remove`).

## 24 Dec 2026, UI pass 2
- Brand changed to Bhavnama / भावनामा (config only; domain not bought, bhavnama.com/.in looked unregistered in DNS/whois). New ₹ logo, favicon, OG cards.
- New header: grouped dropdown nav, mobile drawer, live rate strip. Serif headings.
- Photos: only 3 licensed Commons photos kept (fuel, ipo/home, mandi); credits sit in each caption. Gold, silver, holidays pages have no photo on purpose (candidates were poor or mislabelled).
- YouTube: 12 oEmbed-verified videos in src/data/videos.json, shown with a click-to-load facade. Upload dates not checked; review before launch.
- Home copy rewritten with the unslop skill.
- Not done: Stitch design import (CLI needs the owner's Google sign-in: `npx @google/stitch login`).
- Stitch import (24 Dec, later): fetched screens/home-refined/AajKaBhavRefined.html and tailwind.config.js from the Stitch project. Whole site retheme to its "Civic-Financial Utility" spec: teal #005C55 on #F7FAF8, white cards with hairlines, Red Hat Text + Instrument Sans (self-hosted woff2, font-display optional), light header with scrolling rate ticker, Morning desk hero, metro fuel table beside IPO calendar, FAQ accordion, light footer. Logo recoloured to teal. Not built: the 30-day chart and quick gold estimator section (only one day of gold history exists). Lighthouse: all targets met, 0 CLS.
- UI pass 3 (24 Dec): shared page frame (band with breadcrumbs, H1 and lede, then a body container; slot="head" in all views), manual light/dark toggle (stored in localStorage, system default), header rebuilt (pill nav, search button, theme, language, drawer on mobile, ticker only on home), search is a modal palette (/ or Ctrl/Cmd+K, popular links, arrow-key navigation), dark footer in five columns, line charts (gold and silver 60 days with hover tooltip, home explorer tabs), highest/lowest bars on fuel hubs. Photos added for gold (CC0), silver (CC BY-SA), holidays (CC BY-SA, RBI Bhubaneswar).
- Gold/silver history before 24 Dec 2026 is approximate (COMEX futures scaled to spot, scripts/data/gold-backfill.ts, Yahoo Finance unofficial endpoint, approx:true). Replace with a licensed spot history before launch. Approximate days feed charts only, never tables, month pages or day-on-day change.
- Not charted for lack of real data: fuel price history (no revisions in data/manual/fuel.json), IPO subscription (1 of 10 issues has it).
