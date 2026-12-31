/**
 * Pure bank and stock-market holiday rules. No Astro, no node imports: this file runs at build time,
 * in Vitest, and in the browser (bundled through a plain <script> for the date-dependent answers).
 *
 * Rules:
 *  - Sundays and the 2nd and 4th Saturdays are closed for banks (computed here, never stored in data).
 *  - Listed national holidays close every bank.
 *  - Listed regional holidays close banks only where the state is mapped. Where the state is not mapped
 *    (states: []), the answer is "check with your branch", never open or closed.
 */

export interface Holiday {
  date: string;            // YYYY-MM-DD
  name: string;
  name_hi: string | null;
  kind: 'national' | 'regional';
  /** ['all'] for national; state slugs when a source maps the holiday; [] = not mapped. */
  states: string[];
  /** Unmapped regional holidays only: states that have an official per-state list, so this entry must not say "check your branch" for them. */
  exceptStates?: string[];
}

export type Weekly = 'sunday' | 'sat2' | 'sat4';

export interface Closure {
  date: string;
  weekday: number;         // 0 = Sunday
  kind: 'weekly' | 'national' | 'regional';
  weekly?: Weekly;
  name: string;
  name_hi: string;
  /** For regional entries: true when the state is not mapped in the source. */
  unmapped?: boolean;
}

export const COVERAGE = { from: '2026-12-01', to: '2027-12-31' } as const;

const pad = (n: number) => String(n).padStart(2, '0');

export function isoOf(y: number, m: number, d: number): string {
  return `${y}-${pad(m)}-${pad(d)}`;
}

export function parseIso(iso: string): { y: number; m: number; d: number } {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return { y, m, d };
}

export function weekdayOf(iso: string): number {
  const { y, m, d } = parseIso(iso);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function addDays(iso: string, n: number): string {
  const { y, m, d } = parseIso(iso);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

export function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000);
}

export function daysInMonth(y: number, m: number): number {
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

/** Which Saturday of its month this date is (1..5), or 0 when it is not a Saturday. */
export function saturdayRank(iso: string): number {
  if (weekdayOf(iso) !== 6) return 0;
  return Math.ceil(parseIso(iso).d / 7);
}

export function weeklyKind(iso: string): Weekly | null {
  const wd = weekdayOf(iso);
  if (wd === 0) return 'sunday';
  const rank = saturdayRank(iso);
  if (rank === 2) return 'sat2';
  if (rank === 4) return 'sat4';
  return null;
}

export function inCoverage(iso: string): boolean {
  return iso >= COVERAGE.from && iso <= COVERAGE.to;
}

/** Bilingual label for a weekly closure. */
export const WEEKLY_LABEL: Record<Weekly, { en: string; hi: string }> = {
  sunday: { en: 'Sunday', hi: 'रविवार' },
  sat2: { en: '2nd Saturday', hi: 'दूसरा शनिवार' },
  sat4: { en: '4th Saturday', hi: 'चौथा शनिवार' },
};

export const WEEKDAY_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const WEEKDAY_HI = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];

/** Holiday applies to a state (or to all-India when state is null). */
export function appliesTo(h: Holiday, stateSlug: string | null): boolean {
  if (h.kind === 'national' || h.states.includes('all')) return true;
  if (stateSlug === null) return true;
  return h.states.includes(stateSlug);
}

export function isUnmappedRegional(h: Holiday, stateSlug?: string | null): boolean {
  if (h.kind !== 'regional' || h.states.length !== 0) return false;
  return !(stateSlug && h.exceptStates?.includes(stateSlug));
}

/** All closures between two dates (inclusive). stateSlug null = all-India view (every listed holiday). */
export function closuresBetween(holidays: Holiday[], from: string, to: string, stateSlug: string | null): Closure[] {
  const out: Closure[] = [];
  const byDate = new Map<string, Holiday[]>();
  for (const h of holidays) {
    if (!appliesTo(h, stateSlug) && !(stateSlug !== null && isUnmappedRegional(h, stateSlug))) continue;
    byDate.set(h.date, [...(byDate.get(h.date) ?? []), h]);
  }
  for (let day = from; day <= to; day = addDays(day, 1)) {
    const wk = weeklyKind(day);
    const hs = byDate.get(day) ?? [];
    const nat = hs.find((h) => h.kind === 'national');
    if (nat) out.push({ date: day, weekday: weekdayOf(day), kind: 'national', name: nat.name, name_hi: nat.name_hi ?? nat.name, weekly: wk ?? undefined });
    else if (wk) out.push({ date: day, weekday: weekdayOf(day), kind: 'weekly', weekly: wk, name: WEEKLY_LABEL[wk].en, name_hi: WEEKLY_LABEL[wk].hi });
    for (const h of hs) {
      if (h.kind !== 'regional') continue;
      if (nat && stateSlug !== null && h.states.includes(stateSlug)) continue; // the state list repeats a national holiday
      out.push({ date: day, weekday: weekdayOf(day), kind: 'regional', name: h.name, name_hi: h.name_hi ?? h.name, unmapped: isUnmappedRegional(h, stateSlug) });
    }
  }
  return out;
}

