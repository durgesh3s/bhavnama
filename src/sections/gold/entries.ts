/**
 * Gold and silver page entries. `buildGoldEntries` is pure (tests call it with synthetic data);
 * `getEntries` feeds it the real data files and constants.
 * URL ownership: /gold-rate/ and /silver-rate/ own the rate queries; history pages only exist for months with 10+ days;
 * calculators own their own queries; /tola-to-gram/ owns conversions only.
 */
import type { PageEntry, Lang, Crumb, FaqItem, SectionModule } from '../../seo/types';
import { gold, goldHistory } from '../../lib/data';
import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { inr, fmtDate, ymd, type Change } from '../../lib/format';
import { datasetLd } from '../../seo/jsonld';
import { GOLD, SILVER, HIST, DISCLAIMER, CALC_COMMON } from './copy';
import { CALC_TEXT, type CalcKey } from './calc-copy';
import * as C from './calc';
import * as R from './rates';
import { num } from '../../lib/format';

export const DEFAULT_LASTMOD = '2026-12-24T00:00:00+05:30';
type Latest = R.LatestLike & { gst_pct: number };
export interface GoldInputs { latest: Latest | null; history: R.HistPoint[]; ltvTiers: C.LtvTier[]; lastmod?: string }

const L = (lang: Lang, en: string, hi: string) => (lang === 'hi' ? hi : en);
const pct = (n: number, d = 1) => n.toFixed(d);
const home = (lang: Lang): Crumb => ({ name: L(lang, 'Home', 'होम'), url: lang === 'hi' ? '/hi/' : '/' });
const hp = (lang: Lang, path: string) => (lang === 'hi' ? '/hi' + path : path);

/** Shared fields for every page. */
function base(lang: Lang, url: string, alternate: string, section: PageEntry['section'], type: string, title: string, h1: string, description: string,
  primary: string, secondary: string[], intent: string, indexable: boolean, lastmod: string, crumbs: Crumb[], props: Record<string, unknown>, extra: Partial<PageEntry> = {}): PageEntry {
  return { url, lang, type, section, primary, secondary, intent, alternate, title, h1, description, indexable, lastmod, sitemap: 'gold', crumbs, props, ...extra };
}

/* ---------- Rate pages (gold and silver) ---------- */

