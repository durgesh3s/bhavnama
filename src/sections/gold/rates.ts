/**
 * Rate helpers for the gold and silver pages. Pure: takes the data files' shapes, returns view data.
 * The rate is INDICATIVE. Never describe it as an IBJA, jeweller or city rate.
 */
import { change, type Change, ymd, fmtMonthYear, TOLA_G } from '../../lib/format';
import { PURITY } from '../../lib/gold';

export interface HistPoint { date: string; gold24_per_g: number; silver_per_g: number; xau_usd?: number; xag_usd?: number; usd_inr?: number }
export interface LatestLike {
  date: string; updated_at: string; xau_usd: number; xag_usd: number; usd_inr: number; usd_inr_date: string;
  duty_gold_pct: number; duty_silver_pct: number; gst_pct: number; gold24_per_g: number; silver_per_g: number;
  previous: { date: string; gold24_per_g: number; silver_per_g: number } | null;
}

/** Weights shown in the rate tables. 8 g and 1 sovereign are the same weight, so they share one row. */
export const WEIGHT_ROWS = [
  { key: '1g', g: 1, en: '1 gram', hi: '1 ग्राम' },
  { key: '8g', g: 8, en: '8 grams (1 sovereign)', hi: '8 ग्राम (1 सॉवरेन)' },
  { key: '10g', g: 10, en: '10 grams', hi: '10 ग्राम' },
  { key: '100g', g: 100, en: '100 grams', hi: '100 ग्राम' },
  { key: 'tola', g: TOLA_G, en: '1 tola (11.6638 g)', hi: '1 तोला (11.6638 ग्राम)' },
] as const;
export const KARATS_SHOWN = [24, 22, 18, 14] as const;

/** Per-gram rate for a karat, from the 24K indicative rate (duty already included). */
export const karatPerG = (g24: number, karat: number) => g24 * (PURITY[karat] ?? karat / 24);

export function rateGrid(g24: number) {
  return WEIGHT_ROWS.map((w) => ({ ...w, values: KARATS_SHOWN.map((k) => karatPerG(g24, k) * w.g) }));
}

export function silverGrid(s: number) {
  return [
    { key: '1g', en: '1 gram', hi: '1 ग्राम', value: s },
    { key: '10g', en: '10 grams', hi: '10 ग्राम', value: s * 10 },
    { key: '100g', en: '100 grams', hi: '100 ग्राम', value: s * 100 },
    { key: '1kg', en: '1 kilogram', hi: '1 किलो', value: s * 1000 },
  ];
}

/** Changes shown next to a value. Null previous means no change can be shown yet. */
export function latestChange(latest: LatestLike, metal: 'gold' | 'silver'): Change {
  const now = metal === 'gold' ? latest.gold24_per_g : latest.silver_per_g;
  const prev = latest.previous ? (metal === 'gold' ? latest.previous.gold24_per_g : latest.previous.silver_per_g) : null;
  return change(now, prev);
}

/** Sort history ascending by date, one point per date (the last one wins), and drop invalid rows. */
export function cleanHistory(h: HistPoint[]): HistPoint[] {
  const byDate = new Map<string, HistPoint>();
  for (const p of h) {
    if (!p || !/^\d{4}-\d{2}-\d{2}$/.test(p.date)) continue;
    if (!isFinite(p.gold24_per_g) || !isFinite(p.silver_per_g)) continue;
    if ((p as any).approx) continue; // backfilled days feed the chart only, never tables or month pages
    byDate.set(p.date, p);
  }
  return [...byDate.values()].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

/** Last N points for a sparkline; empty unless there are at least 2 points. */
export function sparkSeries(h: HistPoint[], metal: 'gold' | 'silver', n = 30): number[] {
  const pts = cleanHistory(h).slice(-n).map((p) => (metal === 'gold' ? p.gold24_per_g : p.silver_per_g));
  return pts.length >= 2 ? pts : [];
}

/** Last 10 days, newest first, each with the change from the day before it in the history. */
export function tenDayRows(h: HistPoint[], metal: 'gold' | 'silver', days = 10) {
  const c = cleanHistory(h);
  if (c.length < 2) return [];
  const val = (p: HistPoint) => (metal === 'gold' ? p.gold24_per_g : p.silver_per_g);
  const out: { date: string; value: number; change: Change }[] = [];
  for (let i = c.length - 1; i >= 0 && out.length < days; i--) {
    const prev = i > 0 ? val(c[i - 1]) : null;
    out.push({ date: c[i].date, value: val(c[i]), change: change(val(c[i]), prev) });
  }
  return out;
}

/** Months with at least `min` distinct days of data. Month pages exist only for these. */
export function eligibleMonths(h: HistPoint[], min = 10): string[] {
  const days = new Map<string, Set<string>>();
  for (const p of cleanHistory(h)) {
    const ym = p.date.slice(0, 7);
    if (!days.has(ym)) days.set(ym, new Set());
    days.get(ym)!.add(p.date);
  }
  return [...days.entries()].filter(([, s]) => s.size >= min).map(([ym]) => ym).sort();
}

export interface MonthSummary { ym: string; days: number; high: number; low: number; avg: number; first: string; last: string }
/** High, low and average of the 24K (gold) or silver rate for one month. */
export function monthSummary(h: HistPoint[], ym: string, metal: 'gold' | 'silver'): MonthSummary | null {
  const rows = cleanHistory(h).filter((p) => p.date.startsWith(ym + '-'));
  if (!rows.length) return null;
  const vals = rows.map((p) => (metal === 'gold' ? p.gold24_per_g : p.silver_per_g));
  return {
    ym, days: rows.length, high: Math.max(...vals), low: Math.min(...vals),
    avg: vals.reduce((a, b) => a + b, 0) / vals.length, first: rows[0].date, last: rows[rows.length - 1].date,
  };
}

/** Date helpers that avoid timezone drift. */
export const monthLabel = (ym: string, lang: 'en' | 'hi') => {
  const { y, m } = ymd(ym + '-01');
  return fmtMonthYear(y, m, lang);
};

/* ---------- Varied sentences built from the data ---------- */

/** Pick one of several phrasings, stable for a given seed (the date), so text varies by data but not between builds. */
export function variant<T>(seed: string, options: T[]): T {
  let h = 0; for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return options[h % options.length];
}
