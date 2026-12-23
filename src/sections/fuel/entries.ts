import type { PageEntry, SectionModule, Lang } from '../../seo/types';
import { lp } from '../../lib/i18n';
import { FUEL_KEYS, type FuelKey, citiesFor, fuelData } from './data';
import { cityModel, hubModel, cityName } from './model';
import { FUEL } from './meta';
import { calcModel, type CalcKind } from './calc/content';

const HOME = { en: 'Home', hi: 'होम' } as const;
const hubCrumb = (f: FuelKey, lang: Lang) => ({ name: lang === 'en' ? `${FUEL[f].en} price` : `${FUEL[f].hi} का भाव`, url: lp(lang, `/${f}-price/`) });
const home = (lang: Lang) => ({ name: HOME[lang], url: lp(lang, '/') });

/** Fuel section: hubs, city pages (only where a value exists), and the three calculators. */
export function getEntries(): PageEntry[] {
  const out: PageEntry[] = [];
  const lastmod = fuelData().updatedAt;
  for (const lang of ['en', 'hi'] as Lang[]) {
    for (const f of FUEL_KEYS) {
      const h = hubModel(f, lang);
      out.push({
        url: h.url, lang, type: 'fuel-hub', section: 'fuel', primary: h.primary, secondary: h.secondary, intent: `fuel-hub-${f}`,
        alternate: h.alternate, title: h.title, h1: h.h1, description: h.description, indexable: true, lastmod, sitemap: 'fuel',
        crumbs: [home(lang), { name: hubCrumb(f, lang).name, url: h.url }], props: { fuel: f },
      });
      for (const c of citiesFor(f)) {
        const m = cityModel(c, f, lang);
        out.push({
          url: m.url, lang, type: 'fuel-city', section: 'fuel', primary: m.primary, secondary: m.secondary, intent: `fuel-city-${f}`,
          alternate: m.alternate, title: m.title, h1: m.h1, description: m.description, indexable: true, lastmod, sitemap: 'fuel',
          group: 'fuel-city', crumbs: [home(lang), hubCrumb(f, lang), { name: cityName(c, lang), url: m.url }], props: { fuel: f, city: c.slug },
        });
      }
    }
  }
  for (const lang of ['en', 'hi'] as Lang[]) {
    for (const kind of ['fuel-cost', 'vehicles', 'mileage'] as CalcKind[]) {
      const k = calcModel(kind, lang);
      out.push({
        url: k.url, lang, type: `calc-${kind === 'vehicles' ? 'petrol-vs-cng-vs-ev' : kind}`, section: 'calc', primary: k.primary, secondary: k.secondary,
        intent: `calc-${kind}`, alternate: k.alternate, title: k.title, h1: k.h1, description: k.description, indexable: true, lastmod,
        sitemap: 'calculators', crumbs: [home(lang), { name: lang === 'en' ? 'Calculators' : 'कैलकुलेटर', url: lp(lang, '/calculators/') }, { name: k.h1, url: k.url }],
        props: { kind },
      });
    }
  }
  return out;
}
export const section: SectionModule = { id: 'fuel' as any, getEntries };

