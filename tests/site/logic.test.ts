import { describe, it, expect } from 'vitest';
import { bankStatus, ipoBuckets, nextClosure, pctChange, calcGroup, saturdayOrdinal } from '../../src/sections/site/logic';

const H = [
  { date: '2027-01-26', name: 'Republic Day', name_hi: 'गणतंत्र दिवस', type: 'national', states: ['all'] },
  { date: '2027-03-10', name: 'Idul Fitr', name_hi: null, type: 'regional', states: [] },
];

describe('bankStatus', () => {
  it('closes on Sundays (computed, not typed)', () => {
    expect(bankStatus('2026-12-27', []).reason).toBe('sunday'); // Sunday
    expect(bankStatus('2026-12-27', []).open).toBe(false);
  });
  it('closes on the 2nd and 4th Saturday, opens on the 1st, 3rd and 5th', () => {
    expect(bankStatus('2027-01-09', []).reason).toBe('second-saturday'); // 2nd Sat
    expect(bankStatus('2027-01-23', []).reason).toBe('fourth-saturday'); // 4th Sat
    expect(bankStatus('2027-01-02', []).open).toBe(true); // 1st Sat
    expect(bankStatus('2027-01-16', []).open).toBe(true); // 3rd Sat
    expect(bankStatus('2027-01-30', []).open).toBe(true); // 5th Sat
  });
  it('a national holiday closes banks and names it', () => {
    const s = bankStatus('2027-01-26', H);
    expect(s.open).toBe(false);
    expect(s.holidayName).toBe('Republic Day');
    expect(s.holidayNameHi).toBe('गणतंत्र दिवस');
    expect(s.nationalToday).toBe(true);
  });
  it('regional holidays are counted, not applied to the all-India status', () => {
    const s = bankStatus('2027-03-10', H);
    expect(s.regionalToday).toBe(1);
    expect(s.open).toBe(true);
  });
  it('an ordinary weekday is open with no holiday', () => {
    expect(bankStatus('2026-12-24', []).open).toBe(true);
  });
  it('saturdayOrdinal works for days 1-31', () => {
    expect(saturdayOrdinal('2027-01-01')).toBe(1);
    expect(saturdayOrdinal('2027-01-14')).toBe(2);
    expect(saturdayOrdinal('2027-01-28')).toBe(4);
  });
});

describe('nextClosure', () => {
  it('finds the next closed day after today', () => {
    const n = nextClosure('2026-12-24', H);
    expect(n?.date).toBe('2026-12-26'); // Saturday 26 Dec: 4th Saturday
    expect(n?.reason).toBe('fourth-saturday');
  });
});

describe('ipoBuckets', () => {
  const ipos = [
    { slug: 'a', name: 'A', segment: 'mainboard', open: '2026-12-22', close: '2026-12-24', listing: '2026-12-30' },
    { slug: 'b', name: 'B', segment: 'sme', open: '2026-12-28', close: '2026-12-30', listing: null },
    { slug: 'c', name: 'C', segment: 'mainboard', open: '2026-12-18', close: '2026-12-22', listing: '2026-12-24' },
    { slug: 'd', name: 'D', segment: 'mainboard', open: undefined, close: undefined, listing: '2026-12-10' },
  ];
  it('splits open, upcoming and listing today; missing dates are ignored', () => {
    const b = ipoBuckets(ipos, '2026-12-24');
    expect(b.open.map((i) => i.slug)).toEqual(['a']);
    expect(b.upcoming.map((i) => i.slug)).toEqual(['b']);
    expect(b.listingToday.map((i) => i.slug)).toEqual(['c']);
  });
  it('a close date is inclusive, the day after close is not open', () => {
    expect(ipoBuckets(ipos, '2026-12-25').open).toHaveLength(0);
  });
});

describe('pctChange and calcGroup', () => {
  it('returns null for missing or zero inputs, never NaN', () => {
    expect(pctChange(null, 10)).toBeNull();
    expect(pctChange(10, 0)).toBeNull();
    expect(pctChange(110, 100)).toBeCloseTo(10);
    expect(pctChange(Number.NaN, 5)).toBeNull();
  });
  it('infers calculator groups from type names, explicit props win', () => {
    expect(calcGroup('calc-gold-jewellery')).toBe('gold');
    expect(calcGroup('calc-fuel-trip')).toBe('fuel');
    expect(calcGroup('calc-ipo-lot')).toBe('ipo');
    expect(calcGroup('calc-crop-value')).toBe('mandi');
    expect(calcGroup('calc-working-days')).toBe('holidays');
    expect(calcGroup('calc-misc')).toBe('other');
    expect(calcGroup('calc-misc', 'fuel')).toBe('fuel');
  });
});
