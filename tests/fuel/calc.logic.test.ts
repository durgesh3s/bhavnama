import { describe, it, expect } from 'vitest';
import { fuelTripCost, compareVehicles, mileage } from '../../src/sections/fuel/calc/fuel.logic';

const trip = { distanceKm: 120, trip: 'return' as const, mileage: 15, price: 100, people: 4 };
describe('fuelTripCost', () => {
  it('computes return trip cost and split', () => {
    const r = fuelTripCost(trip);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.totalKm).toBe(240);
      expect(r.value.fuelUnits).toBeCloseTo(16, 6);
      expect(r.value.cost).toBeCloseTo(1600, 6);
      expect(r.value.perPerson).toBeCloseTo(400, 6);
    }
  });
  it('one way halves the distance', () => {
    const r = fuelTripCost({ ...trip, trip: 'one-way' });
    expect(r.ok && r.value.totalKm).toBe(120);
  });
  it('empty input is reported as empty, not zero', () => {
    expect(fuelTripCost({ ...trip, distanceKm: NaN })).toEqual({ ok: false, error: 'empty', field: 'distance' });
    expect(fuelTripCost({ ...trip, mileage: NaN })).toEqual({ ok: false, error: 'empty', field: 'mileage' });
  });
  it('zero and negative values are out of range', () => {
    expect(fuelTripCost({ ...trip, distanceKm: 0 }).ok).toBe(false);
    expect(fuelTripCost({ ...trip, distanceKm: -5 }).ok).toBe(false);
    expect(fuelTripCost({ ...trip, mileage: 0 }).ok).toBe(false);
    expect(fuelTripCost({ ...trip, price: 0 }).ok).toBe(false);
  });
  it('very large values are rejected', () => {
    expect(fuelTripCost({ ...trip, distanceKm: 1e9 }).ok).toBe(false);
    expect(fuelTripCost({ ...trip, price: 1e6 }).ok).toBe(false);
    expect(fuelTripCost({ ...trip, people: 1e6 }).ok).toBe(false);
  });
  it('people must be a whole number from 1 to 50', () => {
    expect(fuelTripCost({ ...trip, people: 2.5 }).ok).toBe(false);
    expect(fuelTripCost({ ...trip, people: 0 }).ok).toBe(false);
    expect(fuelTripCost({ ...trip, people: 1 }).ok).toBe(true);
    expect(fuelTripCost({ ...trip, people: 50 }).ok).toBe(true);
  });
  it('wrong unit: CNG mileage in km/kg gives kilograms needed', () => {
    const r = fuelTripCost({ distanceKm: 100, trip: 'one-way', mileage: 20, price: 80, people: 1 });
    expect(r.ok && r.value.fuelUnits).toBe(5);
  });
});

const veh = {
  monthlyKm: 1000, petrolKmPerL: 15, petrolPrice: 100, cngKmPerKg: 20, cngPrice: 80,
  evKmPerKwh: 6, tariff: 8, cngExtra: 60000, evExtra: 300000,
};
describe('compareVehicles', () => {
  it('computes monthly costs and payback', () => {
    const r = compareVehicles(veh);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.petrolMonthly).toBeCloseTo(6666.67, 1);
    expect(r.value.cngMonthly).toBeCloseTo(4000, 6);
    expect(r.value.evMonthly).toBeCloseTo(1333.33, 1);
    expect(r.value.cheapest).toBe('ev');
    expect(r.value.cngPaybackMonths).toBeCloseTo(60000 / (6666.67 - 4000), 3);
    expect(r.value.evPaybackMonths).toBeCloseTo(300000 / (6666.67 - 1333.33), 3);
  });
  it('no saving gives null payback', () => {
    const r = compareVehicles({ ...veh, cngPrice: 500 });
    expect(r.ok && r.value.cngPaybackMonths).toBeNull();
  });
  it('zero extra cost pays back immediately', () => {
    const r = compareVehicles({ ...veh, cngExtra: 0 });
    expect(r.ok && r.value.cngPaybackMonths).toBe(0);
  });
  it('empty and out of range inputs are rejected', () => {
    expect(compareVehicles({ ...veh, tariff: NaN }).ok).toBe(false);
    expect(compareVehicles({ ...veh, monthlyKm: 0 }).ok).toBe(false);
    expect(compareVehicles({ ...veh, monthlyKm: 1e7 }).ok).toBe(false);
    expect(compareVehicles({ ...veh, cngExtra: -1 }).ok).toBe(false);
    expect(compareVehicles({ ...veh, evKmPerKwh: 0.1 }).ok).toBe(false);
  });
});

describe('mileage', () => {
  it('km per litre and cost per km', () => {
    const r = mileage({ km: 400, fuelQty: 25, price: 100 });
    expect(r.ok && r.value.perUnit).toBe(16);
    expect(r.ok && r.value.costPerKm).toBeCloseTo(6.25, 6);
  });
  it('empty, zero and huge values', () => {
    expect(mileage({ km: NaN, fuelQty: 25, price: 100 })).toEqual({ ok: false, error: 'empty', field: 'km' });
    expect(mileage({ km: 400, fuelQty: 0, price: 100 }).ok).toBe(false);
    expect(mileage({ km: 400, fuelQty: 25, price: 1e9 }).ok).toBe(false);
    expect(mileage({ km: 1e12, fuelQty: 25, price: 100 }).ok).toBe(false);
  });
});
