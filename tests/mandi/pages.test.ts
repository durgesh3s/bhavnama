import { describe, it, expect, beforeAll } from 'vitest';
import { getEntries } from '../../src/sections/mandi/entries';
import { contentFor } from '../../src/sections/mandi/content';
import type { PageEntry } from '../../src/seo/types';
import { loadModel } from '../../src/sections/mandi/model';

let entries: PageEntry[] = [];
beforeAll(() => { entries = getEntries(); });

const text = (e: PageEntry) => {
  const c = contentFor(e)!;
  return [...c.prose, ...c.faqs.map((f) => f.q + ' ' + f.a)].join(' ');
};
const shingles = (t: string) => {
  const w = t.toLowerCase().replace(/[.,:;!?()"'।|]/g, ' ').split(/\s+/).filter(Boolean);
  const out = new Set<string>();
  for (let i = 0; i + 5 <= w.length; i++) out.add(w.slice(i, i + 5).join(' '));
  return out;
};

describe('mandi page entries', () => {
  it('skips cleanly when there is no mandi data', () => {
    if (loadModel()) return expect(entries.length).toBeGreaterThan(0);
    expect(entries).toEqual([]);
  });
  it('has unique URLs', () => {
    const urls = entries.map((e) => e.url);
    expect(new Set(urls).size).toBe(urls.length);
  });
  it('puts the primary query in the title and H1', () => {
    for (const e of entries) {
      expect(e.title.toLowerCase(), e.url).toContain(e.primary.toLowerCase());
      expect(e.h1.toLowerCase(), e.url).toContain(e.primary.toLowerCase());
    }
  });
  it('keeps titles and descriptions within the length guide', () => {
    for (const e of entries) {
      expect(e.description.length, e.url).toBeLessThanOrEqual(155);
      expect(e.title.length, e.url).toBeLessThanOrEqual(75);
    }
  });
  it('links en and hi twins both ways', () => {
    const byUrl = new Map(entries.map((e) => [e.url, e]));
    for (const e of entries.filter((x) => x.alternate)) {
      expect(byUrl.get(e.alternate!)?.alternate, e.url).toBe(e.url);
    }
  });
  it('gives every hi page a Devanagari primary', () => {
    for (const e of entries.filter((x) => x.lang === 'hi')) expect(/[\u0900-\u097F]/.test(e.primary), e.url).toBe(true);
  });
});

describe('mandi page content', () => {
  it('every indexable non-calculator page has at least 250 words of prose and FAQ', () => {
    for (const e of entries.filter((x) => x.indexable && !x.type.startsWith('calc'))) {
      const words = text(e).split(/\s+/).length;
      expect(words, e.url).toBeGreaterThanOrEqual(250);
    }
  // Builds the prose for every indexable page (thousands, ~70 s on a laptop), so it needs more than the 5 s default.
  }, 300_000);
  it('pages of the same type are under 80% similar (5-word shingles)', () => {
    const groups = new Map<string, PageEntry[]>();
    for (const e of entries.filter((x) => x.lang === 'en' && !x.type.startsWith('calc'))) {
      const a = groups.get(e.type) ?? [];
      a.push(e);
      groups.set(e.type, a);
    }
    for (const [type, list] of groups) {
      const sample = list.filter((_, i) => i % Math.max(1, Math.floor(list.length / 25)) === 0).slice(0, 25);
      const sh = sample.map((e) => shingles(text(e)));
      for (let i = 0; i < sh.length; i++) for (let j = i + 1; j < sh.length; j++) {
        const inter = [...sh[i]].filter((x) => sh[j].has(x)).length;
        const ratio = inter / Math.min(sh[i].size, sh[j].size);
        expect(ratio, `${type} ${sample[i].url} vs ${sample[j].url}`).toBeLessThan(0.8);
      }
    }
  });
});
