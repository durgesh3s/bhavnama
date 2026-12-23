# Shared change requests (from p2-site)

These are not made on this branch because the files are frozen or outside this builder's ownership. Each one is needed before the home page, the constants table and the Hindi and English IPO and fuel tiles show real values. Until then the site uses the `safe()` wrapper in `src/sections/site/safe.ts`, which turns a failed load into a dash and logs one warning at build time.

## 1. Fuel data fails the zod schema (data file and schema)
- `data/manual/fuel.json`: 84 cities have `"cng_unit": null`. `FuelCitySchema` expects a string.
- Requested fix (either one):
  - data: set `"cng_unit": "kg"` on every city where `cng` is null (no value to show, so no effect on prices), or
  - schema (`src/lib/schemas.ts`): `cng_unit: z.string().nullable().default('kg')`.
- Effect: `fuel()` currently throws. The home page Delhi petrol and diesel tiles, the embed pages and the widgets page show a dash until this is fixed.

## 2. IPO data fails the zod schema (data file and schema)
- `data/manual/ipo.json`: `neptune-holidays` has `exchange: null`; `atomberg-technologies` and `encube-ethicals` have no `open` or `close`.
- `IpoSchema` requires `exchange: string` and `open: iso`.
- Requested fix: data — fill `exchange` and mark closed issues with their dates; or schema — make `exchange` nullable and `open`/`close` optional. The site code already skips issues without dates.
- Effect: `ipoFile()` throws. The home IPO tile shows "IPO list not available right now" until this is fixed.

## 3. Constants with `unit: null` (data files)
- `src/data/constants/msp_season.json` and `src/data/constants/stt_note.json` have `"unit": null`. `ConstantSchema` expects a string or no key.
- Requested fix: remove the `unit` key from these two files, or set `unit` to `""` in the schema with `.nullable()`.
- Effect: `constants()` throws, so the constants table on `/data-sources/` shows "not available". All constants are listed once this is fixed.

## 4. Build script references a missing lint
- `package.json` `build` runs `tsx scripts/seo-lint.ts`, which is not on this branch. `npx astro build` passes without it. `npm run build` will fail until the lint lands on the branch.
