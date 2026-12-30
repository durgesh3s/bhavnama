import { loadModel } from '../sections/mandi/model';
export const prerender = true;
/** Today's best-paying mandis per crop, for the "best mandi price" tool.
 *  { date, states: {slug: [name, nameHi]}, crops: [{ s: slug, n: name, h: nameHi, all: [[state, market, district, modal, min, max]...top 10], st: { state: [[market, district, modal]...top 5] } }] }
 *  Only rows reported on the latest data day are used; crops need 15 or more rows that day. Prices are INR per quintal. */
export function GET() {
  const m = loadModel();
  if (!m) return new Response(JSON.stringify({ ok: false }), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
  const states: Record<string, [string, string]> = {};
  const crops: any[] = [];
  for (const c of m.crops.values()) {
    const today = c.rows.filter((r) => r.date === m.date && r.modal > 0);
    if (today.length < 15) continue;
    // one row per market: the highest modal price reported there today
    const best = new Map<string, (typeof today)[number]>();
    for (const r of today) { const k = `${r.state}/${r.marketSlug}`; const o = best.get(k); if (!o || r.modal > o.modal) best.set(k, r); }
    const rows = [...best.values()].sort((a, b) => b.modal - a.modal);
    const st: Record<string, [string, string, number][]> = {};
    for (const r of rows) {
      (st[r.state] ??= []);
      if (st[r.state].length < 5) st[r.state].push([r.market, r.district, r.modal]);
      if (!states[r.state]) { const n = m.stateName.get(r.state); states[r.state] = [n?.name ?? r.state, n?.nameHi ?? r.state]; }
    }
    crops.push({ s: c.slug, n: c.name, h: c.nameHi, all: rows.slice(0, 10).map((r) => [r.state, r.market, r.district, r.modal, r.min, r.max]), st });
  }
  crops.sort((a, b) => a.n.localeCompare(b.n));
  return new Response(JSON.stringify({ ok: true, date: m.date, states, crops }), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