function rateSentences(lang: Lang, metal: 'gold' | 'silver', l: Latest, d: { date: string; ch: Change; prevDate: string | null }) {
  const g24 = l.gold24_per_g, s = l.silver_per_g;
  const v = metal === 'gold' ? g24 : s;
  const dutyPct = metal === 'gold' ? l.duty_gold_pct : l.duty_silver_pct;
  const pre = v / (1 + dutyPct / 100);
  const dutyAmt = v - pre;
  const gstAmt = v * (l.gst_pct / 100);
  const spot = metal === 'gold' ? l.xau_usd : l.xag_usd;
  const unit = 'troy ounce';
  const seed = d.date + metal;
  const en: string[] = [];
  const hi: string[] = [];
  if (lang === 'en') {
    en.push(R.variant(seed + 's1', [
      `On ${fmtDate(d.date)} the international spot price of ${metal} was US$${pct(spot, 2)} per ${unit}, and the ECB reference rate was ₹${pct(l.usd_inr, 2)} per US dollar (${fmtDate(l.usd_inr_date)}).`,
      `The spot price used on ${fmtDate(d.date)} was US$${pct(spot, 2)} per ${unit}, converted at ₹${pct(l.usd_inr, 2)} to the dollar from the ECB rate of ${fmtDate(l.usd_inr_date)}.`,
    ]));
    en.push(`Before duty that comes to ${inr(pre, 2)} per gram, because one ${unit} is 31.1035 grams: US$ price × rupee rate ÷ 31.1035.`);
    en.push(R.variant(seed + 's3', [
      `Import duty of ${dutyPct}% adds ${inr(dutyAmt, 2)} per gram, so the ${metal === 'gold' ? '24K ' : ''}indicative rate is ${inr(v, 2)} per gram.`,
      `Adding the ${dutyPct}% import duty of ${inr(dutyAmt, 2)} per gram gives the indicative rate of ${inr(v, 2)} per gram${metal === 'gold' ? ' for 24K' : ''}.`,
    ]));
    en.push(`GST at ${l.gst_pct}% is not in the rate. It is shown as its own line, ${inr(gstAmt, 2)} per gram, and is added to the total on the calculators.`);
  } else {
    hi.push(R.variant(seed + 's1', [
      `${fmtDate(d.date, 'hi')} को ${metal === 'gold' ? 'सोने' : 'चांदी'} का अंतरराष्ट्रीय स्पॉट भाव US$${pct(spot, 2)} प्रति ट्रॉय औंस था, और ECB की विनिमय दर ₹${pct(l.usd_inr, 2)} प्रति डॉलर थी (${fmtDate(l.usd_inr_date, 'hi')})।`,
      `${fmtDate(d.date, 'hi')} के लिए स्पॉट भाव US$${pct(spot, 2)} प्रति ट्रॉय औंस लिया गया, और ${fmtDate(l.usd_inr_date, 'hi')} की ECB दर ₹${pct(l.usd_inr, 2)} प्रति डॉलर से बदला गया।`,
    ]));
    hi.push(`शुल्क से पहले यह ${inr(pre, 2)} प्रति ग्राम बैठता है, क्योंकि एक ट्रॉय औंस 31.1035 ग्राम का है: US$ भाव × रुपया दर ÷ 31.1035।`);
    hi.push(`${dutyPct}% आयात शुल्क से ${inr(dutyAmt, 2)} प्रति ग्राम जुड़ता है, इसलिए ${metal === 'gold' ? '24K का ' : ''}संकेतात्मक भाव ${inr(v, 2)} प्रति ग्राम है।`);
    hi.push(`GST ${l.gst_pct}% भाव में शामिल नहीं है। यह अलग लाइन में दिखता है, ${inr(gstAmt, 2)} प्रति ग्राम, और कैलकुलेटर में कुल रकम में जुड़ता है।`);
  }
  // change sentence
  let chText: string;
  if (d.ch.dir === 'na' || !d.prevDate) {
    chText = lang === 'hi'
      ? R.variant(seed + 'c', ['यह पहला दिन है जिसका भाव दर्ज है, इसलिए पिछले दिन से बदलाव अभी नहीं दिखाया जा सकता।', 'पिछले दिन का भाव अभी दर्ज नहीं है, इसलिए बदलाव नहीं दिखाया जा रहा।'])
      : R.variant(seed + 'c', ['This is the first day with a reading, so the change from the previous day is not shown yet.', 'No earlier reading is stored yet, so there is no day-on-day change to show.']);
  } else if (d.ch.dir === 'flat') {
    chText = lang === 'hi' ? `भाव ${fmtDate(d.prevDate, 'hi')} से बदला नहीं है।` : `The rate is unchanged from ${fmtDate(d.prevDate)}.`;
  } else {
    const a = inr(Math.abs(d.ch.abs), 2), p = pct(Math.abs(d.ch.pct ?? 0), 2);
    if (lang === 'hi') chText = `${fmtDate(d.prevDate, 'hi')} के मुकाबले भाव ${d.ch.dir === 'up' ? 'बढ़ा' : 'घटा'} है: ${a} (${p}%)।`;
    else chText = `${d.ch.dir === 'up' ? 'Up' : 'Down'} ${a} (${p}%) from the last reading on ${fmtDate(d.prevDate)}.`;
  }
  (lang === 'hi' ? hi : en).push(chText);
  return { en, hi, pre, dutyAmt, gstAmt, v };
}

