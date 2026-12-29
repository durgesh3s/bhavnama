/** Mandi section entries. Pure and deterministic given the mandi model and the snapshot history. */
import type { PageEntry, SectionModule, Lang } from '../../seo/types';
import { loadModel, type Model } from './model';
import { loadSnapshots, type Snapshot } from './history';
import { hubFacts, stateFacts, marketFacts, cropFacts, cropStateFacts, cropRank, WINDOW_DAYS, WINDOW_CROP_STATE_DAYS } from './facts';
import { applyBudget, type BudgetCandidate } from './budget';
import { fmtDate } from '../../lib/format';
import { states as stateList } from '../../lib/data';
import { dayDiff, marketName } from './normalise';
import { rs } from './copy';
import { mspRows, mspFor, mspSeasonYears } from './msp';
import { MARKET_PAGES_INDEXED, CROP_STATE_MIN_MANDIS } from './indexing';

export const MANDI_CALCS = { value: 'crop-value-calculator', profit: 'crop-profit-calculator' } as const;
/** Keep a name short enough for titles. */
const titleName = (name: string, max: number) => (name.length <= max ? name : name.slice(0, max - 1).replace(/\s+\S*$/, '') + '…');
/** Use the first candidate that fits in 70 characters; the last candidate is used as-is. */
const fitTitle = (full: string, fallbacks: string[]) => { if (full.length <= 70) return full; for (const f of fallbacks) if (f.length <= 70) return f; return fallbacks[fallbacks.length - 1].slice(0, 70); };
/** Crop name without the parenthetical variant names, for titles and primary queries. */
const shortCrop = (name: string) => name.replace(/\s*\([^)]*\)\s*$/, '').trim();
const clip = (s: string, n = 155) => (s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…');

const crumbsFor = (lang: Lang, items: { name: string; url: string }[]) => [{ name: lang === 'hi' ? 'होम' : 'Home', url: lang === 'hi' ? '/hi/' : '/' }, ...items];

/** Build one en/hi pair (or en only). */
function pair(base: Omit<PageEntry, 'url' | 'lang' | 'alternate' | 'crumbs'> & { en: { url: string; title: string; h1: string; description: string; primary: string; secondary: string[]; crumbs: { name: string; url: string }[] }; hi?: { url: string; title: string; h1: string; description: string; primary: string; secondary: string[]; crumbs: { name: string; url: string }[] } | null }): PageEntry[] {
  const { en, hi, ...rest } = base;
  const out: PageEntry[] = [];
  const enE: PageEntry = { ...rest, url: en.url, lang: 'en', title: en.title, h1: en.h1, description: en.description, primary: en.primary, secondary: en.secondary, crumbs: crumbsFor('en', en.crumbs), alternate: hi ? hi.url : undefined } as PageEntry;
  out.push(enE);
  if (hi) out.push({ ...rest, url: hi.url, lang: 'hi', title: hi.title, h1: hi.h1, description: hi.description, primary: hi.primary, secondary: hi.secondary, crumbs: crumbsFor('hi', hi.crumbs), alternate: en.url } as PageEntry);
  return out;
}

/** Last budget result (for docs/DECISIONS_mandi.md and the build log). */
export const budgetReport: { value: (import('./budget').BudgetResult & { fixed: number; candidates: number }) | null } = { value: null };

export function buildEntries(m: Model, snaps: Snapshot[]): PageEntry[] {
  const date = m.date;
  const dEn = fmtDate(date, 'en'), dHi = fmtDate(date, 'hi');
  const lastmod = m.updatedAt;
  const fx = m.fixture ? { fixture: true } : {};
  const base = { section: 'mandi' as const, sitemap: 'mandi', intent: '', props: {}, lastmod, ...fx };
  const hub = hubFacts(m);
  const out: PageEntry[] = [];
  const mspOk = mspRows().length > 0;

  // Hub
  out.push(...pair({ ...base, type: 'mandi-hub', intent: 'mandi-hub', indexable: true, group: 'mandi-hub', props: {},
    en: { url: '/mandi-bhav/', title: `Mandi Bhav Today (${dEn}): Crop Rates from Mandis`, h1: 'Mandi Bhav Today', description: clip(`Mandi bhav for ${dEn}: ${hub.markets} mandis in ${hub.states} states. ${hub.top ? `${hub.top.name} modal ${rs(hub.top.modal)}/qtl.` : ''} Per quintal and per kg.`), primary: 'mandi bhav today', secondary: ['aaj ka mandi bhav'], crumbs: [{ name: 'Mandi Bhav', url: '/mandi-bhav/' }] },
    hi: { url: '/hi/mandi-bhav/', title: `आज का मंडी भाव (${dHi}): फसलों के भाव`, h1: 'आज का मंडी भाव', description: clip(`${dHi} के मंडी भाव: ${hub.markets} मंडियां, ${hub.states} राज्य। प्रति क्विंटल और प्रति किलो भाव।`), primary: 'आज का मंडी भाव', secondary: ['मंडी भाव आज'], crumbs: [{ name: 'मंडी भाव', url: '/hi/mandi-bhav/' }] } }));

  // States (reported in the last 7 days)
  for (const s of stateList()) {
    const rows = m.stateRows.get(s.slug);
    if (!rows || !rows.some((r) => dayDiff(r.date, date) < WINDOW_DAYS)) continue;
    const f = stateFacts(m, s.slug);
    out.push(...pair({ ...base, type: 'mandi-state', indexable: true, group: 'mandi-state', section: 'mandi',
      en: { url: `/mandi-bhav/${s.slug}/`, title: `${s.name} Mandi Bhav Today (${dEn})`, h1: `${s.name} Mandi Bhav Today`, description: clip(`${s.name} mandi bhav for ${dEn}: ${f.markets} mandis in ${f.districts} districts. ${f.top ? `${f.top.name} modal ${rs(f.top.modal)}/qtl.` : ''}`), primary: `${s.name.toLowerCase()} mandi bhav`, secondary: [`${s.name.toLowerCase()} mandi rate today`], crumbs: [{ name: 'Mandi Bhav', url: '/mandi-bhav/' }, { name: s.name, url: `/mandi-bhav/${s.slug}/` }] },
      hi: { url: `/hi/mandi-bhav/${s.slug}/`, title: `${s.name_hi ?? s.name} मंडी भाव (${dHi})`, h1: `${s.name_hi ?? s.name} मंडी भाव`, description: clip(`${s.name_hi ?? s.name} के मंडी भाव, ${dHi}: ${f.markets} मंडियां, ${f.districts} ज़िले।`), primary: `${s.name_hi ?? s.name} मंडी भाव`, secondary: [], crumbs: [{ name: 'मंडी भाव', url: '/hi/mandi-bhav/' }, { name: s.name_hi ?? s.name, url: `/hi/mandi-bhav/${s.slug}/` }] } }));
  }

  // Market names that exist in more than one state get the state in primary, title and H1 (lint rules 1 and 2).
  const statesBySlug = new Map<string, Set<string>>();
  for (const mk of m.markets.values()) { const x = statesBySlug.get(mk.slug) ?? new Set<string>(); x.add(mk.state); statesBySlug.set(mk.slug, x); }
  const ambiguousSlugs = new Set([...statesBySlug.entries()].filter(([, v]) => v.size > 1).map(([k]) => k));
  // Markets (reported in the last 7 days): en only
  const candidates: BudgetCandidate[] = [];
    for (const mk of m.markets.values()) {
    if (!mk.rows.some((r) => dayDiff(r.date, date) < WINDOW_DAYS)) continue;
    const sname = stateName(mk.state);
    const days = Math.max(1, snapDays(snaps, mk.state, mk.name));
    const url = `/mandi-bhav/${mk.state}/${mk.slug}/`;
    const amb = ambiguousSlugs.has(mk.slug);
    const nm = titleName(mk.name, 40);
    const qual = amb ? ` ${sname.toLowerCase()}` : '';
    const primary = `${nm.toLowerCase()} mandi bhav${qual}`;
    const h1 = amb ? `${nm} Mandi Bhav ${sname} Today` : `${nm} Mandi Bhav Today`;
    const title = fitTitle(amb ? `${nm} Mandi Bhav ${sname} Today (${dEn})` : `${nm} Mandi Bhav Today (${dEn})`, [amb ? `${nm} Mandi Bhav ${sname} Today` : `${nm} Mandi Bhav Today`]);
    const e = pair({ ...base, type: 'mandi-market', indexable: false, group: 'mandi-market', props: { key: mk.key },
      en: { url, title, h1, description: clip(`${mk.name} mandi bhav for ${dEn}: ${mk.rows.length} rows, ${sname}, ${mk.district} district. Per quintal and per kg.`), primary, secondary: [`${nm.toLowerCase()} mandi rate${qual}`], crumbs: [{ name: 'Mandi Bhav', url: '/mandi-bhav/' }, { name: sname, url: `/mandi-bhav/${mk.state}/` }, { name: mk.name, url }] },
      hi: null })[0];
    candidates.push({ url, kind: 'market', lang: 'en', mandis: 0, daysSeen: days });
    out.push(e);
  }

  // Crops (reported in the last 7 days); hi only where Hindi name exists
  const cropList = cropRank(m, m.rows.filter((r) => dayDiff(r.date, date) < WINDOW_DAYS));
  for (const c of cropList) {
    const cf = cropFacts(m, c.slug);
    if (!cf) continue;
    const en = { url: `/mandi-bhav/crop/${c.slug}/`, title: fitTitle(`${shortCrop(cf.name)} Price Today (${dEn}): Mandi Rate per Quintal`, [`${shortCrop(cf.name)} Price Today (${dEn})`, `${shortCrop(cf.name)} Price Today`]), h1: `${shortCrop(cf.name)} Price Today`, description: clip(`${shortCrop(cf.name)} price today (${dEn}): modal ${rs(cf.median)}/qtl across ${cf.mandiCount} mandis. Per quintal and per kg, state-wise.`), primary: `${shortCrop(cf.name).toLowerCase()} price today`, secondary: [`${c.slug.replace(/-/g, ' ')} ka bhav`], crumbs: [{ name: 'Mandi Bhav', url: '/mandi-bhav/' }, { name: 'Crops', url: '/mandi-bhav/' }, { name: cf.name, url: `/mandi-bhav/crop/${c.slug}/` }] };
    const hiName = cf.nameHi;
    const hi = hiName ? { url: `/hi/mandi-bhav/crop/${c.slug}/`, title: `${hiName} का भाव आज (${dHi}): मंडी रेट`, h1: `${hiName} का भाव आज`, description: clip(`${hiName} का आज का मंडी भाव (${dHi}): ${rs(cf.median)} प्रति क्विंटल, ${cf.mandiCount} मंडियों से।`), primary: `${hiName} का भाव`, secondary: [], crumbs: [{ name: 'मंडी भाव', url: '/hi/mandi-bhav/' }, { name: hiName, url: `/hi/mandi-bhav/crop/${c.slug}/` }] } : null;
    out.push(...pair({ ...base, type: 'mandi-crop', indexable: true, group: 'mandi-crop', props: { crop: c.slug }, en, hi }));
  }

  // Crop x state (3+ mandis in the last 14 days)
  for (const c of cropList) {
    const cf = cropFacts(m, c.slug);
    if (!cf) continue;
    for (const st of new Set(cf.cur.map((r) => r.state))) {
      const csf = cropStateFacts(m, c.slug, st);
      if (csf.mandis < 3) continue;
      const sname = stateName(st);
      const url = `/mandi-bhav/crop/${c.slug}/${st}/`;
      const en = { url, title: `${shortCrop(cf.name)} Price in ${sname} Today (${dEn})`, h1: `${shortCrop(cf.name)} Price in ${sname}`, description: clip(`${shortCrop(cf.name)} price in ${sname} for ${dEn}: modal ${rs(csf.median)}/qtl across ${csf.mandis} mandis.`), primary: `${shortCrop(cf.name).toLowerCase()} price in ${sname.toLowerCase()}`, secondary: [], crumbs: [{ name: 'Mandi Bhav', url: '/mandi-bhav/' }, { name: cf.name, url: `/mandi-bhav/crop/${c.slug}/` }, { name: sname, url }] };
      const hiName = cf.nameHi;
      const shi = stateHi(st);
      const hi = hiName ? { url: `/hi/mandi-bhav/crop/${c.slug}/${st}/`, title: `${shi} में ${hiName} का भाव (${dHi})`, h1: `${shi} में ${hiName} का भाव`, description: clip(`${shi} में ${hiName} का भाव, ${dHi}: ${rs(csf.median)} प्रति क्विंटल, ${csf.mandis} मंडियां।`), primary: `${shi} में ${hiName} का भाव`, secondary: [], crumbs: [{ name: 'मंडी भाव', url: '/hi/mandi-bhav/' }, { name: hiName, url: `/hi/mandi-bhav/crop/${c.slug}/` }, { name: shi, url: `/hi/mandi-bhav/crop/${c.slug}/${st}/` }] } : null;
      candidates.push({ url, kind: 'crop-state', lang: 'en', mandis: csf.mandis, daysSeen: 0, files: hi ? 2 : 1 });
      out.push(...pair({ ...base, type: 'mandi-crop-state', indexable: csf.mandis >= CROP_STATE_MIN_MANDIS, group: 'mandi-crop-state', props: { crop: c.slug, state: st }, en, hi }));
    }
  }

  // MSP
  const years = mspSeasonYears() || 'current season';
  if (mspOk) out.push(...pair({ ...base, type: 'mandi-msp', indexable: true, group: 'mandi-msp', props: {},
    en: { url: '/msp/', title: `MSP List ${years} Rabi: Minimum Support Price per Quintal`, h1: `MSP List ${years}`, description: clip(`MSP list ${years} rabi crops: minimum support price per quintal, with last season's rate and the change.`), primary: `MSP list ${years}`, secondary: ['MSP rate'], crumbs: [{ name: 'MSP', url: '/msp/' }] },
    hi: { url: '/hi/msp/', title: `एमएसपी सूची ${years} रबी: न्यूनतम समर्थन मूल्य`, h1: `एमएसपी सूची ${years}`, description: clip(`${years} रबी फसलों का एमएसपी: प्रति क्विंटल न्यूनतम समर्थन मूल्य और पिछले सीज़न से बदलाव।`), primary: `एमएसपी सूची ${years}`, secondary: [], crumbs: [{ name: 'एमएसपी', url: '/hi/msp/' }] } }));

  // Calculators
  out.push(...pair({ ...base, section: 'calc', sitemap: 'calculators', type: 'calc-crop-value', indexable: true, group: 'calc-crop-value', props: {},
    en: { url: '/crop-value-calculator/', title: 'Crop Value Calculator: Mandi Price per Quintal', h1: 'Crop Value Calculator', description: clip(`Crop value calculator: quantity times mandi price per quintal, with min, modal and max values. Prices for ${dEn} prefilled.`), primary: 'crop value calculator', secondary: ['crop price calculator'], crumbs: [{ name: 'Calculators', url: '/calculators/' }, { name: 'Crop value', url: '/crop-value-calculator/' }] },
    hi: { url: '/hi/crop-value-calculator/', title: 'फसल मूल्य कैलकुलेटर: मंडी भाव से कुल कीमत', h1: 'फसल मूल्य कैलकुलेटर', description: clip(`फसल मूल्य कैलकुलेटर: मात्रा और मंडी के भाव से कुल कीमत। ${dHi} के भाव पहले से भरे हैं।`), primary: 'फसल मूल्य कैलकुलेटर', secondary: [], crumbs: [{ name: 'कैलकुलेटर', url: '/hi/calculators/' }, { name: 'फसल मूल्य', url: '/hi/crop-value-calculator/' }] } }));
  out.push(...pair({ ...base, section: 'calc', sitemap: 'calculators', type: 'calc-crop-profit', indexable: true, group: 'calc-crop-profit', props: {},
    en: { url: '/crop-profit-calculator/', title: 'Crop Profit Calculator: Profit per Acre', h1: 'Crop Profit Calculator', description: clip(`Crop profit calculator: yield, price and costs per acre. Mandi price prefilled for ${dEn}, all values editable.`), primary: 'crop profit calculator', secondary: ['crop profit per acre'], crumbs: [{ name: 'Calculators', url: '/calculators/' }, { name: 'Crop profit', url: '/crop-profit-calculator/' }] },
    hi: { url: '/hi/crop-profit-calculator/', title: 'फसल मुनाफा कैलकुलेटर: एकड़ पर लाभ', h1: 'फसल मुनाफा कैलकुलेटर', description: clip(`फसल मुनाफा कैलकुलेटर: प्रति एकड़ उपज, भाव और खर्च। मंडी का भाव पहले से भरा है।`), primary: 'फसल मुनाफा कैलकुलेटर', secondary: [], crumbs: [{ name: 'कैलकुलेटर', url: '/hi/calculators/' }, { name: 'फसल मुनाफा', url: '/hi/crop-profit-calculator/' }] } }));

  // Budget: keep the mandi total under the ceiling (en + hi). Only market and crop-state entries can be cut.
  // A pair (en + hi) is cut together, keyed by its en url.
  const enOf = (e: PageEntry) => (e.lang === 'hi' ? e.alternate! : e.url);
  const cutable = new Set(candidates.map((c) => c.url));
  const fixed = out.filter((e) => !cutable.has(enOf(e))).length;
  const res = applyBudget(candidates, fixed + 1 /* sitemap file */, snaps.length);
  budgetReport.value = { ...res, fixed, candidates: candidates.length };
  const keep = new Set(res.kept);
  const kept = out.filter((e) => !cutable.has(enOf(e)) || keep.has(enOf(e)));
  if (MARKET_PAGES_INDEXED > 0) {
    const days = new Map(candidates.filter((c) => c.kind === 'market').map((c) => [c.url, c.daysSeen]));
    const best = [...days.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, MARKET_PAGES_INDEXED).map((x) => x[0]);
    const top = new Set(best);
    for (const e of kept) if (e.type === 'mandi-market' && top.has(e.url)) e.indexable = true;
  }
  return kept;
}

// Name helpers (state names from states.json; the model has names too)
let stateMap: Map<string, { name: string; name_hi: string | null }> | null = null;
function stateName(slug: string): string { stateMap ??= new Map(stateList().map((s) => [s.slug, { name: s.name, name_hi: s.name_hi ?? null }])); return stateMap.get(slug)?.name ?? slug; }
function stateHi(slug: string): string { stateMap ??= new Map(stateList().map((s) => [s.slug, { name: s.name, name_hi: s.name_hi ?? null }])); return stateMap.get(slug)?.name_hi ?? stateName(slug); }
function snapDays(snaps: Snapshot[], state: string, name: string): number {
  let n = 0;
  for (const s of snaps) if (s.records.some((r) => r[0] === state && marketName(r[2]) === name)) n++;
  return n;
}

export function getEntries(): PageEntry[] {
  const m = loadModel();
  if (!m) return [];
  return buildEntries(m, loadSnapshots());
}

export const section: SectionModule = { id: 'mandi' as any, getEntries };