export type StatusCode = 'open' | 'closed-weekly' | 'closed-national' | 'closed-state' | 'check-branch' | 'unknown';

export interface Status {
  code: StatusCode;
  date: string;
  name: string | null;     // holiday or weekly name, English
  name_hi: string | null;
}

/** Is a bank open on this date for this state? stateSlug null = generic (national rules only). */
export function statusOn(holidays: Holiday[], date: string, stateSlug: string | null): Status {
  const wk = weeklyKind(date);
  const hs = holidays.filter((h) => h.date === date);
  if (!inCoverage(date)) {
    if (wk) return { code: 'closed-weekly', date, name: WEEKLY_LABEL[wk].en, name_hi: WEEKLY_LABEL[wk].hi };
    return { code: 'unknown', date, name: null, name_hi: null };
  }
  const nat = hs.find((h) => h.kind === 'national');
  if (nat) return { code: 'closed-national', date, name: nat.name, name_hi: nat.name_hi ?? nat.name };
  if (wk) return { code: 'closed-weekly', date, name: WEEKLY_LABEL[wk].en, name_hi: WEEKLY_LABEL[wk].hi };
  const reg = hs.filter((h) => h.kind === 'regional');
  const mine = reg.find((h) => stateSlug !== null && h.states.includes(stateSlug));
  if (mine) return { code: 'closed-state', date, name: mine.name, name_hi: mine.name_hi ?? mine.name };
  const unmapped = reg.find((h) => isUnmappedRegional(h, stateSlug));
  if (unmapped && stateSlug !== null) return { code: 'check-branch', date, name: unmapped.name, name_hi: unmapped.name_hi ?? unmapped.name };
  return { code: 'open', date, name: null, name_hi: null };
}

/** First listed holiday strictly after `from` that could affect this state (national, mapped, or unmapped regional). */
export function nextHoliday(holidays: Holiday[], from: string, stateSlug: string | null): Holiday | null {
  const cands = holidays
    .filter((h) => h.date > from && inCoverage(h.date))
    .filter((h) => h.kind === 'national' || stateSlug === null || h.states.includes(stateSlug) || isUnmappedRegional(h, stateSlug))
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  return cands[0] ?? null;
}

export interface LongWeekend { start: string; end: string; days: number; names: string[] }

/** Runs of 3 or more consecutive closed days (weekly closures plus national holidays) inside [from, to]. */
export function longWeekends(holidays: Holiday[], from: string, to: string): LongWeekend[] {
  const out: LongWeekend[] = [];
  let run: { start: string; end: string; days: number; names: string[] } | null = null;
  for (let day = from; day <= to; day = addDays(day, 1)) {
    const nat = holidays.find((h) => h.date === day && h.kind === 'national');
    const wk = weeklyKind(day);
    const closed = Boolean(nat || wk);
    if (closed) {
      if (!run) run = { start: day, end: day, days: 0, names: [] };
      run.end = day;
      run.days += 1;
      if (nat && !run.names.includes(nat.name)) run.names.push(nat.name);
    } else {
      if (run && run.days >= 3) out.push(run);
      run = null;
    }
  }
  if (run && run.days >= 3) out.push(run);
  return out;
}

/** Working-day count helper used by the calculator: inclusive range, national + weekly closures removed. */
export function workingDays(holidays: Holiday[], from: string, to: string, stateSlug: string | null): { total: number; closed: number; working: number; listed: number } {
  if (from > to) return { total: 0, closed: 0, working: 0, listed: 0 };
  const total = daysBetween(from, to) + 1;
  const cl = closuresBetween(holidays, from, to, stateSlug);
  const listed = cl.filter((c) => c.kind !== 'weekly').length;
  // Count distinct dates. Regional holidays close a day only for a state they are mapped to; unmapped ones are never counted as closed (we cannot say the bank is shut).
  const closedDates = new Set(cl.filter((c) => c.kind !== 'regional' || (stateSlug !== null && !c.unmapped)).map((c) => c.date));
  const closed = closedDates.size;
  return { total, closed, working: total - closed, listed };
}

/** Dates in a month that are weekly closures (for prose and tables). */
export function weeklyDatesInMonth(y: number, m: number): string[] {
  const out: string[] = [];
  for (let d = 1; d <= daysInMonth(y, m); d++) {
    const iso = isoOf(y, m, d);
    if (weeklyKind(iso)) out.push(iso);
  }
  return out;
}

export function countWeekly(y: number): { sundays: number; sat2: number; sat4: number } {
  let sundays = 0, sat2 = 0, sat4 = 0;
  for (let m = 1; m <= 12; m++) {
    for (let d = 1; d <= daysInMonth(y, m); d++) {
      const k = weeklyKind(isoOf(y, m, d));
      if (k === 'sunday') sundays++;
      if (k === 'sat2') sat2++;
      if (k === 'sat4') sat4++;
    }
  }
  return { sundays, sat2, sat4 };
}
