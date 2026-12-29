# Bhavnama rank plan (written 29 Dec 2026, from Search Console API data)

Goal: get pages to position 1 for the queries they can realistically win. Nobody can promise #1 for every page; the plan below
orders the work by what moves rankings first.

## What the data says (28 days, sc-domain:bhavnama.in)
- 11,297 impressions, 11 clicks (0.1% CTR), average position 9-10. 90% of impressions came on 25-26 Dec (Christmas "aaj bank khula hai kya").
- Impressions fell to ~0 from 27 Dec. Cause 1: Christmas demand ended. Cause 2: the pages that earned them are no longer indexed.
- URL Inspection on a random sample of 90 sitemap URLs: **63 "Crawled - currently not indexed" (70%), 27 indexed.** That includes
  /hi/is-bank-open-today/, /petrol-price/, /ipo/, /tola-to-gram/, /mandi-bhav/. Google fetched them and chose not to keep them.
- The sitemap has 5,041 URLs and about 4,650 (92%) are mandi pages (market level, crop-by-state). A new domain whose index is 92%
  templated pages is rated low quality as a whole, which holds back the good pages too.
- Query clusters (28 d): bank open today 902 queries / 3,437 impr / pos 9.3; bank holiday lists 218 / 357 / 16.9; fuel 95 / 152 / 36;
  mandi 58 / 79 / 65; gold, silver, IPO, tola: under 50 impressions each (pos 25-70).

## Phase 1 - get the good pages indexed (week 1) - biggest lever
1. Cut the sitemap to pages worth indexing: keep home, hubs, calculators, fuel/gold/silver/IPO/holiday pages, state-level mandi and
   top-crop pages (about 400-600 URLs). Set market-level mandi pages (depth 4, ~1,780 URLs) to noindex,follow and drop them from the
   sitemap until each has content that is not just a table. Re-add in batches of 100 when the earlier batch is indexed.
2. Daily "Request indexing" for the 10 most valuable not-indexed pages (index_sites.py bhavnama, quota about 10/day). Order: the 5 bank pages,
   gold-rate, petrol-price, ipo, tola-to-gram, silver-rate, then calculators.
3. Make the indexed-pages report the KPI. Sample 90 URLs weekly (script in rca/seo-automation, URL Inspection API, 2,000/day quota).
4. Check that each important page has 300+ words of own content, one clear primary query in title/H1, canonical self-referencing, and at
   least 5 internal links pointing at it from other pages (home and hubs).

## Phase 2 - win the bank cluster (weeks 1-3), the only cluster with real demand today
- Shipped 29 Dec: answer-first title/description, Hinglish FAQs, 8-day strip on /is-bank-open-today/.
- Add pages for the searches around it, each answering one question at the top: "kal bank khula hai ya band", "aaj bank band kyun hai"
  (names the holiday), "is hafte bank kab band hai", "bank holiday january 2027", "26 january bank holiday". Build these from the
  existing holiday data, not by copying.
- State pages (UP, Bihar, Haryana, Punjab, Rajasthan carry most demand): keep noindex until RBI's 2027 state matrix exists, then
  index them with the real state dates. Until then link the state table on the Today page from the hub and home page.
- Freshness signals: dateModified in schema, "Updated today 04:15 IST" visible text, daily rebuild (cron fix shipped 29 Dec).
- Demand is event-driven. Pre-publish pages before each peak: Republic Day (26 Jan), Holi, Eid, Diwali, month-end, and 2nd/4th Saturdays.

## Phase 3 - pick winnable #1 targets (weeks 2-6)
Head terms ("petrol price today", "gold rate today") are held by sites with years of authority; do not expect #1 there in 2026.
Winnable first: long-tail and Hinglish queries where Google already shows us on page 1-2.
- Weekly job: pull queries with position 4-20 and 10+ impressions, list them in docs/RANK_TARGETS.md with the page that should own them,
  and fix that page (title wording, a direct-answer paragraph in the first 100 words, an extra section for the exact phrase).
- Seeds already visible: "aaj bank khula hai kya" family (pos 6-9), "5 tola in grams" (pos 5), petrol price in Gujarat (pos 4.4),
  "diesel price madhya pradesh" (pos 7), "lpg gas price" (pos 9), "ipo lot size" and "allotment date" pages (pos 80+, thin).
- Fuel: city and district fuel pages answer "petrol price in <city>" queries; check they are indexed before adding more.
- IPO: ride the news cycle. One page per live IPO with GMP-free facts, dates, lot size, allotment link, published before the opening day.

## Phase 4 - authority and brand (ongoing, from week 2)
- Backlinks are what moves a new domain from page 1 bottom to top 3. Cheap, honest ones: the public GitHub repo (README link, topics),
  the embeddable widgets (embed pages exist: add a "powered by Bhavnama" link), data-correction credit, Hindi finance forums and
  Telegram groups, r/IndiaInvestments (data posts, not link drops), a data page that journalists can cite (fuel/gold daily series, CSV).
- Brand searches: grow the Telegram channel; people searching "bhavnama" is a strong quality signal.
- Clarity/GA: watch bounce and time on page for the bank page; the Follow modal stays Telegram-only.

## Phase 5 - measure every week (Mondays)
| Metric | Baseline 29 Dec | Target 31 Jan | Target 31 Mar |
|---|---|---|---|
| Sampled pages indexed | 30% | 70% | 85% |
| Impressions / 28 d | 11k (spike) | 15k steady | 60k |
| CTR | 0.1% | 2% | 4% |
| Queries at position 1-3 | 0 | 10 | 50 |
| Clicks / 28 d | 11 | 300 | 2,500 |
These are goals, not forecasts. A brand-new domain usually needs 3-6 months to settle; the 31 Jan indexing target is the one fully in our hands.

## Order of work
1. Sitemap + noindex cut and daily indexing requests (Phase 1) - do first, nothing else matters until pages are indexed.
2. Phase 2 new bank pages.
3. Weekly target list (Phase 3) and the Monday GSC report.
4. Backlink work (Phase 4) in parallel, by the owner for anything that needs a login.

## Status, 29 Dec 2026 (shipped the same day)
- Phase 1: indexable URLs cut from 4,645 to 1,123. All 2,297 market-level mandi pages are noindex,follow and out of the sitemap
  (src/sections/mandi/indexing.ts: MARKET_PAGES_INDEXED = 0). Crop x state pages need 30+ reporting mandis (CROP_STATE_MIN_MANDIS).
  Raise MARKET_PAGES_INDEXED in steps of 100 once the sampled index rate passes 70%.
- Phase 2: /is-bank-open-tomorrow/, /why-bank-closed-today/ and /bank-holiday-26-january/ (en + hi) are live and linked from the today page.
- Phase 3/5: rca/seo-automation/bhavnama_weekly.py (Mondays 09:00 by launchd) writes the weekly report and docs/RANK_TARGETS.md.
- Daily "Request indexing" (uk.sites.index-day) needs Brave's View > Developer > Allow JavaScript from Apple Events; it failed on 29 Dec
  because that setting is off. Owner-only item. Bing gets the new URLs through IndexNow.
