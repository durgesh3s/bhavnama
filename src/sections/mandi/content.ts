/**
 * Page content for every mandi page type: answer box, tables, trend, prose, FAQs and related links.
 * Views render this structure. Everything is looked up by slug from the model at build time.
 */
import type { PageEntry, Lang, FaqItem } from '../../seo/types';
import { loadModel, recentRows, loadAliases, type Model, type Row } from './model';
import { loadSnapshots, dailySeries, trendOrNull, type Snapshot, type Point } from './history';
import { hubFacts, stateFacts, marketFacts, cropFacts, cropStateFacts, cropRank, WINDOW_DAYS } from './facts';
import { getEntries } from './entries';
import { hubProse, stateProse, marketProse, cropProse, cropStateProse, mspProse, readingNote, methodNote } from './prose';
import { faqsFor } from './faqs';
import { mspRows, mspSeasonYears, MSP_SEASON } from './msp';
import { L, rs, rsKg } from './copy';
import { fmtDate, change, type Change } from '../../lib/format';
import { states as stateList } from '../../lib/data';
import { dayDiff, median, marketName, cropFor } from './normalise';

export interface Cell { text: string; href?: string }
export interface Table { caption: string; cols: { key: string; label: string; right?: boolean; num?: boolean }[]; rows: Record<string, string | number | Cell | null>[] }
export interface Content {
  answer: { label: string; value: string | null; unit: string; date: string; change?: Change | null; note?: string; extra?: { k: string; v: string }[] };
  tables: Table[];
  linkList?: { caption: string; links: { text: string; href: string }[] };
  trend: { points: Point[] | null; label: string; line: string } | null;
  prose: string[];
  faqs: FaqItem[];
  related: { text: string; href: string }[];
  updated: string;
  source: { name: string; href: string };
}

let builtCache: Set<string> | null = null;
const built = () => (builtCache ??= new Set(getEntries().map((e) => e.url)));
const link = (url: string, text: string): Cell | string => (built().has(url) ? { text, href: url } : text);
const sname = (slug: string) => stateList().find((s) => s.slug === slug)?.name ?? slug;
const shi = (slug: string) => { const s = stateList().find((x) => x.slug === slug); return s?.name_hi ?? s?.name ?? slug; };
/** Parse a mandi url (en or /hi/) into its path segments after the section root. */
export function segments(url: string): string[] {
  return url.replace(/^\/hi/, '').split('/').filter(Boolean);
}
// /mandi-bhav/                 -> ['mandi-bhav']
// /mandi-bhav/{state}/         -> ['mandi-bhav', state]
// /mandi-bhav/{state}/{market}/-> ['mandi-bhav', state, market]
// /mandi-bhav/crop/{crop}/     -> ['mandi-bhav', 'crop', crop]
// /mandi-bhav/crop/{crop}/{state}/ -> ['mandi-bhav', 'crop', crop, state]
const SOURCE = { name: 'data.gov.in (Agmarknet mandi prices)', href: 'https://data.gov.in/resource/current-daily-price-various-commodities-various-markets-mandi' };
const pathFor = (lang: Lang, p: string) => (lang === 'hi' ? '/hi' + p : p);

/** Entry dispatch. Returns null when the model is missing (no page is built then). */
export function contentFor(entry: PageEntry): Content | null {
  const m = loadModel();
  if (!m) return null;
  const snaps = loadSnapshots();
  const lang = entry.lang;
  const seed = entry.url;
  const dEn = fmtDate(m.date, lang);
  const updated = m.updatedAt;
  const base = { updated, source: SOURCE };
  const enUrl = (u: string) => u.replace(/^\/hi/, '');
  switch (entry.type) {
    case 'mandi-hub': return withNote(hub(m, lang, seed, dEn, base), lang, seed, 'hub');
    case 'mandi-state': return withNote(state(m, lang, seed, entry, dEn, base), lang, seed, 'state');
    case 'mandi-market': return withNote(market(m, lang, seed, entry, dEn, snaps, base), lang, seed, 'market');
    case 'mandi-crop': return withNote(crop(m, lang, seed, entry, dEn, snaps, base), lang, seed, 'crop');
    case 'mandi-crop-state': return withNote(cropState(m, lang, seed, entry, dEn, snaps, base), lang, seed, 'crop-state');
    case 'mandi-msp': return withNote(msp(m, lang, seed, dEn, base), lang, seed, 'msp');
    default: void enUrl; return null;
  }
}

