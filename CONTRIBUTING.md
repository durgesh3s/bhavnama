# Contributing to Bhavnama

Thanks for helping. People use these pages to decide when to fill up, sell crops or visit the bank, so every number needs an official source.

## Accepted sources

| Data | Official sources |
|---|---|
| Fuel | IOCL, HPCL, BPCL price pages or their apps; state oil-company notices for CNG/PNG |
| Bank holidays | RBI holiday matrix, state government gazette or GAD notification |
| Market holidays | NSE and BSE circulars |
| IPO | The RHP/prospectus on SEBI, NSE or BSE; the registrar's site |

News articles help you find a change, but link the official page in your PR.

## Edit data from the browser

1. Open the file on GitHub (for example `data/manual/bank-holidays-2027.json`) and click the pencil icon. GitHub forks the repo for you.
2. Make the change, keeping the JSON valid (commas, quotes, brackets).
3. Set `checked_on` to today's date (`YYYY-MM-DD`) for anything you touched, and add the `source_url`.
4. Click **Propose changes**, then **Create pull request**, and paste the source link in the description.

The **PR check** runs automatically: it parses every file in `data/manual/` and runs the data tests. If it fails, the log names the file and field.

## File formats

### Bank holidays (`data/manual/bank-holidays-2027.json`)

One object per holiday in `holidays`. Use `"type": "national"` with `"states": ["all"]`, or `"type": "regional"` with the state slugs it applies to:

```json
{
  "date": "2027-01-14",
  "name": "Makar Sankranti",
  "name_hi": "मकर संक्रांति",
  "type": "regional",
  "states": ["gujarat", "karnataka"],
  "source_url": "https://..."
}
```

State slugs are lowercase with hyphens, as in `fuel.json` (`uttar-pradesh`, `tamil-nadu`, `dadra-and-nagar-haveli-and-daman-and-diu`). If the same holiday already exists for other states, add your state to its `states` list instead of creating a duplicate.

### Fuel (`data/manual/fuel.json`)

One object per city in `cities`. Prices are rupees per litre (CNG per kg, LPG per cylinder); use `null` when there is no rate. This is the shape of the Lucknow entry, with the source switched to the official one a PR should link (put the real URL of the page you checked):

```json
{
  "slug": "lucknow",
  "name": "Lucknow",
  "state_slug": "uttar-pradesh",
  "petrol": 102.23,
  "diesel": 95.71,
  "cng": 110,
  "cng_unit": "kg",
  "lpg_domestic_14_2kg": 979.5,
  "lpg_commercial_19kg": null,
  "effective_from": "2026-10-11",
  "source_url": "<official IOCL/HPCL/BPCL page>",
  "source_note": "IOCL city rate"
}
```

When a price changes, update `effective_from` to the date the new rate started.

### IPO (`data/manual/ipo.json`)

Fill blank fields (`lot_size`, `issue_size_cr`, `registrar`, `refund`, `demat_credit`) from the prospectus. For `registrar`, use a `slug` from `data/manual/registrars.json` (for example `kfintech`, `mufg-intime`, `bigshare`); if the registrar is missing there, add it to that file too. Never add grey market premium (GMP) numbers; the site doesn't publish them.

## Code changes

```bash
npm install
npm run dev     # http://localhost:4321
npm test        # full suite
```

Keep pages fast (no new client-side libraries without a reason) and give every new page a Hindi version. For anything larger than a fix, open an issue first so we can agree on the approach.
