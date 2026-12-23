import { describe, it, expect } from 'vitest';
import * as R from '../../src/sections/gold/rates';

const day = (date: string, g: number, s = 140) => ({ date, gold24_per_g: g, silver_per_g: s });
const dec = (n: number) => Array.from({ length: n }, (_, i) => day(`2026-12-${String(i + 1).padStart(2, '0')}`, 12000 + i));

describe('cleanHistory', () => {
  it('sorts ascending, keeps the last row per date, drops bad dates and NaN values', () => {
    const out = R.cleanHistory([day('2026-12-03', 3), day('2026-12-01', 1), day('2026-12-01', 9), { date: 'bad', gold24_per_g: 1, silver_per_g: 1 }, day('2026-12-02', NaN)]);
    expect(out.map((p) => p.date)).toEqual(['2026-12-01', '2026-12-03']);
    expect(out[0].gold24_per_g).toBe(9);
  });
  it('empty array gives empty array', () => {
    expect(R.cleanHistory([])).toEqual([]);
  });
});

describe('sparkSeries and tenDayRows', () => {
  it('no chart and no table with a single day', () => {
    expect(R.sparkSeries([day('2026-12-24', 12387)], 'gold')).toEqual([]);
    expect(R.tenDayRows([day('2026-12-24', 12387)], 'gold')).toEqual([]);
  });
  it('chart appears from two points; last 30 only', () => {
    expect(R.sparkSeries(dec(2), 'gold')).toEqual([12000, 12001]);
    expect(R.sparkSeries(dec(45), 'gold')).toHaveLength(30);
  });
  it('ten-day table is newest first, at most 10 rows, with change vs the day before', () => {
    const rows = R.tenDayRows(dec(12), 'gold');
    expect(rows).toHaveLength(10);
    expect(rows[0].date).toBe('2026-12-12');
    expect(rows[0].change.dir).toBe('up');
    expect(rows[0].change.abs).toBe(1);
    expect(rows[9].change.dir).toBe('up');
    expect(rows[9].date).toBe('2026-12-03');
  });
  it('flat day shows flat, not up', () => {
    const rows = R.tenDayRows([day('2026-12-01', 100), day('2026-12-02', 100)], 'gold');
    expect(rows[0].change.dir).toBe('flat');
  });
});

describe('eligibleMonths: month pages need 10 or more days', () => {
  it('one day gives no month pages', () => {
    expect(R.eligibleMonths([day('2026-12-24', 1)])).toEqual([]);
  });
  it('9 days is not enough, 10 days is', () => {
    expect(R.eligibleMonths(dec(9))).toEqual([]);
    expect(R.eligibleMonths(dec(10))).toEqual(['2026-12']);
  });
  it('counts distinct days, not rows', () => {
    const rows = [...dec(9), day('2026-12-01', 5)];
    expect(R.eligibleMonths(rows)).toEqual([]);
  });
  it('lists only qualifying months, sorted', () => {
    const jan = Array.from({ length: 10 }, (_, i) => day(`2027-01-${String(i + 1).padStart(2, '0')}`, 1));
    expect(R.eligibleMonths([...jan, ...dec(3)])).toEqual(['2027-01']);
    expect(R.eligibleMonths([...jan, ...dec(10)])).toEqual(['2026-12', '2027-01']);
  });
});

describe('monthSummary', () => {
  it('high, low, average and day count', () => {
    const s = R.monthSummary([day('2026-12-01', 10), day('2026-12-02', 30), day('2026-11-02', 999)], '2026-12', 'gold') as any;
    expect(s.high).toBe(30);
    expect(s.low).toBe(10);
    expect(s.avg).toBe(20);
    expect(s.days).toBe(2);
    expect(s.first).toBe('2026-12-01');
    expect(s.last).toBe('2026-12-02');
  });
  it('returns null for a month with no data', () => {
    expect(R.monthSummary(dec(3), '2027-02', 'gold')).toBeNull();
  });
  it('silver uses the silver field', () => {
    const s = R.monthSummary([day('2026-12-01', 1, 50)], '2026-12', 'silver') as any;
    expect(s.high).toBe(50);
  });
});

describe('latestChange', () => {
  const latest: any = { gold24_per_g: 12387.3, silver_per_g: 143.11, previous: null };
  it('no previous reading gives na, not zero', () => {
    expect(R.latestChange(latest, 'gold').dir).toBe('na');
  });
  it('previous reading gives the difference and percent', () => {
    const c = R.latestChange({ ...latest, previous: { date: '2026-12-23', gold24_per_g: 12000, silver_per_g: 140 } }, 'gold');
    expect(c.dir).toBe('up');
    expect(c.abs).toBeCloseTo(387.3, 2);
    expect(c.pct).toBeCloseTo(3.2275, 3);
  });
});

describe('karat and grid', () => {
  it('22K is 91.6% of 24K, 18K is 75%, 14K is 58.5%', () => {
    expect(R.karatPerG(10000, 22)).toBeCloseTo(9160, 6);
    expect(R.karatPerG(10000, 18)).toBeCloseTo(7500, 6);
    expect(R.karatPerG(10000, 14)).toBeCloseTo(5850, 6);
  });
  it('tola row uses 11.6638 g', () => {
    const grid = R.rateGrid(10000);
    const tola = grid.find((r) => r.key === 'tola') as any;
    expect(tola.values[0]).toBeCloseTo(116638, 4);
  });
  it('zero rate gives zeros, never NaN', () => {
    const grid = R.rateGrid(0);
    expect(grid.every((r) => r.values.every((v) => v === 0))).toBe(true);
  });
});

describe('variant', () => {
  it('is stable for the same seed and varies across seeds', () => {
    const opts = ['a', 'b', 'c', 'd'];
    expect(R.variant('2026-12-24', opts)).toBe(R.variant('2026-12-24', opts));
    const seen = new Set(Array.from({ length: 40 }, (_, i) => R.variant('d' + i, opts)));
    expect(seen.size).toBeGreaterThan(1);
  });
});