/** Adds the reading note paragraphs after the data-based prose. */
function withNote(c: Content, lang: Lang, seed: string, kind: Parameters<typeof readingNote>[2]): Content {
  return { ...c, prose: [...c.prose, ...readingNote(lang, seed, kind), ...methodNote(lang, seed, c.answer.date ? c.updated.slice(0, 10) : c.updated.slice(0, 10))] };
}

function hub(m: Model, lang: Lang, seed: string, dEn: string, base: any): Content {
  const f = hubFacts(m);
  const states = stateList().filter((s) => m.stateRows.has(s.slug));
  const srows = states.map((s) => { const sf = stateFacts(m, s.slug); return { s: s.slug, name: lang === 'hi' ? s.name_hi ?? s.name : s.name, mandis: sf.markets, crops: sf.crops, top: sf.top ? sf.top.name : '—', href: pathFor(lang, `/mandi-bhav/${s.slug}/`) }; })
    .filter((r) => r.mandis > 0).sort((a, b) => b.mandis - a.mandis);
  const srowsOut = srows.map((r) => ({ state: built().has(pathFor(lang, `/mandi-bhav/${r.s}/`)) ? { text: r.name, href: pathFor(lang, `/mandi-bhav/${r.s}/`) } : r.name, mandis: r.mandis, crops: r.crops, top: r.top }));
  const top = f.ranked.slice(0, 25).map((c) => ({ crop: c.slug, name: c.name, mandis: c.mandis, states: c.states, modal: c.modal }));
  const topOut = top.map((c) => ({ crop: link(pathFor(lang, `/mandi-bhav/crop/${c.crop}/`), c.name), mandis: c.mandis, states: c.states, qtl: rs(c.modal), kg: rsKg(c.modal) }));
  const labels = lang === 'hi' ? { st: 'राज्य', m: 'मंडियां', c: 'फसलें', t: 'सबसे ज़्यादा रिपोर्ट वाली फसल' } : { st: 'State', m: 'Mandis', c: 'Crops', t: 'Most reported crop' };
  const crops = f.ranked.filter((c) => built().has(pathFor(lang, `/mandi-bhav/crop/${c.slug}/`)));
  const alpha = crops.slice().sort((a, b) => a.name.localeCompare(b.name)).map((c) => ({ text: lang === 'hi' ? m.cropHi[c.slug] ?? c.name : c.name, href: pathFor(lang, `/mandi-bhav/crop/${c.slug}/`) }));
  const hiPrimary = lang === 'hi';
  return {
    answer: { label: hiPrimary ? `${dEn} को रिपोर्ट हुई मंडियां` : `Mandis reporting on ${dEn}`, value: String(f.markets), unit: hiPrimary ? 'मंडियां' : 'mandis', date: dEn,
      note: f.top ? (hiPrimary ? `सबसे आम भाव ${f.top.name} का ${rs(f.top.modal)} प्रति क्विंटल` : `Most reported crop ${f.top.name}, modal ${rs(f.top.modal)} per quintal`) : undefined,
      extra: [{ k: hiPrimary ? 'राज्य' : 'states', v: String(f.states) }, { k: hiPrimary ? 'फसलें' : 'crops', v: String(f.crops) }] },
    tables: [
      { caption: hiPrimary ? 'राज्य-वार मंडियां' : 'Mandis by state', cols: [{ key: 'state', label: labels.st }, { key: 'mandis', label: labels.m, right: true, num: true }, { key: 'crops', label: labels.c, right: true, num: true }, { key: 'top', label: labels.t }], rows: srowsOut },
      { caption: hiPrimary ? 'आज सबसे ज़्यादा रिपोर्ट वाली फसलें' : 'Top crops today', cols: [{ key: 'crop', label: hiPrimary ? 'फसल' : 'Crop' }, { key: 'mandis', label: hiPrimary ? 'मंडियां' : 'Mandis', right: true, num: true }, { key: 'states', label: hiPrimary ? 'राज्य' : 'States', right: true, num: true }, { key: 'qtl', label: hiPrimary ? 'सबसे आम भाव (₹/क्विंटल)' : 'Modal (₹/qtl)', right: true, num: true }, { key: 'kg', label: hiPrimary ? 'प्रति किलो (₹)' : 'Per kg (₹)', right: true, num: true }], rows: topOut },
    ],
    linkList: { caption: hiPrimary ? 'फसल खोजें' : 'Find a crop', links: alpha },
    trend: null,
    prose: hubProse(lang, seed, { date: dEn, markets: f.markets, states: f.states, crops: f.crops, top: f.top ? { name: f.top.name, modal: f.top.modal } : null, topStates: f.topStates }),
    faqs: faqsFor(lang, 'hub', { date: m.date }),
    related: [
      { text: hiPrimary ? 'एमएसपी सूची' : 'MSP list', href: pathFor(lang, '/msp/') },
      { text: hiPrimary ? 'फसल मूल्य कैलकुलेटर' : 'Crop value calculator', href: pathFor(lang, '/crop-value-calculator/') },
      { text: hiPrimary ? 'फसल मुनाफा कैलकुलेटर' : 'Crop profit calculator', href: pathFor(lang, '/crop-profit-calculator/') },
    ].concat(srows.slice(0, 5).map((r) => ({ text: r.name, href: pathFor(lang, `/mandi-bhav/${r.s}/`) }))),
    ...base,
  };
}

