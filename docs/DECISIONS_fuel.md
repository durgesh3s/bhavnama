# Fuel section decisions (p2-fuel)

- **Pages.** 4 hubs and 107 city pages (petrol 55, diesel 36, CNG 9, LPG 7) per language, so 222 fuel pages (8 hubs + 214 city). Built only where
  `data/manual/fuel.json` has a value. Plus 3 calculators per language. Build output: 230 pages.
- **Hub copy.** Hubs own "petrol price today" and "petrol price in india" (Hindi: "आज पेट्रोल का भाव", "भारत में पेट्रोल का भाव").
  Hub title and H1 name no city. The city list is a table with a filter box, plus state averages.
- **City copy.** Primary "petrol price in {city}", Hindi "{city} में पेट्रोल का भाव". Other fuels in the city are linked with their
  exact primary text, so the anchor points to the owner page. Hub and calculator links use their own primary or a non-competing anchor.
- **Revisions.** Only petrol and diesel have a revision date in the data (`effective_from`). CNG and LPG show "revision date not in our data".
  There is no revision history in the data, so the page says so in one line. The all-India history is not shown.
- **Nearest cities.** Haversine over `places.json` lat/lng, among cities with a value for the same fuel.
- **Averages.** Hub answer boxes show a simple average, labelled as such. Missing values show a dash and "not available"; nothing is estimated.
- **Prose.** Built from the data with `pick()` variants, plus a fuel-specific fact paragraph (3 sets per fuel and language).
  Tests enforce at least 250 words and under 80% 5-word-shingle overlap. Measured max overlap: EN 0.735, HI 0.706 (containment).
- **Calculators.** Pure logic in `src/sections/fuel/calc/fuel.logic.ts`, islands use `src/calc/kit.tsx`. City prices are passed as a compact
  list. Pages read `?city=` and `?fuel=` on load. Example values for mileage, tariff and extra cost are labelled as examples.
- **Data loader.** `src/sections/fuel/data.ts` reads `fuel.json` with a lenient schema, because the shared schema rejects null `cng_unit` (see SHARED_CHANGES.md).
- **Not done.** No `scripts/seo-lint.ts` on this branch (not yet on main), so the lint itself was not run; the equivalent checks are in `tests/fuel`.
  Lighthouse and browser checks of the islands were not run here.
