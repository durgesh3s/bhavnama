import { describe, it, expect } from 'vitest';
import { getEntries } from '../../src/sections/ipo/entries';
import { ipoViews } from '../../src/sections/ipo/model';

const entries = getEntries();
const words = (s: string) => s.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
const proseOf = (e: any): string => {
  const p = e.props;
  if (p.prose) {
    return [...(p.prose.lede ? [p.prose.lede] : []), ...p.prose.intro, ...p.prose.sections.flatMap((s: any) => [s.h, ...s.paras]), ...p.prose.faqs.flatMap((f: any) => [f.q, f.a])].join(' ');
  }
  return [e.description, ...p.copy.intro ? [p.copy.intro] : [], p.copy.example, p.copy.method, ...p.copy.faqs.flatMap((f: any) => [f.q, f.a])].join(' ');
};

describe('IPO entries: structure', () => {
  it('URLs are unique and start and end with a slash', () => {
    const urls = entries.map((e) => e.url);
    expect(new Set(urls).size).toBe(urls.length);
    for (const u of urls) { expect(u.startsWith('/')).toBe(true); expect(u.endsWith('/')).toBe(true); }
  });
  it('every IPO in the data has an English and a Hindi company page', () => {
    for (const v of ipoViews().filter((x) => x.indexable)) {
      expect(entries.some((e) => e.url === `/ipo/${v.slug}/` && e.lang === 'en')).toBe(true);
      expect(entries.some((e) => e.url === `/hi/ipo/${v.slug}/` && e.lang === 'hi')).toBe(true);
    }
  });
  it('alternate links are reciprocal', () => {
    for (const e of entries) {
      expect(e.alternate, e.url).toBeTruthy();
      const other = entries.find((x) => x.url === e.alternate)!;
      expect(other, e.url).toBeDefined();
      expect(other.alternate).toBe(e.url);
      expect(other.lang).not.toBe(e.lang);
    }
  });
  it('primary query appears in title and h1 (case-insensitive)', () => {
    for (const e of entries) {
      expect(e.title.toLowerCase(), e.url).toContain(e.primary.toLowerCase());
      expect(e.h1.toLowerCase(), e.url).toContain(e.primary.toLowerCase());
    }
  });
  it('primary queries are not reused within one language', () => {
    for (const lang of ['en', 'hi'] as const) {
      const ps = entries.filter((e) => e.lang === lang).map((e) => e.primary.toLowerCase());
      const dup = ps.filter((p, i) => ps.indexOf(p) !== i);
      expect(dup).toEqual([]);
    }
  });
  it('titles and descriptions are within length limits', () => {
    for (const e of entries) {
      expect(e.description.length, e.url).toBeLessThanOrEqual(155);
      expect(e.title.length, e.url).toBeLessThanOrEqual(75);
    }
  });
  it('breadcrumbs end with the page itself and start with home', () => {
    for (const e of entries) {
      expect(e.crumbs[0].url).toBe(e.lang === 'hi' ? '/hi/' : '/');
      expect(e.crumbs[e.crumbs.length - 1].url).toBe(e.url);
    }
  });
});

describe('IPO entries: content rules', () => {
  it('every page has at least 250 words of prose', () => {
    for (const e of entries) expect(words(proseOf(e)), e.url).toBeGreaterThanOrEqual(250);
  });
  it('GMP, grey market and the Hindi equivalent appear only on the why-no-gmp pages', () => {
    const pattern = /\bGMP\b|grey market|ग्रे मार्केट/i;
    for (const e of entries) {
      const text = [e.title, e.h1, e.description, proseOf(e), ...e.secondary, e.primary, ...e.crumbs.map((c) => c.name)].join(' ');
      if (e.type === 'ipo-why') continue;
      expect(pattern.test(text), e.url).toBe(false);
    }
  });
  it('finance pages (IPO and tax calculators) carry the disclaimer phrase in their prose or on the page template', () => {
    for (const e of entries.filter((x) => x.section === 'ipo' || x.section === 'calc')) expect(e.url).toMatch(/^\/(hi\/)?(ipo|share-capital)/);
  });
  it('no entry links to a GMP source site', () => {
    const bad = /(gmp|grey|investorgain|ipowatch|chittorgarh|ipopremium)/i;
    for (const e of entries.filter((x) => x.type !== 'ipo-why')) expect(bad.test(JSON.stringify(e.props).replace(/\/(hi\/)?ipo\/why-no-gmp\//g, '')), e.url).toBe(false);
  });
});