function rateEntry(lang: Lang, metal: 'gold' | 'silver', inp: GoldInputs): PageEntry {
  const l = inp.latest;
  const lastmod = l?.updated_at ?? inp.lastmod ?? DEFAULT_LASTMOD;
  const url = hp(lang, metal === 'gold' ? '/gold-rate/' : '/silver-rate/');
  const alternate = lang === 'en' ? (metal === 'gold' ? '/hi/gold-rate/' : '/hi/silver-rate/') : (metal === 'gold' ? '/gold-rate/' : '/silver-rate/');
  const txt = metal === 'gold' ? (lang === 'en' ? GOLD.en : GOLD.hi) : (lang === 'en' ? SILVER.en : SILVER.hi);
  const primary = metal === 'gold' ? L(lang, 'gold rate today', 'सोने का भाव') : L(lang, 'silver rate today', 'चांदी का भाव');
  const secondary = metal === 'gold'
    ? (lang === 'en' ? ['gold price in india', '1 tola gold price', '22 carat gold rate', 'gold price today'] : ['आज सोने का भाव', 'सोने का भाव आज', '1 तोला सोने का भाव', '22 कैरेट सोने का भाव', 'sone ka bhav', 'aaj ka sone ka bhav'])
    : (lang === 'en' ? ['silver price in india', 'silver rate per kg', 'silver price today'] : ['आज चांदी का भाव', 'चांदी का भाव आज', '1 किलो चांदी का भाव', 'chandi ka bhav', 'aaj ki chandi']);
  const crumbs = (u: string, name: string): Crumb[] => [home(lang), { name, url: u }];
  const name = metal === 'gold' ? L(lang, 'Gold rate today', 'सोने का भाव') : L(lang, 'Silver rate today', 'चांदी का भाव');
  const headline = (ds: string) => metal === 'gold'
    ? L(lang, `Gold Rate Today (${ds}): ₹${inr(l!.gold24_per_g, 0).slice(1)}/g 24K Indicative`, `सोने का भाव आज (${ds}): ₹${inr(l!.gold24_per_g, 0).slice(1)}/ग्राम 24K संकेतात्मक`)
    : L(lang, `Silver Rate Today (${ds}): ₹${inr(l!.silver_per_g, 0).slice(1)}/g Indicative`, `चांदी का भाव आज (${ds}): ₹${inr(l!.silver_per_g, 0).slice(1)}/ग्राम संकेतात्मक`);

  if (!l) {
    return base(lang, url, alternate, 'gold', metal === 'gold' ? 'gold-rate' : 'silver-rate',
      L(lang, `${metal === 'gold' ? 'Gold' : 'Silver'} Rate Today in India: Indicative`, `${metal === 'gold' ? 'सोने' : 'चांदी'} का भाव आज: संकेतात्मक`),
      name, L(lang, 'The indicative rate is not available right now.', 'संकेतात्मक भाव अभी उपलब्ध नहीं है।'), primary, secondary, 'rate', false, lastmod, crumbs(url, name), { metal, missing: true }, { fixture: undefined });
  }

  const date = l.date;
  const ch = R.latestChange(l, metal);
  const prevDate = l.previous?.date ?? null;
  const s = rateSentences(lang, metal, l, { date, ch, prevDate });
  const grid = metal === 'gold' ? R.rateGrid(l.gold24_per_g) : R.silverGrid(l.silver_per_g);
  const spark = R.sparkSeries(inp.history, metal);
  const ten = R.tenDayRows(inp.history, metal);
  const desc = metal === 'gold'
    ? L(lang, `Indicative gold rate in India on ${fmtDate(date)}: 24K ${inr(l.gold24_per_g, 0)} per gram, 22K ${inr(R.karatPerG(l.gold24_per_g, 22), 0)}. Per tola, 10 g and GST shown. Local jewellers' rates differ.`,
      `${fmtDate(date, 'hi')} को सोने का संकेतात्मक भाव: 24K ${inr(l.gold24_per_g, 0)} प्रति ग्राम, 22K ${inr(R.karatPerG(l.gold24_per_g, 22), 0)}। तोला, 10 ग्राम और GST भी देखें। स्थानीय ज्वेलरों के भाव अलग हो सकते हैं।`)
    : L(lang, `Indicative silver rate in India on ${fmtDate(date)}: ${inr(l.silver_per_g, 2)} per gram, ${inr(l.silver_per_g * 1000, 0)} per kg. Local dealers' rates differ.`,
      `${fmtDate(date, 'hi')} को चांदी का संकेतात्मक भाव: ${inr(l.silver_per_g, 2)} प्रति ग्राम, ${inr(l.silver_per_g * 1000, 0)} प्रति किलो। स्थानीय विक्रेता का भाव अलग हो सकता है।`);

  const calcLinks = metal === 'gold'
    ? (lang === 'en' ? [{ text: 'gold price calculator', href: '/gold-price-calculator/' }, { text: 'gold loan calculator', href: '/gold-loan-calculator/' }, { text: 'old gold value calculator', href: '/old-gold-calculator/' }, { text: 'tola to gram', href: '/tola-to-gram/' }]
      : [{ text: 'सोने की कीमत कैलकुलेटर', href: '/hi/gold-price-calculator/' }, { text: 'सोने पर लोन कैलकुलेटर', href: '/hi/gold-loan-calculator/' }, { text: 'पुराने सोने की कीमत कैलकुलेटर', href: '/hi/old-gold-calculator/' }, { text: 'तोला से ग्राम', href: '/hi/tola-to-gram/' }])
    : (lang === 'en' ? [{ text: 'silver price calculator', href: '/silver-price-calculator/' }, { text: 'tola to gram', href: '/tola-to-gram/' }, { text: 'gold rate today', href: '/gold-rate/' }]
      : [{ text: 'चांदी की कीमत कैलकुलेटर', href: '/hi/silver-price-calculator/' }, { text: 'तोला से ग्राम', href: '/hi/tola-to-gram/' }, { text: 'सोने का भाव', href: '/hi/gold-rate/' }]);

  const faqs: FaqItem[] = metal === 'gold'
    ? (lang === 'en' ? [
      { q: 'What is the gold rate today in India?', a: `The indicative 24K rate on ${fmtDate(date)} is ${inr(l.gold24_per_g, 2)} per gram. The 22K rate is ${inr(R.karatPerG(l.gold24_per_g, 22), 2)} per gram. These are indicative figures and not a shop quote.` },
      { q: '1 tola gold price today: what is it?', a: `One tola is 11.6638 grams. At the 24K indicative rate, 1 tola is ${inr(l.gold24_per_g * 11.6638, 0)} before GST, and ${inr(l.gold24_per_g * 11.6638 * (1 + l.gst_pct / 100), 0)} with ${l.gst_pct}% GST added.` },
      { q: '22 carat gold rate today: how much for 10 grams?', a: `At the indicative 22K rate, 10 grams cost ${inr(R.karatPerG(l.gold24_per_g, 22) * 10, 0)} before GST. Adding ${l.gst_pct}% GST gives ${inr(R.karatPerG(l.gold24_per_g, 22) * 10 * (1 + l.gst_pct / 100), 0)}.` },
      { q: 'Does this gold rate include GST?', a: `No. The table is before GST. GST of ${l.gst_pct}% is added on top, and the calculators add it to the total for you.` },
      { q: 'Why is my jeweller\'s price different?', a: 'Local jewellers add their own margin, the day\'s spread between buying and selling, making charges and sometimes a premium. Ask for the full breakdown before you buy or sell.' },
    ] : [
      { q: 'आज सोने का भाव भारत में क्या है?', a: `${fmtDate(date, 'hi')} को 24K का संकेतात्मक भाव ${inr(l.gold24_per_g, 2)} प्रति ग्राम है। 22K का भाव ${inr(R.karatPerG(l.gold24_per_g, 22), 2)} प्रति ग्राम है। ये संकेतात्मक आंकड़े हैं, दुकान का कोटेशन नहीं।` },
      { q: '1 तोला सोने का भाव आज कितना है?', a: `एक तोला 11.6638 ग्राम का होता है। 24K संकेतात्मक भाव पर 1 तोला ${inr(l.gold24_per_g * 11.6638, 0)} का है, GST से पहले, और ${l.gst_pct}% GST जोड़ने पर ${inr(l.gold24_per_g * 11.6638 * (1 + l.gst_pct / 100), 0)}।` },
      { q: '22 कैरेट सोने का भाव आज 10 ग्राम का कितना है?', a: `22K के संकेतात्मक भाव पर 10 ग्राम ${inr(R.karatPerG(l.gold24_per_g, 22) * 10, 0)} का है, GST से पहले। ${l.gst_pct}% GST जोड़ने पर ${inr(R.karatPerG(l.gold24_per_g, 22) * 10 * (1 + l.gst_pct / 100), 0)} होता है।` },
      { q: 'क्या इस सोने के भाव में GST शामिल है?', a: `नहीं। तालिका GST से पहले की है। ${l.gst_pct}% GST ऊपर से जुड़ता है, और कैलकुलेटर उसे कुल रकम में खुद जोड़ते हैं।` },
      { q: 'स्थानीय ज्वेलरों के भाव अलग क्यों हैं?', a: 'स्थानीय ज्वेलर अपना मुनाफ़ा, उस दिन का खरीद-बिक्री का अंतर, मेकिंग चार्ज और कभी-कभी प्रीमियम जोड़ते हैं। खरीदने या बेचने से पहले पूरा हिसाब पूछें।' },
    ])
    : (lang === 'en' ? [
      { q: 'What is the silver rate today in India?', a: `The indicative silver rate on ${fmtDate(date)} is ${inr(l.silver_per_g, 2)} per gram, or ${inr(l.silver_per_g * 1000, 0)} per kilogram.` },
      { q: 'How much is 1 kg of silver today?', a: `At the indicative rate, 1 kg of silver is ${inr(l.silver_per_g * 1000, 0)} before GST. With ${l.gst_pct}% GST it is ${inr(l.silver_per_g * 1000 * (1 + l.gst_pct / 100), 0)}.` },
      { q: 'Does the silver price include GST?', a: `No. GST of ${l.gst_pct}% is shown separately and added on the silver price calculator.` },
      { q: 'Why do silver dealers quote differently?', a: 'Dealers add their own margin, the buying and selling spread, and a premium for coins and bars. The indicative rate does not include any of these.' },
    ] : [
      { q: 'आज चांदी का भाव भारत में क्या है?', a: `${fmtDate(date, 'hi')} को चांदी का संकेतात्मक भाव ${inr(l.silver_per_g, 2)} प्रति ग्राम, यानी ${inr(l.silver_per_g * 1000, 0)} प्रति किलो है।` },
      { q: 'आज 1 किलो चांदी कितने की है?', a: `संकेतात्मक भाव पर 1 किलो चांदी GST से पहले ${inr(l.silver_per_g * 1000, 0)} की है। ${l.gst_pct}% GST के साथ ${inr(l.silver_per_g * 1000 * (1 + l.gst_pct / 100), 0)}।` },
      { q: 'क्या चांदी के भाव में GST शामिल है?', a: `नहीं। ${l.gst_pct}% GST अलग दिखाया गया है और चांदी कैलकुलेटर में जुड़ता है।` },
      { q: 'विक्रेता चांदी का भाव अलग क्यों बताते हैं?', a: 'विक्रेता अपना मुनाफ़ा, खरीद-बिक्री का अंतर और सिक्के-बार का प्रीमियम जोड़ते हैं। संकेतात्मक भाव में इनमें से कुछ नहीं होता।' },
    ]);

  const body = txt;
  const props = {
    metal, date, lang, value: metal === 'gold' ? l.gold24_per_g : l.silver_per_g,
    updatedAt: l.updated_at, change: ch, prevDate, prevValue: metal === 'gold' ? l.previous?.gold24_per_g ?? null : l.previous?.silver_per_g ?? null,
    grid, spark, ten, calcLinks, faqs, sentences: lang === 'en' ? s.en : s.hi,
    gstPct: l.gst_pct, dutyPct: metal === 'gold' ? l.duty_gold_pct : l.duty_silver_pct,
    gstPerG: s.gstAmt, lede: body.lede, methodTitle: body.methodTitle,
    sections: metal === 'gold'
      ? [{ t: (txt as typeof GOLD.en).karatTitle, b: (txt as typeof GOLD.en).karatBody }, { t: (txt as typeof GOLD.en).tolaTitle, b: (txt as typeof GOLD.en).tolaBody }, { t: (txt as typeof GOLD.en).localTitle, b: (txt as typeof GOLD.en).localBody }]
      : [{ t: (txt as typeof SILVER.en).purityTitle, b: (txt as typeof SILVER.en).purityBody }, { t: (txt as typeof SILVER.en).localTitle, b: (txt as typeof SILVER.en).localBody }],
    faqTitle: txt.faqTitle, calcTitle: txt.calcTitle, desc,
  };
  return base(lang, url, alternate, 'gold', metal === 'gold' ? 'gold-rate' : 'silver-rate',
    headline(fmtDate(date, lang)), L(lang, metal === 'gold' ? `Gold rate today in India (indicative), ${fmtDate(date)}` : `Silver rate today in India (indicative), ${fmtDate(date)}`,
      metal === 'gold' ? `सोने का भाव आज, ${fmtDate(date, 'hi')} (संकेतात्मक)` : `चांदी का भाव आज, ${fmtDate(date, 'hi')} (संकेतात्मक)`),
    desc, primary, secondary, 'rate', true, lastmod, crumbs(url, name), props,
    { jsonld: [] });
}

