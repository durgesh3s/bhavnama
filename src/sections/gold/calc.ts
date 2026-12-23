/**
 * Pure gold and silver calculation logic. No DOM, no Astro, no data files.
 * Used by the Preact calculators (browser) and by build-time worked examples.
 * Every function returns a Result: invalid or empty input is reported, never turned into a number.
 */
import { PURITY, UNIT_G, toGrams, type Unit } from '../../lib/gold';

export type Reason = 'empty' | 'invalid' | 'zero' | 'too_large' | 'out_of_range' | 'no_tiers' | 'above_cap';
export type Result<T> = { ok: true; value: T } | { ok: false; reason: Reason };
export const fail = (reason: Reason): { ok: false; reason: Reason } => ({ ok: false, reason });

/** Largest weight accepted: 10,000 kg. Anything above is almost certainly a typo. */
export const MAX_GRAMS = 1e7;
/** Loan tenure limit in months (30 years). */
export const MAX_TENURE_MONTHS = 360;

/**
 * Parse what a user typed. Returns null for blank input, NaN for text that is not a number.
 * Accepts Indian grouping (1,27,450), spaces and a rupee sign.
 */
export function parseNum(s: string | number | null | undefined): number | null {
  if (typeof s === 'number') return isFinite(s) ? s : NaN;
  if (s == null) return null;
  const t = String(s).replace(/[,\s₹]/g, '');
  if (t === '') return null;
  return Number(t);
}

/** Weight to grams with the same checks for every calculator. */
export function weightToGrams(v: number | null, unit: Unit): Result<number> {
  if (v === null) return fail('empty');
  if (!isFinite(v)) return fail('invalid');
  if (v < 0) return fail('invalid');
  const g = toGrams(v, unit);
  if (g === 0) return fail('zero');
  if (g > MAX_GRAMS) return fail('too_large');
  return { ok: true, value: g };
}

/** A rate per gram must be a positive finite number. */
export function checkRate(v: number | null): Result<number> {
  if (v === null) return fail('empty');
  if (!isFinite(v) || v <= 0) return fail('invalid');
  return { ok: true, value: v };
}

/** Optional percentage: blank means 0, otherwise 0 to 100. */
export function optionalPct(v: number | null): Result<number> {
  if (v === null) return { ok: true, value: 0 };
  if (!isFinite(v) || v < 0 || v > 100) return fail('out_of_range');
  return { ok: true, value: v };
}

/** Optional amount in rupees: blank means 0, otherwise zero or more. */
export function optionalAmount(v: number | null): Result<number> {
  if (v === null) return { ok: true, value: 0 };
  if (!isFinite(v) || v < 0) return fail('invalid');
  return { ok: true, value: v };
}

export const karatPurity = (karat: number): number => PURITY[karat] ?? NaN;

/* ---------- Jewellery / silver item cost ---------- */

export type MakingMode = 'pct' | 'per_g';
export interface ItemInput {
  grams: number;            // already converted to grams
  ratePerG: number;         // indicative rate for the chosen purity, INR per gram
  makingMode: MakingMode;
  makingValue: number;      // percent of metal value, or INR per gram
  wastagePct: number;       // percent of metal value
  gstPct: number;           // GST on the total (3% for gold and silver, CBIC)
}
export interface ItemOutput {
  grams: number; ratePerG: number; metal: number; wastage: number; making: number; subtotal: number; gst: number; total: number;
}

/** Core cost: metal + wastage + making, then GST on the whole. */
export function itemCost(i: ItemInput): ItemOutput {
  const metal = i.grams * i.ratePerG;
  const wastage = metal * (i.wastagePct / 100);
  const making = i.makingMode === 'pct' ? (metal + wastage) * (i.makingValue / 100) : i.grams * i.makingValue;
  const subtotal = metal + wastage + making;
  const gst = subtotal * (i.gstPct / 100);
  return { grams: i.grams, ratePerG: i.ratePerG, metal, wastage, making, subtotal, gst, total: subtotal + gst };
}

