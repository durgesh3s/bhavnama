/** Pure helpers for machine-readable files (sitemaps, search index). No .astro imports. */
import type { PageEntry } from '../../seo/types';
import { getAllEntries } from '../../seo/registry';
import { SITE_URL, absUrl } from '../../config';
import { SEARCH_KIND_PRIORITY } from './logic';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const depth = (u: string) => u.replace(/^\/hi/, '').split('/').filter(Boolean).length;

/** Indexable entries (noindex entries never reach a sitemap). */
export const indexable = (): PageEntry[] => getAllEntries().filter((e) => e.indexable);

/** Sitemap group names in use, e.g. 'site', 'trust', 'fuel'. */
export function sitemapGroups(): string[] {
  return [...new Set(indexable().map((e) => e.sitemap))].sort();
}

/** lastmod of a group: the latest data change among its entries. */
export function groupLastmod(group: string): string {
  const times = indexable().filter((e) => e.sitemap === group).map((e) => e.lastmod).sort();
  return times[times.length - 1] ?? new Date(0).toISOString();
}

/** One <url> block with reciprocal hreflang (en-IN, hi-IN, x-default = English). Max 50,000 URLs per file. */
export function sitemapXml(group: string): string {
  const rows = indexable().filter((e) => e.sitemap === group).sort((a, b) => a.url.localeCompare(b.url)).slice(0, 50000);
  const urls = rows.map((e) => {
    const en = e.lang === 'en' ? e.url : e.alternate;
    const hi = e.lang === 'hi' ? e.url : e.alternate;
    const links: string[] = [];
    if (en && hi) {
      links.push(`<xhtml:link rel="alternate" hreflang="en-IN" href="${esc(absUrl(en))}"/>`);
      links.push(`<xhtml:link rel="alternate" hreflang="hi-IN" href="${esc(absUrl(hi))}"/>`);
      links.push(`<xhtml:link rel="alternate" hreflang="x-default" href="${esc(absUrl(en))}"/>`);
    }
    return `  <url>\n    <loc>${esc(absUrl(e.url))}</loc>\n    <lastmod>${esc(e.lastmod)}</lastmod>\n${links.map((l) => `    ${l}\n`).join('')}  </url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`;
}

export function sitemapIndexXml(): string {
  const items = sitemapGroups().map((g) => `  <sitemap>\n    <loc>${esc(`${SITE_URL}/sitemap-${g}.xml`)}</loc>\n    <lastmod>${esc(groupLastmod(g))}</lastmod>\n  </sitemap>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items.join('\n')}\n</sitemapindex>\n`;
}

export type SearchRow = [string, string, string, string];
/** Kind label for a search row. Hubs are one path segment deep; everything else uses its type family. */
export function searchKind(e: PageEntry): string {
  if (e.type.startsWith('calc-')) return 'calc';
  if (e.type.startsWith('trust-')) return 'trust';
  if (depth(e.url) <= 1 && e.type !== 'home') return 'hub';
  if (/ipo-company|ipo-detail/.test(e.type)) return 'ipo-company';
  if (/state/.test(e.type)) return 'state';
  if (/crop-state/.test(e.type)) return 'crop-state';
  if (/crop/.test(e.type)) return 'crop';
  if (/mandi/.test(e.type)) return 'mandi';
  if (/fuel-city/.test(e.type)) return 'fuel-city';
  return 'other';
}

/**
 * Compact search index: [title, url, kind, lang]. Cities are petrol pages only. Rows are added in priority
 * order until the byte budget is reached, so low-value rows are the ones dropped.
 */
export function searchRows(budgetBytes = 190_000): SearchRow[] {
  const cands = indexable()
    .filter((e) => !e.type.startsWith('embed-'))
    .filter((e) => e.type !== 'fuel-city' || /\/(hi\/)?petrol-price\//.test(e.url))
    .map((e) => ({ e, kind: searchKind(e) }))
    .sort((a, b) => (SEARCH_KIND_PRIORITY[a.kind] ?? 9) - (SEARCH_KIND_PRIORITY[b.kind] ?? 9) || a.e.url.localeCompare(b.e.url));
  const out: SearchRow[] = [];
  let bytes = 2; // []
  for (const { e, kind } of cands) {
    const row: SearchRow = [e.title.slice(0, 90), e.url, kind, e.lang];
    const size = JSON.stringify(row).length + 1;
    if (bytes + size > budgetBytes) break;
    out.push(row);
    bytes += size;
  }
  return out;
}
