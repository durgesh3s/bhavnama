/** Pure view models for fuel pages: numbers, table rows, prose and FAQs. No .astro imports.
 *  Every sentence is built from this page's data; variants are picked by a stable hash of the page. */
import type { FaqItem, Lang } from '../../seo/types';
import { pick } from '../../lib/text';
import { num, fmtDate } from '../../lib/format';
import { lp } from '../../lib/i18n';
import { FUEL, FACTS, cityPrimary, CALC } from './meta';
import { type FuelKey, type FuelCity, FUEL_KEYS, fuelData, valueOf, unitOf, citiesFor, cityBySlug, capitalOf, stateMates, nearest, rankOf, haversineKm } from './data';

export const NOTE_STATE_EN = 'State-level rate, not city-specific';
export const NOTE_STATE_HI = 'राज्य स्तर का भाव, शहर का अलग भाव नहीं';
const money = (n: number) => `₹${num(n, 2)}`;
const pct = (n: number) => `${num(Math.abs(n), 2)}`;
const h = (...parts: (string | number)[]) => parts.join('|');
export const cityName = (c: FuelCity, lang: Lang) => (lang === 'en' ? c.name : c.nameHi);
export const stateNameOf = (c: FuelCity, lang: Lang) => (lang === 'en' ? c.stateName : c.stateNameHi);
export const fuelWord = (f: FuelKey, lang: Lang) => (lang === 'en' ? FUEL[f].en : FUEL[f].hi);
export function unitLabel(c: FuelCity, f: FuelKey, lang: Lang): string {
  if (f === 'lpg') return lang === 'en' ? FUEL.lpg.unitEn : FUEL.lpg.unitHi;
  if (f === 'cng') return lang === 'en' ? `per ${c.cngUnit}` : (c.cngUnit === 'kg' ? 'प्रति किलो' : `प्रति ${c.cngUnit}`);
  return lang === 'en' ? FUEL[f].unitEn : FUEL[f].unitHi;
}
/** Revision date: only petrol and diesel carry one in our data (effective_from). */
export function revisedOn(c: FuelCity, f: FuelKey, lang: Lang): string | null {
  if ((f === 'petrol' || f === 'diesel') && c.effective) return fmtDate(c.effective, lang);
  return null;
}
export const pageUrl = (f: FuelKey, c: FuelCity | null, lang: Lang) => lp(lang, c ? `/${f}-price/${c.slug}/` : `/${f}-price/`);
export const calcUrl = (slug: string, lang: Lang) => lp(lang, `/${slug}/`);

/* ---------- city page ---------- */
export interface CityModel {
  url: string; primary: string; secondary: string[]; alternate: string; title: string; h1: string; description: string;
  label: string; value: string; unit: string; date: string | null; dateMissing: string; note: string | null; stateLevel: boolean;
  compare: { head: string[]; rows: { name: string; href?: string; here?: boolean; km: string; price: string; diff: string }[] };
  stateRows: { name: string; href: string; price: string; diff: string }[];
  stateEmpty: string;
  others: { text: string; href: string }[];
  hubLink: { text: string; href: string };
  calcLink: { text: string; href: string };
  related: { text: string; href: string }[];
  paras: string[][]; faqs: FaqItem[]; revisionLine: string; trendLine: string;
  sourceNote: string; sourceUrl: string; checked: string; updated: string;
}

