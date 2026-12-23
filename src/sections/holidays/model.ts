/** Build-time model for the holidays section: every derived fact a page needs, computed once from the data files. */
import type { Lang } from '../../seo/types';
import { fmtDate, todayIST, MONTHS_EN, MONTHS_HI } from '../../lib/format';
import { bankData, marketData, allStates, stateInfo, type StateInfo } from './data';
import {
  type Holiday, type Closure, statusOn, nextHoliday, longWeekends, closuresBetween, countWeekly,
  weeklyDatesInMonth, isoOf, WEEKDAY_EN, WEEKDAY_HI, weekdayOf, type Status, type LongWeekend,
} from './logic';

export const MONTH_SLUGS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
export const YEAR = 2027;

export interface Model {
  today: string;
  checked_on: string;
  provisional: boolean;
  bank_source: string;
  holidays: Holiday[];
  states: StateInfo[];
  exchanges: ReturnType<typeof marketData>['exchanges'];
  market_checked_on: string;
  market_provisional: boolean;
  weekly2027: { sundays: number; sat2: number; sat4: number };
  longWeekends2027: LongWeekend[];
  national2027: Holiday[];
  regional2027: Holiday[];
}

export function buildModel(): Model {
  const b = bankData();
  const m = marketData();
  const holidays = b.holidays;
  const in2027 = (h: Holiday) => h.date.startsWith(String(YEAR));
  return {
    today: todayIST(),
    checked_on: b.checked_on,
    provisional: b.provisional,
    bank_source: b.source_url,
    holidays,
    states: allStates(),
    exchanges: m.exchanges,
    market_checked_on: m.checked_on,
    market_provisional: m.provisional,
    weekly2027: countWeekly(YEAR),
    longWeekends2027: longWeekends(holidays, `${YEAR}-01-01`, `${YEAR}-12-31`),
    national2027: holidays.filter((h) => in2027(h) && h.kind === 'national'),
    regional2027: holidays.filter((h) => in2027(h) && h.kind === 'regional'),
  };
}

let cached: Model | null = null;
export function model(): Model { if (!cached) cached = buildModel(); return cached; }

export const l = (lang: Lang, en: string, hi: string) => (lang === 'hi' ? hi : en);

export function dayLabel(iso: string, lang: Lang): string {
  return `${fmtDate(iso, lang, false)}, ${(lang === 'hi' ? WEEKDAY_HI : WEEKDAY_EN)[weekdayOf(iso)]}`;
}

export function monthName(m: number, lang: Lang): string {
  return lang === 'hi' ? MONTHS_HI[m - 1] : MONTHS_EN[m - 1];
}

/** 2027 closures for a state (or all-India when null), in date order. */
export function yearClosures(stateSlug: string | null): Closure[] {
  return closuresBetween(model().holidays, `${YEAR}-01-01`, `${YEAR}-12-31`, stateSlug);
}

export function monthClosures(m: number, stateSlug: string | null): Closure[] {
  const from = isoOf(YEAR, m, 1);
  const to = isoOf(YEAR, m, new Date(Date.UTC(YEAR, m, 0)).getUTCDate());
  return closuresBetween(model().holidays, from, to, stateSlug);
}

/** Dec 2026 rest-of-year closures (for the "today" answers). */
export function restOf2026(stateSlug: string | null): Closure[] {
  return closuresBetween(model().holidays, '2026-12-01', '2026-12-31', stateSlug);
}

export function todayStatus(stateSlug: string | null, date = model().today): Status {
  return statusOn(model().holidays, date, stateSlug);
}

export function statusWord(s: Status, lang: Lang): string {
  switch (s.code) {
    case 'open': return l(lang, 'Open', 'खुला');
    case 'closed-weekly': return l(lang, 'Closed (weekly rule)', 'बंद (साप्ताहिक नियम)');
    case 'closed-national': return l(lang, 'Closed (national holiday)', 'बंद (राष्ट्रीय छुट्टी)');
    case 'closed-state': return l(lang, 'Closed (state holiday)', 'बंद (राज्य की छुट्टी)');
    case 'check-branch': return l(lang, 'Check with your branch', 'अपनी शाखा से पूछें');
    default: return l(lang, 'Not in our list', 'हमारी सूची में नहीं');
  }
}

export function statusReason(s: Status, lang: Lang): string {
  const name = lang === 'hi' ? s.name_hi : s.name;
  switch (s.code) {
    case 'open': return l(lang, 'No listed holiday and it is not a Sunday or 2nd/4th Saturday.', 'आज कोई सूचीबद्ध छुट्टी नहीं है और यह रविवार या दूसरा/चौथा शनिवार भी नहीं है।');
    case 'closed-weekly': return l(lang, `${name} is a weekly closure for banks.`, `${name} बैंकों की साप्ताहिक छुट्टी है।`);
    case 'closed-national': return l(lang, `${name} is a national bank holiday.`, `${name} बैंकों की राष्ट्रीय छुट्टी है।`);
    case 'closed-state': return l(lang, `${name} is listed for this state.`, `${name} इस राज्य के लिए सूचीबद्ध है।`);
    case 'check-branch': return l(lang, `${name} is a regional holiday. Our source does not map it to a state yet, so it may or may not apply here.`, `${name} एक क्षेत्रीय छुट्टी है। हमारे स्रोत में अभी इसे किसी राज्य से नहीं जोड़ा गया है, इसलिए यह यहां लागू हो भी सकती है और नहीं भी।`);
    default: return l(lang, 'The date is outside the list we have.', 'यह तारीख हमारी सूची के बाहर है।');
  }
}

export function nextFor(stateSlug: string | null) {
  const h = nextHoliday(model().holidays, model().today, stateSlug);
  return h;
}
