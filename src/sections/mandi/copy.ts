/** Section-local UI strings and prose. Hindi is everyday Hindi, written for Hindi readers, not a word-for-word translation. */
import type { Lang } from '../../seo/types';
import { inr, num } from '../../lib/format';

export const L = {
  en: {
    perQtl: '₹/quintal', perKg: '₹/kg', modal: 'Modal', min: 'Min', max: 'Max', mandi: 'Mandi', state: 'State', district: 'District',
    crop: 'Crop', variety: 'Variety', date: 'Date', mandis: 'Mandis', change: 'Change', highest: 'Highest mandi', lowest: 'Lowest mandi',
    msp: 'MSP', notReported: 'Not reported today', trendLater: 'The 30-day trend builds up as each day of prices is recorded. Only one day is on file so far.',
    indicative: 'Indicative mandi prices, not guaranteed rates. Actual sale prices depend on quality, grade, arrivals and the buyer.',
  },
  hi: {
    perQtl: '₹/क्विंटल', perKg: '₹/किलो', modal: 'सबसे आम भाव', min: 'न्यूनतम', max: 'अधिकतम', mandi: 'मंडी', state: 'राज्य', district: 'ज़िला',
    crop: 'फसल', variety: 'किस्म', date: 'तारीख', mandis: 'मंडियां', change: 'बदलाव', highest: 'सबसे महंगी मंडी', lowest: 'सबसे सस्ती मंडी',
    msp: 'एमएसपी', notReported: 'आज रिपोर्ट नहीं', trendLater: 'रोज़ के भाव जमा होने के साथ 30 दिन का रुझान बनेगा। अभी एक ही दिन का डेटा है।',
    indicative: 'ये मंडी के संकेतात्मक भाव हैं, पक्के भाव नहीं। असली बिक्री का भाव माल की गुणवत्ता, ग्रेड, आवक और खरीदार पर निर्भर करता है।',
  },
} as const;

export const rs = (n: number | null | undefined) => inr(n, 0);
export const rsKg = (qtl: number | null | undefined) => (qtl == null || !isFinite(qtl) ? '—' : inr(qtl / 100, 2));
export const count = (n: number) => num(n, 0);

/** Well-mixed 32-bit hash (FNV-1a plus a murmur finaliser). Plain FNV-1a barely changes its low bits for similar seeds, so variants repeated across pages. */
export function mix(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16;
  return h >>> 0;
}
/** Pick one variant for a slot. Seeded by the page URL, so a page reads the same on every build. */
export const v = <T,>(seed: string, slot: number, opts: T[]): T => opts[mix(seed + '#' + slot) % opts.length];

/** Shared "data is indicative" line shown on every mandi page. */
export const ind = (lang: Lang) => L[lang].indicative;
