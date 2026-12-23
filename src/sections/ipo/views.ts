/** Map of entry.type -> Astro view for the ipo section and its calculators. */
import IpoHub from './components/IpoHub.astro';
import IpoCompany from './components/IpoCompany.astro';
import IpoAllot from './components/IpoAllot.astro';
import IpoWhy from './components/IpoWhy.astro';
import IpoCalcPage from './components/IpoCalcPage.astro';
export const views: Record<string, any> = {
  'ipo-hub': IpoHub,
  'ipo-company': IpoCompany,
  'ipo-allotment': IpoAllot,
  'ipo-why': IpoWhy,
  'calc-ipo-lot': IpoCalcPage,
  'calc-ipo-listing-gain': IpoCalcPage,
  'calc-ipo-allotment-chance': IpoCalcPage,
  'calc-share-cgt': IpoCalcPage,
};
