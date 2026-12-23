import { describe, it, expect } from 'vitest';
import { buildGoldEntries } from '../../src/sections/gold/entries';
import type { PageEntry } from '../../src/seo/types';

const latest = {
  date: '2026-12-24', updated_at: '2026-12-23T19:46:45.681+00:00', xau_usd: 3608.33, xag_usd: 41.6855, usd_inr: 92.85, usd_inr_date: '2026-12-23',
  duty_gold_pct: 15, duty_silver_pct: 15, gst_pct: 3, gold24_per_g: 12387.3, silver_per_g: 143.11, previous: null,
};
const tiers = [{ max_loan_inr: 250000, ltv_pct: 85 }, { max_loan_inr: 500000, ltv_pct: 80 }, { max_loan_inr: null, ltv_pct: 75 }];
const dec = (n: number) => Array.from({ length: n }, (_, i) => ({ date: `2026-12-${String(i + 1).padStart(2, '0')}`, gold24_per_g: 12000 + i * 10, silver_per_g: 140 + i, xau_usd: 3600, xag_usd: 41, usd_inr: 92.8 }));
const one = [{ date: '2026-12-24', gold24_per_g: 12387.3, silver_per_g: 143.11, xau_usd: 3608.33, xag_usd: 41.6855, usd_inr: 92.85 }];

const build = (over: Partial<{ latest: any; history: any[]; ltvTiers: any[] }> = {}) =>
  buildGoldEntries({ latest, history: one, ltvTiers: tiers, ...over });

const words = (s: string) => (s.replace(/<[^>]+>/g, ' ').match(/\S+/g) ?? []).length;
const strs = (v: unknown): string[] => (typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(strs) : v && typeof v === 'object' ? Object.values(v).flatMap(strs) : []);
/** Prose of a page: everything a reader reads outside tables. */
function prose(e: PageEntry): string {
  const p: any = e.props;
  if (e.type === 'gold-rate' || e.type === 'silver-rate') return [p.lede, ...(p.sentences ?? []), ...(p.sections ?? []).flatMap((s: any) => [s.t, s.b]), ...(p.faqs ?? []).flatMap((f: any) => [f.q, f.a])].join(' ');
  if (e.type.startsWith('calc-')) return [p.intro, p.example, ...(p.method ?? []), ...(p.tips ?? []), ...(p.faqs ?? []).flatMap((f: any) => [f.q, f.a])].join(' ');
  return [p.lede, p.body, p.howto, p.more, p.sum, p.trend, ...(p.faqs ?? []).flatMap((f: any) => [f.q, f.a])].join(' ');
}
const textOf = (e: PageEntry) => [e.title, e.h1, e.description, e.primary, ...e.secondary, prose(e), ...strs(e.props)].join(' ');

