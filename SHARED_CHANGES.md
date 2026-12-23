# Shared change requests from p2-fuel

## 1. `src/lib/schemas.ts`: FuelCitySchema rejects `cng_unit: null`
`data/manual/fuel.json` has `"cng_unit": null` for every city without a CNG price. `FuelCitySchema` has
`cng_unit: z.string().default('kg')`. Zod applies `.default()` only to `undefined`, so `fuel()` in `src/lib/data.ts`
throws on the current file (checked 24 Dec 2026).
Requested fix: `cng_unit: z.string().nullable().optional().transform((v) => v ?? 'kg')`.
Workaround on this branch: `src/sections/fuel/data.ts` reads the file with its own lenient schema and does not call `fuel()`.
