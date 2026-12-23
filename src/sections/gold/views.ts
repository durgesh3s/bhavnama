import RateView from './RateView.astro';
import HistoryView from './HistoryView.astro';
import CalcView from './CalcView.astro';
/** Map of entry.type -> Astro view for the gold and silver section. */
export const views: Record<string, any> = {
  'gold-rate': RateView,
  'silver-rate': RateView,
  'gold-history': HistoryView,
  'silver-history': HistoryView,
  'calc-gold-price': CalcView,
  'calc-gold-loan': CalcView,
  'calc-old-gold': CalcView,
  'calc-silver-price': CalcView,
  'calc-tola-to-gram': CalcView,
};