function state(m: Model, lang: Lang, seed: string, entry: PageEntry, dEn: string, base: any): Content {
  const slug = segments(entry.url)[1];
  const f = stateFacts(m, slug);
  const name = sname(slug);
  const hiN = shi(slug);
  const hiPrim = lang === 'hi';
  const cropsOut = f.ranked.slice(0, 25).map((c) => ({ crop: link(pathFor(lang, `/mandi-bhav/crop/${c.slug}/${slug}/`), c.name), mandis: c.mandis, qtl: rs(c.modal), kg: rsKg(c.modal) }));
  const mandiRows = f.markets_.sort((a, b) => a[1].name.localeCompare(b[1].name)).slice(0, 400).map(([mslug, x]) => {
    const district = m.rows.find((r) => r.state === slug && r.marketSlug === mslug)?.district ?? '—';
    const key = `${slug}/${mslug}`;
    return { mandi: link(pathFor(lang, `/mandi-bhav/${slug}/${mslug}/`), x.name), district, crops: m.markets.get(key)?.rows.filter((r) => dayDiff(r.date, m.date) < WINDOW_DAYS).length ?? 0 };
  });
  const siblings = stateList().filter((s) => s.slug !== slug && m.stateRows.has(s.slug)).slice(0, 8).map((s) => ({ text: lang === 'hi' ? s.name_hi ?? s.name : s.name, href: pathFor(lang, `/mandi-bhav/${s.slug}/`) }));
  return {
    answer: { label: hiPrim ? `${hiN}: ${dEn} की मंडियां` : `${name} mandis, ${dEn}`, value: String(f.markets), unit: hiPrim ? 'मंडियां' : 'mandis', date: dEn,
      note: f.top ? (hiPrim ? `सबसे ज़्यादा रिपोर्ट वाली फसल ${f.top.name}` : `Most reported crop: ${f.top.name}`) : undefined,
      extra: [{ k: hiPrim ? 'ज़िले' : 'districts', v: String(f.districts) }, { k: hiPrim ? 'फसलें' : 'crops', v: String(f.crops) }] },
    tables: [
      { caption: hiPrim ? `${hiN} में फसलों के भाव` : `Crop prices in ${name}`, cols: [{ key: 'crop', label: hiPrim ? 'फसल' : 'Crop' }, { key: 'mandis', label: hiPrim ? 'मंडियां' : 'Mandis', right: true, num: true }, { key: 'qtl', label: hiPrim ? 'सबसे आम भाव (₹/क्विंटल)' : 'Modal (₹/qtl)', right: true, num: true }, { key: 'kg', label: hiPrim ? 'प्रति किलो (₹)' : 'Per kg (₹)', right: true, num: true }], rows: cropsOut },
      { caption: hiPrim ? 'मंडियां (ज़िले के हिसाब से)' : 'Mandis by district', cols: [{ key: 'mandi', label: hiPrim ? 'मंडी' : 'Mandi' }, { key: 'district', label: hiPrim ? 'ज़िला' : 'District' }, { key: 'crops', label: hiPrim ? 'फसलें' : 'Crops', right: true, num: true }], rows: mandiRows },
    ],
    trend: null,
    prose: stateProse(lang, seed, { name: hiPrim ? hiN : name, date: dEn, markets: f.markets, districts: f.districts, crops: f.crops, top: f.top ? { name: f.top.name, modal: f.top.modal } : null, hi: f.hi ? { modal: f.hi.modal, mandi: f.hi.mandi, name: '' } : null, lo: f.lo ? { modal: f.lo.modal, mandi: f.lo.mandi, name: '' } : null, multi: f.multi, widest: f.ranked.slice(0, 3).map((c) => (lang === 'hi' ? m.cropHi[c.slug] ?? c.name : c.name)) }),
    faqs: faqsFor(lang, 'state', { name: name, name_hi: hiN, date: m.date, markets: f.markets, districts: f.districts, top: f.top, busiest: busiestMandi(m, slug) }),
    related: [{ text: hiPrim ? 'आज का मंडी भाव' : 'Mandi bhav today', href: pathFor(lang, '/mandi-bhav/') }, { text: hiPrim ? 'एमएसपी सूची' : 'MSP list', href: pathFor(lang, '/msp/') }, { text: hiPrim ? 'फसल मूल्य कैलकुलेटर' : 'Crop value calculator', href: pathFor(lang, '/crop-value-calculator/') }, ...siblings],
    ...base,
  };
}

