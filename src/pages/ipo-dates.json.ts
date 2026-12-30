import { ipoFile } from '../lib/data';
export const prerender = true;
/** Upcoming IPO events (open, close, allotment, listing) for the reminder page. Dates only; no GMP. */
export function GET() {
  const f = ipoFile();
  const ipos = (f?.ipos ?? []).map((i: any) => ({ slug: i.slug, name: String(i.name).replace(/ (Limited|Ltd\.?)$/i, ''), segment: i.segment, open: i.open ?? null, close: i.close ?? null, allotment: i.allotment ?? null, listing: i.listing ?? null }));
  return new Response(JSON.stringify({ ok: !!f, checked_on: f?.checked_on ?? null, ipos }), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
