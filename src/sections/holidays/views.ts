/** Map of entry.type -> Astro view component for the holidays section. */
import Hub from './views/Hub.astro';
import Month from './views/Month.astro';
import State from './views/State.astro';
import Today from './views/Today.astro';
import Market from './views/Market.astro';
import Calc from './views/Calc.astro';
import Extra from './views/Extra.astro';

export const views: Record<string, any> = {
  'holidays-hub': Hub,
  'holidays-month': Month,
  'holidays-state': State,
  'holidays-today': Today,
  'holidays-market': Market,
  'calc-working-days': Calc,
  'holidays-extra': Extra,
};
