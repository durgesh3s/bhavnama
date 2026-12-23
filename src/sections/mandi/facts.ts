/** Facts computed from the mandi model for one page. Shared by entries (titles, descriptions) and views (tables, prose, FAQs). */
import type { Model, Row, MarketAgg } from './model';
import { recentRows } from './model';
import { median, perKg } from './normalise';
import type { Snapshot } from './history';
import { dayDiff } from './normalise';

export interface Ranked { name: string; slug: string; modal: number; mandi?: string; mandiKey?: string }
export interface MandiCount { mandi: string; key: string; state: string; n: number }

/** Crops and markets that count as "today" for a page (reported in the last N days). */
export const WINDOW_DAYS = 7;
export const WINDOW_CROP_STATE_DAYS = 14;

export function hubFacts(m: Model) {
  const cur = recentRows(m.rows, m.date, WINDOW_DAYS);
  const markets = new Set(cur.map((r) => r.state + '/' + r.marketSlug));
  const states = new Set(cur.map((r) => r.state));
  const crops = cropRank(m, cur);
  const top = crops[0] ?? null;
  return { markets: markets.size, states: states.size, crops: crops.length, top, topStates: top ? stateCountFor(m, top.slug) : 0, ranked: crops };
}

/** Crop list with median modal price, most reported first. */
export function cropRank(m: Model, rows: Row[]) {
  const by = new Map<string, Row[]>();
  for (const r of rows) { const a = by.get(r.crop); if (a) a.push(r); else by.set(r.crop, [r]); }
  return [...by.entries()].map(([slug, rs]) => ({ slug, name: rs[0].cropName, modal: median(rs.map((r) => r.modal)) ?? 0, n: new Set(rs.map((r) => r.state + '/' + r.marketSlug)).size, states: new Set(rs.map((r) => r.state)).size, mandis: new Set(rs.map((r) => r.state + '/' + r.marketSlug)).size }))
    .sort((a, b) => b.mandis - a.mandis || (a.slug < b.slug ? -1 : 1));
}
function stateCountFor(m: Model, crop: string) { return new Set((m.crops.get(crop)?.rows ?? []).map((r) => r.state)).size; }

export function stateFacts(m: Model, state: string) {
  const cur = recentRows(m.stateRows.get(state) ?? [], m.date, WINDOW_DAYS);
  const markets = new Set(cur.map((r) => r.marketSlug));
  const districts = new Set(cur.map((r) => r.districtSlug));
  const crops = cropRank(m, cur);
  const byMandi = new Map<string, { name: string; key: string; modal: number[] }>();
  for (const r of cur) { const k = r.marketSlug; const x = byMandi.get(k) ?? { name: r.market, key: `${state}/${k}`, modal: [] }; x.modal.push(r.modal); byMandi.set(k, x); }
  const mandiModals = [...byMandi.values()].map((x) => ({ name: x.name, key: x.key, modal: median(x.modal) ?? 0 })).sort((a, b) => b.modal - a.modal);
  const top = crops[0] ?? null;
  return { markets: markets.size, districts: districts.size, crops: crops.length, ranked: crops, top: top ? { name: top.name, modal: top.modal } : null,
    hi: mandiModals[0] ? { mandi: mandiModals[0].name, modal: mandiModals[0].modal } : null,
    lo: mandiModals.length > 1 ? { mandi: mandiModals[mandiModals.length - 1].name, modal: mandiModals[mandiModals.length - 1].modal } : null,
    multi: crops.filter((c) => c.mandis >= 2).length, cur, markets_: [...byMandi.entries()] };
}

export function marketFacts(m: Model, key: string, snaps: Snapshot[]) {
  const mk = m.markets.get(key)!;
  const cur = mk.rows.filter((r) => dayDiff(r.date, m.date) >= 0 && dayDiff(r.date, m.date) < WINDOW_DAYS);
  const crops = cropRank(m, cur);
  const top = crops[0] ? { name: crops[0].name, modal: crops[0].modal } : null;
  const near = nearestHigher(m, mk, cur);
  return { mk, crops, top, near, days: daysOfMarket(snaps, mk) };
}