/** Districts with the most mandis in a crop-in-state row set, most first (up to 3). */
function topDistricts(rows: Row[]): { name: string; n: number }[] {
  const by = new Map<string, Set<string>>();
  for (const r of rows) { const x = by.get(r.district) ?? new Set<string>(); x.add(r.marketSlug); by.set(r.district, x); }
  return [...by.entries()].map(([name, set]) => ({ name, n: set.size })).sort((a, b) => b.n - a.n || a.name.localeCompare(b.name)).slice(0, 3);
}

/** Mandi of the state with the most distinct crops today. */
function busiestMandi(m: Model, state: string): { name: string; n: number } | null {
  const cur = recentRows(m.stateRows.get(state) ?? [], m.date, WINDOW_DAYS);
  const by = new Map<string, { name: string; crops: Set<string> }>();
  for (const r of cur) { const x = by.get(r.marketSlug) ?? { name: r.market, crops: new Set<string>() }; x.crops.add(r.crop); by.set(r.marketSlug, x); }
  const best = [...by.values()].sort((a, b) => b.crops.size - a.crops.size || a.name.localeCompare(b.name))[0];
  return best ? { name: best.name, n: best.crops.size } : null;
}

function market(m: Model, lang: Lang, seed: string, entry: PageEntry, dEn: string, snaps: Snapshot[], base: any): Content {
  const parts = segments(entry.url);
  const key = `${parts[1]}/${parts[2]}`;
  const f = marketFacts(m, key, snaps);
  const mk = f.mk;
  const cur = mk.rows.filter((r) => dayDiff(r.date, m.date) < WINDOW_DAYS);
  const rowsOut = cur.slice().sort((a, b) => a.cropName.localeCompare(b.cropName) || b.modal - a.modal).slice(0, 300).map((r) => {
    const prev = prevModal(snaps, m.date, mk.state, mk.name, r.crop, r.variety);
    return { crop: link(pathFor(lang, `/mandi-bhav/crop/${r.crop}/`), r.cropName + (r.variety ? ` (${r.variety})` : '')), min: rs(r.min), modal: rs(r.modal), max: rs(r.max), kg: rsKg(r.modal), chg: prev == null ? '—' : `${change(r.modal, prev).dir === 'up' ? '▲' : change(r.modal, prev).dir === 'down' ? '▼' : ''} ${rs(Math.abs(r.modal - prev))}`.trim() };
  });
  const near = f.near.map((n) => ({ crop: n.crop, mandi: link(pathFor(lang, `/mandi-bhav/${n.key}/`), n.mandi), modal: rs(n.modal), diff: rs(n.diff), where: n.sameDistrict ? (lang === 'hi' ? 'उसी ज़िले में' : 'same district') : (lang === 'hi' ? 'राज्य में' : 'elsewhere in state') }));
  const dSlug = mk.rows[0]?.districtSlug;
  const sib = new Map<string, string>();
  for (const r of m.rows) if (r.state === mk.state && r.districtSlug === dSlug && r.marketSlug !== mk.slug && dayDiff(r.date, m.date) < WINDOW_DAYS) sib.set(r.marketSlug, r.market);
  const districtLinks = [...sib.entries()].sort((a, b) => a[1].localeCompare(b[1])).slice(0, 6).map(([ms, n]) => ({ text: n, href: pathFor(lang, `/mandi-bhav/${mk.state}/${ms}/`) }));
  const tables: Table[] = [{ caption: lang === 'hi' ? `${mk.name} के आज के भाव` : `${mk.name}: today's prices`, cols: [{ key: 'crop', label: lang === 'hi' ? 'फसल' : 'Crop' }, { key: 'min', label: 'Min (₹/qtl)', right: true, num: true }, { key: 'modal', label: 'Modal (₹/qtl)', right: true, num: true }, { key: 'max', label: 'Max (₹/qtl)', right: true, num: true }, { key: 'kg', label: '₹/kg', right: true, num: true }, { key: 'chg', label: lang === 'hi' ? 'पिछले दिन से' : 'vs earlier day', right: true }], rows: rowsOut }];
  if (near.length) tables.push({ caption: lang === 'hi' ? 'पास की मंडियां जहां ज़्यादा भाव है' : 'Nearby mandis paying more', cols: [{ key: 'crop', label: lang === 'hi' ? 'फसल' : 'Crop' }, { key: 'mandi', label: lang === 'hi' ? 'मंडी' : 'Mandi' }, { key: 'modal', label: 'Modal (₹/qtl)', right: true, num: true }, { key: 'diff', label: lang === 'hi' ? 'अंतर' : 'Difference', right: true, num: true }, { key: 'where', label: lang === 'hi' ? 'कहां' : 'Where' }], rows: near });
  return {
    answer: { label: lang === 'hi' ? `${mk.name} मंडी: ${dEn}` : `${mk.name} mandi, ${dEn}`, value: String(new Set(cur.map((r) => r.crop)).size), unit: lang === 'hi' ? 'फसलें' : 'crops', date: dEn,
      note: f.top ? (lang === 'hi' ? `सबसे ज़्यादा आवक: ${f.top.name}, ${rs(f.top.modal)} प्रति क्विंटल` : `Most arrivals: ${f.top.name}, ${rs(f.top.modal)} per quintal`) : undefined,
      extra: [{ k: lang === 'hi' ? 'ज़िला' : 'district', v: mk.district }] },
    tables,
    trend: null,
    prose: marketProse(lang, seed, { name: mk.name, state: sname(mk.state), district: mk.district, date: dEn, crops: new Set(cur.map((r) => r.crop)).size, top: f.top ? { name: f.top.name, modal: f.top.modal } : null, near: f.near[0] ? { mandi: f.near[0].mandi, modal: f.near[0].modal, diff: f.near[0].diff, crop: f.near[0].crop, sameDistrict: f.near[0].sameDistrict } : null, days: f.days, top3: f.crops.slice(0, 3).map((c) => (lang === 'hi' ? m.cropHi[c.slug] ?? c.name : c.name)), district: mk.district, stateName: sname(mk.state), quotes: cur.length, spread: f.top && f.crops.length > 1 ? f.crops[0].modal - f.crops[f.crops.length - 1].modal : null }),
    faqs: faqsFor(lang, 'market', { name: mk.name, date: m.date, top: f.top, near: f.near[0] ? { mandi: f.near[0].mandi, crop: f.near[0].crop, diff: f.near[0].diff } : null }),
    related: [{ text: `${sname(mk.state)}`, href: pathFor(lang, `/mandi-bhav/${mk.state}/`) }, ...districtLinks, ...f.crops.slice(0, 4).map((c) => ({ text: c.name, href: pathFor(lang, `/mandi-bhav/crop/${c.slug}/`) }))],
    ...base,
  };
}

