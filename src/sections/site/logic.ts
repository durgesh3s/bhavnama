/** Pure helpers for the site section (no .astro, no I/O). Unit tested in tests/site. */
import { weekdayOf, ymd } from '../../lib/format';

export interface BankHoliday { date: string; name: string; name_hi?: string | null; type: string; states: string[] }
export type BankReason = 'open' | 'sunday' | 'second-saturday' | 'fourth-saturday' | 'holiday';
export interface BankStatus { open: boolean; reason: BankReason; holidayName?: string; holidayNameHi?: string | null; regionalToday: number; nationalToday: boolean }

/** Which Saturday of the month a date is (1-5). */
export function saturdayOrdinal(iso: string): number { return Math.ceil(ymd(iso).d / 7); }

/**
 * Bank status for all India on a given IST date.
 * Sundays and 2nd/4th Saturdays are computed. A national holiday closes banks everywhere.
 * Regional holidays are counted, not applied, because the page shows all-India status.
 */
export function bankStatus(today: string, holidays: BankHoliday[]): BankStatus {
  const todays = holidays.filter((h) => h.date === today);
  const national = todays.find((h) => h.type === 'national' || h.states.includes('all'));
  const regionalToday = todays.filter((h) => h !== national).length;
  if (national) return { open: false, reason: 'holiday', holidayName: national.name, holidayNameHi: national.name_hi ?? null, regionalToday, nationalToday: true };
  const wd = weekdayOf(today);
  if (wd === 0) return { open: false, reason: 'sunday', regionalToday, nationalToday: false };
  if (wd === 6) {
    const n = saturdayOrdinal(today);
    if (n === 2) return { open: false, reason: 'second-saturday', regionalToday, nationalToday: false };
    if (n === 4) return { open: false, reason: 'fourth-saturday', regionalToday, nationalToday: false };
  }
  return { open: true, reason: 'open', regionalToday, nationalToday: false };
}

/** Next date (after today) that is a bank holiday or a computed closed day, for "next closure" text. */
export function nextClosure(today: string, holidays: BankHoliday[], maxDays = 62): { date: string; name?: string; reason: BankReason } | null {
  const { y, m, d } = ymd(today);
  for (let i = 1; i <= maxDays; i++) {
    const t = new Date(Date.UTC(y, m - 1, d + i));
    const iso = t.toISOString().slice(0, 10);
    const st = bankStatus(iso, holidays);
    if (!st.open) return { date: iso, name: st.holidayName, reason: st.reason };
  }
  return null;
}

export interface IpoLike { slug: string; name: string; name_hi?: string | null; segment: string; exchange?: string | null; open?: string; close?: string; listing?: string | null; price_high?: number | null; lot_size?: number | null; allotment?: string | null }
export interface IpoBuckets<T> { open: T[]; upcoming: T[]; listingToday: T[] }

/** Split IPOs into what is open now, what opens later, and what lists today (IST date strings compared lexically). */
export function ipoBuckets<T extends IpoLike>(ipos: T[], today: string): IpoBuckets<T> {
  const open: T[] = []; const upcoming: T[] = []; const listingToday: T[] = [];
  for (const i of ipos) {
    if (i.open && i.close && i.open <= today && today <= i.close) open.push(i);
    else if (i.open && i.open > today) upcoming.push(i);
    if (i.listing === today) listingToday.push(i);
  }
  const byOpen = (a: T, b: T) => (a.open ?? '').localeCompare(b.open ?? '');
  open.sort(byOpen); upcoming.sort(byOpen);
  return { open, upcoming, listingToday };
}

/** Change between two numbers, or null when either is missing. */
export function pctChange(now: number | null | undefined, prev: number | null | undefined): number | null {
  if (now == null || prev == null || !isFinite(now) || !isFinite(prev) || prev === 0) return null;
  return ((now - prev) / prev) * 100;
}

/** Calculator groups used on /calculators/. */
export const CALC_GROUPS = ['gold', 'fuel', 'ipo', 'mandi', 'holidays'] as const;
export type CalcGroup = (typeof CALC_GROUPS)[number] | 'other';

/** Group of a calculator entry: explicit props.group wins, otherwise inferred from its type name. */
export function calcGroup(type: string, explicit?: unknown): CalcGroup {
  if (typeof explicit === 'string' && (CALC_GROUPS as readonly string[]).includes(explicit)) return explicit as CalcGroup;
  const t = type.toLowerCase();
  if (/gold|silver|tola|jewel|loan|sona|chandi/.test(t)) return 'gold';
  if (/fuel|petrol|diesel|cng|mileage|ev|trip/.test(t)) return 'fuel';
  if (/ipo|listing|allot/.test(t)) return 'ipo';
  if (/crop|mandi|msp|farm/.test(t)) return 'mandi';
  if (/bank|holiday|working|day/.test(t)) return 'holidays';
  return 'other';
}

/** Groups of search rows: lower number = kept first when the index is over budget. */
export const SEARCH_KIND_PRIORITY: Record<string, number> = {
  hub: 0, trust: 0, calc: 1, 'ipo-company': 2, state: 3, 'fuel-city': 4, crop: 5, 'crop-state': 6, mandi: 7, other: 8,
};