/** Days this market reported, from snapshots. Current data counts as one day. */
export function daysOfMarket(snaps: Snapshot[], mk: MarketAgg): number {
  const days = new Set<string>();
  for (const s of snaps) if (s.records.some((r) => r[0] === mk.state && r[2].replace(/\s*\(?APMC\)?\s*/gi, '').trim() === mk.name)) days.add(s.date);
  return Math.max(days.size, 1);
}

/** Nearest mandi paying more for one of this market's crops: same district first, then elsewhere in the state. */
export function nearestHigher(m: Model, mk: MarketAgg, cur: Row[]) {
  const best: { mandi: string; key: string; crop: string; modal: number; diff: number; sameDistrict: boolean }[] = [];
  const seen = new Set<string>();
  const mine = cur.slice().sort((a, b) => b.modal - a.modal);
  for (const r of mine) {
    if (seen.has(r.crop)) continue;
    seen.add(r.crop);
    const cr = (m.cropStateRows.get(`${r.crop}/${mk.state}`) ?? []).filter((x) => x.marketSlug !== mk.slug && dayDiff(x.date, m.date) < WINDOW_DAYS);
    const higher = cr.filter((x) => x.modal > r.modal).sort((a, b) => (a.districtSlug === r.districtSlug ? 0 : 1) - (b.districtSlug === r.districtSlug ? 0 : 1) || b.modal - a.modal);
    const x = higher[0];
    if (x) best.push({ mandi: x.market, key: `${mk.state}/${x.marketSlug}`, crop: x.cropName, modal: x.modal, diff: x.modal - r.modal, sameDistrict: x.districtSlug === r.districtSlug });
    if (best.length >= 3) break;
  }
  return best;
}

export function cropFacts(m: Model, crop: string) {
  const c = m.crops.get(crop);
  if (!c) return null;
  const cur = recentRows(c.rows, m.date, WINDOW_DAYS);
  const byState = new Map<string, Row[]>();
  for (const r of cur) { const a = byState.get(r.state); if (a) a.push(r); else byState.set(r.state, [r]); }
  const states = [...byState.entries()].map(([st, rs]) => ({ state: st, modal: median(rs.map((r) => r.modal)) ?? 0, mandis: new Set(rs.map((r) => r.marketSlug)).size, min: Math.min(...rs.map((r) => r.min)), max: Math.max(...rs.map((r) => r.max)) }))
    .sort((a, b) => b.modal - a.modal);
  const mandis = cur.map((r) => ({ key: `${r.state}/${r.marketSlug}`, name: r.market, modal: r.modal, state: r.state }));
  const top = mandis.sort((a, b) => b.modal - a.modal)[0] ?? null;
  const low = mandis.length > 1 ? mandis[mandis.length - 1] : null;
  return { name: c.name, nameHi: c.nameHi, cur, states, median: median(cur.map((r) => r.modal)), mandiCount: new Set(cur.map((r) => r.state + '/' + r.marketSlug)).size,
    top: top ? { mandi: top.name, modal: top.modal, key: top.key } : null, low: low ? { mandi: low.name, modal: low.modal, key: low.key } : null };
}

export function cropStateFacts(m: Model, crop: string, state: string) {
  const rows = (m.cropStateRows.get(`${crop}/${state}`) ?? []).filter((r) => { const d = dayDiff(r.date, m.date); return d >= 0 && d < WINDOW_CROP_STATE_DAYS; });
  const cur = rows.filter((r) => dayDiff(r.date, m.date) < WINDOW_DAYS);
  const sorted = [...rows].sort((a, b) => b.modal - a.modal);
  return { rows: rows.sort((a, b) => b.modal - a.modal), median: median(rows.map((r) => r.modal)), mandis: new Set(rows.map((r) => r.marketSlug)).size,
    districts: new Set(rows.map((r) => r.districtSlug)).size, top: sorted[0] ? { mandi: sorted[0].market, modal: sorted[0].modal, key: `${state}/${sorted[0].marketSlug}` } : null,
    low: sorted.length > 1 ? { mandi: sorted[sorted.length - 1].market, modal: sorted[sorted.length - 1].modal, key: `${state}/${sorted[sorted.length - 1].marketSlug}` } : null, current: cur.length };
}

export { perKg };
