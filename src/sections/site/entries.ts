import type { PageEntry, SectionModule } from '../../seo/types';
import { SITE_NAME, SITE_NAME_HI } from '../../config';
import { gold, ipoFile } from '../../lib/data';

/** Site-level pages: home, trust, utility, calculator hub. Owned by the p2-site builder. */
export function getEntries(): PageEntry[] {
  const g = gold();
  const lastmod = g?.updated_at ?? new Date().toISOString();
  return [
    { url: '/', lang: 'en', type: 'home', section: 'home', primary: SITE_NAME.toLowerCase(), secondary: ['aaj ka bhav'], intent: 'brand', alternate: '/hi/',
      title: `${SITE_NAME}: Petrol, Gold, IPO, Mandi Rates Today`, h1: `${SITE_NAME}: today's prices and dates for India`, description: 'Petrol and diesel price by city, indicative gold and silver rate, IPO dates, mandi bhav and bank holidays, updated daily.',
      indexable: true, lastmod, sitemap: 'site', crumbs: [{ name: 'Home', url: '/' }], props: {} },
    { url: '/hi/', lang: 'hi', type: 'home', section: 'home', primary: SITE_NAME_HI, secondary: ['आज का भाव'], intent: 'brand', alternate: '/',
      title: `${SITE_NAME_HI}: पेट्रोल, सोना, आईपीओ, मंडी भाव`, h1: `${SITE_NAME_HI}: भारत के आज के भाव और तारीखें`, description: 'शहर के हिसाब से पेट्रोल-डीज़ल भाव, सोने-चांदी का संकेतात्मक भाव, आईपीओ तारीखें, मंडी भाव और बैंक छुट्टियां, रोज़ अपडेट।',
      indexable: true, lastmod, sitemap: 'site', crumbs: [{ name: 'होम', url: '/hi/' }], props: {} },
  ];
}
export const section: SectionModule = { id: 'site' as any, getEntries };