/** Modal price of the same crop and variety at the same market, from the latest snapshot before today (within 7 days). */
function prevModal(snaps: Snapshot[], today: string, state: string, mname: string, crop: string, variety: string): number | null {
  let best: { d: string; v: number } | null = null;
  for (const s of snaps) {
    const d = dayDiff(s.date, today);
    if (d <= 0 || d >= 7) continue;
    for (const r of s.records) {
      if (r[0] !== state || marketName(r[2]) !== mname || String(r[4]).trim() !== variety) continue;
      if (rawSlug(r[3]) !== crop) continue;
      if (!best || s.date > best.d) best = { d: s.date, v: r[8] };
    }
  }
  return best ? best.v : null;
}

function crop(m: Model, lang: Lang, seed: string, entry: PageEntry, dEn: string, snaps: Snapshot[], base: any): Content {
  const slug = segments(entry.url)[2];
  const f = cropFacts(m, slug)!;
  const hiPrim = lang === 'hi';
  const msp = mspRows().find((r) => r.slug === slug);
  const mspOut = msp ? { season: MSP_SEASON(), value: msp.msp, diff: msp.diff ?? 0 } : null;
  const statesOut = f.states.map((s) => ({ state: link(pathFor(lang, `/mandi-bhav/crop/${slug}/${s.state}/`), sname(s.state)), mandis: s.mandis, min: rs(s.min), modal: rs(s.modal), max: rs(s.max), kg: rsKg(s.modal) }));
  const series = cropSeries(snaps, m, slug);
  const trend = trendOrNull(series);
  const prevPoint = series.length >= 2 ? series[series.length - 2] : null;
  const cur = f.median;
  const answer = { label: hiPrim ? `${f.nameHi} का सबसे आम भाव: ${dEn}` : `${f.name} median modal price, ${dEn}`, value: cur == null ? null : rs(cur), unit: hiPrim ? 'प्रति क्विंटल' : 'per quintal', date: dEn,
    change: prevPoint && cur != null ? change(cur, prevPoint.value) : null,
    note: hiPrim ? `${rsKg(cur)} प्रति किलो` : `${rsKg(cur)} per kg`,
    extra: [{ k: hiPrim ? 'मंडियां' : 'mandis', v: String(f.mandiCount) }, { k: hiPrim ? 'राज्य' : 'states', v: String(f.states.length) }] };
  const tables: Table[] = [
    { caption: hiPrim ? `${f.nameHi} के राज्य-वार भाव` : `${f.name} prices by state`, cols: [{ key: 'state', label: hiPrim ? 'राज्य' : 'State' }, { key: 'mandis', label: hiPrim ? 'मंडियां' : 'Mandis', right: true, num: true }, { key: 'min', label: 'Min (₹/qtl)', right: true, num: true }, { key: 'modal', label: 'Modal (₹/qtl)', right: true, num: true }, { key: 'max', label: 'Max (₹/qtl)', right: true, num: true }, { key: 'kg', label: '₹/kg', right: true, num: true }], rows: statesOut },
  ];
  if (f.top && f.low) tables.push({ caption: hiPrim ? 'सबसे महंगी और सबसे सस्ती मंडी' : 'Highest and lowest mandi', cols: [{ key: 'which', label: hiPrim ? 'कौन सी' : 'Which' }, { key: 'mandi', label: hiPrim ? 'मंडी' : 'Mandi' }, { key: 'modal', label: 'Modal (₹/qtl)', right: true, num: true }], rows: [{ which: hiPrim ? 'सबसे ऊंचा' : 'Highest', mandi: f.top.mandi, modal: rs(f.top.modal) }, { which: hiPrim ? 'सबसे नीचा' : 'Lowest', mandi: f.low.mandi, modal: rs(f.low.modal) }] });
  return {
    answer,
    tables,
    trend: { points: trend, label: `${f.name}: modal price trend`, line: L[lang].trendLater },
    prose: cropProse(lang, seed, { name: hiPrim ? f.nameHi! : f.name, date: dEn, median: cur, states: f.states.length, mandis: f.mandiCount, top: f.top ? { name: '', modal: f.top.modal, mandi: f.top.mandi } : null, low: f.low ? { name: '', modal: f.low.modal, mandi: f.low.mandi } : null, msp: mspOut ? { value: mspOut.value, diff: mspOut.diff } : null, season: mspOut ? mspOut.season : null, hiState: f.states[0] ? { name: sname(f.states[0].state), modal: f.states[0].modal } : null, most: f.states.length ? (() => { const x = f.states.reduce((a, b) => (b.mandis > a.mandis ? b : a)); return { name: sname(x.state), n: x.mandis }; })() : null, loState: f.states.length > 1 ? { name: sname(f.states[f.states.length - 1].state), modal: f.states[f.states.length - 1].modal } : null }),
    faqs: faqsFor(lang, 'crop', { name: f.name, nameHi: f.nameHi ?? f.name, date: m.date, median: cur, mandiCount: f.mandiCount, msp: mspOut ? { value: mspOut.value, diff: mspOut.diff, season: mspOut.season } : null, top: f.top, low: f.low }),
    related: [{ text: hiPrim ? 'एमएसपी सूची' : 'MSP list', href: pathFor(lang, '/msp/') }, ...f.states.slice(0, 6).map((s) => ({ text: `${f.name} in ${sname(s.state)}`, href: pathFor(lang, `/mandi-bhav/crop/${slug}/${s.state}/`) })), { text: hiPrim ? 'फसल मूल्य कैलकुलेटर' : 'Crop value calculator', href: pathFor(lang, '/crop-value-calculator/') }],
    ...base,
  };
}
/** Daily median series for one crop across all snapshots plus the current day (oldest first). */
function cropSeries(snaps: Snapshot[], m: Model, slug: string): Point[] {
  return dailySeries(allDays(snaps, m, (r) => r.crop === slug), () => true);
}
/** Snapshots (raw names) plus today's rows, filtered by a model-row predicate for today and a raw-record predicate for history. */
function allDays(snaps: Snapshot[], m: Model, keepToday: (r: Row) => boolean): Snapshot[] {
  const cur: Snapshot = { date: m.date, records: m.rows.filter(keepToday).map((r) => [r.state, r.district, r.market, r.cropName, r.variety, r.grade, r.min, r.max, r.modal, r.date] as [string, string, string, string, string, string, number, number, number, string]) };
  return [...snaps.filter((s) => s.date !== m.date), cur];
}

