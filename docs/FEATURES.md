# Feature plan (Phase 0 output)

**How this was made.** Phase 0 asked for five parallel research agents with fresh SERP and Similarweb audits. I did not run them. The owner's own research (`research/india-niches-A.md`, 23 Dec 2026) already holds competitor sizes, ad stacks and gaps for all five sections, and its authors note that the search index returned nothing newer than mid December. A second pass would have bought little new data for 3-4 million tokens. Everything below comes from that file plus what the data tests showed. Competitor claims are as reliable as that file (search snippets, not page audits) and are marked "unverified" where it says so. Before launch, run one live SERP check per Hinglish query (see DECISIONS.md D-07).

Competitors (Similarweb Nov 2026, estimates): goodreturns.in 76.8M visits/mo (gold, fuel, holidays; mixed SSP ad stack), cardekho.com 31.6M (fuel), investorgain.com 8.3M, chittorgarh.com 5M (pure AdSense), ipowatch.in 4.7M (IPO), bankersadda.com 1.5M, cleartax.in 2M (holidays), mypetrolprice.com 77.5K (pure AdSense), khetiwadi.com 12.4K (stale mandi), agmarknet.gov.in 51K.

| Feature | Seen at (unverified unless noted) | Must / should | How ours is better |
|---|---|---|---|
| Fuel price by city, four fuels, one URL per city and fuel | goodreturns, cardekho (broad, generic) | must | CNG and LPG city pages with a revised-on date; Hindi twins; one page per query |
| "Unchanged since {date}" statement | none seen | must | Answer box says it in two seconds |
| Fuel cost calculator prefilled by city | none seen | must | Prefilled, live, shareable |
| Gold rate with 24K/22K/18K, per g, 10 g, tola | goodreturns | must | Labelled "Indicative rate", formula shown, GST as a separate line, unit and karat on one page (no cannibalisation) |
| City gold pages | goodreturns | no | Doorway risk; we have no city-level feed, so none |
| Gold loan, jewellery price, old gold calculators | bankbazaar and others (unverified) | must | RBI LTV tiers from official constants, breakdown table |
| IPO calendar, details, allotment links | chittorgarh, investorgain, ipowatch | must | Timeline per T+3, registrar links checked, listing gain after listing, Hindi |
| IPO GMP | all three | **never** | SEBI advisory 23 Nov 2026; one explainer page |
| Mandi bhav by state, mandi, crop | khetiwadi (stale), agmarknet (slow) | must | Fresh data.gov.in numbers, per kg and per quintal, MSP comparison, clean URLs |
| Bank holidays by state and month | goodreturns (no month filter), bankersadda | must | State answer box "is the bank open today", month tabs, ICS and Google Calendar, provisional banner until RBI publishes |
| Stock-market holidays next to bank holidays | separate sites | should | Same site, same page set |
| Sparklines and 30-day charts | goodreturns (basic) | should | Inline SVG, no library; appear once history exists |
| Telegram share, channel follow, embeds | tactics seen on IPO and gold sites (unverified) | must | Prefilled share text, widgets with backlink |
| Site search | none seen | should | One 200 KB JSON index loaded on first focus |
| Add to home screen | few | should | Manifest only, no service worker (stale prices would be wrong) |
| Ads | goodreturns mixed SSP; mypetrolprice and chittorgarh AdSense only | must | Max 3 reserved slots, none near inputs, off until approval |

Gaps named in the research and covered: Hindi-first pages, per-gram toggle, clear timestamp (all pages), CNG/LPG city pages, "bank khula hai" per state, month filter, GMP-free IPO tracker.
