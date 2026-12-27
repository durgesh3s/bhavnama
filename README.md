# Bhavnama

Source code and data for [bhavnama.in](https://bhavnama.in): today's petrol, diesel, CNG and LPG prices, gold and silver rates, mandi bhav, IPO dates and bank holidays for India, in Hindi and English.

| Section | What it shows | Where the numbers come from |
|---|---|---|
| Fuel | Petrol, diesel, CNG and LPG for 84 cities, with the date each rate took effect | `data/manual/fuel.json`, updated by hand |
| Gold and silver | Indicative 24K/22K/18K rates per gram, 10 g and tola, with the formula shown | gold-api.com spot price and frankfurter.app USD/INR, fetched twice a day |
| Mandi bhav | Crop prices by state, mandi and crop, per kg and per quintal, next to MSP | data.gov.in (Agmarknet), fetched twice a day |
| IPO | Open, close, allotment and listing dates, price band, registrar links. No GMP. | `data/manual/ipo.json`, updated by hand |
| Bank and market holidays | Holidays by state and month, "is the bank open today", calendar export | `data/manual/bank-holidays-2027.json` and `market-holidays-2027.json` |
| Calculators | Fuel cost, gold loan, jewellery price, old gold | `src/sections/*/calc/` |

The site is static: [Astro](https://astro.build) builds every page, a GitHub Actions job refreshes the data at 07:00 and 17:00 IST, and Cloudflare Pages serves it.

## Contributing

The easiest way to help is fixing data. Most of it lives in plain JSON files under `data/manual/`, so you can change a fuel price or add a state holiday from the GitHub web editor in two minutes. Every change needs an official source link.

Good places to start:

- **State bank holidays for 2027.** The file has national holidays only. Add your state's holidays from the state gazette or RBI's holiday matrix.
- **Official fuel prices.** Many cities still use a state-level rate. Replace them with the city rate from IOCL, HPCL or BPCL.
- **Missing IPO details.** Lot size, issue size, registrar and refund dates are blank for several IPOs.
- **Hindi text.** Fix awkward translations on any page.

Read [CONTRIBUTING.md](CONTRIBUTING.md) for the file formats and the checks a pull request goes through. Found a wrong number but don't want to edit files? [Open an issue](../../issues/new/choose) with the official source.

## Run it locally

You need Node.js 22.

```bash
npm install
npm run dev          # http://localhost:4321
npm run data         # fetch fresh gold and mandi data (mandi needs DATA_GOV_IN_KEY, free at data.gov.in)
npm test             # all tests
npm run build        # static site in dist/
```

## License

The code is [MIT](LICENSE). The data files in `data/` come from the sources listed above and in each file's `source_url`, and their own terms apply. The earliest gold history (from September 2026) was backfilled once from public futures prices. Rates on the site are indicative; check with your dealer, pump or bank before acting on them.