function cropState(m: Model, lang: Lang, seed: string, entry: PageEntry, dEn: string, snaps: Snapshot[], base: any): Content {
  const parts = segments(entry.url);
  const slug = parts[2], st = parts[3];
  const f = cropStateFacts(m, slug, st);
  const c = m.crops.get(slug)!;
  const hiPrim = lang === 'hi';
  const rows = f.rows.slice(0, 200).map((r) => ({ mandi: link(pathFor(lang, `/mandi-bhav/${st}/${r.marketSlug}/`), r.market), district: r.district, variety: r.variety || '—', min: rs(r.min), modal: rs(r.modal), max: rs(r.max), kg: rsKg(r.modal) }));
  const trend = trendOrNull(stateSeries(snaps, m, slug, st));
  const tables: Table[] = [{ caption: hiPrim ? `${shi(st)} में ${c.nameHi ?? c.name} की मंडियां` : `${c.name} in each mandi of ${sname(st)}`, cols: [{ key: 'mandi', label: hiPrim ? 'मंडी' : 'Mandi' }, { key: 'district', label: hiPrim ? 'ज़िला' : 'District' }, { key: 'variety', label: hiPrim ? 'किस्म' : 'Variety' }, { key: 'min', label: 'Min (₹/qtl)', right: true, num: true }, { key: 'modal', label: 'Modal (₹/qtl)', right: true, num: true }, { key: 'max', label: 'Max (₹/qtl)', right: true, num: true }, { key: 'kg', label: '₹/kg', right: true, num: true }], rows }];
  const hiN = hiPrim ? (c.nameHi ?? c.name) : c.name;
  return {
    answer: { label: hiPrim ? `${shi(st)} में ${hiN}: ${dEn}` : `${c.name} in ${sname(st)}, ${dEn}`, value: rs(f.median), unit: hiPrim ? 'प्रति क्विंटल' : 'per quintal', date: dEn,
      note: hiPrim ? `${rsKg(f.median)} प्रति किलो` : `${rsKg(f.median)} per kg`, extra: [{ k: hiPrim ? 'मंडियां' : 'mandis', v: String(f.mandis) }, { k: hiPrim ? 'ज़िले' : 'districts', v: String(f.districts) }] },
    tables,
    trend: { points: trend, label: `${c.name} in ${sname(st)}`, line: L[lang].trendLater },
    prose: cropStateProse(lang, seed, { crop: hiN, state: hiPrim ? shi(st) : sname(st), date: dEn, mandis: f.mandis, median: f.median, high: f.top ? { mandi: f.top.mandi, modal: f.top.modal, name: '' } : null, low: f.low ? { mandi: f.low.mandi, modal: f.low.modal, name: '' } : null, districts: f.districts, current: f.current, national: cropFacts(m, slug)?.median ?? null, rank: (() => { const all = cropFacts(m, slug)?.states ?? []; const i = all.findIndex((x) => x.state === st); return i < 0 ? 0 : i + 1; })(), ofStates: cropFacts(m, slug)?.states.length ?? 0, topDistricts: topDistricts(f.rows) }),
    faqs: faqsFor(lang, 'crop-state', { nameHi: c.nameHi ?? c.name, name: c.name, state_hi: shi(st), state: sname(st), date: m.date, median: f.median, mandis: f.mandis, top: f.top }),
    related: [{ text: hiPrim ? `${c.nameHi ?? c.name} का भाव` : `${c.name} price today`, href: pathFor(lang, `/mandi-bhav/crop/${slug}/`) }, { text: hiPrim ? `${shi(st)} मंडी भाव` : `${sname(st)} mandi bhav`, href: pathFor(lang, `/mandi-bhav/${st}/`) }, ...stateList().filter((s) => s.slug !== st && (m.cropStateRows.get(`${slug}/${s.slug}`) ?? []).length >= 3).slice(0, 6).map((s) => ({ text: `${c.name} in ${sname(s.slug)}`, href: pathFor(lang, `/mandi-bhav/crop/${slug}/${s.slug}/`) }))],
    ...base,
  };
}
function stateSeries(snaps: Snapshot[], m: Model, slug: string, st: string): Point[] {
  return dailySeries(allDays(snaps, m, (r) => r.crop === slug && r.state === st), (r) => r[0] === st && rawSlug(r[3]) === slug);
}
/** Commodity raw name (history or today) -> crop slug, via the same alias table the model uses. */
function rawSlug(raw: string): string { return cropFor(raw, loadAliases()).slug; }