/* ---------- Calculator pages ---------- */

const CALC_SLUG: Record<CalcKey, string> = { 'gold-price': 'gold-price-calculator', 'gold-loan': 'gold-loan-calculator', 'old-gold': 'old-gold-calculator', 'silver-price': 'silver-price-calculator', 'tola-to-gram': 'tola-to-gram' };
const CALC_KEYS = Object.keys(CALC_SLUG) as CalcKey[];
const RELATED_URL: Record<string, string> = { 'gold-rate': '/gold-rate/', 'silver-rate': '/silver-rate/', ...Object.fromEntries(CALC_KEYS.map((k) => [k, `/${CALC_SLUG[k]}/`])) };

/** Worked example with today's numbers, computed by the same functions the calculators use. */
function calcExample(key: CalcKey, lang: Lang, rate24: number, silver: number, tiers: C.LtvTier[], gst: number): string {
  const en = lang === 'en';
  if (key === 'gold-price') {
    const r = C.jewelleryCost({ weight: 10, unit: 'g', ratePerG24: rate24, karat: 22, makingMode: 'pct', making: 12, wastage: 0, gstPct: gst });
    if (!r.ok) return '';
    const o = r.value;
    return en
      ? `For 10 grams of 22K gold at the indicative 24K rate of ${inr(rate24, 2)} per gram, the metal value is ${inr(o.metal, 0)}. A 12% making charge adds ${inr(o.making, 0)}, so the subtotal is ${inr(o.subtotal, 0)}. GST at ${gst}% adds ${inr(o.gst, 0)}, and the total comes to ${inr(o.total, 0)}.`
      : `22K के 10 ग्राम सोने का हिसाब, 24K के संकेतात्मक भाव ${inr(rate24, 2)} प्रति ग्राम पर: धातु का मूल्य ${inr(o.metal, 0)}। 12% मेकिंग चार्ज से ${inr(o.making, 0)} जुड़ता है, तो उप-योग ${inr(o.subtotal, 0)} है। ${gst}% GST से ${inr(o.gst, 0)} और जुड़ता है, कुल ${inr(o.total, 0)}।`;
  }
  if (key === 'gold-loan') {
    const r = C.goldLoan({ weight: 50, unit: 'g', ratePerG24: rate24, karat: 22, tiers, annualRatePct: 10, tenureMonths: 12, repayment: 'emi', requested: null });
    if (!r.ok) return '';
    const o = r.value;
    return en
      ? `Take 50 grams of 22K gold at the indicative 24K rate of ${inr(rate24, 2)} per gram. The collateral is worth ${inr(o.collateral, 0)}. The eligible loan under the RBI slabs is ${inr(o.eligible, 0)}, at ${o.ltvPct}% LTV. At 10% a year over 12 months the EMI is ${inr(o.emi ?? 0, 0)}, and the total interest is ${inr(o.totalInterest, 0)}.`
      : `50 ग्राम 22K सोना, 24K के संकेतात्मक भाव ${inr(rate24, 2)} प्रति ग्राम पर। गिरवी सोने का मूल्य ${inr(o.collateral, 0)} है। RBI स्लैब के हिसाब से पात्र लोन ${inr(o.eligible, 0)} है, ${o.ltvPct}% LTV पर। 10% सालाना और 12 महीने पर EMI ${inr(o.emi ?? 0, 0)} है, और कुल ब्याज ${inr(o.totalInterest, 0)}।`;
  }
  if (key === 'old-gold') {
    const r = C.oldGoldValue({ weight: 20, unit: 'g', ratePerG24: rate24, karat: 18, deductionPct: 5 });
    if (!r.ok) return '';
    const o = r.value;
    return en
      ? `An 18K chain of 20 grams holds ${num1(o.pureGrams)} grams of pure gold. After a 5% deduction for solder and wear, at ${inr(rate24, 2)} per gram for 24K, its estimated value is ${inr(o.value, 0)}.`
      : `20 ग्राम की 18K चेन में ${num1(o.pureGrams)} ग्राम शुद्ध सोना है। सोल्डर और घिसावट के लिए 5% कटौती के बाद, 24K के ${inr(rate24, 2)} प्रति ग्राम पर अनुमानित मूल्य ${inr(o.value, 0)} है।`;
  }
  if (key === 'silver-price') {
    const r = C.silverCost({ weight: 500, unit: 'g', ratePerG: silver, makingMode: 'per_g', making: 5, gstPct: gst });
    if (!r.ok) return '';
    const o = r.value;
    return en
      ? `For 500 grams of silver at the indicative rate of ${inr(silver, 2)} per gram, the metal value is ${inr(o.metal, 0)}. For example, a making charge of ₹5 per gram adds ${inr(o.making, 0)}. GST at ${gst}% adds ${inr(o.gst, 0)}, and the total is ${inr(o.total, 0)}.`
      : `500 ग्राम चांदी, ${inr(silver, 2)} प्रति ग्राम के संकेतात्मक भाव पर, का धातु मूल्य ${inr(o.metal, 0)} है। उदाहरण के लिए ₹5 प्रति ग्राम मेकिंग चार्ज से ${inr(o.making, 0)} जुड़ता है। ${gst}% GST से ${inr(o.gst, 0)} और, कुल ${inr(o.total, 0)}।`;
  }
  // tola-to-gram
  const r = C.convertWeight(10, 'tola');
  if (!r.ok) return '';
  const o = r.value;
  return en
    ? `10 tola is ${o.g.toFixed(4)} grams. The same weight is ${o.sovereign.toFixed(4)} sovereigns, and ${o.oz.toFixed(4)} troy ounces. One sovereign is 8 grams, or ${(8 / 11.6638).toFixed(4)} tola.`
    : `10 तोला ${o.g.toFixed(4)} ग्राम के बराबर है। यही वज़न ${o.sovereign.toFixed(4)} सॉवरेन और ${o.oz.toFixed(4)} ट्रॉय औंस है। एक सॉवरेन 8 ग्राम का है, यानी ${(8 / 11.6638).toFixed(4)} तोला।`;
}
const num1 = (n: number) => num(n, 2);

