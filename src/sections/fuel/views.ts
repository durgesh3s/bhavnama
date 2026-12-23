import FuelHub from './FuelHub.astro';
import FuelCity from './FuelCity.astro';
import CalcFuelCost from './CalcFuelCost.astro';
import CalcVehicles from './CalcVehicles.astro';
import CalcMileage from './CalcMileage.astro';

/** Map of entry.type -> Astro view component for the fuel section. */
export const views: Record<string, any> = {
  'fuel-hub': FuelHub,
  'fuel-city': FuelCity,
  'calc-fuel-cost': CalcFuelCost,
  'calc-petrol-vs-cng-vs-ev': CalcVehicles,
  'calc-mileage': CalcMileage,
};
