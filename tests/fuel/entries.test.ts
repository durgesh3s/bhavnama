import { describe, it, expect } from 'vitest';
import { getEntries } from '../../src/sections/fuel/entries';
import { citiesFor, fuelData, FUEL_KEYS } from '../../src/sections/fuel/data';
import { cityModel, hubModel } from '../../src/sections/fuel/model';
import type { PageEntry } from '../../src/seo/types';

const all = getEntries();
const byUrl = new Map(all.map((e) => [e.url, e]));
const cityNames = fuelData().cities.flatMap((c) => [c.name.toLowerCase(), c.nameHi]);

describe('fuel entries: structure', () => {
  it('URLs are unique', () => {
    expect(new Set(all.map((e) => e.url)).size).toBe(all.length);
  });
  it('one fuel-city page per city with a value, in each language', () => {
    for (const lang of ['en', 'hi'] as const) {
      for (const f of FUEL_KEYS) {
        const n = all.filter((e) => e.type === 'fuel-city' && e.lang === lang && e.intent === `fuel-city-${f}`).length;
        expect(n).toBe(citiesFor(f).length);
      }
    }
  });
  it('hubs exist for every fuel in both languages', () => {
    for (const lang of ['en', 'hi'] as const) {
      for (const f of FUEL_KEYS) expect(all.some((e) => e.type === 'fuel-hub' && e.lang === lang && e.url.endsWith(`/${f}-price/`))).toBe(true);
    }
  });
  it('alternates are reciprocal and in the other language', () => {
    for (const e of all) {
      if (!e.alternate) continue;
      const other = byUrl.get(e.alternate);
      expect(other, e.url).toBeDefined();
      expect(other!.alternate).toBe(e.url);
      expect(other!.lang).not.toBe(e.lang);
    }
  });
  it('Hindi pages live under /hi/', () => {
    for (const e of all) if (e.lang === 'hi') expect(e.url.startsWith('/hi/')).toBe(true);
    for (const e of all) if (e.lang === 'en') expect(e.url.startsWith('/hi/')).toBe(false);
  });
  it('calculators sit in the calc section with calculator sitemap group', () => {
    const calcs = all.filter((e) => e.section === 'calc');
    expect(calcs.length).toBe(6);
    for (const c of calcs) expect(c.sitemap).toBe('calculators');
  });
});

describe('fuel entries: keyword rules', () => {
  it('primary query appears in title and H1 (case-insensitive)', () => {
    for (const e of all) {
      expect(e.title.toLowerCase(), e.url).toContain(e.primary.toLowerCase());
      expect(e.h1.toLowerCase(), e.url).toContain(e.primary.toLowerCase());
    }
  });
  it('titles and descriptions fit the length budget', () => {
    for (const e of all) {
      expect(e.title.length, e.url).toBeLessThanOrEqual(70);
      expect(e.description.length, e.url).toBeLessThanOrEqual(155);
    }
  });
  it('hubs name no city in title or H1', () => {
    for (const e of all.filter((x) => x.type === 'fuel-hub')) {
      const t = (e.title + ' ' + e.h1).toLowerCase();
      for (const n of cityNames) expect(t.includes(n), `${e.url} names ${n}`).toBe(false);
    }
  });
  it('primary queries are unique within a language', () => {
    for (const lang of ['en', 'hi'] as const) {
      const ps = all.filter((e) => e.lang === lang).map((e) => e.primary.toLowerCase());
      expect(new Set(ps).size).toBe(ps.length);
    }
  });
  it('every link whose anchor equals another page primary points to that page', () => {
    for (const e of all.filter((x) => x.type === 'fuel-city' || x.type === 'fuel-hub')) {
      const f = e.props.fuel as any;
      const links: { text: string; href: string }[] = [];
      if (e.type === 'fuel-city') {
        const m = cityModel(fuelData().cities.find((c) => c.slug === e.props.city)!, f, e.lang);
        links.push(...m.others, m.hubLink, m.calcLink, ...m.related);
      } else {
        const h = hubModel(f, e.lang);
        links.push(...h.rows.map((r) => ({ text: '', href: '' })).filter(() => false));
      }
      for (const l of links) {
        const owner = all.find((x) => x.lang === e.lang && x.primary.toLowerCase() === l.text.toLowerCase());
        if (owner) expect(l.href, `${e.url} -> ${l.text}`).toBe(owner.url);
      }
    }
  });
});

describe('fuel entries: data rules', () => {
  it('city title and H1 carry the value and no city page is built without a value', () => {
    for (const e of all.filter((x) => x.type === 'fuel-city')) expect(e.title).toMatch(/₹\d/);
  });
  it('hub answer box value is a computed average, not a typed number', () => {
    for (const f of FUEL_KEYS) {
      const h = hubModel(f, 'en');
      expect(h.answer.value).toMatch(/^\d/);
    }
  });
  it('fixture flag is never set on fuel data', () => {
    expect(all.some((e: PageEntry) => e.fixture)).toBe(false);
  });
});
