import { describe, it, expect } from 'vitest';
import { stripVariant, cropKey, cropFor, marketName, uniqueSlugs, median, perKg, dayDiff } from '../../src/sections/mandi/normalise';
import { buildModel, type RawFile } from '../../src/sections/mandi/model';
import { applyBudget } from '../../src/sections/mandi/budget';
import { dailySeries, trendOrNull } from '../../src/sections/mandi/history';

const aliases = {
  paddy: { slug: 'paddy', name: 'Paddy (Dhan)' },
  wheat: { slug: 'wheat', name: 'Wheat' },
};

describe('commodity normalisation', () => {
  it('drops parenthetical variants', () => {
    expect(stripVariant('Paddy(Fine/Superfine/Grade A)')).toBe('Paddy');
    expect(stripVariant('  Wheat  (Dara) ')).toBe('Wheat');
  });
  it('maps variants to one crop via the alias key', () => {
    expect(cropKey('Paddy(Common)')).toBe('paddy');
    expect(cropFor('Paddy(Fine/Superfine/Grade A)', aliases).slug).toBe('paddy');
    expect(cropFor('PADDY(DHAN)(COMMON)', aliases).slug).toBe('paddy');
  });
  it('falls back to a slug for unknown commodities', () => {
    expect(cropFor('Dragon Fruit(Red)', aliases)).toEqual({ slug: 'dragon-fruit', name: 'Dragon Fruit' });
  });
});

describe('market names', () => {
  it('removes the APMC suffix in every form', () => {
    expect(marketName('Azadpur APMC')).toBe('Azadpur');
    expect(marketName('Azadpur (APMC)')).toBe('Azadpur');
    expect(marketName('APMC Azadpur')).toBe('Azadpur');
    expect(marketName('Jaipur')).toBe('Jaipur');
  });
  it('gives unique slugs within the list', () => {
    const m = uniqueSlugs(['Jaipur', 'Jaipur APMC', 'Sri Ganganagar', 'Sriganganagar']);
    const slugs = [...m.values()];
    expect(new Set(slugs).size).toBe(slugs.length);
  });
});

describe('numbers', () => {
  it('converts quintal to kg and computes median', () => {
    expect(perKg(2400)).toBe(24);
    expect(median([3, 1, 2])).toBe(2);
    expect(median([1, 2, 3, 4])).toBe(2.5);
    expect(median([])).toBeNull();
  });
  it('counts whole days', () => {
    expect(dayDiff('2026-12-20', '2026-12-24')).toBe(4);
  });
});

describe('model build (synthetic input)', () => {
  const file: RawFile = {
    fixture: true, date: '2026-12-24', source_url: 'x', updated_at: '2026-12-24T09:15:00+05:30',
    records: [
      ['bihar', 'Patna', 'Patna APMC', 'Paddy(Fine)', 'Paddy', 'A', 2000, 2200, 2100, '2026-12-24'],
      ['bihar', 'Patna', 'Patna', 'Paddy(Common)', '', 'FAQ', 1900, 2100, 2000, '2026-12-24'],
      ['bihar', 'Patna', 'Patna (APMC)', 'Wheat', '', 'FAQ', 2500, 2600, 2550, '2026-12-24'],
    ],
  };
  const m = buildModel(file, aliases, { paddy: 'धान' }, new Map());
  it('merges APMC duplicates into one market', () => {
    expect(m.markets.size).toBe(1);
    expect([...m.markets.values()][0].rows.length).toBe(3);
  });
  it('groups crops and keeps Hindi names where present', () => {
    expect(m.crops.get('paddy')!.nameHi).toBe('धान');
    expect(m.crops.get('wheat')!.nameHi).toBeNull();
    expect(m.crops.get('paddy')!.rows.length).toBe(2);
  });
});

describe('file budget', () => {
  const c = (url: string, kind: 'market' | 'crop-state', mandis: number, daysSeen: number, lang: 'en' | 'hi' = 'en') => ({ url, kind, lang, mandis, daysSeen });
  it('keeps everything under the ceiling', () => {
    const r = applyBudget([c('/a/', 'market', 0, 1), c('/b/', 'crop-state', 3, 0)], 10, 1, 100);
    expect(r.over).toBe(false);
    expect(r.kept.length).toBe(2);
  });
  it('cuts crop-state pages with the fewest mandis first', () => {
    const cands = [c('/few/', 'crop-state', 3, 0), c('/many/', 'crop-state', 50, 0), c('/mid/', 'crop-state', 9, 0)];
    const r = applyBudget(cands, 10, 1, 12);
    expect(r.kept.sort()).toEqual(['/many/', '/mid/']);
    expect(r.cut['2-crop-state-fewest-mandis']).toBe(1);
  });
  it('cuts Hindi-only markets before anything else', () => {
    const r = applyBudget([c('/hi-market/', 'market', 0, 9, 'hi'), c('/cs/', 'crop-state', 3, 0)], 5, 1, 6);
    expect(r.kept).toEqual(['/cs/']);
    expect(r.cut['1-hindi-market']).toBe(1);
  });
  it('applies the 30-day rule only when 7 days of history exist', () => {
    const cands = [c('/thin/', 'market', 0, 2)];
    expect(applyBudget(cands, 0, 1, 0).kept).toEqual(['/thin/']);
    expect(applyBudget(cands, 0, 7, 0).kept).toEqual([]);
  });
  it('counts an en+hi pair as two files', () => {
    const pair = { url: '/p/', kind: 'crop-state' as const, lang: 'en' as const, mandis: 3, daysSeen: 0, files: 2 };
    const r = applyBudget([pair, c('/q/', 'crop-state', 9, 0)], 0, 1, 2);
    expect(r.kept).toEqual(['/q/']);
    expect(r.total).toBe(1);
  });
  it('reports over when even the cuts do not fit', () => {
    const r = applyBudget([c('/x/', 'market', 0, 9)], 50, 1, 10);
    expect(r.over).toBe(true);
  });
});

describe('history series', () => {
  const snap = (date: string, modal: number) => ({ date, records: [['bihar', 'P', 'M', 'Wheat', '', '', 1, 2, modal, date] as any] });
  it('returns no trend with one day', () => {
    expect(trendOrNull(dailySeries([snap('2026-12-24', 2500)], () => true))).toBeNull();
  });
  it('returns a trend with two or more days, oldest first', () => {
    const pts = dailySeries([snap('2026-12-25', 2600), snap('2026-12-24', 2500)], () => true);
    expect(pts.map((p) => p.value)).toEqual([2500, 2600]);
    expect(trendOrNull(pts)).not.toBeNull();
  });
});
