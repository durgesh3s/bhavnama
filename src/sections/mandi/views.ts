import MandiPage from './MandiPage.astro';
import CalcView from './CalcView.astro';

/** Map of entry.type -> Astro view for the mandi section. Calculators use CalcView with a kind prop from the entry. */
export const views: Record<string, any> = {
  'mandi-hub': MandiPage,
  'mandi-state': MandiPage,
  'mandi-market': MandiPage,
  'mandi-crop': MandiPage,
  'mandi-crop-state': MandiPage,
  'mandi-msp': MandiPage,
  'calc-crop-value': CalcView,
  'calc-crop-profit': CalcView,
};
