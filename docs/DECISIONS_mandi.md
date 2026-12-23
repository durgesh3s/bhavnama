# Mandi section: decisions (p2-mandi)

Status 24 Dec 2026. Built and tested against a SYNTHETIC fixture (`fixture: true`). The real file from data.gov.in was not on main when this was written (the background download was still at "total records 17228" with no progress). Re-run `npm run data -- mandi` and `npx tsx scripts/data/mandi-aliases.ts`, then re-check the budget table below with real counts.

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
Formula: files = all mandi entries (en 1 file, en+hi crop-state pair 2 files) + 1 sitemap file. Cut order when over (`src/sections/mandi/budget.ts`):
1. Hindi-only market pages (none are built now).
2. Crop x state pairs with the fewest reporting mandis (ascending).
3. Market pages reported on fewer than 7 of the last 30 days. Applied only when 7+ days of history exist.
Other pages are never cut.

| Count | Value |
|---|---|
| Real data (24 Dec) | pending: the download on main has not finished |
| Fixture build (synthetic, not real) | 577 entries, under the ceiling, no cut needed |
| Real total | to fill in after the real download: run `getEntries()` and read `budgetReport` |

The real count must be recorded here before the owner's launch. If the real total is over 10,000, the cut order above applies automatically and the cut counts appear in `budgetReport`.

## Not done
- Hindi market pages, as above.
- Per-page OG images (the shared default image is used).
- The SEO lint from spec 5.3 (not on main yet). The mandi part is covered by `tests/mandi/pages.test.ts`.
