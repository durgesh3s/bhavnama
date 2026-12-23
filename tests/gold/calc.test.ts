import { describe, it, expect } from 'vitest';
import * as C from '../../src/sections/gold/calc';

const TIERS: C.LtvTier[] = [
  { max_loan_inr: 250000, ltv_pct: 85 },
  { max_loan_inr: 500000, ltv_pct: 80 },
  { max_loan_inr: null, ltv_pct: 75 },
];
const approx = (a: number, b: number, eps = 0.01) => expect(Math.abs(a - b)).toBeLessThanOrEqual(eps);

describe('parseNum', () => {
  it('returns null for blank, NaN for text, and reads Indian grouping', () => {
    expect(C.parseNum('')).toBeNull();
    expect(C.parseNum(null)).toBeNull();
    expect(C.parseNum(undefined)).toBeNull();
    expect(Number.isNaN(C.parseNum('abc') as number)).toBe(true);
    expect(C.parseNum('1,27,450')).toBe(127450);
    expect(C.parseNum('₹ 12 387.5')).toBe(12387.5);
    expect(C.parseNum(0)).toBe(0);
  });
});

describe('weightToGrams', () => {
  it('converts tola, sovereign, oz and kg', () => {
    approx((C.weightToGrams(1, 'tola') as any).value, 11.6638, 1e-9);
    approx((C.weightToGrams(1, 'sovereign') as any).value, 8, 1e-9);
    approx((C.weightToGrams(1, 'oz') as any).value, 31.1035, 1e-9);
    approx((C.weightToGrams(2, 'kg') as any).value, 2000, 1e-9);
  });
  it('rejects empty, zero, negative, non-finite and huge weights', () => {
    expect(C.weightToGrams(null, 'g')).toEqual({ ok: false, reason: 'empty' });
    expect(C.weightToGrams(0, 'g')).toEqual({ ok: false, reason: 'zero' });
    expect(C.weightToGrams(-1, 'g')).toEqual({ ok: false, reason: 'invalid' });
    expect(C.weightToGrams(Infinity, 'g')).toEqual({ ok: false, reason: 'invalid' });
    expect(C.weightToGrams(NaN, 'g')).toEqual({ ok: false, reason: 'invalid' });
    expect(C.weightToGrams(1e9, 'g')).toEqual({ ok: false, reason: 'too_large' });
  });
  it('wrong unit: a tola typed as grams is 11.66 times smaller, not an error', () => {
    const g = C.weightToGrams(10, 'g') as any;
    const t = C.weightToGrams(10, 'tola') as any;
    approx(t.value / g.value, 11.6638, 1e-9);
  });
});

describe('jewelleryCost', () => {
  const base = { weight: 10, unit: 'g' as const, ratePerG24: 12000, karat: 24, makingMode: 'pct' as const, making: null, wastage: null, gstPct: 3 };
  it('24K with no making: total is metal plus 3% GST', () => {
    const r = C.jewelleryCost(base) as any;
    expect(r.ok).toBe(true);
    approx(r.value.metal, 120000);
    approx(r.value.gst, 3600);
    approx(r.value.total, 123600);
  });
  it('22K uses purity 0.916', () => {
    const r = C.jewelleryCost({ ...base, karat: 22 }) as any;
    approx(r.value.metal, 120000 * 0.916);
  });
  it('making as percent applies to metal plus wastage', () => {
    const r = C.jewelleryCost({ ...base, making: 10, wastage: 5 }) as any;
    approx(r.value.wastage, 6000);
    approx(r.value.making, (120000 + 6000) * 0.1);
  });
  it('making per gram multiplies by grams, not by metal value', () => {
    const r = C.jewelleryCost({ ...base, makingMode: 'per_g', making: 500 }) as any;
    approx(r.value.making, 5000);
  });
  it('zero making and zero wastage add nothing', () => {
    const r = C.jewelleryCost({ ...base, making: 0, wastage: 0 }) as any;
    approx(r.value.total, 123600);
  });
  it('blank making and wastage count as zero', () => {
    const r = C.jewelleryCost({ ...base, making: null, wastage: null }) as any;
    expect(r.value.making).toBe(0);
    expect(r.value.wastage).toBe(0);
  });
  it('rejects a percentage above 100 and an unknown karat', () => {
    expect(C.jewelleryCost({ ...base, making: 150 })).toEqual({ ok: false, reason: 'out_of_range' });
    expect(C.jewelleryCost({ ...base, karat: 9 })).toEqual({ ok: false, reason: 'invalid' });
  });
  it('empty or zero rate is rejected, never priced at zero', () => {
    expect(C.jewelleryCost({ ...base, ratePerG24: null })).toEqual({ ok: false, reason: 'empty' });
    expect(C.jewelleryCost({ ...base, ratePerG24: 0 })).toEqual({ ok: false, reason: 'invalid' });
  });
  it('huge weight within limit stays finite', () => {
    const r = C.jewelleryCost({ ...base, weight: 9_000_000 }) as any;
    expect(r.ok).toBe(true);
    expect(Number.isFinite(r.value.total)).toBe(true);
  });
});