function msp(m: Model, lang: Lang, seed: string, dEn: string, base: any): Content {
  const hiPrim = lang === 'hi';
  const season = mspSeasonYears() ? `${mspSeasonYears()} ${hiPrim ? 'रबी' : 'Rabi'}` : 'current season';
  const rows = mspRows();
  const tableRows = rows.map((r) => {
    const cf = r.slug ? cropFacts(m, r.slug) : null;
    return { crop: r.slug && built().has(pathFor(lang, `/mandi-bhav/crop/${r.slug}/`)) ? { text: hiPrim && r.cropHi ? r.cropHi : r.crop, href: pathFor(lang, `/mandi-bhav/crop/${r.slug}/`) } : hiPrim && r.cropHi ? r.cropHi : r.crop, msp: rs(r.msp), prev: r.prev == null ? '—' : rs(r.prev), chg: r.diff == null ? '—' : `▲ ${rs(r.diff)}`, today: cf && cf.median != null ? rs(cf.median) : '—' };
  });
  const sorted = rows.filter((r) => r.diff != null).sort((a, b) => (b.diff ?? 0) - (a.diff ?? 0));
  const top = sorted[0] ? { crop: sorted[0].crop, diff: sorted[0].diff ?? 0 } : null;
  const low = sorted.length > 1 ? { crop: sorted[sorted.length - 1].crop, diff: sorted[sorted.length - 1].diff ?? 0 } : null;
  const answer = { label: hiPrim ? `गेहूं का एमएसपी, ${season}` : `Wheat MSP, ${season}`, value: rows.find((r) => r.slug === 'wheat') ? rs(rows.find((r) => r.slug === 'wheat')!.msp) : null, unit: hiPrim ? 'प्रति क्विंटल' : 'per quintal', date: dEn,
    note: hiPrim ? `${rows.length} रबी फसलों की सूची` : `List of ${rows.length} rabi crops`, extra: [] as { k: string; v: string }[] };
  return {
    answer,
    tables: [{ caption: hiPrim ? `${season} के एमएसपी` : `MSP for ${season}`, cols: [{ key: 'crop', label: hiPrim ? 'फसल' : 'Crop' }, { key: 'msp', label: hiPrim ? 'एमएसपी (₹/क्विंटल)' : 'MSP (₹/qtl)', right: true, num: true }, { key: 'prev', label: hiPrim ? 'पिछला सीज़न' : 'Previous season', right: true, num: true }, { key: 'chg', label: hiPrim ? 'बदलाव' : 'Change', right: true }, { key: 'today', label: hiPrim ? 'आज का सबसे आम मंडी भाव' : 'Mandi modal today', right: true }], rows: tableRows }],
    trend: null,
    prose: mspProse(lang, seed, { season, count: rows.length, top: top ? { crop: top.crop, diff: top.diff } : null, low: low ? { crop: low.crop, diff: low.diff } : null, names: rows.map((r) => (lang === 'hi' && r.cropHi ? r.cropHi : r.crop)), avg: rows.length ? Math.round(rows.reduce((a, b) => a + b.msp, 0) / rows.length) : null, maxPrice: rows.length ? (() => { const x = rows.reduce((a, b) => (b.msp > a.msp ? b : a)); return { crop: x.crop, value: x.msp }; })() : null, minPrice: rows.length ? (() => { const x = rows.reduce((a, b) => (b.msp < a.msp ? b : a)); return { crop: x.crop, value: x.msp }; })() : null }),
    faqs: faqsFor(lang, 'msp', { season, date: m.date }),
    related: [{ text: hiPrim ? 'आज का मंडी भाव' : 'Mandi bhav today', href: pathFor(lang, '/mandi-bhav/') }, { text: hiPrim ? 'फसल मूल्य कैलकुलेटर' : 'Crop value calculator', href: pathFor(lang, '/crop-value-calculator/') }],
    ...base,
  };
}
