# Gold and silver decisions (p2-gold)

Scope: `src/sections/gold/**`, `tests/gold/**`, `src/data/constants/gst_making_pct.json`. Shared requests are in `SHARED_CHANGES.md`.

## Pages
- Rate pages: `/gold-rate/`, `/silver-rate/` and `/hi/` twins. Calculators: `/gold-price-calculator/`, `/gold-loan-calculator/`, `/old-gold-calculator/`, `/silver-price-calculator/`, `/tola-to-gram/` and `/hi/` twins.
- History pages `/{gold,silver}-rate/history/{yyyy-mm}/` (EN and HI) exist only when the month has 10 or more distinct days. Today there are none.
- No gold or silver city pages (no licensed city feed).
- The 8 g and 1 sovereign weights share one table row ("8 grams (1 sovereign)"), because they are the same weight.

## Keyword ownership (primary queries)
- EN: `gold rate today`, `silver rate today`, `gold price calculator`, `gold loan calculator`, `old gold value calculator`, `silver price calculator`, `tola to gram`.
- HI: `सोने का भाव`, `चांदी का भाव`, `सोने की कीमत कैलकुलेटर`, `सोने पर लोन कैलकुलेटर`, `पुराने सोने की कीमत कैलकुलेटर`, `चांदी की कीमत कैलकुलेटर`, `तोला से ग्राम`.
- Hinglish queries (`sone ka bhav`, `chandi ka bhav`, `purani gold ki value`, `sone ki keemat calculator`) are secondaries of the Hindi page only.
- `1 tola gold price` and `22 carat gold rate` belong to `/gold-rate/`. `tola to gram` belongs to `/tola-to-gram/` only.
- Cross-page links use anchor text equal to the target's primary query (tested).

## Rate formula and display
- Rate = USD/oz x USDINR / 31.1035 x (1 + duty). Duty is 15% (`gold_import_duty_pct`, `silver_import_duty_pct`). Karat = 24K x purity (0.916, 0.75, 0.585). Done in the data adapter, shown on the page with the numbers of the day.
- The table is shown before GST. GST (3%, `gst_pct`) is a separate line on the page and is added in the calculators.
- Label "Indicative rate" / "संकेतात्मक भाव" on every display. Method link goes to `/data-sources/#gold`.
- Wording avoids "IBJA", "jeweller rate" and "city rate". Local jewellers' and dealers' rates are said to differ.
- Change vs previous day is shown only when a previous reading exists. With one day of data the page says so.
- The 10-day table appears at 2 or more days, the chart at 2 or more points (last 30).

## Constants
- `gst_making_pct` stays `value: null`. CBIC applies 3% to the whole jewellery value, making charge included, so calculators use GST on the total with `gst_pct`. The note in the file says so.
- Silver uses the same 3% GST (CBIC rate schedule for silver articles), noted on the silver calculator.
- `gold_import_duty_pct` (15%) is flagged in its own file as needing an owner re-check against the CBIC notification. Not changed here.
- No new `gold_hallmark_purity` constant. Hallmark mapping 999/916/750/585 is the BIS standard and matches the purity ratios in `src/lib/gold.ts`. Owner may add a sourced constant if wanted.
- The gold section reads only `gold_loan_ltv_rules.json` directly, because `lib/data.constants()` currently fails on two other files (see SHARED_CHANGES.md).

## Gold loan calculator
- LTV tiers from the constant (85% to ₹2.5 lakh, 80% to ₹5 lakh, 75% above). Eligible loan = largest over tiers of min(collateral x LTV, tier ceiling). Chosen so the amount does not drop sharply at a slab edge, and never exceeds a tier's ceiling.
- RBI note in the constant says the cap is "per-borrower ... including interest". The calculator applies it to the loan amount and the FAQ tells the user to ask the lender. Owner to confirm the reading.
- EMI: reducing balance. Bullet: simple interest for the tenure, paid at the end. Interest-only: monthly interest, principal at end.
- Tenure is 1 to 360 whole months. Interest rate 0 to 100%. Blank requested amount means the full eligible amount.

## Other calculators
- Making charge and wastage: blank means 0 (no default value is typed in). Mode is % of metal (plus wastage) or ₹ per gram.
- Old gold: karat options show hallmark marks (999/916/750/585). Deduction blank = 0.
- Silver: purity 999 assumed, making as % or ₹/g, GST 3% on total.
- Tola converter: 1 tola = 11.6638 g, 1 sovereign = 8 g, 1 troy oz = 31.1035 g. Zero allowed, negative and above 10,000 kg rejected.
- Weight limit 10,000 kg in every calculator. Results show an error message, never a 0 for empty or invalid input.
- Calculators are prefilled from today's indicative rate and the label says "Today's rate, editable". If today's rate is missing, the rate-based calculators are not indexed and show a paused message.

## Indexing and data-missing rules
- Rate pages with no data: `indexable: false`, no value shown, out of sitemap.
- Calculators needing a rate are `indexable: false` without a rate. Tola converter is always indexable.
- Every indexable page has 250+ words of prose outside tables (tested).
- Prose varies with the data: sentence variants are picked from a hash of the date, so the text is stable across builds.

## Not done here (owned by others or later)
- `scripts/seo-lint.ts` and `docs/keyword-ownership.csv` are not in this worktree yet. The keyword ownership rules are tested in `tests/gold/entries.test.ts` instead.
- Lighthouse, Playwright and the sitemap are not run for this section.
- Content was not checked by a native Hindi reviewer. The owner should read the 10 sample pages.
