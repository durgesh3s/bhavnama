import { gold, goldHistory } from '../lib/data';
export const prerender = true;
/** Latest indicative gold and silver per gram plus recent history, for the in-browser "My gold" tracker,
 *  the price-alert worker and the share cards. Same numbers as the rate pages (src/data/gold/*.json).
 *  hist rows: [date, gold24 per g, silver per g, approx(1/0)] */
export function GET() {
  const g = gold();
  if (!g) return new Response(JSON.stringify({ ok: false }), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
  const hist = goldHistory().slice(-60).map((h) => [h.date, h.gold24_per_g, h.silver_per_g, h.approx ? 1 : 0]);
  return new Response(JSON.stringify({
    ok: true, date: g.date, updated: g.updated_at, gold24: g.gold24_per_g, silver: g.silver_per_g,
    prev: g.previous ? { date: g.previous.date, gold24: g.previous.gold24_per_g, silver: g.previous.silver_per_g } : null,
    gst: g.gst_pct, hist,
  }), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