describe('silverCost', () => {
  it('per kg total with GST', () => {
    const r = C.silverCost({ weight: 1, unit: 'kg', ratePerG: 143, makingMode: 'per_g', making: 0, gstPct: 3 }) as any;
    approx(r.value.metal, 143000);
    approx(r.value.total, 143000 * 1.03);
  });
  it('empty weight and zero weight are not silently priced', () => {
    expect(C.silverCost({ weight: null, unit: 'g', ratePerG: 143, makingMode: 'pct', making: null, gstPct: 3 })).toEqual({ ok: false, reason: 'empty' });
    expect(C.silverCost({ weight: 0, unit: 'g', ratePerG: 143, makingMode: 'pct', making: null, gstPct: 3 })).toEqual({ ok: false, reason: 'zero' });
  });
});

describe('oldGoldValue', () => {
  it('18K 20 g at 12000 with 5% deduction', () => {
    const r = C.oldGoldValue({ weight: 20, unit: 'g', ratePerG24: 12000, karat: 18, deductionPct: 5 }) as any;
    approx(r.value.pureGrams, 15 * 0.95);
    approx(r.value.value, 15 * 0.95 * 12000);
  });
  it('100% deduction gives zero value; blank deduction gives full value', () => {
    expect((C.oldGoldValue({ weight: 5, unit: 'g', ratePerG24: 12000, karat: 24, deductionPct: 100 }) as any).value.value).toBe(0);
    approx((C.oldGoldValue({ weight: 5, unit: 'g', ratePerG24: 12000, karat: 24, deductionPct: null }) as any).value.value, 60000);
  });
  it('rejects empty weight and deduction above 100', () => {
    expect(C.oldGoldValue({ weight: null, unit: 'g', ratePerG24: 1, karat: 24, deductionPct: 0 })).toEqual({ ok: false, reason: 'empty' });
    expect(C.oldGoldValue({ weight: 1, unit: 'g', ratePerG24: 1, karat: 24, deductionPct: 101 })).toEqual({ ok: false, reason: 'out_of_range' });
  });
});

describe('eligibleLoan: RBI LTV tiers', () => {
  it('collateral of exactly 2.5 lakh at 85% gives a loan of exactly 2.125 lakh', () => {
    const r = C.eligibleLoan(250000, TIERS) as any;
    approx(r.value.eligible, 212500);
    expect(r.value.ltvPct).toBe(85);
  });
  it('collateral at the 2.5 lakh loan ceiling (294,118) is capped at 2.5 lakh', () => {
    const r = C.eligibleLoan(294200, TIERS) as any;
    approx(r.value.eligible, 250000);
    expect(r.value.ltvPct).toBe(85);
  });
  it('a loan just above the 2.5 lakh edge uses the 80% tier and does not fall below 2.35 lakh', () => {
    const r = C.eligibleLoan(296000, TIERS) as any;
    approx(r.value.eligible, 250000);
  });
  it('collateral of 6.25 lakh: 80% tier at its 5 lakh ceiling', () => {
    const r = C.eligibleLoan(625000, TIERS) as any;
    approx(r.value.eligible, 500000);
    expect(r.value.ltvPct).toBe(80);
  });
  it('large collateral falls to the 75% tier', () => {
    const r = C.eligibleLoan(1000000, TIERS) as any;
    approx(r.value.eligible, 750000);
    expect(r.value.ltvPct).toBe(75);
  });
  it('eligible amount never decreases as collateral grows', () => {
    let prev = -1;
    for (let c = 0; c <= 2_000_000; c += 7919) {
      const e = (C.eligibleLoan(c, TIERS) as any).value.eligible;
      expect(e).toBeGreaterThanOrEqual(prev);
      prev = e;
    }
  });
  it('zero collateral gives zero eligible; empty tiers are rejected', () => {
    expect((C.eligibleLoan(0, TIERS) as any).value.eligible).toBe(0);
    expect(C.eligibleLoan(100, [])).toEqual({ ok: false, reason: 'no_tiers' });
  });
  it('rejects an LTV above 100 in the table', () => {
    expect(C.eligibleLoan(100, [{ max_loan_inr: null, ltv_pct: 120 }])).toEqual({ ok: false, reason: 'invalid' });
  });
});