export interface JewelleryRaw {
  weight: number | null; unit: Unit; ratePerG24: number | null; karat: number;
  makingMode: MakingMode; making: number | null; wastage: number | null; gstPct: number | null;
}
/** Gold jewellery: karat sets the purity of the 24K rate; making and wastage are optional. */
export function jewelleryCost(r: JewelleryRaw): Result<ItemOutput> {
  const g = weightToGrams(r.weight, r.unit); if (!g.ok) return g;
  const rate = checkRate(r.ratePerG24); if (!rate.ok) return rate;
  const purity = karatPurity(r.karat); if (!isFinite(purity)) return fail('invalid');
  const mk = r.makingMode === 'pct' ? optionalPct(r.making) : optionalAmount(r.making); if (!mk.ok) return mk;
  const wa = optionalPct(r.wastage); if (!wa.ok) return wa;
  const gst = optionalPct(r.gstPct ?? 0); if (!gst.ok) return gst;
  return { ok: true, value: itemCost({ grams: g.value, ratePerG: rate.value * purity, makingMode: r.makingMode, makingValue: mk.value, wastagePct: wa.value, gstPct: gst.value }) };
}

export interface SilverRaw { weight: number | null; unit: Unit; ratePerG: number | null; makingMode: MakingMode; making: number | null; gstPct: number | null }
/** Silver item: purity 999 (no karat), no wastage. */
export function silverCost(r: SilverRaw): Result<ItemOutput> {
  const g = weightToGrams(r.weight, r.unit); if (!g.ok) return g;
  const rate = checkRate(r.ratePerG); if (!rate.ok) return rate;
  const mk = r.makingMode === 'pct' ? optionalPct(r.making) : optionalAmount(r.making); if (!mk.ok) return mk;
  const gst = optionalPct(r.gstPct ?? 0); if (!gst.ok) return gst;
  return { ok: true, value: itemCost({ grams: g.value, ratePerG: rate.value, makingMode: r.makingMode, makingValue: mk.value, wastagePct: 0, gstPct: gst.value }) };
}

/* ---------- Old gold ---------- */

export interface OldGoldOutput { grams: number; pureGrams: number; value: number; purity: number }
/** Value of old gold: weight x purity x 24K rate, less the deduction the buyer makes. */
export function oldGoldValue(r: { weight: number | null; unit: Unit; ratePerG24: number | null; karat: number; deductionPct: number | null }): Result<OldGoldOutput> {
  const g = weightToGrams(r.weight, r.unit); if (!g.ok) return g;
  const rate = checkRate(r.ratePerG24); if (!rate.ok) return rate;
  const purity = karatPurity(r.karat); if (!isFinite(purity)) return fail('invalid');
  const ded = optionalPct(r.deductionPct); if (!ded.ok) return ded;
  const pureGrams = g.value * purity * (1 - ded.value / 100);
  return { ok: true, value: { grams: g.value, pureGrams, value: pureGrams * rate.value, purity } };
}

/* ---------- Gold loan ---------- */

export interface LtvTier { max_loan_inr: number | null; ltv_pct: number }
export type Repayment = 'emi' | 'bullet' | 'interest';
export interface LoanOutput {
  collateral: number;       // value of the pledged gold at the rate used
  eligible: number;         // largest loan allowed by the LTV tiers
  ltvPct: number;           // LTV of the tier that sets the eligible amount
  principal: number;        // loan actually modelled (requested, capped at eligible)
  capped: boolean;          // true when the requested amount was above eligible
  emi: number | null;       // monthly EMI (emi repayment only)
  monthlyInterest: number | null; // interest-only repayment only
  totalInterest: number;
  totalPayable: number;
  tenureMonths: number;
}

/**
 * Eligible loan under RBI LTV tiers. Each tier allows min(collateral x LTV, tier ceiling).
 * The largest of those is the eligible amount. This keeps the amount continuous at the tier edges:
 * a tier with a 2.5 lakh ceiling never gives more than 2.5 lakh, and a lower LTV tier cannot
 * give more than the higher one it replaces.
 */
