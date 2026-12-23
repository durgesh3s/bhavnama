import type { PageEntry, SectionModule, Lang } from '../../seo/types';
import { lp } from '../../lib/i18n';
import { fmtDate } from '../../lib/format';
import { ipoViews, today, caps, capRates, registrarList, constRecord, type IpoView } from './model';
import { companyProse } from './prose';
import { hubProse, allotmentProse, whyProse } from './prose2';
import { lotCopy, listingCopy, allotCopy, cgtCopy } from './calc-prose';

const DESC_MAX = 155;
const clip = (s: string, n = DESC_MAX) => (s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…');
const LAST = (td: string) => `${td}T09:15:00+05:30`;
const ALL_LANGS: Lang[] = ['en', 'hi'];
const STATUS_EN: Record<string, string> = { open: 'open now', upcoming: 'upcoming', closed: 'closed, awaiting listing', 'listing-today': 'listing today', listed: 'listed', unknown: 'dates not confirmed' };
const STATUS_HI: Record<string, string> = { open: 'अभी खुला', upcoming: 'आने वाला', closed: 'बंद, लिस्टिंग बाकी', 'listing-today': 'आज लिस्ट', listed: 'लिस्टेड', unknown: 'तारीख़ पक्की नहीं' };
const crumbHome = (lang: Lang) => ({ name: lang === 'hi' ? 'होम' : 'Home', url: lp(lang, '/') });
const crumbIpo = (lang: Lang) => ({ name: lang === 'hi' ? 'IPO' : 'IPO', url: lp(lang, '/ipo/') });
const pathFor = (lang: Lang, p: string) => lp(lang, p);

export const ipoLabels = { en: STATUS_EN, hi: STATUS_HI };

function hubEntries(td: string, views: IpoView[]): PageEntry[] {
  return ALL_LANGS.map((lang) => {
    const pr = hubProse(views, td, lang);
    const d = fmtDate(td, lang);
    const url = pathFor(lang, '/ipo/');
    const title = lang === 'hi' ? `IPO कैलेंडर ${d}: खुले, आने वाले और लिस्टेड IPO` : `Upcoming IPO Calendar, ${d}: Open, Listed`;
    const h1 = lang === 'hi' ? 'IPO कैलेंडर: खुले, आने वाले और लिस्ट हो चुके IPO' : 'Upcoming IPO calendar: open, awaiting listing and listed';
    const description = clip(lang === 'hi'
      ? `${d} तक ${pr.counts.open} IPO खुले और ${pr.counts.up} आने वाले हैं। तारीख़ें, प्राइस बैंड, लॉट और अलॉटमेंट का लिंक।`
      : `${pr.counts.open} IPO open and ${pr.counts.up} upcoming as of ${d}. Dates, price bands, lot sizes, allotment and listing for mainboard and SME issues.`);
    return {
      url, lang, type: 'ipo-hub', section: 'ipo', primary: lang === 'hi' ? 'IPO कैलेंडर' : 'upcoming IPO',
      secondary: lang === 'hi' ? ['आने वाले IPO', 'आज के IPO'] : ['ipo calendar', 'current ipo'],
      intent: 'IPO calendar hub: open, upcoming, awaiting listing and listed issues', alternate: pathFor(lang === 'en' ? 'hi' : 'en', '/ipo/'),
      title, h1, description, indexable: true, lastmod: LAST(td), sitemap: 'ipo', group: 'ipo-hub',
      crumbs: [crumbHome(lang), { name: 'IPO', url }], props: { views, prose: pr, td, og: '/og/default.png' }, linksTo: views.map((v) => v.slug),
    } as PageEntry;
  });
}

function companyEntries(td: string, v: IpoView, all: IpoView[]): PageEntry[] {
  const others = all.filter((x) => x.slug !== v.slug);
  const off = others.length ? (v.slug.length + v.slug.charCodeAt(0)) % others.length : 0;
  const siblings = [0, 1, 2].map((k) => others[(off + k) % Math.max(1, others.length)]).filter(Boolean);
  const regs = registrarList();
  const regName = v.registrar ? regs.find((r) => r.slug === v.registrar)?.name ?? v.registrar : null;
  const cr = constRecord('ipo_listing_days');
  return ALL_LANGS.map((lang) => {
    const pr = companyProse(v, lang, td, regName, v.note);
    const short = lang === 'hi' ? v.shortHi : v.short;
    const d = v.open && v.close ? `${fmtDate(v.open, lang)} – ${fmtDate(v.close, lang)}` : null;
    const label = (lang === 'hi' ? STATUS_HI : STATUS_EN)[v.status];
    const band = v.priceHigh ? `₹${v.priceLow ?? v.priceHigh}–₹${v.priceHigh}` : 'price band not stated';
    const url = pathFor(lang, `/ipo/${v.slug}/`);
    const title = lang === 'hi' ? `${short} IPO: तारीख़ें, भाव, लॉट और अलॉटमेंट` : `${short} IPO: Dates, Price, Lot Size and Allotment`;
    const h1 = lang === 'hi' ? `${short} IPO: तारीख़ें, प्राइस बैंड और अलॉटमेंट` : `${short} IPO: dates, price band and allotment`;
    const description = clip(lang === 'hi'
      ? `${short} IPO: ${label}। बोली ${d ?? 'तारीख़ पक्की नहीं'}, प्राइस बैंड ${band}, लॉट ${v.lot ?? 'नहीं दिया गया'}।`
      : `${short} IPO is ${label}. Bidding ${d ?? 'dates not confirmed'}, price band ${band}, lot ${v.lot ?? 'not stated'}. Allotment and listing.`);
    const related = [
      { text: lang === 'hi' ? 'IPO कैलेंडर' : 'IPO calendar', href: pathFor(lang, '/ipo/') },
      { text: lang === 'hi' ? 'अलॉटमेंट स्टेटस' : 'Allotment status', href: pathFor(lang, '/ipo/allotment-status/') },
      { text: lang === 'hi' ? 'IPO लॉट कैलकुलेटर' : 'IPO lot size calculator', href: pathFor(lang, '/ipo-lot-calculator/') },
      { text: lang === 'hi' ? 'IPO लिस्टिंग गेन कैलकुलेटर' : 'IPO listing gain calculator', href: pathFor(lang, '/ipo-listing-gain-calculator/') },
      { text: lang === 'hi' ? 'प्रीमियम अनुमान क्यों नहीं दिखाते' : 'Why we do not show IPO premium estimates', href: pathFor(lang, '/ipo/why-no-gmp/') },
      ...siblings.map((x) => ({ text: lang === 'hi' ? `${x.shortHi} IPO` : `${x.short} IPO`, href: pathFor(lang, `/ipo/${x.slug}/`) })),
    ];
    return {
      url, lang, type: 'ipo-company', section: 'ipo', primary: `${short} IPO`,
      secondary: lang === 'hi' ? [`${short} IPO तारीख़`, `${short} IPO अलॉटमेंट`] : [`${short} IPO date`, `${short} IPO allotment status`],
      intent: `${v.name}: dates, price band, lot, allotment and listing`, alternate: pathFor(lang === 'en' ? 'hi' : 'en', `/ipo/${v.slug}/`),
      title, h1, description, indexable: v.indexable, lastmod: LAST(td), sitemap: 'ipo', group: 'ipo-company',
      crumbs: [crumbHome(lang), crumbIpo(lang), { name: short, url }],
      props: { view: v, prose: pr, regName, cr: cr ? { source_url: cr.source_url, checked_on: cr.checked_on } : null, td, related, label },
      linksTo: [v.slug],
    } as PageEntry;
  });
}

function allotEntries(td: string, views: IpoView[]): PageEntry[] {
  const win = views.filter((v) => v.tab === 'awaiting' || (v.status === 'open' && v.allotment));
  const regs = registrarList();
  return ALL_LANGS.map((lang) => {
    const pr = allotmentProse(win, lang, td);
    const url = pathFor(lang, '/ipo/allotment-status/');
    return {
      url, lang, type: 'ipo-allotment', section: 'ipo', primary: lang === 'hi' ? 'IPO अलॉटमेंट स्टेटस' : 'IPO allotment status',
      secondary: lang === 'hi' ? ['IPO अलॉटमेंट कैसे देखें', 'रजिस्ट्रार लिंक'] : ['check IPO allotment', 'registrar allotment links'],
      intent: 'How to check IPO allotment, registrar links, IPOs in the allotment window', alternate: pathFor(lang === 'en' ? 'hi' : 'en', '/ipo/allotment-status/'),
      title: lang === 'hi' ? 'IPO अलॉटमेंट स्टेटस: रजिस्ट्रार के लिंक और तारीख़ें' : 'IPO Allotment Status: Registrar Links and Dates',
      h1: lang === 'hi' ? 'IPO अलॉटमेंट स्टेटस कैसे देखें' : 'IPO allotment status: how to check and registrar links',
      description: clip(lang === 'hi' ? `${fmtDate(td, 'hi')} तक ${win.length} IPO अलॉटमेंट की खिड़की में। सभी रजिस्ट्रार के आधिकारिक लिंक और जांच का तरीका।` : `${win.length} IPO in the allotment window as of ${fmtDate(td)}. Every registrar's official link and how to check your status.`),
      indexable: true, lastmod: LAST(td), sitemap: 'ipo', group: 'ipo-allotment',
      crumbs: [crumbHome(lang), crumbIpo(lang), { name: lang === 'hi' ? 'अलॉटमेंट स्टेटस' : 'Allotment status', url }],
      props: { prose: pr, win: win.map((v) => ({ slug: v.slug, name: lang === 'hi' ? v.shortHi : v.short, status: v.status, allotment: v.allotment, listing: v.listing, registrar: v.registrar })), regs, td },
      linksTo: win.map((v) => v.slug),
    } as PageEntry;
  });
}

function whyEntries(td: string): PageEntry[] {
  return ALL_LANGS.map((lang) => {
    const pr = whyProse(lang);
    const url = pathFor(lang, '/ipo/why-no-gmp/');
    return {
      url, lang, type: 'ipo-why', section: 'ipo', primary: lang === 'hi' ? 'IPO GMP क्यों नहीं' : 'IPO GMP',
      secondary: lang === 'hi' ? ['SEBI IPO सलाह'] : ['SEBI IPO advisory'],
      intent: 'Explains SEBI advisory of 23 Nov 2026 and what to check instead; does not publish the figure', alternate: pathFor(lang === 'en' ? 'hi' : 'en', '/ipo/why-no-gmp/'),
      title: lang === 'hi' ? 'IPO GMP क्यों नहीं दिखाते: SEBI की सलाह' : 'IPO GMP: Why This Site Does Not Show Premium',
      h1: lang === 'hi' ? 'IPO GMP क्यों नहीं दिखाते और उसकी जगह क्या देखें' : 'IPO GMP: why we do not publish it, and what to check instead',
      description: clip(lang === 'hi' ? 'SEBI ने 23 नवंबर 2026 को अनौपचारिक प्रीमियम पर भरोसा न करने की सलाह दी। हम क्या देखने को कहते हैं।' : 'SEBI advised on 23 November 2026 against relying on unofficial premium figures. What to check instead, with the source.'),
      indexable: true, lastmod: LAST(td), sitemap: 'ipo', group: 'ipo-why',
      crumbs: [crumbHome(lang), crumbIpo(lang), { name: lang === 'hi' ? 'IPO GMP क्यों नहीं' : 'Why no GMP', url }],
      props: { prose: pr, td },
    } as PageEntry;
  });
}

function calcEntries(td: string, views: IpoView[]): PageEntry[] {
  const c = caps(); const r = capRates();
  const ipos = views.filter((v) => v.lot && v.priceHigh).map((v) => ({ slug: v.slug, name: v.short, nameHi: v.shortHi, lot: v.lot!, low: v.priceLow ?? v.priceHigh!, high: v.priceHigh! }));
  const defs: { id: string; en: string; hi: string; enT: string; hiT: string; enH: string; hiH: string; enS: string; hiS: string; slug: string; type: string; copy: (l: Lang) => ReturnType<typeof lotCopy> }[] = [
    { id: 'lot', slug: 'ipo-lot-calculator', type: 'calc-ipo-lot', en: 'IPO lot size calculator', hi: 'IPO लॉट कैलकुलेटर', enT: 'IPO Lot Size Calculator: Retail, sNII and bNII Amounts', hiT: 'IPO लॉट कैलकुलेटर: रिटेल, sNII और bNII की रकम', enH: 'IPO lot size calculator', hiH: 'IPO लॉट कैलकुलेटर', enS: 'SEBI IPO investor category limits', hiS: 'IPO श्रेणी की सीमा', copy: (l) => (c ? lotCopy(l, c) : { intro: '', example: '', method: '', faqs: [] }) },
    { id: 'listing', slug: 'ipo-listing-gain-calculator', type: 'calc-ipo-listing-gain', en: 'IPO listing gain calculator', hi: 'IPO लिस्टिंग गेन कैलकुलेटर', enT: 'IPO Listing Gain Calculator: Profit on Listing Day', hiT: 'IPO लिस्टिंग गेन कैलकुलेटर: लिस्टिंग पर लाभ', enH: 'IPO listing gain calculator', hiH: 'IPO लिस्टिंग गेन कैलकुलेटर', enS: 'Listing gain', hiS: 'लिस्टिंग गेन', copy: (l) => listingCopy(l) },
    { id: 'allot', slug: 'ipo-allotment-chance-calculator', type: 'calc-ipo-allotment-chance', en: 'IPO allotment chance calculator', hi: 'IPO अलॉटमेंट चांस कैलकुलेटर', enT: 'IPO Allotment Chance Calculator (Estimate)', hiT: 'IPO अलॉटमेंट चांस कैलकुलेटर (अनुमान)', enH: 'IPO allotment chance calculator', hiH: 'IPO अलॉटमेंट चांस कैलकुलेटर', enS: 'Allotment chance', hiS: 'अलॉटमेंट की संभावना', copy: (l) => allotCopy(l) },
    { id: 'cgt', slug: 'share-capital-gains-tax-calculator', type: 'calc-share-cgt', en: 'share capital gains tax calculator', hi: 'शेयर कैपिटल गेन टैक्स कैलकुलेटर', enT: 'Share Capital Gains Tax Calculator, STCG and LTCG', hiT: 'शेयर कैपिटल गेन टैक्स कैलकुलेटर: STCG और LTCG', enH: 'Share capital gains tax calculator', hiH: 'शेयर कैपिटल गेन टैक्स कैलकुलेटर', enS: 'Share capital gains tax', hiS: 'शेयर पर टैक्स', copy: (l) => (r ? cgtCopy(l, r) : { intro: '', example: '', method: '', faqs: [] }) },
  ];
  const out: PageEntry[] = [];
  for (const d of defs) for (const lang of ALL_LANGS) {
    const cp = d.copy(lang);
    const url = pathFor(lang, `/${d.slug}/`);
    const sources = lang === 'hi' ? ['SEBI (ICDR) नियम', 'आयकर विभाग'] : ['SEBI (ICDR) Regulations', 'Income Tax India'];
    out.push({
      url, lang, type: d.type, section: 'calc', primary: lang === 'hi' ? d.hi : d.en,
      secondary: [lang === 'hi' ? d.hiS : d.enS], intent: `${d.en} with worked example and sources`, alternate: pathFor(lang === 'en' ? 'hi' : 'en', `/${d.slug}/`),
      title: lang === 'hi' ? d.hiT : d.enT, h1: lang === 'hi' ? d.hiH : d.enH,
      description: clip(lang === 'hi' ? `${d.hi} के साथ उदाहरण, तरीका और स्रोत। केवल जानकारी के लिए, सलाह नहीं।` : `${d.en} with a worked example, the method and the official sources. Information only, not advice.`),
      indexable: true, lastmod: LAST(td), sitemap: 'calculators', group: 'calc-ipo',
      crumbs: [crumbHome(lang), { name: lang === 'hi' ? d.hiH : d.enH, url }],
      props: { id: d.id, copy: cp, ipos, caps: c, rates: r, lang, sources, td, intro: cp.intro },
    } as PageEntry);
  }
  return out;
}

export function getEntries(): PageEntry[] {
  const td = today();
  const views = ipoViews();
  const e: PageEntry[] = [];
  e.push(...hubEntries(td, views));
  for (const v of views) if (v.indexable) e.push(...companyEntries(td, v, views));
  e.push(...allotEntries(td, views));
  e.push(...whyEntries(td));
  e.push(...calcEntries(td, views));
  return e;
}
export const section: SectionModule = { id: 'ipo' as any, getEntries };