function calcEntry(lang: Lang, key: CalcKey, inp: GoldInputs): PageEntry {
  const T = CALC_TEXT[key][lang];
  const url = hp(lang, `/${CALC_SLUG[key]}/`);
  const alternate = lang === 'en' ? `/hi/${CALC_SLUG[key]}/` : `/${CALC_SLUG[key]}/`;
  const l = inp.latest;
  const rate24 = l?.gold24_per_g ?? null, silver = l?.silver_per_g ?? null;
  const gst = l?.gst_pct ?? 3;
  const tiers = inp.ltvTiers;
  const needsRate = key !== 'tola-to-gram';
  const ok = needsRate ? (rate24 !== null && (key !== 'silver-price' || silver !== null) && (key !== 'gold-loan' || tiers.length > 0)) : true;
  const example = ok || !needsRate ? calcExample(key, lang, rate24 ?? 0, silver ?? 0, tiers, gst) : '';
  const related = T.related.map((r) => ({ text: r.text, href: hp(lang, RELATED_URL[r.key]) }));
  const crumbName = T.h1;
  const lastmod = l?.updated_at ?? inp.lastmod ?? DEFAULT_LASTMOD;
  const prefixCrumbs: Crumb[] = [home(lang), { name: crumbName, url }];
  return base(lang, url, alternate, 'calc', `calc-${key}`, T.title, T.h1, T.description, T.primary, T.secondary, 'calculator', ok, lastmod, prefixCrumbs, {
    calc: key, lang, rate24, silver, gst, tiers, example, updatedAt: lastmod, intro: T.intro, method: T.method, tips: T.tips, faqs: T.faqs, sources: T.sources, related,
    disclaimer: DISCLAIMER[lang], common: CALC_COMMON[lang].note, missingRate: needsRate && !ok,
  });
}

