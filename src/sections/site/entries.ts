import type { PageEntry, SectionModule } from '../../seo/types';
import { SITE_NAME, SITE_NAME_HI } from '../../config';
import { gold, fuel } from '../../lib/data';
import { U } from '../../lib/links';
import { inr, fmtDate, todayIST } from '../../lib/format';
import { TRUST, TRUST_SLUGS, fill } from './content';
import { safe } from './safe';

/** Cities that get a small embed widget (only when the fuel data has a petrol value for them). */
export const EMBED_CITY_SLUGS = ['delhi', 'mumbai', 'lucknow', 'kolkata', 'chennai', 'bengaluru'] as const;

/** Today's values used in descriptions and lastmod. Missing values are left out, never invented. */
export function snapshotValues() {
  const f = safe('fuel', () => fuel());
  const g = safe('gold', () => gold());
  const delhi = f?.cities.find((c) => c.slug === 'delhi');
  return {
    petrolDelhi: delhi?.petrol ?? null,
    dieselDelhi: delhi?.diesel ?? null,
    gold24: g ? g.gold24_per_g * 10 : null,
    fuelUpdated: f?.updated_at ?? null,
    goldUpdated: g?.updated_at ?? null,
    fuelCities: f?.cities ?? [],
  };
}

export function getEntries(): PageEntry[] {
  const today = todayIST();
  const v = snapshotValues();
  const lastmod = [v.goldUpdated, v.fuelUpdated].filter(Boolean).sort().pop() ?? `${today}T09:15:00+05:30`;
  const parts = [
    v.petrolDelhi != null ? `petrol ${inr(v.petrolDelhi, 2)}/L` : null,
    v.gold24 != null ? `gold 24K indicative ${inr(v.gold24)} per 10 g` : null,
  ].filter(Boolean).join(', ');
  const descEn = parts
    ? `Today (${fmtDate(today)}), Delhi: ${parts}. Also IPO dates, mandi bhav and bank holidays. Updated daily.`.slice(0, 155)
    : 'Petrol, diesel, indicative gold and silver, IPO dates, mandi bhav and bank holidays for India. Updated daily.';
  const descHi = parts
    ? `आज (${fmtDate(today, 'hi')}), दिल्ली: पेट्रोल ${inr(v.petrolDelhi, 2)}/लीटर, सोना 24K संकेतात्मक ${inr(v.gold24)} प्रति 10 ग्राम। रोज़ अपडेट।`.slice(0, 155)
    : 'पेट्रोल, डीज़ल, संकेतात्मक सोना-चांदी, आईपीओ तारीखें, मंडी भाव और बैंक छुट्टियां। रोज़ अपडेट।';

  const home: PageEntry[] = [
    { url: '/', lang: 'en', type: 'home', section: 'home', primary: SITE_NAME.toLowerCase(), secondary: ['aaj ka bhav'], intent: 'brand', alternate: '/hi/',
      title: `${SITE_NAME}: Petrol, Gold, IPO, Mandi Rates Today`, h1: `${SITE_NAME}: India's daily rates and dates, with sources`, description: descEn,
      indexable: true, lastmod, sitemap: 'site', crumbs: [{ name: 'Home', url: '/' }], props: { og: '/og/home.png' } },
    { url: '/hi/', lang: 'hi', type: 'home', section: 'home', primary: SITE_NAME_HI, secondary: ['आज का भाव'], intent: 'brand', alternate: '/',
      title: `${SITE_NAME_HI}: पेट्रोल, सोना, आईपीओ, मंडी भाव`, h1: `${SITE_NAME_HI}: भारत के आज के भाव और तारीखें`, description: descHi,
      indexable: true, lastmod, sitemap: 'site', crumbs: [{ name: 'होम', url: '/hi/' }], props: { og: '/og/home.png' } },
  ];

  const trust: PageEntry[] = TRUST_SLUGS.flatMap((slug) => (['en', 'hi'] as const).map((lang): PageEntry => {
    const d = TRUST[slug][lang];
    const url = lang === 'en' ? `/${slug}/` : `/hi/${slug}/`;
    const alt = lang === 'en' ? `/hi/${slug}/` : `/${slug}/`;
    const homeCrumb = lang === 'en' ? { name: 'Home', url: '/' } : { name: 'होम', url: '/hi/' };
    const title = fill(d.title, lang);
    const h1 = fill(d.h1, lang);
    return {
      url, lang, type: `trust-${slug}`, section: 'trust', primary: fill(d.primary, lang),
      secondary: [], intent: 'trust', alternate: alt,
      title, h1, description: fill(d.description, lang).slice(0, 155), indexable: true,
      lastmod: d.updated, sitemap: 'trust',
      crumbs: [homeCrumb, { name: h1, url }],
      props: { slug, og: undefined },
    };
  }));

  const util: PageEntry[] = [];
  for (const lang of ['en', 'hi'] as const) {
    const pre = lang === 'hi' ? '/hi' : '';
    util.push({
      url: `${pre}/calculators/`, lang, type: 'util-calculators', section: 'calc', intent: 'calculator-hub', alternate: lang === 'en' ? '/hi/calculators/' : '/calculators/',
      primary: lang === 'en' ? 'bhav calculators' : 'भाव कैलकुलेटर',
      secondary: lang === 'en' ? ['price calculators india'] : [],
      title: lang === 'en' ? `Bhav Calculators: Gold, Fuel, IPO, Mandi, Bank Days` : `भाव कैलकुलेटर: सोना, ईंधन, आईपीओ, मंडी, बैंक दिन`,
      h1: lang === 'en' ? 'Bhav calculators for gold, fuel, IPO, mandi and bank days' : 'सोना, ईंधन, आईपीओ, मंडी और बैंक दिनों के भाव कैलकुलेटर',
      description: lang === 'en' ? 'Free bhav calculators for gold jewellery, fuel trips, IPO lots, crop value and bank working days. Results update as you type.' : 'सोना, ईंधन, आईपीओ लॉट, फसल की कीमत और बैंक कार्य-दिवस के मुफ़्त भाव कैलकुलेटर। टाइप करते ही नतीजा बदलता है।',
      indexable: true, lastmod, sitemap: 'calculators', crumbs: [lang === 'en' ? { name: 'Home', url: '/' } : { name: 'होम', url: '/hi/' }, { name: lang === 'en' ? 'Calculators' : 'कैलकुलेटर', url: `${pre}/calculators/` }],
      props: { og: '/og/calculators.png' },
    });
    util.push({
      url: `${pre}/sitemap/`, lang, type: 'util-sitemap', section: 'util', intent: 'sitemap', alternate: lang === 'en' ? '/hi/sitemap/' : '/sitemap/',
      primary: lang === 'en' ? 'sitemap' : 'साइटमैप', secondary: [],
      title: lang === 'en' ? `Sitemap: all ${SITE_NAME} hubs and pages` : `साइटमैप: ${SITE_NAME_HI} के सभी हब और पेज`,
      h1: lang === 'en' ? `Sitemap of ${SITE_NAME}` : `${SITE_NAME_HI} का साइटमैप`,
      description: lang === 'en' ? 'Every main hub, trust page and calculator group on the site, in one list. Start here if you cannot find a page.' : 'साइट के सभी मुख्य हब, भरोसे के पेज और कैलकुलेटर एक सूची में। कोई पेज न मिले तो यहां से शुरू करें।',
      indexable: true, lastmod, sitemap: 'util', crumbs: [lang === 'en' ? { name: 'Home', url: '/' } : { name: 'होम', url: '/hi/' }, { name: lang === 'en' ? 'Sitemap' : 'साइटमैप', url: `${pre}/sitemap/` }],
      props: {},
    });
    util.push({
      url: `${pre}/widgets/`, lang, type: 'util-widgets', section: 'util', intent: 'widgets', alternate: lang === 'en' ? '/hi/widgets/' : '/widgets/',
      primary: lang === 'en' ? 'free gold rate widget' : 'मुफ़्त भाव विजेट', secondary: [],
      title: lang === 'en' ? 'Free Gold Rate Widget and Petrol Price Widgets' : 'मुफ़्त भाव विजेट: सोना और पेट्रोल',
      h1: lang === 'en' ? 'Free gold rate widget and petrol price widgets' : 'मुफ़्त भाव विजेट: सोना और पेट्रोल का भाव',
      description: lang === 'en' ? 'Copy a free gold rate or city petrol price widget onto your website. Each widget links back to the source with a Data backlink.' : 'अपनी वेबसाइट पर मुफ़्त सोना भाव या शहर का पेट्रोल भाव विजेट कॉपी करें। हर विजेट में स्रोत का बैकलिंक है।',
      indexable: true, lastmod, sitemap: 'util', crumbs: [lang === 'en' ? { name: 'Home', url: '/' } : { name: 'होम', url: '/hi/' }, { name: lang === 'en' ? 'Widgets' : 'विजेट', url: `${pre}/widgets/` }],
      props: { cities: v.fuelCities.length ? EMBED_CITY_SLUGS.filter((s) => v.fuelCities.some((c) => c.slug === s && c.petrol != null)) : [] },
    });
  }

  // My gold tracker + Telegram price alerts: a return-visit tool, kept out of the index (no thin tool page in search).
  for (const lang of ['en', 'hi'] as const) {
    const pre = lang === 'hi' ? '/hi' : '';
    util.push({
      url: `${pre}/my-gold/`, lang, type: 'util-my-gold', section: 'util', intent: 'tool', alternate: lang === 'en' ? '/hi/my-gold/' : '/my-gold/',
      primary: lang === 'en' ? 'my gold value tracker' : 'मेरा सोना ट्रैकर', secondary: [],
      title: lang === 'en' ? 'My Gold: Value Tracker and Price Alerts' : 'मेरा सोना: कीमत ट्रैकर और भाव अलर्ट',
      h1: lang === 'en' ? 'My gold: what your gold and silver are worth today' : 'मेरा सोना: आज आपके सोने-चांदी की कीमत',
      description: lang === 'en' ? 'Save your gold and silver weight in your browser, see its value today and the change since yesterday, and set a free Telegram alert for a price level.' : 'अपने सोने-चांदी का वज़न ब्राउज़र में सेव करें, आज की कीमत और कल से बदलाव देखें, और भाव के लिए मुफ़्त Telegram अलर्ट लगाएं।',
      indexable: false, lastmod, sitemap: 'util', crumbs: [lang === 'en' ? { name: 'Home', url: '/' } : { name: 'होम', url: '/hi/' }, { name: lang === 'en' ? 'My gold' : 'मेरा सोना', url: `${pre}/my-gold/` }],
      props: {},
    });
  }

  // Embeds: noindex, English only, own minimal document. Built only when the matching data exists.
  const embeds: PageEntry[] = [
    { url: '/embed/gold-rate/', lang: 'en', type: 'embed-gold', section: 'util', primary: 'gold rate embed', secondary: [], intent: 'embed', title: 'Gold rate widget | Indicative', h1: 'Gold rate widget', description: 'Indicative gold rate widget.', indexable: false, lastmod, sitemap: 'embed', crumbs: [{ name: 'Widgets', url: '/widgets/' }], props: {} },
    ...(v.fuelCities.length ? EMBED_CITY_SLUGS.filter((s) => v.fuelCities.some((c) => c.slug === s && c.petrol != null)).map((s): PageEntry => {
      const name = v.fuelCities.find((c) => c.slug === s)?.name ?? s;
      return { url: `/embed/petrol-price/${s}/`, lang: 'en', type: 'embed-petrol', section: 'util', primary: `petrol price widget ${s}`, secondary: [], intent: 'embed', title: `Petrol price widget ${name}`, h1: `Petrol price in ${name}`, description: `Petrol price widget for ${name}.`, indexable: false, lastmod, sitemap: 'embed', crumbs: [{ name: 'Widgets', url: '/widgets/' }], props: { city: s } };
    }) : []),
  ];

  return [...home, ...trust, ...util, ...embeds];
}

export const section: SectionModule = { id: 'site' as any, getEntries };
