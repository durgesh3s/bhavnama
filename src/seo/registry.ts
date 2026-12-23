import type { PageEntry } from './types';
import { sections } from '../sections';
import { SITE_MODE } from '../config';

let cache: PageEntry[] | null = null;
/** Every page that will be built. Fixture-only pages are dropped in production mode. */
export function getAllEntries(): PageEntry[] {
  if (cache) return cache;
  const all = sections.flatMap((s) => s.getEntries());
  const seen = new Set<string>();
  cache = all.filter((e) => (SITE_MODE === 'production' ? !e.fixture : true)).filter((e) => { if (seen.has(e.url)) throw new Error('Duplicate URL in registry: ' + e.url); seen.add(e.url); return true; });
  return cache;
}
export const entryByUrl = (url: string) => getAllEntries().find((e) => e.url === url);
const idx = new Map<string, PageEntry>();
export function lookup(url: string): PageEntry | undefined { if (!idx.size) for (const e of getAllEntries()) idx.set(e.url, e); return idx.get(url); }

/** The keyword map: one row per URL (derived, so pages and map cannot drift). */
export function keywordMap() {
  return getAllEntries().map((e) => ({ url: e.url, lang: e.lang, primary: e.primary, secondary: e.secondary, intent: e.intent, alternate: e.alternate, indexable: e.indexable, type: e.type }));
}

/** True when a page will be built (use for nav/footer/home links so production never links to dropped fixture pages). */
export const hasPage = (url: string): boolean => !!lookup(url);
