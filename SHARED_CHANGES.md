# Shared change requests from p2-gold

1. `src/lib/schemas.ts` `ConstantSchema`: `unit` must be nullable (`z.string().nullable().optional()`).
   `src/data/constants/msp_season.json` and `src/data/constants/stt_note.json` have `"unit": null`, so `lib/data.constants()`
   throws during the build. The gold section avoids this by reading only `gold_loan_ltv_rules.json` directly.
2. `src/data/constants/gst_making_pct.json` stays `value: null` on purpose. CBIC says the 3% GST applies to the whole
   jewellery value, so the calculators use `latest.gst_pct` (gst_gold_pct). No change needed, noted for the reviewer.
