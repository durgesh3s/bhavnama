# Holidays section: open items

1. **Official 2027 RBI list.** Not published as of 24 Dec 2026 (RBI matrix shows no 2027 entries). Replace `data/manual/bank-holidays-2027.json` and set `provisional: false` when it appears.
2. **State mapping of regional holidays.** Needs a state notification or RBI office mapping per state. Until then state pages say "check with your branch". Map entries by setting `states: [slug, ...]` in the JSON (state slugs from `src/data/states.json`).
3. **NSE and BSE 2027 circulars.** Not found on nseindia.com or bseindia.com. Current dates come from calendarlabs. Verify against the exchange circular, then set `provisional: false`.
4. **BSE and Diwali 29 Oct 2027.** NSE lists it, BSE's calendarlabs page does not. Confirm with the BSE circular.
5. **BSE 25 Dec 2026.** Included from calendarlabs BSE "next holiday" banner; confirm on the BSE circular.
6. **Muharram date.** 16 Jun 2027 (NSE and BSE calendarlabs) vs 15 Jun (goodreturns). Confirm when the official list is out.
7. **Muhurat trading 2027.** Not announced in any source checked. `muhurat` stays null; pages say "not announced".
8. **Near-duplicate state pages.** The lint threshold (80% shingle similarity) is not yet enforced locally. Measured on the built HTML (main text, tables and scripts excluded, 5-word shingles, containment over the smaller page): English state pages max 0.84, Hindi state pages max 0.90. Jaccard: English 0.70, Hindi 0.81. All 36 states share the same holiday data, so the only differences are names, capitals, type (state or UT) and today's status. Fixes: per-state holiday data (item 2) or a per-state source. Do not invent differences. **Handled 27 Dec 2026:** the 72 state pages (36 states x EN/HI) are noindex and out of the sitemap via `STATE_PAGES_INDEXABLE = false` in `src/sections/holidays/entries.ts`. Flip it to true only after RBI publishes the 2027 matrix and per-state data exists.
9. **seo-lint.ts.** Not on this branch. `npm run build` will fail until the lint script lands on main and is merged. Run `npm run build` after the merge.
10. **Site URL.** `SITE_URL` is the placeholder `https://aajkabhav.example`, so the ICS and Google Calendar links carry that host until the real domain is set.
11. **Operator and trust pages.** The `/bank-holidays/` pages link to `/data-sources/` (the methodology anchor `bank-holidays`). That anchor must be added by the trust builder.
12. **Hindi review.** Hindi copy is written but not reviewed by a native editor. Owner sample check recommended (prompt section 8).
13. **Bank holiday hub Hindi month names.** Uses `MONTHS_HI` from `src/lib/format.ts` (e.g. "फ़रवरी"). Check against the owner's preferred spelling.
14. **Shared CSS.** Only the existing global classes are used. `.tbl-wrap` and a few inline styles are scoped inside components, per the builder guide.
