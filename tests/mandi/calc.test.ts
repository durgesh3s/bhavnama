import { describe, it, expect } from 'vitest';
import { cropValue } from '../../src/sections/mandi/calc/crop-value.logic';
import { cropProfit } from '../../src/sections/mandi/calc/crop-profit.logic';

describe('crop value', () => {
  const base = { qty: 10, unit: 'qtl' as const, min: 2000, modal: 2400, max: 2600 };
  it('multiplies quintals by price', () => {
    const r = cropValue(base);
    expect(r.ok && r.modal).toBe(24000);
    expect(r.ok && r.modalPerKg).toBe(24);
  });
  it('converts kg and tonne to quintals', () => {
    const kg = cropValue({ ...base, qty: 500, unit: 'kg' });
    const t = cropValue({ ...base, qty: 2, unit: 'tonne' });
    expect(kg.ok && kg.qtl).toBe(5);
    expect(t.ok && t.qtl).toBe(20);
  });
  it('rejects zero, empty and negative quantities', () => {
    expect(cropValue({ ...base, qty: 0 })).toEqual({ ok: false, error: 'qty' });
    expect(cropValue({ ...base, qty: NaN })).toEqual({ ok: false, error: 'qty' });
    expect(cropValue({ ...base, qty: -3 })).toEqual({ ok: false, error: 'qty' });
  });
  it('flags a wrong or missing price', () => {
    expect(cropValue({ ...base, modal: 0 })).toEqual({ ok: false, error: 'price' });
    expect(cropValue({ ...base, min: NaN })).toEqual({ ok: false, error: 'price' });
  });
  it('guards very large values', () => {
    expect(cropValue({ ...base, qty: 1e9, unit: 'qtl' })).toEqual({ ok: false, error: 'huge' });
  });
});

describe('crop profit per acre', () => {
  it('computes revenue, cost and profit', () => {
    const r = cropProfit({ acres: 2, yieldQtlPerAcre: 20, priceQtl: 2400, costsPerAcre: [5000, 3000] });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.revenuePerAcre).toBe(48000);
      expect(r.profitPerAcre).toBe(40000);
      expect(r.totalProfit).toBe(80000);
      expect(r.profitPct).toBeCloseTo(40000 / 8000 * 100);
    }
  });
  it('handles zero costs (no percentage)', () => {
    const r = cropProfit({ acres: 1, yieldQtlPerAcre: 10, priceQtl: 100, costsPerAcre: [] });
    expect(r.ok && r.profitPct).toBeNull();
  });
  it('rejects empty, zero and negative inputs', () => {
    expect(cropProfit({ acres: 0, yieldQtlPerAcre: 1, priceQtl: 1, costsPerAcre: [] })).toEqual({ ok: false, error: 'acres' });
    expect(cropProfit({ acres: 1, yieldQtlPerAcre: NaN, priceQtl: 1, costsPerAcre: [] })).toEqual({ ok: false, error: 'yield' });
    expect(cropProfit({ acres: 1, yieldQtlPerAcre: 1, priceQtl: 1, costsPerAcre: [-5] })).toEqual({ ok: false, error: 'cost' });
  });
  it('guards huge totals', () => {
    expect(cropProfit({ acres: 1e9, yieldQtlPerAcre: 1e6, priceQtl: 1e6, costsPerAcre: [] }).ok).toBe(false);
  });
});