export function cityModel(c: FuelCity, f: FuelKey, lang: Lang): CityModel {
  const v = valueOf(c, f) as number;
  const cn = cityName(c, lang), sn = stateNameOf(c, lang), fw = fuelWord(f, lang), unit = unitLabel(c, f, lang);
  const seed = (s: string) => h(c.slug, f, lang, s);
  const en = lang === 'en';
  const primary = cityPrimary(f, c.name, c.nameHi, lang);
  const checked = fmtDate(fuelData().checkedOn, lang);
  const rev = revisedOn(c, f, lang);
  const cap = capitalOf(c);
  const capV = cap ? valueOf(cap, f) : null;
  const isCap = cap?.slug === c.slug;
  const rk = rankOf(c, f);
  const near = nearest(c, f, 5);
  const mates = stateMates(c, f);
  const capName = cap ? cityName(cap, lang) : '';
  const others = FUEL_KEYS.filter((x) => x !== f && valueOf(c, x) != null);
  const stateOk = c.stateLevel;

  // ---- answer box and tables
  const title = en ? `${fw} price in ${c.name} today: ${money(v)} ${unitShort(c, f, 'en')} (${checked})`
    : `${cn} में ${fw} का भाव आज: ${money(v)} (${checked})`;
  const h1 = en ? `${fw} price in ${c.name} today` : `${cn} में ${fw} का भाव आज`;
  const description = en
    ? `${fw} price in ${c.name} is ${money(v)} ${unitShortLong(c, f, 'en')} (${checked}). Compare with ${cap && !isCap ? capName : 'the state capital'}, nearby cities and a trip calculator.`
    : `${cn} में ${fw} ${money(v)} ${unitShortLong(c, f, 'hi')} (${checked})। ${cap && !isCap ? capName + ' और आसपास के शहरों से तुलना, ' : ''}ईंधन खर्च कैलकुलेटर।`;

  const diffTxt = (d: number) => (Math.abs(d) < 1e-9 ? (en ? 'Same' : 'समान') : `${d > 0 ? '+' : '−'}₹${pct(d)}`);
  const compRows: CityModel['compare']['rows'] = [{ name: cn, here: true, km: '0', price: num(v, 2), diff: en ? 'This city' : 'यह शहर' }];
  if (cap && !isCap && capV != null) compRows.push({ name: capName, href: pageUrl(f, cap, lang), km: String(Math.round(dist(c, cap))), price: num(capV, 2), diff: diffTxt(capV - v) });
  for (const n of near) compRows.push({ name: cityName(n.city, lang), href: pageUrl(f, n.city, lang), km: String(n.km), price: num(valueOf(n.city, f) as number, 2), diff: diffTxt((valueOf(n.city, f) as number) - v) });
  const stateRows = mates.slice(0, 40).map((m) => ({ name: cityName(m, lang), href: pageUrl(f, m, lang), price: num(valueOf(m, f) as number, 2), diff: diffTxt((valueOf(m, f) as number) - v) }));

  // ---- prose
  const S: string[] = [];
  S.push(pick(seed('s1'), en ? [
    `${fw} in ${c.name} is listed at ${money(v)} ${unit}.`,
    `Our figure for ${c.name} is ${money(v)} ${unit}, in ${c.stateName}.`,
    `At ${money(v)} ${unit}, ${fw.toLowerCase()} in ${c.name} is the price we hold for today.`,
    `${c.name} shows ${fw.toLowerCase()} at ${money(v)} ${unit} on this page.`,
  ] : [
    `${cn} में ${fw} का भाव ${money(v)} ${unit} दर्ज है।`,
    `हमारे आंकड़े में ${cn} का ${fw} ${money(v)} ${unit} है, जो ${sn} में आता है।`,
    `आज ${cn} में ${fw} ${money(v)} ${unit} पर है।`,
    `यह पेज ${cn} के लिए ${fw} का ${money(v)} ${unit} भाव दिखाता है।`,
  ]));
  if (isCap) S.push(en ? `${c.name} is the capital of ${c.stateName}, so this ${fw.toLowerCase()} figure is also the state capital rate.` : `${cn} ${sn} की राजधानी है, इसलिए यह ${fw} भाव राजधानी का भाव भी है।`);
  else if (cap && capV != null) {
    const d = capV - v;
    S.push(Math.abs(d) < 1e-9
      ? pick(seed('cap0'), en ? [`${capName}, the state capital, shows the same ${money(v)}.`, `${capName}, the state capital, is at ${money(v)} too.`] : [`${capName} में भी यही ${money(v)} है।`, `राजधानी ${capName} में भाव ${money(v)} ही है।`])
      : d > 0
        ? pick(seed('capUp'), en ? [`That is ${money(d)} more than in ${capName}, the state capital, where ${fw.toLowerCase()} is ${money(capV)}.`, `${capName}, the state capital, is ${money(d)} cheaper at ${money(capV)}.`] : [`यह ${capName} से ${money(d)} ज़्यादा है, जहां ${fw} ${money(capV)} है।`, `राजधानी ${capName} में ${fw} ${money(capV)} है, यानी ${money(d)} सस्ता।`])
        : pick(seed('capDn'), en ? [`That is ${money(-d)} less than in ${capName}, the state capital, where ${fw.toLowerCase()} is ${money(capV)}.`, `${capName}, the state capital, is ${money(capV)}, so ${c.name} is ${money(-d)} lower.`] : [`यह ${capName} से ${money(-d)} कम है, जहां ${fw} ${money(capV)} है।`, `राजधानी ${capName} में भाव ${money(capV)} है, और ${cn} में ${money(-d)} कम।`]));
  } else {
    S.push(en ? `We have no ${fw.toLowerCase()} figure for the state capital${cap ? ` ${capName}` : ''}, so no capital comparison is shown.` : `राजधानी${cap ? ` ${capName}` : ''} का ${fw} भाव हमारे डेटा में नहीं है, इसलिए राजधानी से तुलना नहीं दिखाई गई।`);
  }
  if (rk.rank <= 5) S.push(pick(seed('rkTop'), en ? [`Among the ${rk.of} cities with a ${fw.toLowerCase()} figure, ${c.name} is in the top five.`, `${c.name} ranks ${rk.rank} of ${rk.of}, so it is one of the higher-priced cities in our list.`] : [`हमारी सूची के ${rk.of} शहरों में ${cn} ${rk.rank} नंबर पर है, यानी सबसे महंगे पांच में।`, `${rk.of} शहरों में ${cn} का क्रम ${rk.rank} है, इसलिए यह ऊंचे भाव वाले शहरों में है।`]));
  else if (rk.rank > rk.of - 5) S.push(pick(seed('rkBot'), en ? [`Among the ${rk.of} cities with a ${fw.toLowerCase()} figure, ${c.name} is in the bottom five.`, `${c.name} ranks ${rk.rank} of ${rk.of}, which places it among the lower-priced cities.`] : [`${rk.of} शहरों में ${cn} सबसे सस्ते पांच में आता है।`, `${cn} का क्रम ${rk.rank} है (${rk.of} में), यानी भाव नीचे के शहरों में है।`]));
  else S.push(en ? `${c.name} sits in the middle of the list, rank ${rk.rank} of ${rk.of}.` : `${cn} सूची के बीच में है, ${rk.of} में ${rk.rank} नंबर पर।`);
  if (rev) S.push(pick(seed('rev'), en ? [`The last revision we recorded was on ${rev}, and the price stays until the next change.`, `We recorded the last ${fw.toLowerCase()} revision on ${rev}; prices move only when they are revised.`] : [`हमारे रिकॉर्ड में आखिरी बदलाव ${rev} का है। अगले बदलाव तक यही भाव रहेगा।`, `${fw} का आखिरी बदलाव हमने ${rev} को दर्ज किया है।`]));
  else S.push(en ? `We do not have the date of the last ${fw.toLowerCase()} revision for ${c.name}, so the figure is shown without a change.` : `${cn} में ${fw} के आखिरी बदलाव की तारीख हमारे डेटा में नहीं है, इसलिए भाव के साथ बदलाव नहीं दिखाया गया।`);
  if (stateOk) S.push(en ? `The source describes this ${fw.toLowerCase()} figure as a state-level rate, so most places in ${c.stateName} may show the same number.` : `स्रोत इस ${fw} भाव को राज्य स्तर का बताता है, इसलिए ${sn} की ज़्यादातर जगहों पर यही भाव मिल सकता है।`);
  const nearTxt = near.map((n) => cityName(n.city, lang)).join(en ? ', ' : ', ');
  if (near.length) S.push(pick(seed('near'), en ? [`The nearest cities with a ${fw.toLowerCase()} figure are ${nearTxt}; the closest, ${cityName(near[0].city, 'en')}, is about ${near[0].km} km away.`, `Five nearby cities with a ${fw.toLowerCase()} figure are listed in the table: ${nearTxt}.`] : [`पास के शहर जिनका ${fw} भाव हमारे पास है: ${nearTxt}। सबसे पास ${cn} के लिए ${cityName(near[0].city, 'hi')}, लगभग ${near[0].km} किलोमीटर दूर।`, `टेबल में ${cn} के पास वाले ${near.length} शहर दिए हैं: ${nearTxt}।`]));
  if (mates.length) S.push(en ? `Other ${c.stateName} cities with a ${fw.toLowerCase()} figure are ${mates.slice(0, 12).map((m) => m.name).join(', ')}${mates.length > 12 ? ' and more, listed below' : ''}.` : `${sn} के बाकी शहर जिनका ${fw} भाव है: ${mates.slice(0, 12).map((m) => m.nameHi).join(', ')}${mates.length > 12 ? ' और भी, नीचे देखें' : ''}।`);
  else S.push(en ? `No other city in ${c.stateName} has a ${fw.toLowerCase()} figure in our data.` : `${sn} में किसी और शहर का ${fw} भाव हमारे डेटा में नहीं है।`);
  S.push(pick(seed('facts'), en ? FACTS[f].en : FACTS[f].hi).join(' '));
  S.push(pick(seed('use'), en
    ? [`At this ${fw.toLowerCase()} rate, a typical month of ${FUEL[f].usageQty} ${FUEL[f].usageEn} costs about ${money(v * FUEL[f].usageQty)}.`, `If you fill ${FUEL[f].usageQty} ${FUEL[f].usageEn} of ${fw.toLowerCase()} a month, the bill comes to roughly ${money(v * FUEL[f].usageQty)} at ${money(v)}.`]
    : [`इस ${fw} भाव पर महीने के ${FUEL[f].usageQty} ${FUEL[f].usageHi} के लगभग ${money(v * FUEL[f].usageQty)} बनेंगे।`, `अगर हर महीने ${FUEL[f].usageQty} ${FUEL[f].usageHi} ${fw} लेते हैं, तो ${money(v)} के भाव पर खर्च लगभग ${money(v * FUEL[f].usageQty)} होगा।`]));
  S.push(en ? `For a trip, the fuel cost calculator opens with ${c.name}'s figure already filled in, and you can edit it.` : `यात्रा का खर्च देखने के लिए कैलकुलेटर खोलें, ${cn} का भाव पहले से भरा होगा और आप उसे बदल सकते हैं।`);
  const srcHost = new URL(c.sourceUrl).hostname.replace(/^www\./, '');
  S.push(en ? `The figure comes from ${srcHost} and was checked on ${checked}. It is not an official notice, and pump prices can differ a little.` : `यह आंकड़ा ${srcHost} से लिया गया है और ${checked} को जांचा गया। यह सरकारी सूचना नहीं है, और पंप पर भाव थोड़ा अलग हो सकता है।`);

  const faqs: FaqItem[] = [
    { q: en ? `What is the ${fw.toLowerCase()} price in ${c.name} today?` : `${cn} में ${fw} का भाव आज क्या है?`,
      a: en ? `${fw} in ${c.name} is ${money(v)} ${unit} in our data${stateOk ? ', a state-level rate' : ''}.${rev ? ` It was last revised on ${rev}.` : ' The revision date is not in our data.'}` : `${cn} में ${fw} ${money(v)} ${unit} है${stateOk ? ', जो राज्य स्तर का भाव है' : ''}।${rev ? ` आखिरी बदलाव ${rev} को हुआ।` : ' बदलाव की तारीख हमारे डेटा में नहीं है।'}` },
    { q: isCap ? (en ? `Is ${c.name} the reference city for ${fw.toLowerCase()} in ${c.stateName}?` : `क्या ${cn} ${c.stateName} में ${fw} की तुलना का आधार शहर है?`) : (en ? `Is ${fw.toLowerCase()} cheaper in ${c.name} than in ${capName || c.stateName}?` : `क्या ${cn} में ${fw} ${capName ? capName + ' से ' : ''}सस्ता है?`),
      a: isCap ? (en ? `Yes. ${c.name} is the state capital, so this page uses it as the yardstick when other cities in ${c.stateName} are compared.` : `हां। ${cn} राज्य की राजधानी है, इसलिए ${c.stateName} के दूसरे शहरों की तुलना इसी से होती है।`) : capV == null ? (en ? `The capital has no figure in our data, so there is no direct comparison.` : `राजधानी का भाव हमारे पास नहीं है, इसलिए सीधी तुलना नहीं है।`)
        : (v < capV ? (en ? `Yes. ${c.name} is ${money(capV - v)} lower than ${capName}.` : `हां। ${cn} ${capName} से ${money(capV - v)} सस्ता है।`) : v > capV ? (en ? `No. ${c.name} is ${money(v - capV)} higher than ${capName}.` : `नहीं। ${cn} ${capName} से ${money(v - capV)} महंगा है।`) : (en ? `No difference. Both show ${money(v)}.` : `कोई फ़र्क नहीं, दोनों में ${money(v)} है।`)) },
    { q: en ? `How often does the ${fw.toLowerCase()} price change in ${c.name}?` : `${cn} में ${fw} का भाव कितनी बार बदलता है?`,
      a: en ? `Prices change when companies revise them, and not on a fixed day. This page shows the last date we have${rev ? ` (${rev})` : ''}, and the figure is rechecked on each update.` : `भाव कंपनियां बदलती हैं, किसी तय दिन पर नहीं। यह पेज आखिरी तारीख दिखाता है${rev ? ` (${rev})` : ''}, और हर अपडेट पर आंकड़ा फिर से जांचा जाता है।` },
    { q: en ? `How do I work out my monthly ${fw.toLowerCase()} cost in ${c.name}?` : `${cn} में महीने का ${fw} खर्च कैसे निकालें?`,
      a: en ? `Multiply the ${FUEL[f].usageEn} you use by ${money(v)}. For ${FUEL[f].usageQty} ${FUEL[f].usageEn}, that is ${money(v * FUEL[f].usageQty)}. The fuel cost calculator does this for a trip.` : `जितने ${FUEL[f].usageHi} इस्तेमाल करते हैं, उन्हें ${money(v)} से गुणा करें। ${FUEL[f].usageQty} ${FUEL[f].usageHi} पर यह ${money(v * FUEL[f].usageQty)} होगा। यात्रा के लिए ईंधन खर्च कैलकुलेटर यही हिसाब करता है।` },
    { q: en ? `Where can I see earlier ${fw.toLowerCase()} revisions for ${c.name}?` : `${cn} में पुराने ${fw} बदलाव कहां देखें?`,
      a: en ? `Our revision history for ${c.name} is not in the data yet. The page shows the last recorded date only, and we will add more history as days are recorded.` : `${cn} का बदलाव इतिहास अभी हमारे डेटा में नहीं है। पेज पर सिर्फ आखिरी दर्ज तारीख दिखती है, और आगे दिन दर्ज होने पर इतिहास जुड़ेगा।` },
  ];

  const hubHref = lp(lang, `/${f}-price/`);
  const trendLine = en ? 'The price trend for this city will appear here once we have at least two daily values to compare.' : 'इस शहर का भाव-ट्रेंड यहां तब दिखेगा जब हमारे पास कम से कम दो दिन के आंकड़े होंगे।';
  const revisionLine = en ? `Revision history for ${c.name} is not in our data yet; the page shows the last recorded date only.` : `${cn} का बदलाव इतिहास अभी हमारे डेटा में नहीं है; पेज पर सिर्फ आखिरी दर्ज तारीख दिखती है।`;
  const calcHref = calcUrl(CALC.fuelCost.slug, lang) + `?city=${c.slug}` + (f === 'lpg' ? '' : `&fuel=${f}`);

  return {
    url: pageUrl(f, c, lang), primary, secondary: [] as string[], alternate: pageUrl(f, c, en ? 'hi' : 'en'),
    title, h1, description,
    label: en ? `${fw} in ${c.name}` : `${cn} में ${fw}`, value: num(v, 2), unit, date: rev ? (en ? `Last revised ${rev}` : `आखिरी बदलाव ${rev}`) : null,
    dateMissing: en ? 'Revision date not in our data' : 'बदलाव की तारीख हमारे डेटा में नहीं है',
    note: c.stateLevel ? (en ? NOTE_STATE_EN : NOTE_STATE_HI) : null, stateLevel: c.stateLevel,
    compare: { head: en ? ['Place', 'Km away', `${fw} (₹)`, 'Compared with this city'] : ['जगह', 'दूरी (किमी)', `${fw} (₹)`, 'इस शहर से तुलना'], rows: compRows },
    stateRows, stateEmpty: en ? `No other city in ${c.stateName} has a ${fw.toLowerCase()} figure in our data.` : `${sn} में किसी और शहर का ${fw} भाव हमारे डेटा में नहीं है।`,
    others: others.map((x) => ({ text: cityPrimary(x, c.name, c.nameHi, lang), href: pageUrl(x, c, lang) })),
    hubLink: { text: FUEL[f][en ? 'hubEn' : 'hubHi'], href: hubHref },
    calcLink: { text: en ? `Trip cost for ${c.name}` : `${cn} के लिए यात्रा खर्च`, href: calcHref },
    related: [
      ...(cap && !isCap && capV != null ? [{ text: capName, href: pageUrl(f, cap, lang) }] : []),
      ...near.slice(0, 3).map((n) => ({ text: cityName(n.city, lang), href: pageUrl(f, n.city, lang) })),
    ],
    paras: chunk(S, [3, 3, 3, 3]), faqs, revisionLine, trendLine,
    sourceNote: c.sourceNote, sourceUrl: c.sourceUrl, checked, updated: fuelData().updatedAt,
  };
}
function chunk<T>(a: T[], sizes: number[]): T[][] { const out: T[][] = []; let i = 0; for (const s of sizes) { if (i >= a.length) break; out.push(a.slice(i, i + s)); i += s; } if (i < a.length) out.push(a.slice(i)); return out; }
const dist = (a: FuelCity, b: FuelCity) => haversineKm(a.lat, a.lng, b.lat, b.lng);
function unitShort(c: FuelCity, f: FuelKey, lang: Lang) { if (f === 'lpg') return lang === 'en' ? '(14.2 kg)' : '(14.2 किलो)'; if (f === 'cng') return c.cngUnit === 'kg' ? (lang === 'en' ? '/kg' : '/किलो') : '/' + c.cngUnit; return lang === 'en' ? '/L' : '/लीटर'; }
function unitShortLong(c: FuelCity, f: FuelKey, lang: Lang) { return unitLabel(c, f, lang); }

