import { describe, it, expect } from 'vitest';
import { getEntries } from '../../src/sections/fuel/entries';
import { citiesFor, fuelData, FUEL_KEYS, type FuelKey } from '../../src/sections/fuel/data';
import { cityModel, hubModel } from '../../src/sections/fuel/model';
import { calcModel } from '../../src/sections/fuel/calc/content';
import type { Lang } from '../../src/seo/types';

const strip = (s: string) => s.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const words = (s: string) => strip(s).split(' ').filter(Boolean);
/** Body prose for similarity: explanations and FAQs (tables are excluded, as the lint requires). */
function proseOf(m: { paras: string[][]; faqs: { q: string; a: string }[] }) {
  return [...m.paras.map((p) => p.join(' ')), ...m.faqs.map((f) => `${f.q} ${f.a}`)].join(' ');
}
function shingles(text: string): Set<string> {
  const w = strip(text).toLowerCase().replace(/[^\p{L}\p{M}\p{N}₹.\s]/gu, ' ').split(/\s+/).filter(Boolean);
  const out = new Set<string>();
  for (let i = 0; i + 5 <= w.length; i++) out.add(w.slice(i, i + 5).join(' '));
  return out;
}
function overlap(a: Set<string>, b: Set<string>) {
  let inter = 0; for (const x of a) if (b.has(x)) inter++;
  return { containment: inter / Math.min(a.size, b.size), jaccard: inter / (a.size + b.size - inter) };
}

const pages: { key: string; lang: Lang; fuel: FuelKey; type: 'city' | 'hub'; text: string; name: string }[] = [];
for (const lang of ['en', 'hi'] as Lang[]) {
  for (const f of FUEL_KEYS) {
    pages.push({ key: `hub-${lang}`, lang, fuel: f, type: 'hub', name: `${lang}/${f}-hub`, text: proseOf(hubModel(f, lang)) });
    for (const c of citiesFor(f)) {
      pages.push({ key: `city-${lang}`, lang, fuel: f, type: 'city', name: `${lang}/${f}/${c.slug}`, text: proseOf(cityModel(c, f, lang)) });
    }
  }
}

describe('fuel prose: length', () => {
  it('every fuel hub and city page has at least 250 words outside tables', () => {
    const short = pages.filter((p) => words(p.text).length < 250).map((p) => `${p.name}=${words(p.text).length}`);
    expect(short).toEqual([]);
  });
  it('every calculator page has at least 250 words of prose', () => {
    for (const lang of ['en', 'hi'] as Lang[]) {
      for (const kind of ['fuel-cost', 'vehicles', 'mileage'] as const) {
        const m = calcModel(kind, lang);
        const text = [m.intro, m.example, m.method, ...m.faqs.map((f) => `${f.q} ${f.a}`)].join(' ');
        expect(words(text).length, `${lang}/${kind}`).toBeGreaterThanOrEqual(250);
      }
    }
  });
});

describe('fuel prose: similarity (5-word shingles, must be under 80%)', () => {
  it('no two city pages of the same language are more than 80% similar', () => {
    const sets = new Map<string, Set<string>>();
    for (const p of pages.filter((x) => x.type === 'city')) sets.set(p.name, shingles(p.text));
    const names = [...sets.keys()];
    const bad: string[] = [];
    for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) {
      const a = names[i], b = names[j];
      if (a.split('/')[0] !== b.split('/')[0]) continue;
      const o = overlap(sets.get(a)!, sets.get(b)!);
      if (o.containment >= 0.8 || o.jaccard >= 0.8) bad.push(`${a} ~ ${b} (${o.containment.toFixed(2)}, ${o.jaccard.toFixed(2)})`);
    }
    expect(bad.slice(0, 10)).toEqual([]);
  });
  it('fuel hubs of the same language differ from each other', () => {
    for (const lang of ['en', 'hi'] as Lang[]) {
      const hubs = pages.filter((p) => p.type === 'hub' && p.lang === lang).map((p) => shingles(p.text));
      for (let i = 0; i < hubs.length; i++) for (let j = i + 1; j < hubs.length; j++) {
        const o = overlap(hubs[i], hubs[j]);
        expect(o.containment).toBeLessThan(0.8);
      }
    }
  });
  it('a city page is not a near copy of its fuel hub', () => {
    for (const p of pages.filter((x) => x.type === 'city').slice(0, 60)) {
      const hub = pages.find((h) => h.type === 'hub' && h.lang === p.lang && h.fuel === p.fuel)!;
      expect(overlap(shingles(p.text), shingles(hub.text)).containment).toBeLessThan(0.8);
    }
  });
  it('data has at least one city page with the state-level note', () => {
    expect(fuelData().cities.some((c) => c.stateLevel)).toBe(true);
  });
});
