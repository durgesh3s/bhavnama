/** Crop profit per acre: revenue (yield x price) minus costs per acre. Pure logic, unit-tested in tests/mandi. */
export interface ProfitInput { acres: number; yieldQtlPerAcre: number; priceQtl: number; costsPerAcre: number[] }
export type ProfitResult =
  | { ok: true; revenuePerAcre: number; costPerAcre: number; profitPerAcre: number; profitPct: number | null; totalRevenue: number; totalCost: number; totalProfit: number }
  | { ok: false; error: 'acres' | 'yield' | 'price' | 'cost' | 'huge' };

const bad = (x: number) => !isFinite(x) || x < 0;
export function cropProfit(i: ProfitInput): ProfitResult {
  if (!isFinite(i.acres) || i.acres <= 0) return { ok: false, error: 'acres' };
  if (!isFinite(i.yieldQtlPerAcre) || i.yieldQtlPerAcre <= 0) return { ok: false, error: 'yield' };
  if (!isFinite(i.priceQtl) || i.priceQtl <= 0) return { ok: false, error: 'price' };
  if (i.costsPerAcre.some(bad)) return { ok: false, error: 'cost' };
  const revenuePerAcre = i.yieldQtlPerAcre * i.priceQtl;
  const costPerAcre = i.costsPerAcre.reduce((a, b) => a + b, 0);
  const profitPerAcre = revenuePerAcre - costPerAcre;
  const totalRevenue = revenuePerAcre * i.acres;
  if (!isFinite(totalRevenue) || totalRevenue > 1e12) return { ok: false, error: 'huge' };
  return { ok: true, revenuePerAcre, costPerAcre, profitPerAcre, profitPct: costPerAcre > 0 ? (profitPerAcre / costPerAcre) * 100 : null, totalRevenue, totalCost: costPerAcre * i.acres, totalProfit: profitPerAcre * i.acres };
}
