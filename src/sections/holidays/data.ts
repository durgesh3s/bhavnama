/** Build-time loaders for the holidays section. Pages read data only through lib/data (zod-validated). */
import { bankHolidays, marketHolidays, states, stateBySlug } from '../../lib/data';
import type { Holiday } from './logic';
import { COVERAGE } from './logic';

export interface StateInfo { slug: string; name: string; name_hi: string; type: 'state' | 'ut'; capital: string }

export function allStates(): StateInfo[] {
  return states().map((s) => ({ slug: s.slug, name: s.name, name_hi: s.name_hi, type: s.type, capital: s.capital_slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) }));
}

export function stateInfo(slug: string): StateInfo {
  const s = stateBySlug(slug);
  if (!s) throw new Error('Unknown state slug ' + slug);
  return { slug: s.slug, name: s.name, name_hi: s.name_hi, type: s.type, capital: s.capital_slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) };
}

export function bankData() {
  const b = bankHolidays();
  const holidays: Holiday[] = b.holidays.map((h) => ({
    date: h.date, name: h.name, name_hi: h.name_hi ?? null,
    kind: h.type === 'national' ? 'national' : 'regional',
    states: h.states,
  }));
  return { checked_on: b.checked_on, provisional: b.provisional, source_url: b.source_url ?? 'https://rbi.org.in/Scripts/HolidayMatrixDisplay.aspx', holidays: holidays.filter((h) => h.date >= COVERAGE.from && h.date <= COVERAGE.to) };
}

export function marketData() {
  const m = marketHolidays();
  return {
    checked_on: m.checked_on, provisional: m.provisional,
    exchanges: Object.entries(m.exchanges).map(([name, ex]) => ({
      name, source_url: ex.source_url ?? '', muhurat: ex.muhurat ?? null,
      holidays: ex.holidays.map((h) => ({ date: h.date, name: h.name, name_hi: h.name_hi ?? h.name })),
    })),
  };
}

/** Latest checked date from the two files, used for 'last updated'. */
export function holidaysCheckedOn(): string {
  return bankData().checked_on;
}