/* ---------- History pages (conditional) ---------- */

function historyEntries(lang: Lang, metal: 'gold' | 'silver', inp: GoldInputs): PageEntry[] {
  const out: PageEntry[] = [];
  const lastmod = inp.latest?.updated_at ?? inp.lastmod ?? DEFAULT_LASTMOD;
  for (const ym of R.eligibleMonths(inp.history)) {
    const s = R.monthSummary(inp.history, ym, metal);
    if (!s) continue;
    const { y, m } = ymd(ym + '-01');
    const monthEn = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'][m - 1];
    const label = R.monthLabel(ym, lang);
    const base0 = metal === 'gold' ? (lang === 'en' ? 'gold rate' : 'सोने का भाव') : (lang === 'en' ? 'silver rate' : 'चांदी का भाव');
    const primary = lang === 'en' ? `${base0} ${monthEn} ${y}` : `${base0} ${label}`;
    const url = hp(lang, `/${metal}-rate/history/${ym}/`);
    const alternate = lang === 'en' ? `/hi/${metal}-rate/history/${ym}/` : `/${metal}-rate/history/${ym}/`;
    const rows = R.cleanHistory(inp.history).filter((p) => p.date.startsWith(ym + '-')).map((p) => ({ date: p.date, value: metal === 'gold' ? p.gold24_per_g : p.silver_per_g }));
    const parentName = metal === 'gold' ? L(lang, 'Gold rate today', 'सोने का भाव') : L(lang, 'Silver rate today', 'चांदी का भाव');
    const title = lang === 'en' ? `${metal === 'gold' ? 'Gold' : 'Silver'} Rate ${label}: Daily Indicative Rates` : `${base0} ${label}: रोज़ का संकेतात्मक भाव`;
    const h = lang === 'en' ? HIST.en : HIST.hi;
    const first = rows[0], last = rows[rows.length - 1];
    const movePct = first && first.value ? ((last.value - first.value) / first.value) * 100 : 0;
    const dir = Math.abs(movePct) < 0.005 ? 'flat' : movePct > 0 ? 'up' : 'down';
    const trend = lang === 'en'
      ? `Over ${label} the ${metal === 'gold' ? '24K' : 'silver'} rate went from ${inr(first.value, 2)} on ${fmtDate(first.date)} to ${inr(last.value, 2)} on ${fmtDate(last.date)}, ${dir === 'flat' ? 'so it ended where it started' : `${dir} ${Math.abs(movePct).toFixed(2)}% overall`}.`
      : `${label} में ${metal === 'gold' ? '24K' : 'चांदी'} भाव ${fmtDate(first.date, 'hi')} को ${inr(first.value, 2)} से ${fmtDate(last.date, 'hi')} को ${inr(last.value, 2)} तक गया, ${dir === 'flat' ? 'यानी जहां से शुरू हुआ वहीं रहा' : `कुल मिलाकर ${dir === 'up' ? 'बढ़ा' : 'घटा'} ${Math.abs(movePct).toFixed(2)}%`}।`;
    const sum = lang === 'en'
      ? `In ${label} the indicative ${metal === 'gold' ? '24K' : 'silver'} rate had a high of ${inr(s.high, 2)} and a low of ${inr(s.low, 2)} per gram, with an average of ${inr(s.avg, 2)} over ${s.days} days.`
      : `${label} में संकेतात्मक ${metal === 'gold' ? '24K' : 'चांदी'} भाव का उच्चतम ${inr(s.high, 2)} और न्यूनतम ${inr(s.low, 2)} प्रति ग्राम रहा, और ${s.days} दिनों का औसत ${inr(s.avg, 2)}।`;
    const entry = base(lang, url, alternate, 'gold', `${metal}-history`, title,
      lang === 'en' ? `${metal === 'gold' ? 'Gold' : 'Silver'} rate, ${label}: daily indicative rates` : `${base0} ${label}: रोज़ का संकेतात्मक भाव`,
      lang === 'en' ? `Daily indicative ${metal} rate for ${label}: high, low and average per gram, from ${s.days} recorded days.` : `${label} के रोज़ के संकेतात्मक ${metal === 'gold' ? 'सोने' : 'चांदी'} भाव, प्रति ग्राम उच्चतम, न्यूनतम और औसत।`,
      primary, lang === 'en' ? [`${metal} rate history ${monthEn} ${y}`] : [], 'history', true, lastmod,
      [home(lang), { name: parentName, url: hp(lang, `/${metal}-rate/`) }, { name: label, url }],
      { metal, ym, label, rows, summary: s, lede: h.lede, body: h.body, sum, trend, more: h.more, howto: h.howto, faqs: [
        { q: lang === 'en' ? `What was the ${metal} rate in ${label}?` : `${label} में ${metal === 'gold' ? 'सोने' : 'चांदी'} का भाव क्या रहा?`, a: sum },
        { q: lang === 'en' ? `Which day was the highest in ${label}?` : `${label} में सबसे ऊंचा भाव कब था?`, a: lang === 'en' ? `The highest reading was ${inr(s.high, 2)} per gram. Check the table above for the date.` : `सबसे ऊंचा भाव ${inr(s.high, 2)} प्रति ग्राम था। तारीख ऊपर की तालिका में देखें।` },
      ] });
    entry.jsonld = [datasetLd(entry, { name: lang === 'en' ? `Daily indicative ${metal} rate, ${label}` : `${base0} ${label}`, description: lang === 'en' ? `Daily indicative ${metal} rate per gram (24K) for ${label}, computed from the international spot price and import duty.` : `${label} का रोज़ का संकेतात्मक भाव।` })];
    out.push(entry);
  }
  return out;
}

