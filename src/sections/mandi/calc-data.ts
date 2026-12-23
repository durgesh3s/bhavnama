/** Prefill data for the two calculators: per crop, the all-India and per-state min/modal/max (today's mandi data). */
import { loadModel } from './model';
import { median } from './normalise';
import { recentRows } from './model';
import { WINDOW_DAYS } from './facts';
import { states as stateList } from '../../lib/data';
import { dayDiff } from './normalise';

export interface CalcCrop { s: string; n: string; h: string | null; a: [number, number, number] | null; st: Record<string, [number, number, number]> }
export interface CalcState { s: string; n: string; h: string }

export function calcData(): { date: string; crops: CalcCrop[]; states: CalcState[] } | null {
  const m = loadModel();
  if (!m) return null;
  const cur = m.rows.filter((r) => dayDiff(r.date, m.date) < WINDOW_DAYS);
  const byCrop = new Map<string, typeof cur>();
  for (const r of cur) { const a = byCrop.get(r.crop); if (a) a.push(r); else byCrop.set(r.crop, [r]); }
  const crops: CalcCrop[] = [...byCrop.entries()].map(([slug, rows]) => {
    const st: Record<string, [number, number, number]> = {};
    const byState = new Map<string, typeof rows>();
    for (const r of rows) { const a = byState.get(r.state); if (a) a.push(r); else byState.set(r.state, [r]); }
    for (const [s, rs] of byState) st[s] = [Math.round(median(rs.map((r) => r.min)) ?? 0), Math.round(median(rs.map((r) => r.modal)) ?? 0), Math.round(median(rs.map((r) => r.max)) ?? 0)];
    const all: [number, number, number] = [Math.round(median(rows.map((r) => r.min)) ?? 0), Math.round(median(rows.map((r) => r.modal)) ?? 0), Math.round(median(rows.map((r) => r.max)) ?? 0)];
    return { s: slug, n: rows[0].cropName, h: m.cropHi[slug] ?? null, a: all, st };
  }).filter((c) => c.a && c.a[1] > 0).sort((a, b) => a.n.localeCompare(b.n));
  const states = stateList().filter((s) => crops.some((c) => c.st[s.slug])).map((s) => ({ s: s.slug, n: s.name, h: s.name_hi ?? s.name }));
  void recentRows;
  return { date: m.date, crops, states };
}
