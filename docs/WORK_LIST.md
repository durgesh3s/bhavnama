# Bhavnama work list (traffic + features)

Created 30 Dec 2026. Goal: give users a reason to visit and return, and get pages indexed.

Why this list exists: the answer to most queries already shows in Google's snippet and in the Telegram post, so people have no reason to click. Every item below either gets pages indexed, or gives users something a snippet cannot.

Rules for all items:
- Every new page needs real, unique content (no thin templated pages; 70% of sampled pages are still not indexed).
- Verify every figure or date from an official source before publishing (schemes, holidays, jobs).
- Free hosting only. Client-side where possible. Follow the new-site hardening checklist.
- Run `seo-lint`, tests and a build before each deploy.

## Status key
`[ ]` todo, `[~]` in progress, `[x]` done, `[owner]` needs the site owner's login or decision

## A. Already live / done (30 Dec)
- [x] GSC API access (service account), weekly report `docs/RANK_TARGETS.md`
- [x] Sitemap cut to indexable pages only (4,645 -> 1,123 indexable); market-level mandi pages noindex
- [x] Today page: answer-first title, 7-day table, Hinglish FAQ; 3 new bank pages (tomorrow / why closed / 26 January)
- [x] Cloudflare cron 06:30 IST (moved from 04:00 on 30 Dec, so the post carries the fresh 06:00 fuel rates) starts `daily-data`; Telegram post chained after it
- [x] Telegram never posts before 06:20 IST (guard first added in 2c7ff54 as 04:00, moved 30 Dec)
- [x] Daily "Request indexing" job (`uk.sites.index-day`) running, Brave setting on

## B. Phase 1: reasons to return (DONE 30 Dec 2026, see docs/ALERTS.md)
- [x] **B1. "My gold" tracker.** User enters grams (22K/24K), saved in the browser (localStorage, no login). Shows today's value and the change since yesterday. Needs 30-day price history already in the data contract.
- [x] **B2. Telegram post becomes a summary.** Keep headline gold/silver/fuel numbers, add link to the city page with full list, chart and last 30 days. Today the post contains everything, so there is no click reason.
- [x] **B3. Remember my city.** Choose a city once, store it, and open that city's gold/fuel page by default on later visits.
- [x] **B4. Price alerts to Telegram.** "Tell me when gold crosses X". Set on the site, delivered by the bot. Needs a free store for alert rules (Cloudflare KV or D1) and a check step in `daily-data`.
- [x] **B5. Shareable daily card.** One image of today's rates with bhavnama.in on it, sized for WhatsApp. Generated in the daily build.
- [x] **B6. Daily 15-second video**, built every deploy at `/card/today.mp4` and posted to the Telegram channel automatically. `[owner]` uploading it to YouTube Shorts or Instagram needs those channels' own logins (not automated).

## C. Phase 2: new sections (each needs unique content)
- [x] **C1. File tools (client-side, no upload to a server).** Image compress / resize / convert, PDF merge / split / compress, CSV to Excel and back, DOC to PDF if feasible in the browser. Reuse the VisaPhotoHub image know-how. Roman-Hindi and Hindi titles.
  - DONE 30 Dec. 8 browser-only tools at /file-tools/ (image compress/resize/convert, PDF merge/split, photos to PDF, CSV<->Excel). Not offered, on purpose: DOC to PDF and PDF compression (cannot be done reliably in a browser).
- [x] **C2. Weather.** City page with 7-day forecast and rain alert, from the free Open-Meteo API. Shares the "remember my city" setting from B3.
  - DONE 30 Dec. /weather/ with 7-day forecast, remembered city and a Telegram rain alert (fires when rain chance >= 60% today or tomorrow, at most once a day per chat).
- [x] **C3. Schemes + eligibility checker.** Start with 10 well-known schemes. Every amount, date and rule verified against the official site and linked. No copy-paste from other blogs.
  - DONE 30 Dec for the 5 schemes verified on official pages (PM-KISAN, PM Mudra, PM Vishwakarma, Atal Pension, PM Ujjwala) plus the eligibility checker. PM-JAY, PMAY-G, Sukanya Samriddhi, PMSBY and PMJJBY are left out until their official pages can be read; add them in data/manual/schemes.json and they appear automatically.
- [x] **C4. Tourist places by week.** "Where to go this week" per region: weather + season + festivals. Written by hand, not generated in bulk.
  - DONE 30 Dec as month-level seasons (16 hand-written places, with live weekly forecast for the current month), not dated festivals.
