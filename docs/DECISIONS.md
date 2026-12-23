# Decisions

One line of reason each. Section-level decisions are in `docs/DECISIONS_<section>.md`.

| # | Decision | Reason |
|---|---|---|
| D-01 | One catch-all Astro route builds pages from a registry of entries | The keyword map, titles, sitemap and lint all read the same list, so a page and its map entry cannot drift |
| D-02 | Preview vs production mode (`SITE_MODE`) | Fixture and sample data can show in local previews with a banner, and `build:prod` drops every fixture page and fails if a section is empty |
| D-03 | Phase 0 research agents not run | See top of FEATURES.md: existing research covers it; stale search index; token cost |
| D-04 | Gold history starts empty | No free source of daily Indian-rupee gold history. Stooq is behind a bot challenge and we do not bypass it. History grows with each daily run |
| D-05 | Gold duty is 15% (10% BCD + 5% AIDC) from 13 May 2026 | Business Today and Kitco report it. CBIC's page could not be fetched, so the constant is flagged for owner re-check. With it the formula gives about Rs 1,23,900 per 10 g before GST, close to the news-site level of Rs 1.27 lakh including GST |
| D-06 | Mandi data via the public data.gov.in sample key | It returns 10 rows per call, so 1,723 calls with a polite 1 call/second pace and checkpoints. An earlier faster run was rate limited (HTTP 429). The owner's own key replaces it |
| D-07 | Hinglish queries (sone ka bhav, petrol ka rate) are assigned to the Hindi page of the same intent by default | SERP check not possible offline. One query to one page is kept; the owner can flip a single entry's `secondary` list after a live check |
| D-08 | NSE IPO API is not used automatically | NSE terms not verified; IPO data is hand-edited JSON against a zod schema |
| D-09 | Fuel data is hand-collected from dated public price tables; 22 capitals carry the state-level rate | No free official API; oil-company sites are behind firewalls we do not bypass. `source_note` says which |
| D-10 | Holiday data is provisional | RBI has not published 2027; NSE/BSE 2027 circulars not found. Regional holidays without a sourced state mapping are shown as pending |
| D-11 | Footer says "How we cover IPOs", not a GMP-named link | The lint bans the word GMP everywhere except the explainer page |
| D-12 | System fonts only; CSS is one hand-written file (4 KB gzipped) | Spec rules; Android ships Noto Sans Devanagari |
