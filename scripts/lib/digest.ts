/**
 * One place that reads the data files and returns today's headline numbers.
 * Used by the Telegram post, the daily card and the daily video, so they can never disagree.
 * Only values that exist in the data are returned; anything missing is null, never guessed.
 */
import fs from 'node:fs';

const rd = (p: string) => JSON.parse(fs.readFileSync(p, 'utf8'));
export const MONTHS_HI = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
export const DAYS_HI = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];
export const istDate = (d = new Date()) => new Date(d.getTime() + 5.5 * 3600e3).toISOString().slice(0, 10);
export const addDays = (iso: string, n: number) => new Date(new Date(iso + 'T00:00:00Z').getTime() + n * 86400e3).toISOString().slice(0, 10);
export const dHi = (iso: string) => `${Number(iso.slice(8))} ${MONTHS_HI[Number(iso.slice(5, 7)) - 1]}`;
export const inr = (n: number, dp = 0) => n.toLocaleString('en-IN', { minimumFractionDigits: dp, maximumFractionDigits: dp });

export interface Delta { now: number; prev: number | null; diff: number | null; pct: number | null }
const delta = (now: number, prev?: number | null): Delta => {
  if (prev == null || !Number.isFinite(prev) || prev === 0) return { now, prev: null, diff: null, pct: null };
  const diff = now - prev;
  return { now, prev, diff, pct: (diff / prev) * 100 };
};

export interface Digest {
  date: string;                 // IST date the post is for
  weekdayHi: string;
  gold24: Delta | null;         // INR per gram, 24K
  silver: Delta | null;         // INR per gram
  gold22PerG: number | null;
  petrolAvg: number | null;
  dieselAvg: number | null;
  fuelCities: number;
  fuelChecked: string | null;
  mandi: { name: string; price: number }[];
  mandiDate: string | null;
  ipoEvents: { date: string; text: string }[];
  bankTomorrow: string | null;  // why banks are closed tomorrow, or null
  history: { date: string; gold24: number; silver: number }[]; // last 30 readings
}

export function buildDigest(today = istDate()): Digest {
  const d: Digest = { date: today, weekdayHi: DAYS_HI[new Date(today + 'T00:00:00Z').getUTCDay()], gold24: null, silver: null, gold22PerG: null,
    petrolAvg: null, dieselAvg: null, fuelCities: 0, fuelChecked: null, mandi: [], mandiDate: null, ipoEvents: [], bankTomorrow: null, history: [] };
  try {
    const g = rd('src/data/gold/latest.json'); const p = g.previous ?? {};
    d.gold24 = delta(g.gold24_per_g, p.gold24_per_g); d.silver = delta(g.silver_per_g, p.silver_per_g); d.gold22PerG = g.gold24_per_g * 0.916;
  } catch { /* skipped */ }
  try { d.history = rd('src/data/gold/history.json').slice(-30).map((h: any) => ({ date: h.date, gold24: h.gold24_per_g, silver: h.silver_per_g })); } catch { /* skipped */ }
  try {
    const f = rd('data/manual/fuel.json');
    const pet = f.cities.map((c: any) => c.petrol).filter((x: unknown) => typeof x === 'number') as number[];
    const die = f.cities.map((c: any) => c.diesel).filter((x: unknown) => typeof x === 'number') as number[];
    const avg = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length;
    if (pet.length && die.length) { d.petrolAvg = avg(pet); d.dieselAvg = avg(die); d.fuelCities = pet.length; d.fuelChecked = f.checked_on; }
  } catch { /* skipped */ }
  try {
    const m = rd('src/data/mandi/latest.json'); const day = m.date;
    for (const [en, hi] of [['Wheat', 'गेहूं'], ['Tomato', 'टमाटर'], ['Onion', 'प्याज़']] as const) {
      const v = m.records.filter((r: any[]) => r[3] === en && r[9] === day).map((r: any[]) => r[8] as number);
      if (v.length >= 10) d.mandi.push({ name: hi, price: v.reduce((s: number, x: number) => s + x, 0) / v.length });
    }
    if (d.mandi.length) d.mandiDate = day;
  } catch { /* skipped */ }
  try {
    for (const i of rd('data/manual/ipo.json').ipos) {
      const nm = String(i.name).replace(/ (Limited|Ltd\.?)$/i, '');
      for (const [k, label] of [['open', 'खुलेगा'], ['close', 'बंद होगा'], ['allotment', 'अलॉटमेंट'], ['listing', 'लिस्टिंग']] as const) {
        const x = i[k]; if (typeof x === 'string' && x >= today && x <= addDays(today, 3)) d.ipoEvents.push({ date: x, text: `${nm}: ${label} ${x === today ? 'आज' : dHi(x)}` });
      }
    }
    d.ipoEvents.sort((a, b) => a.date.localeCompare(b.date));
  } catch { /* skipped */ }
  try {
    const t = addDays(today, 1); const dt = new Date(t + 'T00:00:00Z'); const dow = dt.getUTCDay(); const nth = Math.ceil(dt.getUTCDate() / 7);
    const hol = rd('data/manual/bank-holidays-2027.json').holidays.find((h: any) => h.date === t && h.type === 'national');
    const why = dow === 0 ? 'रविवार' : dow === 6 && (nth === 2 || nth === 4) ? (nth === 2 ? 'दूसरा शनिवार' : 'चौथा शनिवार') : hol ? hol.name_hi : '';
    if (why) d.bankTomorrow = `कल (${dHi(t)}) बैंक बंद: ${why}`;
  } catch { /* skipped */ }
  return d;
}

/** "▲ ₹106" style text for a delta, empty when there is no usable previous value. */
export const arrowText = (x: Delta | null): string => {
  if (!x || x.diff == null || Math.abs(x.diff) < 0.005) return '';
  const a = Math.abs(x.diff);
  return `${x.diff > 0 ? '▲' : '▼'} ₹${inr(a, a < 10 ? 2 : 0)}`;
};
