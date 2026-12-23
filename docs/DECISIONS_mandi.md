# Mandi section: decisions (p2-mandi)

Status 24 Dec 2026 (real data pass). Built on the real data.gov.in file (`src/data/mandi/latest.json`, fixture:false, 23 Dec 2026, about 18.5k records). `npm run build` on main: 0 errors, 10 warnings (2 are non-mandi; 8 are `flagged unverified` constants, including msp_table, which is UNVERIFIED on purpose, see docs/OPEN_ITEMS_mandi.md).

## Page types and URLs
| Type | en URL | hi URL | Built when |
|---|---|---|---|
| mandi-hub | /mandi-bhav/ | /hi/mandi-bhav/ | always |
| mandi-state | /mandi-bhav/{state}/ | /hi/mandi-bhav/{state}/ | state reported in last 7 days |
| mandi-market | /mandi-bhav/{state}/{market}/ | not built (see below) | market reported in last 7 days |
| mandi-crop | /mandi-bhav/crop/{crop}/ | /hi/mandi-bhav/crop/{crop}/ | crop reported in last 7 days and has a Hindi name in crop-hi.json |
| mandi-crop-state | /mandi-bhav/crop/{crop}/{state}/ | /hi/... | 3+ mandis reported the crop in the state in last 14 days (hi also needs the Hindi crop name) |
| mandi-msp | /msp/ | /hi/msp/ | MSP table present |
| calc-crop-value | /crop-value-calculator/ | /hi/crop-value-calculator/ | mandi data present |
| calc-crop-profit | /crop-profit-calculator/ | /hi/crop-profit-calculator/ | mandi data present |

## Decisions
1. **No Hindi market pages.** There are no verified Hindi mandi names (budget cut #1, spec section 7). Market pages are en only; `alternate` is not set.
2. **Calculator prefill is crop x state, not crop x mandi.** A per-mandi table would ship about 17k records (roughly 1 MB) inside the calculator page. The calculators use the median of today's mandi modals per state, and the all-India median when no state is picked. Users can type a mandi's own quote.
3. **Crop profit costs and yield have no defaults.** Yield and costs are the farmer's own estimates. Only the price is prefilled.
4. **Trends need 2+ distinct days.** With one day on file, the page shows one line: "The 30-day trend builds up as each day of prices is recorded." `trendOrNull()` is unit-tested with synthetic arrays.
5. **"Change" on market pages** compares with the latest earlier snapshot within 7 days, same market, crop and variety. Blank when none exists.
6. **Nearest mandis paying more**: same district first, then elsewhere in the state, cheapest-above-this-mandi first. No coordinates are used.
7. **Titles** put the primary query in title and H1. The daily date and today's value appear in title (date) and description (value).
8. **Prose and similarity.** Prose is built from the data with 3 to 5 seeded variants per sentence (seed = URL, `mix()` hash). A well-mixed hash is needed: plain FNV-1a made similar URLs pick the same variants. The test `tests/mandi/pages.test.ts` checks 250+ words (prose plus FAQs) and <80% shared 5-word shingles per type on a 25-page sample.
9. **Hindi crop names** come from a hand-written table of 97 crops in `scripts/data/mandi-crops.ts` (written to `src/data/mandi/crop-hi.json`). Crops without a Hindi name get no Hindi page.
10. **Commodity aliases** are generated from the same table (`src/data/mandi/commodity-aliases.json`). Unknown commodities fall back to their own slug, so every record still has a crop.
11. **Fixture pages never ship**: entries built from a fixture file carry `fixture: true` and are dropped in production mode.
12. **Trend Dataset JSON-LD** and per-page structured data are not added yet (out of scope for this pass).

## File budget (mandi en + hi, ceiling 10,000)
Formula: files = all mandi entries (each en or hi page is one HTML file) + 1 sitemap file. Cut order when over (`src/sections/mandi/budget.ts`):
1. Hindi-only market pages (none are built).
2. Crop x state pairs with the fewest reporting mandis (ascending).
3. Market pages reported on fewer than 7 of the last 30 days (applies once 7+ days of history exist; only one day exists now).
Other pages are never cut.

Real counts (latest.json, 23 Dec 2026, last run of `getEntries()`):

| Page type | en | hi |
|---|---|---|
| mandi-hub | 1 | 1 |
| mandi-state | 26 | 26 |
| mandi-market | 1794 | not built |
| mandi-crop | 197 | 111 |
| mandi-crop-state | 653 | 645 |
| mandi-msp | 1 | 1 |
| calc-crop-value | 1 | 1 |
| calc-crop-profit | 1 | 1 |
| **Total entries** | **2674** | **786** |

- Mandi entries: 3460, plus 1 sitemap file = **3461 files** (ceiling 10,000; budget `over: false`, **no cut needed**, cut counts all 0).
- Site total: the lint reports 3970 files for the whole site (ceiling 15,000).
- Cut candidates before the cut step: 2447 (1794 markets + 653 crop-state en pairs weighted 2 each in the budget). Rule 3 is not applied (under 7 days of history).

Output size check (the lint also measures it on the built HTML (max 80 KB gzipped, passes)): the largest tables are capped (market 300 rows, state district/mandi list 400 rows, crop-state 200 rows), and the calculators embed about 124 crops x up to 36 states of prices (roughly 130 KB raw, well under 80 KB gzipped). Each page carries one table of at most a few hundred short rows, so every HTML page stays far below 80 KB gzipped.

Real-data pass changes:
- Ambiguous market names (same market name in 2+ states: pratapgarh, mansa, banda, gorakhpur, ...) carry the state in primary, title, H1 and secondary (e.g. "pratapgarh mandi bhav rajasthan"). Lint rules 1 and 2 are clear.
- Non-food commodities (wood, firewood, roses, marigold, fish, lac, tobacco, mahua, etc.) are dropped before any page is built (`NON_FOOD` in normalise.ts).
- 27 new crops and about 60 alias merges (for example Raddish to radish, Cucumbar(Kheera) to cucumber, Ridgeguard(Tori) to ridge-gourd, Banana - Green to banana, Rab/Liquid Jaggery to gur). Each new crop has a hand-written Hindi name.
- Titles are capped at 70 characters with a fallback form; crop titles use the name without its parenthetical.

## Not done
- Hindi market pages, as above.
- Per-page OG images (the shared default image is used).
- Nothing else open. The SEO lint now runs on main, including the 80 KB gzip page-size check, and passes on the real data.
