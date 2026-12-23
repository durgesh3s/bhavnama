import { describe, it, expect } from 'vitest';
import * as L from '../../src/sections/ipo/logic';

const H = new Set(['2026-12-25']); // Christmas 2026 (exchange holiday)
const CAPS = { retailMax: 200000, shniMin: 200000, shniMax: 1000000, bhniMin: 1000000 };
const RATES = { stcgPct: 20, ltcgPct: 12.5, exemption: 125000, holdingDays: 365 };

describe('statusOf', () => {
  const today = '2026-12-24';
  it('open on the closing day', () => expect(L.statusOf({ open: '2026-12-22', close: '2026-12-24' }, today)).toBe('open'));
  it('upcoming before open', () => expect(L.statusOf({ open: '2026-12-28', close: '2026-12-30' }, today)).toBe('upcoming'));
  it('closed awaiting listing', () => expect(L.statusOf({ open: '2026-12-21', close: '2026-12-23', listing: '2026-12-29' }, today)).toBe('closed'));
  it('listing today wins', () => expect(L.statusOf({ open: null, close: null, listing: today }, today)).toBe('listing-today'));
  it('listed after listing date', () => expect(L.statusOf({ listing: '2026-12-18' }, today)).toBe('listed'));
  it('listed when a listing price exists', () => expect(L.statusOf({ listing: '2026-12-10', listing_price: 945 }, today)).toBe('listed'));
  it('unknown with no dates', () => expect(L.statusOf({}, today)).toBe('unknown'));
  it('tab mapping', () => {
    expect(L.tabOf('listing-today')).toBe('awaiting');
    expect(L.tabOf('unknown')).toBe('awaiting');
    expect(L.tabOf('listed')).toBe('listed');
  });
});

describe('T+3 rule', () => {
  it('Sagar-style: close Thu 24 Dec -> allotment Mon 28 Dec, listing Wed 30 Dec (25 Dec holiday, weekend)', () => {
    const t = L.t3Expected('2026-12-24', H);
    expect(t).toEqual({ allotment: '2026-12-28', listing: '2026-12-30' });
  });
  it('close Wed 23 Dec -> listing Tue 29 Dec', () => {
    expect(L.t3Expected('2026-12-23', H).listing).toBe('2026-12-29');
  });
  it('year end: close 30 Dec -> allotment 31 Dec, listing 4 Jan 2027 with 1 Jan skipped only if listed', () => {
    expect(L.t3Expected('2026-12-30', new Set()).allotment).toBe('2026-12-31');
    expect(L.addWorkingDays('2026-12-30', 3, new Set())).toBe('2027-01-04');
  });
  it('zero working days returns the same day', () => expect(L.addWorkingDays('2026-12-24', 0, H)).toBe('2026-12-24'));
  it('empty / bad input leaves timeline null', () => {
    const steps = L.timeline({});
    expect(steps.every((s) => s.date === null && !s.sourced)).toBe(true);
    const bad = L.timeline({ open: 'soon' as any });
    expect(bad[0].date).toBeNull();
  });
});

describe('lots and categories', () => {
  it('lot value', () => {
    expect(L.lotValue(110, 136)).toBe(14960);
    expect(L.lotValue(0, 136)).toBeNull();
    expect(L.lotValue(110, NaN)).toBeNull();
    expect(L.lotValue(-1, 136)).toBeNull();
  });
  it('small lot: retail takes many lots, sNII starts above 2 lakh', () => {
    const rows = L.categoryRows(14960, CAPS);
    const retail = rows[0];
    expect(retail.maxLots).toBe(13); // floor(200000/14960)=13
    expect(retail.maxAmount).toBe(13 * 14960);
    const snii = rows[1];
    expect(snii.minLots).toBe(14); // first lot count above 2 lakh
    expect(snii.minAmount).toBe(14 * 14960);
    const bnii = rows[2];
    expect(bnii.minAmount! > 1000000).toBe(true);
  });
  it('lot bigger than retail cap: retail flagged overCap, one lot still shown', () => {
    const rows = L.categoryRows(250000, CAPS);
    expect(rows[0].overCap).toBe(true);
    expect(rows[0].minAmount).toBe(250000);
  });
  it('lot above sNII cap: sNII not possible', () => {
    const rows = L.categoryRows(1200000, CAPS);
    expect(rows[1].possible).toBe(false);
    expect(rows[1].minLots).toBeNull();
  });
  it('null price gives all nulls, not NaN', () => {
    const rows = L.categoryRows(null, CAPS);
    expect(rows.every((r) => r.minAmount === null && r.possible === false)).toBe(true);
  });
  it('Indian grouping helper', () => {
    expect(L.inrPlain(127450)).toBe('1,27,450');
    expect(L.inrPlain(12345678)).toBe('1,23,45,678');
    expect(L.inrPlain(-1500, 2)).toBe('-1,500.00');
    expect(L.inrPlain(0)).toBe('0');
  });
});

