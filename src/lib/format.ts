import type { Lang } from '../seo/types';

const nf0 = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0, numberingSystem: 'latn' });
const nf2 = new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2, numberingSystem: 'latn' });
const nfAuto = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2, numberingSystem: 'latn' });

export const num = (n: number, d: 0 | 2 | 'auto' = 'auto') => (d === 0 ? nf0 : d === 2 ? nf2 : nfAuto).format(n);
/** Rupee amount, Indian grouping: ₹1,27,450 */
export const inr = (n: number | null | undefined, d: 0 | 2 | 'auto' = 0): string => (n == null || !isFinite(n) ? '—' : '₹' + num(n, d));
export const inr2 = (n: number | null | undefined) => inr(n, 2);

export const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const MONTHS_EN_SHORT = MONTHS_EN.map((m) => m.slice(0, 3));
export const MONTHS_HI = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
export const DAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const DAYS_HI = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];

/** Parse YYYY-MM-DD (or ISO) to y/m/d numbers without timezone drift. */
export function ymd(iso: string): { y: number; m: number; d: number } {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return { y, m, d };
}
/** "24 Dec 2026" / "24 दिसंबर 2026" */
export function fmtDate(iso: string, lang: Lang = 'en', short = true): string {
  const { y, m, d } = ymd(iso);
  const mon = lang === 'hi' ? MONTHS_HI[m - 1] : short ? MONTHS_EN_SHORT[m - 1] : MONTHS_EN[m - 1];
  return `${d} ${mon} ${y}`;
}
export function weekdayOf(iso: string): number { const { y, m, d } = ymd(iso); return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); }
export function fmtWeekday(iso: string, lang: Lang = 'en'): string { return (lang === 'hi' ? DAYS_HI : DAYS_EN)[weekdayOf(iso)]; }
export function fmtMonthYear(y: number, m: number, lang: Lang = 'en'): string { return `${(lang === 'hi' ? MONTHS_HI : MONTHS_EN)[m - 1]} ${y}`; }

/** "24 Dec 2026, 09:15 IST" from any ISO timestamp with offset. */
export function fmtDateTimeIST(iso: string, lang: Lang = 'en'): string {
  const dt = new Date(iso);
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(dt);
  const g = (t: string) => parts.find((p) => p.type === t)!.value;
  return `${fmtDate(`${g('year')}-${g('month')}-${g('day')}`, lang)}, ${g('hour')}:${g('minute')} IST`;
}
/** IST calendar date (YYYY-MM-DD) of an ISO timestamp. */
export function istDate(iso: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(iso));
  return parts;
}
/** Today in IST. Build date can be pinned with BUILD_DATE for reproducible builds. */
export function todayIST(): string {
  const pinned = typeof process !== 'undefined' ? process.env.BUILD_DATE : undefined;
  return pinned || istDate(new Date().toISOString());
}
export function addDays(iso: string, n: number): string {
  const { y, m, d } = ymd(iso);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return t.toISOString().slice(0, 10);
}
export function daysBetween(a: string, b: string): number {
  const A = ymd(a), B = ymd(b);
  return Math.round((Date.UTC(B.y, B.m - 1, B.d) - Date.UTC(A.y, A.m - 1, A.d)) / 86400000);
}
export const slugify = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export interface Change { abs: number; pct: number | null; dir: 'up' | 'down' | 'flat' | 'na' }
export function change(now: number | null | undefined, prev: number | null | undefined): Change {
  if (now == null || prev == null || !isFinite(now) || !isFinite(prev)) return { abs: 0, pct: null, dir: 'na' };
  const abs = +(now - prev).toFixed(4);
  if (Math.abs(abs) < 1e-9) return { abs: 0, pct: 0, dir: 'flat' };
  return { abs, pct: prev !== 0 ? (abs / prev) * 100 : null, dir: abs > 0 ? 'up' : 'down' };
}
/** "▲ ₹120 (0.1%)" / "▼ ₹0.50 (0.5%)" / "No change" */
export function fmtChange(c: Change, opts: { dec?: 0 | 2 | 'auto'; lang?: Lang; unit?: string } = {}): string {
  const lang = opts.lang ?? 'en';
  if (c.dir === 'na') return lang === 'hi' ? 'पिछला भाव उपलब्ध नहीं' : 'Previous value not available';
  if (c.dir === 'flat') return lang === 'hi' ? 'कोई बदलाव नहीं' : 'No change';
  const arrow = c.dir === 'up' ? '▲' : '▼';
  const sign = c.dir === 'up' ? '+' : '−';
  const dec = opts.dec ?? 'auto';
  const pct = c.pct == null ? '' : ` (${Math.abs(c.pct).toFixed(c.pct !== 0 && Math.abs(c.pct) < 0.1 ? 2 : 1)}%)`;
  return `${arrow} ${sign}₹${num(Math.abs(c.abs), dec)}${opts.unit ?? ''}${pct}`;
}
/** Unit helpers */
export const TOLA_G = 11.6638;
export const SOVEREIGN_G = 8;
export const TROY_OZ_G = 31.1035;
