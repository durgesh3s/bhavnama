/** Crop value: quantity x mandi price per quintal. Pure logic, unit-tested in tests/mandi. */
export type QtyUnit = 'kg' | 'qtl' | 'tonne';
export const UNIT_TO_QTL: Record<QtyUnit, number> = { kg: 0.01, qtl: 1, tonne: 10 };
export const MAX_QTL = 1_000_000; // guard against absurd entries (one million quintals)

export interface ValueInput { qty: number; unit: QtyUnit; min: number; modal: number; max: number }
export type ValueResult =
  | { ok: true; qtl: number; min: number; modal: number; max: number; minPerKg: number; modalPerKg: number; maxPerKg: number }
  | { ok: false; error: 'qty' | 'price' | 'huge' };

export function cropValue(i: ValueInput): ValueResult {
  if (!isFinite(i.qty) || i.qty <= 0) return { ok: false, error: 'qty' };
  if (!UNIT_TO_QTL[i.unit]) return { ok: false, error: 'qty' };
  const qtl = i.qty * UNIT_TO_QTL[i.unit];
  if (qtl > MAX_QTL) return { ok: false, error: 'huge' };
  for (const p of [i.min, i.modal, i.max]) if (!isFinite(p) || p <= 0) return { ok: false, error: 'price' };
  return { ok: true, qtl, min: qtl * i.min, modal: qtl * i.modal, max: qtl * i.max, minPerKg: i.min / 100, modalPerKg: i.modal / 100, maxPerKg: i.max / 100 };
}