export function eligibleLoan(collateral: number, tiers: LtvTier[]): Result<{ eligible: number; ltvPct: number }> {
  if (!tiers.length) return fail('no_tiers');
  if (!isFinite(collateral) || collateral < 0) return fail('invalid');
  let best = { eligible: 0, ltvPct: tiers[tiers.length - 1].ltv_pct };
  for (const t of tiers) {
    if (!isFinite(t.ltv_pct) || t.ltv_pct < 0 || t.ltv_pct > 100) return fail('invalid');
    const cap = t.max_loan_inr ?? Infinity;
    const amount = Math.min((collateral * t.ltv_pct) / 100, cap);
    if (amount > best.eligible) best = { eligible: amount, ltvPct: t.ltv_pct };
  }
  return { ok: true, value: best };
}

export interface LoanRaw {
  weight: number | null; unit: Unit; ratePerG24: number | null; karat: number; tiers: LtvTier[];
  annualRatePct: number | null; tenureMonths: number | null; repayment: Repayment; requested: number | null;
}
export function goldLoan(r: LoanRaw): Result<LoanOutput> {
  const g = weightToGrams(r.weight, r.unit); if (!g.ok) return g;
  const rate = checkRate(r.ratePerG24); if (!rate.ok) return rate;
  const purity = karatPurity(r.karat); if (!isFinite(purity)) return fail('invalid');
  if (r.annualRatePct === null) return fail('empty');
  if (!isFinite(r.annualRatePct) || r.annualRatePct < 0 || r.annualRatePct > 100) return fail('out_of_range');
  if (r.tenureMonths === null) return fail('empty');
  if (!Number.isInteger(r.tenureMonths) || r.tenureMonths < 1 || r.tenureMonths > MAX_TENURE_MONTHS) return fail('out_of_range');
  const req = optionalAmount(r.requested); if (!req.ok) return req;

  const collateral = g.value * purity * rate.value;
  const el = eligibleLoan(collateral, r.tiers); if (!el.ok) return el;
  const eligible = Math.floor(el.value.eligible);
  if (eligible <= 0) return fail('zero');
  const wanted = r.requested === null || req.value === 0 ? eligible : req.value;
  const capped = wanted > eligible;
  const P = capped ? eligible : wanted;
  if (P <= 0) return fail('zero');

  const n = r.tenureMonths, annual = r.annualRatePct;
  let emi: number | null = null, monthlyInterest: number | null = null, totalInterest: number;
  if (r.repayment === 'emi') {
    const i = annual / 1200;
    emi = i === 0 ? P / n : (P * i * Math.pow(1 + i, n)) / (Math.pow(1 + i, n) - 1);
    totalInterest = emi * n - P;
  } else if (r.repayment === 'bullet') {
    totalInterest = P * (annual / 100) * (n / 12); // simple interest, principal and interest paid at the end
  } else {
    monthlyInterest = P * (annual / 1200);
    totalInterest = monthlyInterest * n;
  }
  return {
    ok: true,
    value: {
      collateral, eligible, ltvPct: el.value.ltvPct, principal: P, capped, emi, monthlyInterest,
      totalInterest, totalPayable: P + totalInterest, tenureMonths: n,
    },
  };
}

/* ---------- Unit converter ---------- */

export const CONVERT_UNITS = ['g', 'tola', 'sovereign', 'oz', 'kg'] as const;
export type ConvertUnit = (typeof CONVERT_UNITS)[number];
export interface Converted { g: number; tola: number; sovereign: number; oz: number; kg: number }
/** Convert one value into every unit. Zero is valid (returns zeros). Negative and huge values are rejected. */
export function convertWeight(v: number | null, unit: ConvertUnit): Result<Converted> {
  if (v === null) return fail('empty');
  if (!isFinite(v) || v < 0) return fail('invalid');
  const grams = toGrams(v, unit);
  if (grams > MAX_GRAMS) return fail('too_large');
  return { ok: true, value: { g: grams, tola: grams / UNIT_G.tola, sovereign: grams / UNIT_G.sovereign, oz: grams / UNIT_G.oz, kg: grams / 1000 } };
}