describe('listingGain', () => {
  it('gain on 2 lots of 110 shares, issue 129, listed 150', () => {
    const g = L.listingGain(129, 150, 2, 110)!;
    expect(g.invested).toBe(2 * 110 * 129);
    expect(g.gain).toBe(2 * 110 * 21);
    expect(g.pct).toBeCloseTo((21 / 129) * 100, 6);
  });
  it('loss and charges', () => {
    const g = L.listingGain(100, 90, 1, 10, 50)!;
    expect(g.gain).toBe(-100 - 50);
  });
  it('zero listing price is a total loss, not an error', () => {
    expect(L.listingGain(100, 0, 1, 10)!.pct).toBe(-100);
  });
  it('rejects zero lots, zero issue, negative sell, very large values still finite', () => {
    expect(L.listingGain(0, 10, 1, 10)).toBeNull();
    expect(L.listingGain(10, 10, 0, 10)).toBeNull();
    expect(L.listingGain(10, -1, 1, 10)).toBeNull();
    expect(L.listingGain(10, NaN, 1, 10)).toBeNull();
    const big = L.listingGain(1e6, 2e6, 1e6, 1e4)!;
    expect(Number.isFinite(big.gain)).toBe(true);
  });
});

describe('allotmentChance', () => {
  it('not oversubscribed means certain', () => expect(L.allotmentChance(0.8, 1)!.atLeastOne).toBe(1));
  it('10x subscribed, one application', () => {
    const r = L.allotmentChance(10, 1)!;
    expect(r.perApplication).toBeCloseTo(0.1, 9);
    expect(r.atLeastOne).toBeCloseTo(0.1, 9);
  });
  it('several applications raise the chance', () => {
    expect(L.allotmentChance(10, 3)!.atLeastOne).toBeCloseTo(1 - 0.9 ** 3, 9);
  });
  it('invalid inputs', () => {
    expect(L.allotmentChance(0, 1)).toBeNull();
    expect(L.allotmentChance(5, 0)).toBeNull();
    expect(L.allotmentChance(5, 1.5)).toBeNull();
    expect(L.allotmentChance(NaN, 1)).toBeNull();
  });
  it('very large subscription gives a tiny, finite chance', () => {
    const r = L.allotmentChance(1e6, 1)!;
    expect(r.atLeastOne).toBeGreaterThan(0);
    expect(r.atLeastOne).toBeLessThan(0.000002);
  });
});

describe('capitalGains', () => {
  it('short term: 20% on gain', () => {
    const r = L.capitalGains(100000, 150000, '2026-01-01', '2026-06-01', RATES)!;
    expect(r.term).toBe('short');
    expect(r.tax).toBe(10000);
  });
  it('long term: exemption 1.25 lakh then 12.5%', () => {
    const r = L.capitalGains(100000, 400000, '2024-01-01', '2026-06-01', RATES)!;
    expect(r.term).toBe('long');
    expect(r.exemptionUsed).toBe(125000);
    expect(r.taxable).toBe(175000);
    expect(r.tax).toBeCloseTo(21875, 6);
  });
  it('long term gain under exemption: zero tax', () => {
    expect(L.capitalGains(100000, 200000, '2024-01-01', '2026-06-01', RATES)!.tax).toBe(0);
  });
  it('loss gives zero tax and flags loss', () => {
    const r = L.capitalGains(200000, 150000, '2026-01-01', '2026-03-01', RATES)!;
    expect(r.tax).toBe(0);
    expect(r.loss).toBe(true);
  });
  it('exactly 365 days is still short term', () => {
    expect(L.capitalGains(100, 200, '2025-12-24', '2026-12-24', RATES)!.term).toBe('short');
    expect(L.capitalGains(100, 200, '2025-12-23', '2026-12-24', RATES)!.term).toBe('long');
  });
  it('invalid: zero buy, reversed dates, empty date, negative expenses', () => {
    expect(L.capitalGains(0, 100, '2026-01-01', '2026-02-01', RATES)).toBeNull();
    expect(L.capitalGains(100, 100, '2026-02-01', '2026-01-01', RATES)).toBeNull();
    expect(L.capitalGains(100, 100, '', '2026-01-01', RATES)).toBeNull();
    expect(L.capitalGains(100, 100, '2026-01-01', '2026-02-01', RATES, -5)).toBeNull();
  });
  it('expenses reduce the gain', () => {
    expect(L.capitalGains(100, 200, '2026-01-01', '2026-02-01', RATES, 50)!.gain).toBe(50);
  });
});
