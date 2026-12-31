import { z } from 'zod';

const iso = z.string().regex(/^\d{4}-\d{2}-\d{2}/);
const nnum = z.number().nullable();

export const StateSchema = z.object({ slug: z.string(), name: z.string(), name_hi: z.string(), type: z.enum(['state', 'ut']), capital_slug: z.string() });
export const PlaceSchema = z.object({
  slug: z.string(), name: z.string(), name_hi: z.string(), state_slug: z.string(),
  aliases: z.array(z.string()).default([]), lat: z.number(), lng: z.number(), is_capital: z.boolean().default(false),
});
export const FuelCitySchema = z.object({
  slug: z.string(), name: z.string().optional(), state_slug: z.string().optional(),
  petrol: nnum.default(null), diesel: nnum.default(null), cng: nnum.default(null), cng_unit: z.string().nullish().transform((v) => v ?? 'kg'),
  lpg_domestic_14_2kg: nnum.default(null), lpg_commercial_19kg: nnum.default(null),
  effective_from: z.string().nullable().default(null), previous: z.object({ petrol: nnum, diesel: nnum }).nullable().optional(),
  revisions: z.array(z.object({ date: z.string(), petrol: nnum, diesel: nnum })).optional(),
  source_url: z.string(), source_note: z.string().default(''),
});
export const FuelSchema = z.object({ checked_on: iso, updated_at: z.string(), fixture: z.boolean().optional(), cities: z.array(FuelCitySchema) });

export const GoldSchema = z.object({
  updated_at: z.string(), date: iso, source: z.string(),
  xau_usd: z.number(), xag_usd: z.number(), usd_inr: z.number(), usd_inr_date: iso,
  duty_gold_pct: z.number(), duty_silver_pct: z.number(), gst_pct: z.number(), duty_source_url: z.string().optional(),
  gold24_per_g: z.number(), silver_per_g: z.number(),
  previous: z.object({ date: iso, gold24_per_g: z.number(), silver_per_g: z.number() }).nullable(),
  fixture: z.boolean().optional(),
});
export const GoldHistorySchema = z.array(z.object({ date: iso, gold24_per_g: z.number(), silver_per_g: z.number(), xau_usd: z.number(), xag_usd: z.number(), usd_inr: z.number(), approx: z.boolean().optional() }));

export const MandiSchema = z.object({
  source: z.string(), source_url: z.string(), unit: z.string(), fixture: z.boolean(), date: iso, updated_at: z.string(),
  columns: z.array(z.string()),
  records: z.array(z.tuple([z.string(), z.string(), z.string(), z.string(), z.string(), z.string(), z.number(), z.number(), z.number(), iso])),
});

export const IpoSchema = z.object({
  slug: z.string(), name: z.string(), name_hi: z.string().nullable().optional(),
  segment: z.enum(['mainboard', 'sme']), exchange: z.string().nullish(), symbol: z.string().nullable().optional(),
  open: iso.nullish(), close: iso.nullish(), allotment: iso.nullable().optional(), refund: iso.nullable().optional(), demat_credit: iso.nullable().optional(), listing: iso.nullable().optional(),
  price_low: nnum.optional(), price_high: nnum.optional(), lot_size: nnum.optional(), issue_size_cr: nnum.optional(), issue_type: z.string().nullable().optional(),
  registrar: z.string().nullable().optional(),
  sub_times: z.object({ retail: nnum.optional(), nii: nnum.optional(), qib: nnum.optional(), total: nnum.optional() }).nullable().optional(),
  listing_price: nnum.optional(), face_value: nnum.optional(), rhp_url: z.string().nullable().optional(), source_url: z.string(),
}).passthrough();
export const IpoFileSchema = z.object({ checked_on: iso, ipos: z.array(IpoSchema) }).passthrough();
export const RegistrarSchema = z.array(z.object({ slug: z.string(), name: z.string(), allotment_url: z.string().nullable(), checked_on: z.string().optional(), status: z.string().optional() }).passthrough());

export const BankHolidaySchema = z.object({
  checked_on: iso, provisional: z.boolean(), source_url: z.string().optional(),
  holidays: z.array(z.object({ date: iso, name: z.string(), name_hi: z.string().nullable().optional(), type: z.string(), states: z.array(z.string()), source_url: z.string().optional() }).passthrough()),
}).passthrough();
export const RbiStateSchema = z.object({
  checked_on: iso, source_url: z.string(), note: z.string().optional(),
  states: z.record(z.string(), z.object({ office: z.string(), holidays: z.array(z.object({ date: iso, name: z.string() })) })),
}).passthrough();
export const MarketHolidaySchema = z.object({
  checked_on: iso, provisional: z.boolean(),
  exchanges: z.record(z.string(), z.object({ source_url: z.string().optional(), holidays: z.array(z.object({ date: iso, name: z.string(), name_hi: z.string().nullable().optional() }).passthrough()), muhurat: z.any().nullable().optional() }).passthrough()),
}).passthrough();

export const ConstantSchema = z.object({
  key: z.string(), label: z.string(), value: z.any(), unit: z.string().nullish(), source_url: z.string(), source_name: z.string().nullish(), checked_on: iso, note: z.string().nullish(), verified: z.boolean().nullish(),
});
export type Place = z.infer<typeof PlaceSchema>;
export type State = z.infer<typeof StateSchema>;
export type FuelCity = z.infer<typeof FuelCitySchema>;
export type Ipo = z.infer<typeof IpoSchema>;
export type Gold = z.infer<typeof GoldSchema>;
export type Constant = z.infer<typeof ConstantSchema>;
