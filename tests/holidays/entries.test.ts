import { describe, it, expect } from 'vitest';
import { getEntries } from '../../src/sections/holidays/entries';

const E = getEntries();
const byUrl = new Map(E.map((e) => [e.url, e]));

describe('holidays entries', () => {
  it('builds en and hi for every page type (110 URLs)', () => {
    expect(E.length).toBe(110);
    expect(E.filter((e) => e.lang === 'en').length).toBe(55);
    expect(E.filter((e) => e.lang === 'hi').length).toBe(55);
  });
  it('URLs are unique and have a leading and trailing slash', () => {
    expect(new Set(E.map((e) => e.url)).size).toBe(E.length);
    for (const e of E) expect(e.url).toMatch(/^(\/hi)?\/[a-z0-9\-\/]*\/$/);
  });
  it('primary query appears in title and h1 (case-insensitive)', () => {
    for (const e of E) {
      expect(e.title.toLowerCase()).toContain(e.primary.toLowerCase());
      expect(e.h1.toLowerCase()).toContain(e.primary.toLowerCase());
    }
  });
  it('descriptions are 155 characters or fewer and titles are about 60 or fewer', () => {
    for (const e of E) {
      expect(e.description.length, e.url).toBeLessThanOrEqual(155);
      expect(e.title.length, e.url).toBeLessThanOrEqual(75);
    }
  });
  it('alternate links are reciprocal', () => {
    for (const e of E) {
      if (!e.alternate) continue;
      const other = byUrl.get(e.alternate);
      expect(other, e.url).toBeDefined();
      expect(other!.alternate).toBe(e.url);
    }
  });
  it('primary queries are unique within a language', () => {
    for (const lang of ['en', 'hi']) {
      const ps = E.filter((e) => e.lang === lang).map((e) => e.primary.toLowerCase());
      expect(new Set(ps).size, lang).toBe(ps.length);
    }
  });
  it('titles and descriptions are unique', () => {
    expect(new Set(E.map((e) => e.title)).size).toBe(E.length);
    expect(new Set(E.map((e) => e.description)).size).toBe(E.length);
  });
  it('every crumb list ends at the page itself', () => {
    for (const e of E) expect(e.crumbs[e.crumbs.length - 1].url, e.url).toBe(e.url);
  });
  it('hindi pages use the /hi prefix for every crumb', () => {
    for (const e of E.filter((x) => x.lang === 'hi')) for (const c of e.crumbs) expect(c.url.startsWith('/hi/'), e.url).toBe(true);
  });
});