/* ---------- Public builder ---------- */

export function buildGoldEntries(inp: GoldInputs): PageEntry[] {
  const out: PageEntry[] = [];
  for (const lang of ['en', 'hi'] as Lang[]) {
    out.push(rateEntry(lang, 'gold', inp), rateEntry(lang, 'silver', inp));
    for (const key of CALC_KEYS) out.push(calcEntry(lang, key, inp));
    out.push(...historyEntries(lang, 'gold', inp), ...historyEntries(lang, 'silver', inp));
  }
  return out;
}

/**
 * Reads only the one constant this section needs. lib/data.constants() parses every constant file,
 * and two files outside this section have unit: null, which that schema rejects (see SHARED_CHANGES.md).
 */
export function readLtvTiers(): C.LtvTier[] {
  const f = path.join(process.cwd(), 'src/data/constants/gold_loan_ltv_rules.json');
  if (!fs.existsSync(f)) return [];
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  return z.array(z.object({ max_loan_inr: z.number().nullable(), ltv_pct: z.number() })).parse(j.value ?? []);
}

export function getEntries(): PageEntry[] {
  return buildGoldEntries({ latest: gold() as Latest | null, history: goldHistory(), ltvTiers: readLtvTiers() });
}

export const section: SectionModule = { id: 'gold', getEntries };
