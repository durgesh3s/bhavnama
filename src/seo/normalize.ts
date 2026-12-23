/** Query normalisation for the one-query-one-page lint (section 5.3, rule 1). */
const STOP = new Set(['in', 'of', 'the', 'for', 'is', 'a', 'an', 'to', 'ka', 'ki', 'ke', 'me', 'mein', 'se', 'hai', 'kya', 'on', 'at', 'and',
  'today', 'aaj', 'latest', 'current', 'live', 'now', 'todays', "today's",
  'आज', 'का', 'की', 'के', 'में', 'से', 'है', 'क्या', 'लाइव', 'ताज़ा', 'ताजा', 'आज', 'और', 'को', 'पर']);
const UNIFY: Record<string, string> = {
  price: 'rate', prices: 'rate', rate: 'rate', rates: 'rate', bhav: 'rate', bhaav: 'rate', daam: 'rate', dam: 'rate', cost: 'rate',
  'भाव': 'rate', 'दाम': 'rate', 'रेट': 'rate', 'कीमत': 'rate', 'क़ीमत': 'rate', 'कीमतें': 'rate', 'प्राइस': 'rate',
};
/** Transliteration alias list (Hinglish -> canonical English token). Extend as the keyword map grows. */
export const ALIASES: Record<string, string> = {
  sona: 'gold', sone: 'gold', chandi: 'silver', 'सोना': 'gold', 'सोने': 'gold', 'चांदी': 'silver', 'चाँदी': 'silver',
  'पेट्रोल': 'petrol', 'डीजल': 'diesel', 'डीज़ल': 'diesel', 'सीएनजी': 'cng', 'एलपीजी': 'lpg', 'आईपीओ': 'ipo', 'मंडी': 'mandi',
  holidays: 'holiday', holiday: 'holiday', chhutti: 'holiday', 'छुट्टी': 'holiday', 'छुट्टियां': 'holiday', 'छुट्टियाँ': 'holiday',
  banks: 'bank', 'बैंक': 'bank', calculator: 'calculator', 'कैलकुलेटर': 'calculator', price_: 'rate',
};
export function normalizeQuery(q: string): string {
  const toks = q.toLowerCase().replace(/[’'"?!.,:;()₹/\\|-]+/g, ' ').replace(/\s+/g, ' ').trim().split(' ')
    .map((t) => ALIASES[t] ?? UNIFY[t] ?? t).filter((t) => t && !STOP.has(t));
  // "gold rate rate" -> dedupe consecutive repeats of the unified 'rate'
  const seen: string[] = []; for (const t of toks) if (!(t === 'rate' && seen.includes('rate'))) seen.push(t);
  return seen.sort().join(' ');
}
