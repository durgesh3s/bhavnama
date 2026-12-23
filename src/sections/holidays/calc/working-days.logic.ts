/** Input validation and result for the bank working-days calculator. Pure. */
import { workingDays, daysBetween, type Holiday } from '../logic';

export const MAX_SPAN_DAYS = 3660; // about 10 years

export type CalcResult =
  | { ok: true; total: number; closed: number; working: number; listed: number; note: 'none' | 'unmapped' }
  | { ok: false; error: 'missing' | 'order' | 'too-long' | 'bad-date' };

const ISO = /^\d{4}-\d{2}-\d{2}$/;

export function calcWorkingDays(holidays: Holiday[], from: string, to: string, stateSlug: string | null): CalcResult {
  if (!from || !to) return { ok: false, error: 'missing' };
  if (!ISO.test(from) || !ISO.test(to)) return { ok: false, error: 'bad-date' };
  if (Number.isNaN(Date.parse(from + 'T00:00:00Z')) || Number.isNaN(Date.parse(to + 'T00:00:00Z'))) return { ok: false, error: 'bad-date' };
  if (new Date(from + 'T00:00:00Z').toISOString().slice(0, 10) !== from || new Date(to + 'T00:00:00Z').toISOString().slice(0, 10) !== to) return { ok: false, error: 'bad-date' };
  if (to < from) return { ok: false, error: 'order' };
  if (daysBetween(from, to) + 1 > MAX_SPAN_DAYS) return { ok: false, error: 'too-long' };
  const r = workingDays(holidays, from, to, stateSlug);
  const unmappedHere = holidays.some((h) => h.kind === 'regional' && h.states.length === 0 && h.date >= from && h.date <= to);
  return { ok: true, total: r.total, closed: r.closed, working: r.working, listed: r.listed, note: unmappedHere && stateSlug ? 'unmapped' : 'none' };
}
