/**
 * Pure IPO logic: status, T+3 timeline, investor-category lot maths, listing gain,
 * allotment chance estimate and listed-equity capital gains. No DOM, no Astro imports.
 * Used at build time (pages) and in the browser (calculators, status script).
 */

export type Status = 'open' | 'upcoming' | 'closed' | 'listing-today' | 'listed' | 'unknown';

export interface IpoDates { open?: string | null; close?: string | null; allotment?: string | null; listing?: string | null; listing_price?: number | null }

const DAY = 86400000;
const ymdToUtc = (iso: string): number => { const [y, m, d] = iso.slice(0, 10).split('-').map(Number); return Date.UTC(y, m - 1, d); };
const utcToIso = (t: number): string => new Date(t).toISOString().slice(0, 10);
export const isIso = (s: unknown): s is string => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
export const addDaysIso = (iso: string, n: number): string => utcToIso(ymdToUtc(iso) + n * DAY);
export const diffDays = (a: string, b: string): number => Math.round((ymdToUtc(b) - ymdToUtc(a)) / DAY);
export const weekdayIso = (iso: string): number => new Date(ymdToUtc(iso)).getUTCDay();

/** Status of one IPO on a given IST calendar date. Listing day wins over closing day. */
export function statusOf(ipo: IpoDates, today: string): Status {
  if (isIso(ipo.listing) && ipo.listing === today) return 'listing-today';
  if (ipo.listing_price != null) return 'listed';
  if (isIso(ipo.listing) && ipo.listing < today) return 'listed';
  if (isIso(ipo.open) && ipo.open > today) return 'upcoming';
  if (isIso(ipo.open) && isIso(ipo.close) && ipo.open <= today && today <= ipo.close) return 'open';
  if (isIso(ipo.close) && ipo.close < today) return 'closed';
  return 'unknown';
}

/** The tab an IPO belongs to on the hub. */
export type Tab = 'open' | 'upcoming' | 'awaiting' | 'listed';
export function tabOf(s: Status): Tab {
  if (s === 'open') return 'open';
  if (s === 'upcoming') return 'upcoming';
  if (s === 'listed') return 'listed';
  return 'awaiting'; // closed, listing-today, or dates incomplete (never claim open or upcoming without dates)
}

/** Add n working days (Mon-Fri, skipping the given holidays). n = 0 returns iso itself. */
export function addWorkingDays(iso: string, n: number, holidays: Set<string>): string {
  let cur = iso; let left = n;
  while (left > 0) {
    cur = addDaysIso(cur, 1);
    const wd = weekdayIso(cur);
    if (wd !== 0 && wd !== 6 && !holidays.has(cur)) left--;
  }
  return cur;
}

/** T+3 rule (SEBI, from 1 Dec 2023): allotment at close + 1 working day, listing at close + 3 working days. */
export function t3Expected(close: string, holidays: Set<string>, listingDays = 3): { allotment: string; listing: string } {
  return { allotment: addWorkingDays(close, 1, holidays), listing: addWorkingDays(close, listingDays, holidays) };
}

/** Days from the T+3 steps, for the timeline list. */
export interface TimelineStep { key: 'open' | 'close' | 'allotment' | 'refund' | 'demat' | 'listing'; date: string | null; sourced: boolean }
export function timeline(ipo: { open?: string | null; close?: string | null; allotment?: string | null; refund?: string | null; demat_credit?: string | null; listing?: string | null }): TimelineStep[] {
  const v = (x: unknown) => (isIso(x) ? x : null);
  return [
    { key: 'open', date: v(ipo.open), sourced: isIso(ipo.open) },
    { key: 'close', date: v(ipo.close), sourced: isIso(ipo.close) },
    { key: 'allotment', date: v(ipo.allotment), sourced: isIso(ipo.allotment) },
    { key: 'refund', date: v(ipo.refund), sourced: isIso(ipo.refund) },
    { key: 'demat', date: v(ipo.demat_credit), sourced: isIso(ipo.demat_credit) },
    { key: 'listing', date: v(ipo.listing), sourced: isIso(ipo.listing) },
  ];
}

export const finite = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);
export const posNum = (n: unknown): n is number => finite(n) && n > 0;

/** Price per lot at a given price. */
export function lotValue(lotSize: number, price: number): number | null {
  if (!posNum(lotSize) || !posNum(price)) return null;
  return lotSize * price;
}

export interface CategoryCaps { retailMax: number; shniMin: number; shniMax: number; bhniMin: number }
export interface CategoryRow { key: 'retail' | 'snii' | 'bnii'; minLots: number | null; maxLots: number | null; minAmount: number | null; maxAmount: number | null; possible: boolean; overCap?: boolean }

/**
 * Lots and amounts per SEBI investor category at one price (normally the cut-off = upper band).
 * retail: 1 lot up to retailMax. sNII: more than shniMin up to shniMax. bNII: more than bhniMin, no upper cap.
 */