- [x] **C5. Calculators around existing data.** Gold making charge + GST, gold loan EMI, petrol vs CNG vs EV monthly cost, "highest price near me" for mandi.
  - DONE 30 Dec. Gold making charge + GST, gold loan EMI and petrol vs CNG vs EV already existed; the new tool is /best-mandi-price/.
- [x] **C6. IPO allotment-date reminders** (dates only, no GMP).
  - DONE 30 Dec. /ipo-reminder/: Telegram reminder on the morning of the open, close, allotment or listing date, plus a calendar (.ics) file. Dates only.

## D. Later / decision needed
- [owner] **D1. Sarkari jobs and job alerts.** Earlier decision (24 Dec) was "no sarkari naukri". Very crowded, and a wrong date hurts users. If revived: official notification link on every item, no scraping of competitors, start with 1 category.
- [x-decided] **D2. News.** Not doing it (rights and scraping risk). Use short "why did the price move" explainers instead.

## E. SEO and indexing (ongoing)
- [ ] **E1.** Watch the Monday report: sampled indexed % (baseline 9 of 60 = 15%, target 70% by 31 Jan) and CTR (target 2%).
- [ ] **E2.** Raise `MARKET_PAGES_INDEXED` in `src/sections/mandi/indexing.ts` by 100 only when the sampled index rate is above 70%.
- [ ] **E3.** After ~7 days, re-request indexing for pages still "Crawled - not indexed" (the job does not re-send them). Example: `/hi/is-bank-open-today/`.
- [ ] **E4.** Before Republic Day, Holi, Eid and Diwali, have the holiday pages ready 2 weeks earlier.
- [ ] **E5.** State bank-holiday pages stay noindex until the RBI state-wise matrix is out; then index them with real per-state dates.
- [ ] **E6.** Top 20 queries: rewrite titles, check CTR after 2 weeks in GSC.
- [ ] **E7.** City-level gold and fuel pages (competitors cover only 6-14 metros; we have 55 cities). Only with real per-city data.
- [ ] **E8.** `docs/COMPETITORS.md`: competitor sheet per cluster (Business Today, OneIndia, Angel One, India.com, HDFC Sky, IPO Watch, NiftyTrader, IPOMarket). Confirm real SERP positions from GSC top queries first.
- [ ] **E9.** 9 Jan 2027: cannibalization check with `scripts/gsc-cannibalization.ts`.

## F. Distribution (needs the owner's logins)
- [owner] **F1.** Grow the Telegram channel; create a WhatsApp Channel.
- [owner] **F2.** Backlinks: GitHub repo README, embeds, finance forums, Reddit.
- [owner] **F3.** Optional: rotate the GitHub token pasted in chat on 29 Dec (the one used by the Cloudflare Worker secret `GITHUB_TOKEN`).

## G. Checks to confirm
- [ ] **G1.** (first real run of the new video post too) Tomorrow (31 Dec) around 06:35 IST: the Telegram post arrives once, after the 06:30 Worker run. Last check (30 Dec) showed the post going out at 00:31 from the GitHub midnight cron; the (now 06:20-IST) guard fix is meant to stop that.
- [x] **G2.** Decided 30 Dec by the owner: release after 06:00 IST. The Worker cron now runs at 06:30 IST, so the Telegram post (about 06:35-06:40) carries the new fuel rate. This replaces the earlier 05:00 target.

## Suggested order
1. B1 + B2 (tracker, Telegram summary with link)
2. B3, then C2 (weather uses the saved city)
3. C1 first batch (image compress, PDF merge)
4. B4, B5
5. C3, C4
6. D1 only after the rest are indexed

## H. State bank-holiday pages (31 Dec 2026)
- [x] RBI published its 2027 holiday matrix. Read per regional office into `data/manual/rbi-state-2027.json` (UP/Lucknow, Bihar/Patna, Rajasthan/Jaipur, Gujarat/Ahmedabad, MP/Bhopal, Himachal/Shimla, Delhi/New Delhi, Andhra Pradesh/Vijayawada). These 8 states (16 pages) are indexable again, with their own list, next holidays and a definite "open today" answer.
- [ ] Haryana, Punjab, Chandigarh: RBI's Chandigarh office returned no 2027 list, so they stay noindex. Re-read the matrix later (`rbi.org.in/Scripts/HolidayMatrixDisplay.aspx`, office Chandigarh, year 2027).
- [ ] Other states (Maharashtra has three offices, Kerala two, and so on) can be added the same way once each state's list is checked.