describe('entry set with one day of history (today)', () => {
  const all = build();
  it('builds rate, calculator pages in both languages, and no history pages', () => {
    expect(all.filter((e) => e.type === 'gold-rate' || e.type === 'silver-rate')).toHaveLength(4);
    expect(all.filter((e) => e.type.startsWith('calc-'))).toHaveLength(10);
    expect(all.filter((e) => e.type.endsWith('-history'))).toHaveLength(0);
    expect(all).toHaveLength(14);
  });
  it('every URL is unique and has a trailing slash', () => {
    const urls = all.map((e) => e.url);
    expect(new Set(urls).size).toBe(urls.length);
    for (const u of urls) expect(u.endsWith('/')).toBe(true);
  });
  it('hreflang twins point to each other', () => {
    const byUrl = new Map(all.map((e) => [e.url, e]));
    for (const e of all) {
      const twin = byUrl.get(e.alternate!);
      expect(twin, `twin of ${e.url}`).toBeDefined();
      expect(twin!.alternate).toBe(e.url);
    }
  });
  it('title and H1 contain the primary query (Hindi exact, English case-insensitive)', () => {
    for (const e of all) {
      const ok = (s: string) => (e.lang === 'hi' ? s.includes(e.primary) : s.toLowerCase().includes(e.primary.toLowerCase()));
      expect(ok(e.title), `title of ${e.url}`).toBe(true);
      expect(ok(e.h1), `h1 of ${e.url}`).toBe(true);
    }
  });
  it('title is 65 characters or fewer', () => {
    for (const e of all) expect(e.title.length, e.url).toBeLessThanOrEqual(65);
  });
  it('one owner per query per language: no primary repeats and no secondary equals another page primary', () => {
    const norm = (s: string) => s.toLowerCase().replace(/\b(today|aaj|latest|current|live)\b/g, '').replace(/\b(rate|price|bhav|daam)\b/g, 'RATE').replace(/\s+/g, ' ').trim();
    for (const lang of ['en', 'hi'] as const) {
      const owners = new Map<string, string>();
      for (const e of all.filter((x) => x.lang === lang)) {
        for (const q of [e.primary, ...e.secondary]) {
          const k = norm(q);
          if (owners.has(k) && owners.get(k) !== e.url) throw new Error(`"${q}" owned by ${owners.get(k)} and ${e.url}`);
          owners.set(k, e.url);
        }
      }
    }
  });
  it('indexable pages have at least 250 words of prose outside tables', () => {
    for (const e of all.filter((x) => x.indexable)) expect(words(prose(e)), e.url).toBeGreaterThanOrEqual(250);
  });
  it('calculators are indexable with today\'s rate, tola converter always', () => {
    for (const e of all.filter((x) => x.type.startsWith('calc-'))) expect(e.indexable, e.url).toBe(true);
  });
  it('no forbidden terms: IBJA, jeweller rate, city rate, GMP, grey market', () => {
    for (const e of all) {
      const t = textOf(e);
      expect(t, e.url).not.toMatch(/IBJA/);
      expect(t, e.url).not.toMatch(/\bjeweller'?s? rate\b/i);
      expect(t, e.url).not.toMatch(/city rate/i);
      expect(t, e.url).not.toMatch(/GMP|grey market|ग्रे मार्केट/i);
      expect(t, e.url).not.toMatch(/ज्वेलर (का|के) भाव/);
    }
  });
  it('the words "Indicative" or "संकेतात्मक" appear on every rate page', () => {
    for (const e of all.filter((x) => x.type.endsWith('-rate'))) {
      expect(textOf(e), e.url).toMatch(e.lang === 'hi' ? /संकेतात्मक/ : /indicative/i);
    }
  });
  it('no broken values in visible text, Hindi uses Latin digits', () => {
    for (const e of all) {
      const t = textOf(e);
      expect(t, e.url).not.toMatch(/undefined|NaN|\[object/);
      if (e.lang === 'hi') expect(t, e.url).not.toMatch(/[०-९]/);
    }
  });
  it('rate pages carry the 24K gram rate and the GST line from data', () => {
    const g = all.find((e) => e.url === '/gold-rate/')!;
    expect(g.title).toContain('12,387');
    expect(prose(g)).toMatch(/GST at 3%/);
    expect(prose(g)).toMatch(/31\.1035/);
  });
  it('gold rate has no change line on the first day', () => {
    const g = all.find((e) => e.url === '/gold-rate/')!;
    expect(prose(g)).toMatch(/first day with a reading|no earlier reading|पहला दिन/i);
  });
  it('gold and silver rate pages link to their calculators with anchors that equal the owner primary', () => {
    const byUrl = new Map(all.map((e) => [e.url, e]));
    for (const e of all.filter((x) => x.type.endsWith('-rate'))) {
      for (const l of (e.props as any).calcLinks as { text: string; href: string }[]) {
        const owner = byUrl.get(l.href);
        expect(owner, l.href).toBeDefined();
        expect(owner!.primary, `${e.url} -> ${l.href}`).toBe(l.text);
      }
    }
  });
});

describe('related links on calculators point at the owner page of their anchor', () => {
  const all = build();
  it('anchor text equals the target primary query', () => {
    const byUrl = new Map(all.map((e) => [e.url, e]));
    for (const e of all.filter((x) => x.type.startsWith('calc-'))) {
      for (const r of (e.props as any).related as { text: string; href: string }[]) {
        const target = byUrl.get(r.href);
        expect(target, `${e.url} -> ${r.href}`).toBeDefined();
        expect(target!.primary, `${e.url} -> ${r.href}`).toBe(r.text);
      }
    }
  });
});

describe('history pages appear only for months with 10 or more days', () => {
  it('no history pages with one day', () => {
    expect(build().some((e) => e.type.endsWith('-history'))).toBe(false);
  });
  it('9 days: still none', () => {
    expect(build({ history: dec(9) }).some((e) => e.type.endsWith('-history'))).toBe(false);
  });
  it('10 days: one gold and one silver page per language, with the right URLs', () => {
    const h = build({ history: dec(10) }).filter((e) => e.type.endsWith('-history'));
    expect(h.map((e) => e.url).sort()).toEqual(['/gold-rate/history/2026-12/', '/hi/gold-rate/history/2026-12/', '/hi/silver-rate/history/2026-12/', '/silver-rate/history/2026-12/'].sort());
    for (const e of h) {
      expect(e.indexable).toBe(true);
      expect(words(prose(e)), e.url).toBeGreaterThanOrEqual(250);
      expect((e.jsonld ?? [])[0]).toMatchObject({ '@type': 'Dataset' });
    }
  });
  it('history pages carry high, low and average from the month', () => {
    const e = build({ history: dec(10) }).find((x) => x.url === '/gold-rate/history/2026-12/')!;
    expect((e.props as any).summary.high).toBe(12090);
    expect((e.props as any).summary.low).toBe(12000);
    expect((e.props as any).rows).toHaveLength(10);
  });
  it('Hindi history primary contains the Hindi month', () => {
    const e = build({ history: dec(10) }).find((x) => x.url === '/hi/gold-rate/history/2026-12/')!;
    expect(e.primary).toBe('सोने का भाव दिसंबर 2026');
    expect(e.title).toContain('सोने का भाव दिसंबर 2026');
  });
});

describe('missing data: the main value is missing, so the page is not indexed', () => {
  const all = build({ latest: null });
  it('rate pages are noindex and carry no value', () => {
    for (const e of all.filter((x) => x.type.endsWith('-rate'))) {
      expect(e.indexable, e.url).toBe(false);
      expect((e.props as any).missing).toBe(true);
    }
  });
  it('calculators that need today\'s rate are noindex; the tola converter stays indexable', () => {
    for (const e of all.filter((x) => x.type.startsWith('calc-'))) {
      expect(e.indexable, e.url).toBe(e.type === 'calc-tola-to-gram');
    }
  });
  it('no fallback number is shown anywhere', () => {
    for (const e of all) expect(textOf(e), e.url).not.toMatch(/12,387|143\.11/);
  });
  it('no latest but history present: still no history pages would be built without a rate page value (they are data-led)', () => {
    expect(all.filter((e) => e.type.endsWith('-history'))).toHaveLength(0);
  });
});

describe('calculator prefill and worked examples come from today\'s rate', () => {
  it('gold-price example uses the 22K value from the 24K rate', () => {
    const e = build().find((x) => x.url === '/gold-price-calculator/')!;
    expect((e.props as any).example).toContain('₹1,13,468'); // 12387.3 x 0.916 x 10 = 113,467.67
  });
  it('tola example: 10 tola is 116.6380 grams', () => {
    const e = build().find((x) => x.url === '/tola-to-gram/')!;
    expect((e.props as any).example).toContain('116.6380');
  });
  it('calculator props carry the prefill rates', () => {
    const e = build().find((x) => x.url === '/gold-loan-calculator/')!;
    expect((e.props as any).rate24).toBe(12387.3);
    expect((e.props as any).tiers).toHaveLength(3);
  });
});