export function categoryRows(lv: number | null, caps: CategoryCaps): CategoryRow[] {
  if (lv == null || !posNum(lv)) return [
    { key: 'retail', minLots: null, maxLots: null, minAmount: null, maxAmount: null, possible: false },
    { key: 'snii', minLots: null, maxLots: null, minAmount: null, maxAmount: null, possible: false },
    { key: 'bnii', minLots: null, maxLots: null, minAmount: null, maxAmount: null, possible: false },
  ];
  const retailMaxLots = Math.floor(caps.retailMax / lv);
  const retail: CategoryRow = {
    key: 'retail', minLots: 1, maxLots: Math.max(1, retailMaxLots), minAmount: lv, maxAmount: Math.max(1, retailMaxLots) * lv,
    possible: true, overCap: lv > caps.retailMax,
  };
  const sMin = Math.floor(caps.shniMin / lv) + 1; const sMax = Math.floor(caps.shniMax / lv);
  const snii: CategoryRow = sMin <= sMax
    ? { key: 'snii', minLots: sMin, maxLots: sMax, minAmount: sMin * lv, maxAmount: sMax * lv, possible: true }
    : { key: 'snii', minLots: null, maxLots: null, minAmount: null, maxAmount: null, possible: false };
  const bMin = Math.floor(caps.bhniMin / lv) + 1;
  const bnii: CategoryRow = { key: 'bnii', minLots: bMin, maxLots: null, minAmount: bMin * lv, maxAmount: null, possible: true };
  return [retail, snii, bnii];
}

/** Listing gain on the lots the investor holds. Charges are user input (default 0). */
export interface GainResult { invested: number; value: number; gain: number; pct: number }
export function listingGain(issue: number, sell: number, lots: number, lotSize: number, charges = 0): GainResult | null {
  if (!posNum(issue) || !finite(sell) || sell < 0 || !posNum(lots) || !posNum(lotSize) || !finite(charges) || charges < 0) return null;
  const shares = Math.floor(lots) * lotSize;
  const invested = shares * issue;
  const value = shares * sell - charges;
  const gain = value - invested;
  return { invested, value, gain, pct: invested > 0 ? (gain / invested) * 100 : 0 };
}

/**
 * Rough chance of getting at least one share in the retail category.
 * Per application: 1 when the category is not oversubscribed, else 1/subscription (simple lottery estimate).
 * Across n applications (PANs / accounts): 1 - (1 - p)^n. An estimate, not a guarantee.
 */
export interface AllotResult { perApplication: number; atLeastOne: number }
export function allotmentChance(subscription: number, applications: number): AllotResult | null {
  if (!posNum(subscription) || !posNum(applications) || !Number.isInteger(applications)) return null;
  const p = subscription <= 1 ? 1 : 1 / subscription;
  return { perApplication: p, atLeastOne: 1 - Math.pow(1 - p, applications) };
}

/** Listed-equity capital gains (STT paid). Rates and exemption come from constants (passed in). */
export interface CgtRates { stcgPct: number; ltcgPct: number; exemption: number; holdingDays: number }
export interface CgtResult { gain: number; days: number; term: 'short' | 'long'; taxable: number; rate: number; tax: number; exemptionUsed: number; loss: boolean }
export function capitalGains(buy: number, sell: number, buyDate: string, sellDate: string, rates: CgtRates, expenses = 0, exemptionAlreadyUsed = 0): CgtResult | null {
  if (!posNum(buy) || !finite(sell) || sell < 0 || !isIso(buyDate) || !isIso(sellDate) || !finite(expenses) || expenses < 0) return null;
  const days = diffDays(buyDate, sellDate);
  if (days < 0) return null;
  const gain = sell - buy - expenses;
  const loss = gain < 0;
  if (days > rates.holdingDays) {
    const base = Math.max(0, gain);
    const avail = Math.max(0, rates.exemption - (finite(exemptionAlreadyUsed) && exemptionAlreadyUsed > 0 ? exemptionAlreadyUsed : 0));
    const exemptionUsed = Math.min(base, avail);
    const taxable = Math.max(0, base - avail);
    const tax = taxable * (rates.ltcgPct / 100);
    return { gain, days, term: 'long', taxable, rate: rates.ltcgPct, tax, exemptionUsed, loss };
  }
  const taxable = Math.max(0, gain);
  return { gain, days, term: 'short', taxable, rate: rates.stcgPct, tax: taxable * (rates.stcgPct / 100), exemptionUsed: 0, loss };
}

/** Indian grouping for whole rupees without importing lib/format (keeps this file dependency-free). */
export function inrPlain(n: number, dec = 0): string {
  const neg = n < 0; const s = Math.abs(n).toFixed(dec);
  const [int, frac] = s.split('.');
  const last3 = int.slice(-3); const rest = int.slice(0, -3);
  const grouped = rest ? rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last3 : last3;
  return (neg ? '-' : '') + grouped + (frac ? '.' + frac : '');
}
