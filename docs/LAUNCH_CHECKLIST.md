# Launch checklist (owner steps)

Nothing here has been done. The build does not buy, sign up, deploy or submit anything. Work through the list in order. Each step says what to change in the code or config, if any.

## 1. Brand, domain and operator
- [ ] Choose the final brand name and domain. Set `SITE_NAME`, `SITE_NAME_HI` and `SITE_URL` in the environment or in `src/config.ts`. Canonicals, sitemaps, OG images and embeds all follow `SITE_URL`.
- [ ] Buy the domain. Do not point it anywhere until the Cloudflare Pages project exists.
- [ ] Give the operator's full name, contact email and postal address. Put them in `OPERATOR` in `src/config.ts` (`name`, `email`). The About, Contact, Privacy, Terms and Corrections pages all read from there.
- [ ] Check the Hindi names in `src/data/places.json` for the top 100 places. Check the Hindi copy on the trust pages and the home page with a native reader.

## 2. Cloudflare Pages
- [ ] Create a Pages project, connect the repository (or upload `dist/`), build command `npm run build`, output directory `dist`, Node version matching `package.json`.
- [ ] Set the environment variables: `SITE_URL`, `SITE_MODE=production`, `ADS_ENABLED=false` (keep false until AdSense approval), `INDEXNOW_KEY` (a real key, 8 to 128 characters, letters, digits and hyphens), `CF_ANALYTICS_TOKEN`, `CLARITY_ID`, `ADSENSE_PUB_ID` (after approval).
- [ ] Attach the custom domain. Confirm HTTPS works and `https://DOMAIN/<INDEXNOW_KEY>.txt` returns the key.
- [ ] Check the headers with `curl -I https://DOMAIN/` and `curl -I https://DOMAIN/_astro/...`. HTML must show `max-age=0, must-revalidate`. Assets must show `immutable`. Cloudflare merges rules that match the same header, so confirm the result. Confirm `/embed/gold-rate/` returns `X-Robots-Tag: noindex`.
- [ ] Turn on Cloudflare Web Analytics for the domain if you use `CF_ANALYTICS_TOKEN`. It sets no cookies.

## 3. Search Console and Bing
- [ ] Google Search Console: add the domain property and verify it over DNS (a TXT record at the domain's DNS provider).
- [ ] Bing Webmaster Tools: add the site and verify it over DNS (or import from Search Console).
- [ ] Submit `https://DOMAIN/sitemap-index.xml` in both tools. Check that every section sitemap is read without errors.
- [ ] Submit the IndexNow key through `scripts/indexnow.ts` after the first deploy, and only then. Run it as a dry run first: `npx tsx scripts/indexnow.ts urls.txt`, then add `--submit`.
- [ ] After two weeks, export the Performance report (query and page) and run `scripts/gsc-cannibalization.ts` when that script exists.

## 4. Data
- [ ] data.gov.in key: create a free account on data.gov.in, copy the API key, and put it in `.env` as `DATA_GOV_IN_KEY`. The public sample key returns only 10 rows per call. Never commit `.env`. Never ship the key to the browser.
- [ ] Fuel: keep `data/manual/fuel.json` current by hand from the oil companies' pages. The loader needs `cng_unit` to be a string (use `"kg"` where there is no CNG value) and the file must pass the zod schema.
- [ ] IPO: keep `data/manual/ipo.json` current. Each issue needs `open`, `close` and `exchange` (a string). Dead registrar links fail the build.
- [ ] Bank holidays: when RBI and the state notices for 2027 are published, update `data/manual/bank-holidays-2027.json` and set `provisional` to false. Until then the page shows the provisional banner.
- [ ] Market holidays: confirm the NSE and BSE circulars for 2027.

## 5. Constants that must be verified before launch
Each constant file in `src/data/constants/` carries `source_url`, `checked_on` and a `note`. The build fails when a constant is older than 120 days. Verify each value on the official page and update `checked_on`.
- [ ] `gold_import_duty_pct` (value 15, note says NEEDS OWNER RE-CHECK). Check the CBIC customs notification for the gold import duty in force. The gold and silver rate depends on it.
- [ ] `silver_import_duty_pct` (value 15, same note). Check the CBIC notification for silver.
- [ ] `gst_gold_pct` (value 3). Check the CBIC GST rate schedule for jewellery and bullion.
- [ ] `gst_making_pct` (value null). Confirm the GST treatment of making charges.
- [ ] `ipo_listing_days` (value null). Confirm the T+3 listing timeline in the SEBI circular.
- [ ] `msp_table` (value null) and `msp_season`. Take the current season's MSP table from the PIB or CACP release.
- [ ] `sebi_shni_min_inr`, `sebi_shni_max_inr`, `sebi_bhni_min_inr` (value null). Confirm the SEBI investor category limits. The IPO lot calculator needs them.
- [ ] `stt_note` (value null). Confirm the STT wording on the Income Tax Department page.
- [ ] Re-read all other constants (`ltcg_equity_pct`, `stcg_equity_pct`, `ltcg_equity_exemption_inr`, `stcg_holding_days`, `sebi_retail_max_inr`, `gold_loan_ltv_rules`, `silver_import_duty_pct`) on their official pages once. Only then publish.
- [ ] Check whether `docs/OPEN_ITEMS_*.md` lists more. At the time of writing, no `OPEN_ITEMS` file exists on this branch.

## 6. Messaging channels
- [ ] Create the WhatsApp Channel and set its link in `OPERATOR.whatsappChannel`.
- [ ] Create the Telegram channel and set its link in `OPERATOR.telegram`.
- [ ] Until these are real, the follow buttons point to placeholder links. Do not publish with placeholders.

## 7. Advertising and consent (after approval only)
- [ ] Apply for Google AdSense with the live site. The site must have the trust pages, real content and no thin pages. The site is ready for that from the first deploy.
- [ ] After approval, set `ADSENSE_PUB_ID` (format `pub-XXXXXXXXXXXXXXXX`). `ads.txt` then appears at the root automatically.
- [ ] Set `ADS_ENABLED=true`. Ad slots reserve their height, so the layout does not move when ads load.
- [ ] In AdSense, open Privacy & messaging and set up a Google-certified consent message for visitors in the EEA, the UK and Switzerland. Then check the Privacy Policy wording still matches.
- [ ] Do not add any text that asks for clicks. Do not place ads next to a rate or a calculator input.

## 8. Analytics and alerts
- [ ] Microsoft Clarity: create a project and set `CLARITY_ID`. Leave it empty to switch it off.
- [ ] Check the widgets page: each iframe loads, and the Data backlink opens the right page.

## 9. Final checks before going live
- [ ] `npx astro build` and `npx vitest run tests/site` pass on the release branch.
- [ ] The output has 15,000 files or fewer.
- [ ] Open one page of each type in a 360 px wide browser: home, a hub, a detail page, a calculator, a trust page, the sitemap, the widgets page and the 404 page.
- [ ] Look at the Hindi home page and two Hindi trust pages with a native speaker.
- [ ] Run the Rich Results Test on the home page and one page of each type. Record the URLs.
- [ ] Check that no page shows the words GMP, grey market or ग्रे मार्केट, except the one why-no-GMP page.
