# IPO section: open items (p2-ipo, 24 Dec 2026)

## Constants that are not fully verified (note starts with UNVERIFIED)
- `sebi_retail_max_inr` = 200000 (retail individual investor, up to ₹2 lakh). Seen in secondary text of the SEBI ICDR gazette (2026) and in a 2025 prospectus. The SEBI PDF body could not be parsed here. Re-check the ICDR clause.
- `sebi_shni_min_inr` = 200000 (sNII applies to bids above this amount). `sebi_shni_max_inr` = 1000000. `sebi_bhni_min_inr` = 1000000 (bNII above this). Consistent across secondary sources (2025 amendment reading). The official clause was not read. Owner or SEBI text check needed before launch.

## Constants verified from secondary text, primary page not read in full
- `ipo_listing_days` = 3 (T+3). Source: SEBI circular SEBI/HO/CFD/TPD1/CIR/P/2023/140 dated 9 Aug 2023 (listed on sebi.gov.in; the circular PDF body was not read).
- `ltcg_equity_pct` = 12.5, `ltcg_equity_exemption_inr` = 125000, `stcg_equity_pct` = 20, `stcg_holding_days` = 365. Confirmed on Income Tax India pages via search excerpts (s.111A and s.112A, transfers on or after 23 Jul 2024). The "Know Your ITR" leaflet still shows 15% for STCG (outdated). Budget 2026 is reported to have kept the rates. Recheck the Finance Act 2026 text.
- `stt_note`: text from the Income Tax FAQ excerpt. Exceptions list not read in full.

## Dates and data
- Exchange holiday on 25 Dec 2026 (Christmas) is assumed. The 2026 NSE/BSE holiday list is not in `data/manual/`; only the 2027 list is. The assumption matches the sourced listing dates of the Ecofuel and Neptune issues.
- Sagar Defence, Krishna Buildspace, Supreet Chemicals, Maharaja Polyfab, Neptune Holidays, Transline: dates and bands from the source news items, listing "tentative" per source. Confirm on the exchange notice.
- Carlsberg India: bidding dates not stated in source. Subscription figures are intermediate (22 Dec 12:42). Source gives allotment 23 Dec and listing 24 Dec, which is shorter than T+3; confirm. Registrar set to MUFG Intime from the source title.
- Atomberg (listed 18 Dec) and Encube (listed 10 Dec): open, close and price are not in data, so no issue-based gain is shown.
- Transline (close 30 Dec): allotment and listing not announced. T+3 estimate is shown; 1 Jan 2027 may be a holiday on the NSE 2027 list, so confirm.
- Lot sizes missing for most mainboard issues. Issue size and issue type missing for most.
- Ecofuel and Neptune listing dates come from sources that also gave 29 Dec; confirm.

## Registrars
- `mufg-intime`: the allotment page works on GET (200) but returned 404 to a HEAD request. The checker falls back to GET now.
- `cameo`, `purva`, `maashitla`, `integrated-registry`: only the home page is confirmed. The IPO-status sub-path is not known, so these links go to the home page. Find the allotment page for each.
- `bigshare`: plain requests returned 403 earlier; GET returned 200 on 24 Dec 2026. Check again before launch.

## Hindi
- Hindi copy is written in simple Hindi with English terms. The owner must review 10 sample pages (for example `/hi/ipo/krishna-buildspace/`, `/hi/ipo/why-no-gmp/`, `/hi/share-capital-gains-tax-calculator/`).

## Not done in this section
- No Lighthouse runs (orchestrator does them).
- `npm run build` with `scripts/seo-lint.ts` not run (script not on branch).
- Browser test of the status script and calculators not run (no browser step in this session); only the Astro build and Vitest were run.
- Shared change requests are in SHARED_CHANGES.md.
