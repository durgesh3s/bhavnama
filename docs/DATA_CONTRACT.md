# Data contract (hand-maintained files)

All timestamps are ISO 8601 with +05:30. All JSON is UTF-8. Never invent a number: use `null` when a value is not found.
Every record needs a real `source_url` (the page you actually read) and the file needs `checked_on` (YYYY-MM-DD).

## data/manual/fuel.json
{ "checked_on": "2026-12-24", "updated_at": "...", "cities": [ {
  "slug": "lucknow", "name": "Lucknow", "state_slug": "uttar-pradesh",
  "petrol": 94.69, "diesel": 87.81,            // INR per litre, null if unknown
  "cng": null, "cng_unit": "kg",                // INR per kg (or per scm for PNG-style cities: set cng_unit)
  "lpg_domestic_14_2kg": 890.5,                 // INR per cylinder
  "lpg_commercial_19kg": null,
  "effective_from": "2024-04-15",               // date of the last revision of petrol/diesel if known else null
  "source_url": "https://...", "source_note": "short text: which page/date"
} ] }
Cover: 36 state/UT capitals + Mumbai, Pune, Kolkata, Chennai, Bengaluru, Hyderabad, Ahmedabad, Surat, Noida, Gurugram, Ghaziabad, Faridabad, and other big cities (aim 70-100 cities total).

## src/data/states.json  (written by the orchestrator, do not edit)
[ { slug, name, name_hi, type: "state"|"ut", capital_slug } ]

## src/data/places.json
[ { "slug", "name", "name_hi", "state_slug", "aliases": [], "lat", "lng", "is_capital": bool } ]
slug = lowercase ascii hyphenated. Hindi names must be correct everyday spellings (e.g. "लखनऊ").

## data/manual/bank-holidays-2027.json
{ "checked_on", "provisional": bool, "source_url": "RBI page", "holidays": [ {
  "date": "2027-01-26", "name": "Republic Day", "name_hi": "गणतंत्र दिवस",
  "type": "national" | "regional" | "restricted",
  "states": ["all"] | ["maharashtra", ...]      // state slugs from states.json
  "source_url": "..." } ] }
Second/fourth Saturdays and Sundays are computed in code: do NOT include them.

## data/manual/market-holidays-2027.json
{ "checked_on", "provisional": bool, "exchanges": { "NSE": {"source_url","holidays":[{"date","name","name_hi"}], "muhurat": null | {"date","note"}}, "BSE": {...} } }

## data/manual/ipo.json
{ "checked_on", "ipos": [ {
  "slug": "krishna-buildspace", "name": "Krishna Buildspace Limited", "name_hi": null,
  "segment": "mainboard" | "sme", "exchange": "NSE" | "BSE" | "NSE+BSE", "symbol": "KBUILD",
  "open": "2026-12-22", "close": "2026-12-24", "allotment": "2026-12-26", "refund": "2026-12-29", "demat_credit": "2026-12-29", "listing": "2026-12-30",
  "price_low": 129, "price_high": 136, "lot_size": 110, "issue_size_cr": 69.3 | null, "issue_type": "Fresh Issue + OFS",
  "registrar": "kfintech" | "mufg-intime" | "bigshare" | ..., "sub_times": { "retail": 1.2, "nii": null, "qib": null, "total": 0.6 } | null,
  "listing_price": null, "face_value": 10, "rhp_url": null, "source_url": "..." } ] }
IPO dates after the T+3 rule: allotment = close+1 working day, listing = close+3 working days (check the exchange notice).

## data/manual/registrars.json
[ { "slug": "kfintech", "name": "KFin Technologies", "allotment_url": "...", "checked_on": "...", "ipo_status_pattern": null } ]

## src/data/constants/*.json   (one fact per file)
{ "key": "gold_import_duty_pct", "label": "...", "value": 6, "unit": "%", "source_url": "...", "source_name": "CBIC notification no. ...", "checked_on": "2026-12-24", "note": "..." }
Required keys (file name = key):
 gold_import_duty_pct, silver_import_duty_pct, gst_gold_pct, gst_making_pct, gold_loan_ltv_rules (value = array of {max_loan_inr, ltv_pct}),
 ltcg_equity_pct, ltcg_equity_exemption_inr, stcg_equity_pct, stcg_holding_days (365 for listed equity), stt_note,
 sebi_retail_max_inr, sebi_shni_min_inr, sebi_shni_max_inr, sebi_bhni_min_inr, ipo_listing_days (T+3), 
 msp_season (value "2026-27 Rabi" etc.), msp_table (value = array of {crop, crop_hi, msp_per_quintal, previous_msp_per_quintal, season}).
Verify every value on the official page you cite. If a value cannot be verified from an official page, set "value": null and explain in "note"; never guess.