describe('goldLoan', () => {
  const base = { weight: 50, unit: 'g' as const, ratePerG24: 12000, karat: 22, tiers: TIERS, annualRatePct: 10, tenureMonths: 12, repayment: 'emi' as const, requested: null };
  it('collateral and eligible amount for 50 g of 22K at 12000', () => {
    const r = C.goldLoan(base) as any;
    approx(r.value.collateral, 50 * 0.916 * 12000);
    expect(r.value.capped).toBe(false);
    approx(r.value.principal, r.value.eligible, 1);
  });
  it('EMI matches the reducing-balance formula', () => {
    const r = C.goldLoan({ ...base, requested: 100000 }) as any;
    const i = 0.10 / 12, n = 12, P = 100000;
    const emi = (P * i * Math.pow(1 + i, n)) / (Math.pow(1 + i, n) - 1);
    approx(r.value.emi, emi, 1e-6);
    approx(r.value.totalInterest, emi * n - P, 0.01);
  });
  it('0% interest gives EMI = principal / months', () => {
    const r = C.goldLoan({ ...base, annualRatePct: 0, requested: 120000, tenureMonths: 12 }) as any;
    approx(r.value.emi, 10000, 1e-9);
    expect(r.value.totalInterest).toBeCloseTo(0, 6);
  });
  it('bullet repayment: simple interest for the tenure, paid at the end', () => {
    const r = C.goldLoan({ ...base, repayment: 'bullet', requested: 100000, tenureMonths: 24 }) as any;
    approx(r.value.totalInterest, 100000 * 0.10 * 2, 1e-6);
    expect(r.value.emi).toBeNull();
  });
  it('interest-only: monthly interest, principal back at the end', () => {
    const r = C.goldLoan({ ...base, repayment: 'interest', requested: 100000, tenureMonths: 12 }) as any;
    approx(r.value.monthlyInterest, 100000 * 0.10 / 12, 1e-9);
    approx(r.value.totalPayable, 100000 + 100000 * 0.10, 1e-6);
  });
  it('requested amount above eligible is capped and flagged', () => {
    const r = C.goldLoan({ ...base, requested: 10_000_000 }) as any;
    expect(r.value.capped).toBe(true);
    approx(r.value.principal, r.value.eligible, 1);
  });
  it('tenure must be a whole number of months from 1 to 360', () => {
    expect(C.goldLoan({ ...base, tenureMonths: 0 })).toEqual({ ok: false, reason: 'out_of_range' });
    expect(C.goldLoan({ ...base, tenureMonths: 12.5 })).toEqual({ ok: false, reason: 'out_of_range' });
    expect(C.goldLoan({ ...base, tenureMonths: 361 })).toEqual({ ok: false, reason: 'out_of_range' });
    expect(C.goldLoan({ ...base, tenureMonths: null })).toEqual({ ok: false, reason: 'empty' });
  });
  it('interest rate must be between 0 and 100', () => {
    expect(C.goldLoan({ ...base, annualRatePct: -1 })).toEqual({ ok: false, reason: 'out_of_range' });
    expect(C.goldLoan({ ...base, annualRatePct: 101 })).toEqual({ ok: false, reason: 'out_of_range' });
  });
  it('zero weight and empty tiers are rejected; a tiny collateral gives zero and is rejected', () => {
    expect(C.goldLoan({ ...base, weight: 0 })).toEqual({ ok: false, reason: 'zero' });
    expect(C.goldLoan({ ...base, tiers: [] })).toEqual({ ok: false, reason: 'no_tiers' });
    expect(C.goldLoan({ ...base, weight: 0.0001 })).toEqual({ ok: false, reason: 'zero' });
  });
  it('huge loan stays finite', () => {
    const r = C.goldLoan({ ...base, weight: 1_000_000, annualRatePct: 18, tenureMonths: 360 }) as any;
    expect(Number.isFinite(r.value.emi)).toBe(true);
    expect(r.value.totalPayable).toBeGreaterThan(r.value.principal);
  });
});

describe('convertWeight', () => {
  it('10 tola is 116.638 g and about 14.58 sovereigns', () => {
    const r = C.convertWeight(10, 'tola') as any;
    approx(r.value.g, 116.638, 1e-9);
    approx(r.value.sovereign, 14.57975, 1e-9);
  });
  it('zero gives zero everywhere; negative and empty are rejected', () => {
    const r = C.convertWeight(0, 'oz') as any;
    expect(r.value).toEqual({ g: 0, tola: 0, sovereign: 0, oz: 0, kg: 0 });
    expect(C.convertWeight(-2, 'g')).toEqual({ ok: false, reason: 'invalid' });
    expect(C.convertWeight(null, 'g')).toEqual({ ok: false, reason: 'empty' });
  });
  it('huge value is rejected', () => {
    expect(C.convertWeight(1e8, 'kg')).toEqual({ ok: false, reason: 'too_large' });
  });
});
