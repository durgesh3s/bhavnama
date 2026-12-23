/** Fuel section data loader. Reads data/manual/fuel.json with a lenient schema (nulls allowed for every field),
 *  joins it to places.json and states.json. Pure: no .astro imports. */
import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { places, states } from '../../lib/data';

export type FuelKey = 'petrol' | 'diesel' | 'cng' | 'lpg';
export const FUEL_KEYS: FuelKey[] = ['petrol', 'diesel', 'cng', 'lpg'];

const nullableNum = z.number().nullable().optional();
const Row = z.object({
  slug: z.string(), state_slug: z.string().optional(),
  petrol: nullableNum, diesel: nullableNum, cng: nullableNum, cng_unit: z.string().nullable().optional(),
  lpg_domestic_14_2kg: nullableNum, lpg_commercial_19kg: nullableNum,
  effective_from: z.string().nullable().optional(), source_url: z.string(), source_note: z.string().nullable().optional(),
}).passthrough();
const FileSchema = z.object({ checked_on: z.string(), updated_at: z.string(), cities: z.array(Row) }).passthrough();

export interface FuelCity {
  slug: string; name: string; nameHi: string;
  stateSlug: string; stateName: string; stateNameHi: string; capitalSlug: string | null;
  isCapital: boolean; lat: number; lng: number;
  petrol: number | null; diesel: number | null; cng: number | null; cngUnit: string;
  lpgDom: number | null; lpgCom: number | null;
  effective: string | null; sourceUrl: string; sourceNote: string; stateLevel: boolean;
}
export interface FuelData { checkedOn: string; updatedAt: string; cities: FuelCity[] }

let cache: FuelData | null = null;
const STATE_LEVEL = /state-level|not city-specific/i;

export function fuelData(): FuelData {
  if (cache) return cache;
  const file = path.join(process.cwd(), 'data/manual/fuel.json');
  const raw = FileSchema.parse(JSON.parse(fs.readFileSync(file, 'utf8')));
  const pl = new Map(places().map((p) => [p.slug, p]));
  const st = new Map(states().map((s) => [s.slug, s]));
  const cities: FuelCity[] = raw.cities.map((r) => {
    const p = pl.get(r.slug);
    if (!p) throw new Error(`fuel.json city "${r.slug}" has no entry in places.json`);
    const s = st.get(p.state_slug);
    if (!s) throw new Error(`places.json state "${p.state_slug}" missing from states.json`);
    const note = r.source_note ?? '';
    return {
      slug: r.slug, name: p.name, nameHi: p.name_hi,
      stateSlug: s.slug, stateName: s.name, stateNameHi: s.name_hi, capitalSlug: s.capital_slug || null,
      isCapital: p.is_capital, lat: p.lat, lng: p.lng,
      petrol: r.petrol ?? null, diesel: r.diesel ?? null, cng: r.cng ?? null, cngUnit: r.cng_unit || 'kg',
      lpgDom: r.lpg_domestic_14_2kg ?? null, lpgCom: r.lpg_commercial_19kg ?? null,
      effective: r.effective_from ?? null, sourceUrl: r.source_url, sourceNote: note, stateLevel: STATE_LEVEL.test(note),
    };
  }).sort((a, b) => a.name.localeCompare(b.name, 'en'));
  cache = { checkedOn: raw.checked_on, updatedAt: raw.updated_at, cities };
  return cache;
}

/** Price of one fuel in one city (LPG = domestic 14.2 kg cylinder). */
export function valueOf(c: FuelCity, f: FuelKey): number | null {
  return f === 'petrol' ? c.petrol : f === 'diesel' ? c.diesel : f === 'cng' ? c.cng : c.lpgDom;
}
export function unitOf(c: FuelCity, f: FuelKey): string { return f === 'cng' ? c.cngUnit : ''; }
/** Cities that have a value for this fuel, A to Z. */
export function citiesFor(f: FuelKey): FuelCity[] { return fuelData().cities.filter((c) => valueOf(c, f) != null); }
export function cityBySlug(slug: string): FuelCity | undefined { return fuelData().cities.find((c) => c.slug === slug); }
export function capitalOf(c: FuelCity): FuelCity | undefined { return c.capitalSlug ? cityBySlug(c.capitalSlug) : undefined; }
export function stateMates(c: FuelCity, f: FuelKey): FuelCity[] {
  return citiesFor(f).filter((x) => x.stateSlug === c.stateSlug && x.slug !== c.slug && x.slug !== c.capitalSlug);
}
export function haversineKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const R = 6371, rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(bLat - aLat), dLng = rad(bLng - aLng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(aLat)) * Math.cos(rad(bLat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}
/** Nearest n cities (with a value for this fuel), excluding the city itself. */
export function nearest(c: FuelCity, f: FuelKey, n = 5): { city: FuelCity; km: number }[] {
  return citiesFor(f).filter((x) => x.slug !== c.slug)
    .map((x) => ({ city: x, km: Math.round(haversineKm(c.lat, c.lng, x.lat, x.lng)) }))
    .sort((a, b) => a.km - b.km || a.city.name.localeCompare(b.city.name, 'en')).slice(0, n);
}
/** Rank of a city among all cities with this fuel's value (1 = highest price). */
export function rankOf(c: FuelCity, f: FuelKey): { rank: number; of: number } {
  const list = citiesFor(f).slice().sort((a, b) => (valueOf(b, f) as number) - (valueOf(a, f) as number));
  return { rank: list.findIndex((x) => x.slug === c.slug) + 1, of: list.length };
}
