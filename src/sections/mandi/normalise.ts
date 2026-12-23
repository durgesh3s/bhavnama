/** Pure normalisation helpers for mandi records. No I/O: safe to unit test under plain node. */
import { slugify } from '../../lib/format';

export interface CropAlias { slug: string; name: string }

/** Drop parenthetical variants: "Paddy(Fine/Superfine/Grade A)" -> "Paddy". Collapses spaces. */
export function stripVariant(raw: string): string {
  return String(raw ?? '').replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim();
}
/** Non-food commodities (firewood, flowers, lac, fish and generic labels). Their rows are dropped before any page is built. */
export const NON_FOOD = new Set(['wood', 'firewood', 'rose', 'tube rose', 'marigold', 'lak', 'leafy vegetable', 'buttery', 'fish', 'chicken', 'mutton', 'tobacco', 'mentha oil', 'mahua', 'jasmine', 'tube flower', 'marigold (loose)', 'copra cake', 'other green and fresh vegetables']);

/** Lookup key for the commodity alias table: stripped, lowercase. */
export const cropKey = (raw: string): string => stripVariant(raw).toLowerCase();

/** Commodity -> crop. Unknown commodities fall back to their own slug, so every record still has a crop. */
export function cropFor(raw: string, aliases: Record<string, CropAlias>): CropAlias {
  const hit = aliases[cropKey(raw)];
  if (hit) return hit;
  const name = stripVariant(raw) || 'Unknown';
  return { slug: slugify(name) || 'other', name };
}

/** Market display name: drops the APMC suffix in any form ("Azadpur APMC", "Azadpur (APMC)", "APMC Azadpur"). */
export function marketName(raw: string): string {
  return String(raw ?? '')
    .replace(/\(\s*APMC\s*\)/gi, ' ')
    .replace(/\bAPMC\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[\s,.-]+|[\s,.-]+$/g, '')
    .trim() || String(raw ?? '').trim();
}

/** Assign URL-safe slugs that are unique within one state. Input order decides suffixes, so sort first. */
export function uniqueSlugs(names: string[]): Map<string, string> {
  const out = new Map<string, string>();
  const used = new Set<string>();
  for (const n of [...new Set(names)].sort((a, b) => a.localeCompare(b))) {
    const base = slugify(n) || 'market';
    let s = base, i = 2;
    while (used.has(s)) s = `${base}-${i++}`;
    used.add(s);
    out.set(n, s);
  }
  return out;
}

/** Quintal -> kg. Agmarknet prices are INR per quintal (100 kg). */
export const perKg = (perQtl: number): number => perQtl / 100;

/** Median of finite numbers, null when empty. */
export function median(xs: number[]): number | null {
  const a = xs.filter((x) => isFinite(x)).sort((p, q) => p - q);
  if (!a.length) return null;
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
}

/** Whole-day difference between two YYYY-MM-DD dates (b - a). */
export function dayDiff(a: string, b: string): number {
  return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000);
}
