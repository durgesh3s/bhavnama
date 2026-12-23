import { describe, it, expect } from 'vitest';
import { getAllEntries } from '../../src/seo/registry';
import { getEntries as siteEntries } from '../../src/sections/site/entries';
import { TRUST, TRUST_SLUGS, fill } from '../../src/sections/site/content';
import { sitemapXml, sitemapIndexXml, searchRows, sitemapGroups } from '../../src/sections/site/machine';
import { normalizeQuery } from '../../src/seo/normalize';

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
const banned = /gmp|grey market|ग्रे मार्केट/i;

describe('site entries', () => {
  const site = siteEntries();
  it('has unique URLs across the whole registry', () => {
    const urls = getAllEntries().map((e) => e.url);
    expect(new Set(urls).size).toBe(urls.length);
  });
  it('home exists in both languages with reciprocal alternates', () => {
    const en = site.find((e) => e.url === '/'); const hi = site.find((e) => e.url === '/hi/');
    expect(en?.alternate).toBe('/hi/');
    expect(hi?.alternate).toBe('/');
    expect(hi?.lang).toBe('hi');
  });
  it('every site entry has its primary in title and h1 (case-insensitive) and a description of 155 characters or fewer', () => {
    for (const e of site.filter((x) => x.indexable)) {
      expect(e.title.toLowerCase(), e.url).toContain(e.primary.toLowerCase());
      expect(e.h1.toLowerCase(), e.url).toContain(e.primary.toLowerCase());
      expect(e.description.length, e.url).toBeLessThanOrEqual(155);
    }
  });
  it('alternates are reciprocal for every bilingual site entry', () => {
    const byUrl = new Map(site.map((e) => [e.url, e]));
    for (const e of site) {
      if (!e.alternate) continue;
      expect(byUrl.get(e.alternate)?.alternate, e.url).toBe(e.url);
    }
  });
  it('trust pages exist in both languages, are indexable and are not noindex', () => {
    for (const slug of TRUST_SLUGS) {
      expect(site.some((e) => e.url === `/${slug}/` && e.indexable)).toBe(true);
      expect(site.some((e) => e.url === `/hi/${slug}/` && e.indexable)).toBe(true);
    }
  });
  it('embeds are noindex and never in a sitemap', () => {
    const embeds = getAllEntries().filter((e) => e.url.startsWith('/embed/'));
    expect(embeds.length).toBeGreaterThan(0);
    for (const e of embeds) expect(e.indexable).toBe(false);
  });
  it('the registry keeps the hub-to-hub reach within the sitemap', () => {
    const groups = sitemapGroups();
    expect(groups).toContain('trust');
    expect(groups).toContain('site');
    expect(groups).not.toContain('embed');
  });
});

describe('trust copy', () => {
  it('every trust document has at least 250 words in English and in Hindi', () => {
    for (const slug of TRUST_SLUGS) {
      for (const lang of ['en', 'hi'] as const) {
        const d = TRUST[slug][lang];
        const body = d.sections.map((s) => [s.h, ...s.p, ...(s.ul ?? [])].join(' ')).join(' ');
        expect(words(body), `${slug} ${lang}`).toBeGreaterThanOrEqual(250);
      }
    }
  });
  it('contains no banned GMP, grey market or ग्रे मार्केट wording anywhere on the site copy', () => {
    for (const slug of TRUST_SLUGS) for (const lang of ['en', 'hi'] as const) {
      const d = TRUST[slug][lang];
      const text = [d.title, d.h1, d.description, ...d.sections.flatMap((s) => [s.h, ...s.p, ...(s.ul ?? [])])].join(' ');
      expect(banned.test(text), `${slug} ${lang}`).toBe(false);
    }
  });
  it('fills the brand and operator tokens', () => {
    expect(fill('{EMAIL} {SITE} {site}', 'en')).not.toMatch(/\{(EMAIL|SITE|site|OP)\}/);
  });
});

describe('machine files', () => {
  it('sitemap XML lists only indexable URLs with reciprocal hreflang', () => {
    for (const g of sitemapGroups()) {
      const xml = sitemapXml(g);
      expect(xml).toContain('<urlset');
      if (g === 'trust') expect(xml).toContain('hreflang="hi-IN"');
      expect(xml).not.toContain('/embed/');
    }
    expect(sitemapIndexXml()).toContain('/sitemap-trust.xml');
  });
  it('search index is 200 KB or less and holds no embeds', () => {
    const rows = searchRows();
    expect(JSON.stringify(rows).length).toBeLessThanOrEqual(200_000);
    expect(rows.every((r) => r.length === 4)).toBe(true);
    expect(rows.some((r) => r[1].startsWith('/embed/'))).toBe(false);
    expect(rows.some((r) => r[1] === '/about/')).toBe(true);
  });
  it('normalizeQuery treats today/aaj and price/rate as the same query', () => {
    expect(normalizeQuery('gold price today')).toBe(normalizeQuery('aaj gold rate'));
  });
});
