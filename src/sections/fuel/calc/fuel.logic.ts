/** Pure calculation logic for the three fuel calculators. No DOM, no Preact. Tested in tests/fuel/calc.logic.test.ts. */

export type Trip = 'one-way' | 'return';
export type CalcError = 'empty' | 'range';
export type Result<T> = { ok: true; value: T } | { ok: false; error: CalcError; field: string };

const bad = (field: string, error: CalcError = 'range'): { ok: false; error: CalcError; field: string } => ({ ok: false, error, field });
/** Positive number within [min, max]; NaN or empty is 'empty', anything else out of range is 'range'. */
function num(x: number, field: string, min: number, max: number): Result<number> {
  if (!isFinite(x)) return bad(field, 'empty');
  if (x < min || x > max) return bad(field, 'range');
  return { ok: true, value: x };
}

export interface TripInput { distanceKm: number; trip: Trip; mileage: number; price: number; people: number }
export interface TripOutput { totalKm: number; fuelUnits: number; cost: number; perPerson: number }
/** Fuel trip cost. Mileage is km per litre (or km per kg for CNG). */
export function fuelTripCost(i: TripInput): Result<TripOutput> {
  const d = num(i.distanceKm, 'distance', 0.1, 20000); if (!d.ok) return d;
  const m = num(i.mileage, 'mileage', 1, 80); if (!m.ok) return m;
  const p = num(i.price, 'price', 1, 2000); if (!p.ok) return p;
  const n = num(i.people, 'people', 1, 50); if (!n.ok) return n;
  if (!Number.isInteger(n.value)) return bad('people', 'range');
  const totalKm = d.value * (i.trip === 'return' ? 2 : 1);
  const fuelUnits = totalKm / m.value;
  const cost = fuelUnits * p.value;
  return { ok: true, value: { totalKm, fuelUnits, cost, perPerson: cost / n.value } };
}

export interface VehicleInput {
  monthlyKm: number;
  petrolKmPerL: number; petrolPrice: number;
  cngKmPerKg: number; cngPrice: number;
  evKmPerKwh: number; tariff: number;
  cngExtra: number; evExtra: number;
}
export interface VehicleOutput {
  petrolMonthly: number; cngMonthly: number; evMonthly: number;
  cheapest: 'petrol' | 'cng' | 'ev';
  cngPaybackMonths: number | null; evPaybackMonths: number | null;
}
/** Monthly running cost of petrol, CNG and EV, and the months to recover each extra purchase cost. */
export function compareVehicles(i: VehicleInput): Result<VehicleOutput> {
  const km = num(i.monthlyKm, 'monthlyKm', 1, 20000); if (!km.ok) return km;
  const pm = num(i.petrolKmPerL, 'petrolKmPerL', 1, 80); if (!pm.ok) return pm;
  const pp = num(i.petrolPrice, 'petrolPrice', 1, 2000); if (!pp.ok) return pp;
  const cm = num(i.cngKmPerKg, 'cngKmPerKg', 1, 120); if (!cm.ok) return cm;
  const cp = num(i.cngPrice, 'cngPrice', 1, 2000); if (!cp.ok) return cp;
  const em = num(i.evKmPerKwh, 'evKmPerKwh', 0.5, 20); if (!em.ok) return em;
  const tr = num(i.tariff, 'tariff', 0.5, 100); if (!tr.ok) return tr;
  const ce = num(i.cngExtra, 'cngExtra', 0, 10000000); if (!ce.ok) return ce;
  const ee = num(i.evExtra, 'evExtra', 0, 10000000); if (!ee.ok) return ee;
  const petrolMonthly = (km.value / pm.value) * pp.value;
  const cngMonthly = (km.value / cm.value) * cp.value;
  const evMonthly = (km.value / em.value) * tr.value;
  const payback = (extra: number, own: number) => {
    const saving = petrolMonthly - own;
    return saving > 0 ? extra / saving : null;
  };
  const costs = { petrol: petrolMonthly, cng: cngMonthly, ev: evMonthly };
  const cheapest = (Object.keys(costs) as ('petrol' | 'cng' | 'ev')[]).reduce((a, b) => (costs[b] < costs[a] ? b : a));
  return { ok: true, value: { petrolMonthly, cngMonthly, evMonthly, cheapest, cngPaybackMonths: payback(ce.value, cngMonthly), evPaybackMonths: payback(ee.value, evMonthly) } };
}

export interface MileageInput { km: number; fuelQty: number; price: number }
export interface MileageOutput { perUnit: number; costPerKm: number; cost: number }
/** Mileage from one tank: km per litre (or per kg) and cost per km. */
export function mileage(i: MileageInput): Result<MileageOutput> {
  const k = num(i.km, 'km', 0.1, 20000); if (!k.ok) return k;
  const q = num(i.fuelQty, 'fuelQty', 0.1, 1000); if (!q.ok) return q;
  const p = num(i.price, 'price', 1, 2000); if (!p.ok) return p;
  const cost = q.value * p.value;
  return { ok: true, value: { perUnit: k.value / q.value, costPerKm: cost / k.value, cost } };
}