/* ---------- hub ---------- */
export interface HubModel {
  url: string; primary: string; secondary: string[]; alternate: string; title: string; h1: string; description: string;
  answer: { label: string; value: string; unit: string; note: string };
  cols: { key: string; label: string; right?: boolean; num?: boolean }[];
  rows: Record<string, { text: string; href?: string } | string>[];
  stateCols: { key: string; label: string; right?: boolean; num?: boolean }[];
  stateRows: Record<string, string>[];
  paras: string[][]; faqs: FaqItem[]; revisionLine: string; sourceNote: string; sourceUrl: string; checked: string; updated: string;
  hasDate: boolean;
}

export function hubModel(f: FuelKey, lang: Lang): HubModel {
  const en = lang === 'en', fw = fuelWord(f, lang), all = fuelData().cities;
  const list = citiesFor(f);
  const vals = list.map((c) => valueOf(c, f) as number);
  const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
  const max = list.reduce((a, b) => ((valueOf(b, f) as number) > (valueOf(a, f) as number) ? b : a));
  const min = list.reduce((a, b) => ((valueOf(b, f) as number) < (valueOf(a, f) as number) ? b : a));
  const stateLevelN = list.filter((c) => c.stateLevel).length;
  const missing = all.length - list.length;
  const hasDate = f === 'petrol' || f === 'diesel';
  const primary = en ? FUEL[f].hubEn : FUEL[f].hubHi;
  const checked = fmtDate(fuelData().checkedOn, lang);
  const mn = en ? cityName(min, 'en') : min.nameHi, mx = en ? max.name : max.nameHi;
  const gap = (valueOf(max, f) as number) - (valueOf(min, f) as number);
  const ref = `${f}|${lang}`;

  const cols = en
    ? [{ key: 'city', label: 'City' }, { key: 'state', label: 'State' }, f === 'lpg' ? { key: 'p', label: 'Domestic 14.2 kg (₹)', right: true, num: true } : { key: 'p', label: `${fw} (₹ ${FUEL[f].unitEn === 'per litre' ? 'per litre' : FUEL[f].unitEn})`, right: true, num: true }]
    : [{ key: 'city', label: 'शहर' }, { key: 'state', label: 'राज्य' }, f === 'lpg' ? { key: 'p', label: 'घरेलू 14.2 किलो (₹)', right: true, num: true } : { key: 'p', label: `${fw} (₹ ${FUEL[f].unitHi})`, right: true, num: true }];
  if (f === 'lpg') cols.push(en ? { key: 'com', label: 'Commercial 19 kg (₹)', right: true, num: true } : { key: 'com', label: 'व्यावसायिक 19 किलो (₹)', right: true, num: true });
  if (hasDate) cols.push(en ? { key: 'rev', label: 'Last revised' } : { key: 'rev', label: 'आखिरी बदलाव' });
  const rows = all.map((c) => {
    const v = valueOf(c, f);
    const r: Record<string, { text: string; href?: string } | string> = {
      city: { text: cityName(c, lang), href: v != null ? pageUrl(f, c, lang) : undefined },
      state: stateNameOf(c, lang),
      p: v != null ? num(v, 2) : (en ? '— (not available)' : '— (उपलब्ध नहीं)'),
    };
    if (f === 'lpg') r.com = c.lpgCom != null ? num(c.lpgCom, 2) : '—';
    if (hasDate) r.rev = revisedOn(c, f, lang) ?? '—';
    return r;
  });
  const byState = new Map<string, FuelCity[]>();
  for (const c of list) byState.set(c.stateSlug, [...(byState.get(c.stateSlug) ?? []), c]);
  const stateRows = [...byState.entries()].map(([, cs]) => {
    const sv = cs.map((c) => valueOf(c, f) as number);
    const first = cs[0];
    return { state: stateNameOf(first, lang), n: String(cs.length), avg: num(sv.reduce((a, b) => a + b, 0) / sv.length, 2), low: num(Math.min(...sv), 2), high: num(Math.max(...sv), 2) };
  }).sort((a, b) => a.state.localeCompare(b.state, lang === 'en' ? 'en' : 'hi'));
  const stateCols = en
    ? [{ key: 'state', label: 'State or UT' }, { key: 'n', label: 'Cities', right: true, num: true }, { key: 'avg', label: 'Average (₹)', right: true, num: true }, { key: 'low', label: 'Lowest (₹)', right: true, num: true }, { key: 'high', label: 'Highest (₹)', right: true, num: true }]
    : [{ key: 'state', label: 'राज्य / केंद्रशासित' }, { key: 'n', label: 'शहर', right: true, num: true }, { key: 'avg', label: 'औसत (₹)', right: true, num: true }, { key: 'low', label: 'सबसे कम (₹)', right: true, num: true }, { key: 'high', label: 'सबसे ज़्यादा (₹)', right: true, num: true }];

  const S: string[] = [];
  S.push(pick(h(ref, 'a'), en ? [
    `${list.length} cities in our data have a ${FUEL[f].en.toLowerCase()} price. The highest is ${max.name} at ${money(valueOf(max, f) as number)} and the lowest is ${min.name} at ${money(valueOf(min, f) as number)}, a gap of ${money(gap)}.`,
    `Across ${list.length} cities, ${FUEL[f].en.toLowerCase()} ranges from ${money(valueOf(min, f) as number)} in ${min.name} to ${money(valueOf(max, f) as number)} in ${max.name}.`,
  ] : [
    `हमारे डेटा में ${list.length} शहरों का ${fw} भाव है। सबसे ज़्यादा ${mx} में ${money(valueOf(max, f) as number)} और सबसे कम ${mn} में ${money(valueOf(min, f) as number)} है, यानी फर्क ${money(gap)}।`,
    `${list.length} शहरों में ${fw} ${money(valueOf(min, f) as number)} (${mn}) से ${money(valueOf(max, f) as number)} (${mx}) तक है।`,
  ]));
  S.push(en ? `The simple average of these ${list.length} cities is ${money(avg)}. It is a plain average, not weighted by population or sales.` : `इन ${list.length} शहरों का सादा औसत ${money(avg)} है। यह आबादी या बिक्री के हिसाब से भारित नहीं है।`);
  S.push(stateLevelN > 0
    ? (en ? `${stateLevelN} of these figures are state-level rates, so every city in that state shows the same number.` : `इनमें से ${stateLevelN} भाव राज्य स्तर के हैं, यानी उस राज्य के सभी शहरों में एक ही संख्या है।`)
    : (en ? 'Each figure in this table comes with a city-level source note.' : 'इस टेबल का हर भाव शहर-स्तर के स्रोत से है।'));
  S.push(missing > 0
    ? (en ? `We have no ${FUEL[f].en.toLowerCase()} figure for ${missing} cities, so those rows show a dash. We do not estimate a missing price.` : `${missing} शहरों का ${fw} भाव हमारे पास नहीं है, इसलिए उन पंक्तियों में डैश है। गायब भाव का अंदाज़ा नहीं लगाया गया।`)
    : (en ? 'Every city in our list has a figure for this fuel.' : 'हमारी सूची के हर शहर का इस ईंधन का भाव है।'));
  S.push(pick(h(ref, 'facts'), en ? FACTS[f].en : FACTS[f].hi).join(' '));
  S.push(en ? 'Use the search box to filter by city or state. Click a city name to open its own page, with the state capital, the five nearest cities and a trip cost calculator.' : 'शहर या राज्य से टेबल फ़िल्टर करने के लिए सर्च बॉक्स इस्तेमाल करें। शहर के नाम पर क्लिक करें तो उसका अलग पेज खुलेगा, जिसमें राजधानी, पास के पांच शहर और यात्रा खर्च कैलकुलेटर है।');
  S.push(hasDate
    ? (en ? 'The table shows the date of the last revision we hold for each city. Revisions for the whole country are not in our data yet, so there is no all-India history to show.' : 'टेबल में हर शहर की आखिरी बदलाव तारीख है। पूरे देश का बदलाव इतिहास अभी हमारे डेटा में नहीं है, इसलिए वह यहां नहीं दिखाया गया।')
    : (en ? `Revision dates for ${FUEL[f].en.toLowerCase()} are not in our data, so the table does not show them and no revision history is shown.` : `${fw} के बदलाव की तारीखें हमारे डेटा में नहीं हैं, इसलिए टेबल में नहीं दिखाई गईं।`));
  S.push(en ? 'State averages are simple averages of the cities that have a figure. Prices differ between states because of state taxes and local levies, and between cities because of transport and dealer costs.' : 'राज्य का औसत उन शहरों का सादा औसत है जिनका भाव है। राज्यों के भाव राज्य के करों और स्थानीय शुल्क से अलग होते हैं, और शहरों के भाव ढुलाई व डीलर के खर्च से।');
  S.push(en ? `This page lists what our public source shows, checked on ${checked}. It is not an official notice from any oil company or government body.` : `यह पेज हमारे सार्वजनिक स्रोत का भाव दिखाता है, जो ${checked} को जांचा गया। यह किसी तेल कंपनी या सरकारी संस्था की आधिकारिक सूचना नहीं है।`);

  const faqs: FaqItem[] = [
    { q: en ? `Which city has the highest ${FUEL[f].en.toLowerCase()} price?` : `${fw} का सबसे ज़्यादा भाव किस शहर में है?`, a: en ? `In our data it is ${max.name}, at ${money(valueOf(max, f) as number)} ${unitLabel(max, f, 'en')}.` : `हमारे डेटा में ${mx} में, ${money(valueOf(max, f) as number)} ${unitLabel(max, f, 'hi')}।` },
    { q: en ? `Which city has the lowest ${FUEL[f].en.toLowerCase()} price?` : `${fw} का सबसे कम भाव किस शहर में है?`, a: en ? `In our data it is ${min.name}, at ${money(valueOf(min, f) as number)} ${unitLabel(min, f, 'en')}.` : `हमारे डेटा में ${mn} में, ${money(valueOf(min, f) as number)} ${unitLabel(min, f, 'hi')}।` },
    { q: en ? 'Why does my city show a dash?' : 'मेरे शहर में डैश क्यों दिखता है?', a: en ? `A dash means our source does not list a ${FUEL[f].en.toLowerCase()} figure for that city today. We would rather show nothing than a guessed number.` : `डैश का मतलब है कि हमारे स्रोत में उस शहर का ${fw} भाव आज नहीं है। हम अंदाज़ा लगाने की जगह खाली छोड़ना बेहतर समझते हैं।` },
    { q: en ? 'Are these official prices?' : 'क्या ये सरकारी भाव हैं?', a: en ? 'No. They are indicative figures from a public source, listed on each city page. A pump can charge a little more or less, so check the board at your pump.' : 'नहीं। ये सार्वजनिक स्रोत के संकेतात्मक भाव हैं। पंप पर थोड़ा ज़्यादा या कम लग सकता है, इसलिए पंप का बोर्ड भी देखें।' },
  ];

  return {
    url: lp(lang, `/${f}-price/`), primary, secondary: [en ? FUEL[f].hubEnSecondary : FUEL[f].hubHiSecondary], alternate: lp(en ? 'hi' : 'en', `/${f}-price/`),
    title: en ? `${FUEL[f].en} Price Today in India: City-wise Rates, ${checked}` : `आज ${fw} का भाव: शहरवार भाव, ${checked}`,
    h1: en ? `${FUEL[f].en} price today in India` : `आज ${fw} का भाव, भारत के शहरों में`,
    description: en ? `${FUEL[f].en} price per ${f === 'cng' ? 'kg' : f === 'lpg' ? 'cylinder' : 'litre'} for ${list.length} cities with state averages, checked ${checked}. Indicative, not official.` : `${list.length} शहरों में ${fw} का भाव, राज्य औसत के साथ, ${checked} को जांचा गया। संकेतात्मक, सरकारी नहीं।`,
    answer: { label: en ? `${FUEL[f].en} average, ${list.length} cities` : `${fw} औसत, ${list.length} शहर`, value: num(avg, 2), unit: en ? `${FUEL[f].unitEn} (simple average)` : `${FUEL[f].unitHi} (सादा औसत)`, note: en ? `Highest ${max.name} ${money(valueOf(max, f) as number)}` : `सबसे ज़्यादा ${mx} ${money(valueOf(max, f) as number)}` },
    cols, rows, stateCols, stateRows, paras: chunk(S, [2, 2, 2, 2, 2, 2]), faqs,
    revisionLine: en ? `Revision history for all of India is not in our data yet, so it is not shown. The table gives the last recorded date for each city where we have one.` : 'पूरे भारत का बदलाव इतिहास अभी हमारे डेटा में नहीं है, इसलिए यहां नहीं दिखाया गया। टेबल में जहां उपलब्ध है वहां हर शहर की आखिरी तारीख है।',
    sourceNote: en ? 'Per-city sources are on each city page.' : 'हर शहर का स्रोत उसके पेज पर है।', sourceUrl: '', checked, updated: fuelData().updatedAt, hasDate,
  };
}

export const calcCityList = (lang: Lang) => fuelData().cities
  .filter((c) => c.petrol != null || c.diesel != null || c.cng != null)
  .map((c) => ({ slug: c.slug, city: cityName(c, lang), petrol: c.petrol, diesel: c.diesel, cng: c.cng }));
export const cityExists = (slug: string) => !!cityBySlug(slug);
export { FUEL_KEYS, citiesFor, valueOf, unitOf, cityBySlug };
