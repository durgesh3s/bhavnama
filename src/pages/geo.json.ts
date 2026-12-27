import { fuelData } from '../sections/fuel/data';
import { hasPage } from '../seo/registry';
export const prerender = true;
/** Compact city list for the in-browser "near you" bar. Coordinates are matched in the visitor's browser only.
 *  Row: slug, name, nameHi, lat, lng, stateSlug, stateName, stateNameHi, petrol, diesel, cng, cngUnit, flags
 *  flags: 1 = petrol city page, 2 = mandi state page, 4 = bank holiday state page */
export function GET() {
  const d = fuelData();
  const rows = d.cities.map((c) => [
    c.slug, c.name, c.nameHi, c.lat, c.lng, c.stateSlug, c.stateName, c.stateNameHi, c.petrol, c.diesel, c.cng, c.cngUnit,
    (hasPage(`/petrol-price/${c.slug}/`) ? 1 : 0) | (hasPage(`/mandi-bhav/${c.stateSlug}/`) ? 2 : 0) | (hasPage(`/bank-holidays/${c.stateSlug}/`) ? 4 : 0),
  ]);
  return new Response(JSON.stringify({ updated: d.updatedAt, rows }), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
