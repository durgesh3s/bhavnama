/**
 * Prose for mandi pages, written from the data. Sentences vary with what the data says (higher, lower, one day only, many mandis).
 * Returns plain text paragraphs; views escape them. Never invent a number: callers pass null when a value is missing.
 */
import type { Lang } from '../../seo/types';
import { rs, rsKg, count, v } from './copy';
import { listJoin } from '../../lib/text';

export interface Named { name: string; modal: number | null; mandi?: string }

export function hubProse(lang: Lang, seed: string, c: { date: string; markets: number; states: number; crops: number; top: Named | null; topStates: number }): string[] {
  if (lang === 'hi') return [
    v(seed, 1, [`यह पन्ना ${c.date} के मंडी भाव एक जगह पर देता है। अभी ${count(c.markets)} मंडियों से ${count(c.states)} राज्यों के भाव मिले हैं, जिनमें ${count(c.crops)} फसलें शामिल हैं।`, `${c.date} को ${count(c.states)} राज्यों की ${count(c.markets)} मंडियों ने भाव भेजे। नीचे राज्य चुनें या फसल का नाम लिखकर खोजें।`]),
    v(seed, 2, [c.top ? `आज सबसे ज़्यादा रिपोर्ट होने वाली फसलों में ${c.top.name} का सबसे आम भाव ${rs(c.top.modal)} प्रति क्विंटल रहा। यह भाव ${count(c.topStates)} राज्यों के आंकड़ों से निकला है।` : 'आज किसी एक फसल का भाव तय करने लायक पर्याप्त आंकड़ा नहीं है।', 'किसी भी फसल के पन्ने पर जाकर देखें कि किस राज्य और किस मंडी में क्या भाव चल रहा है।']),
    v(seed, 3, ['भाव क्विंटल में दिए गए हैं। एक क्विंटल सौ किलो होता है, इसलिए किलो का भाव हर जगह साथ में लिखा है।', 'हर भाव तीन हिस्सों में है: न्यूनतम, सबसे आम (मॉडल) और अधिकतम। आम किसान के लिए सबसे आम भाव सबसे काम का होता है।']),
    v(seed, 4, ['राज्य, ज़िला और मंडी के नाम सरकारी आंकड़ों के हिसाब से रखे गए हैं। किसी नाम में गड़बड़ी दिखे तो सुधार वाले पन्ने पर बताएं।', 'एक ही फसल की कीमत अलग-अलग मंडियों में अलग हो सकती है। ज़्यादा आवक वाली मंडी में अक्सर भाव कम होते हैं, पर यह हर बार सच नहीं होता।']),
    v(seed, 5, ['रोज़ के भाव बदलते हैं। यह पन्ना हर बार नए आंकड़े आने पर अपने आप अपडेट होता है।', 'पुराने दिनों के भाव देखने के लिए फसल या राज्य वाला पन्ना खोलें, वहां रुझान और तुलना मिलेगी।']),
    v(seed, 6, [L_IND.hi]),
  ];
  return [
    v(seed, 1, [`This page gives mandi bhav for ${c.date} in one place. So far ${count(c.markets)} mandis across ${count(c.states)} states have reported, covering ${count(c.crops)} crops.`, `On ${c.date}, ${count(c.markets)} mandis in ${count(c.states)} states sent their prices. Pick a state below or search for a crop by name.`]),
    v(seed, 2, [c.top ? `Among the crops reported today, ${c.top.name} has the highest-volume modal price at ${rs(c.top.modal)} per quintal, drawn from ${count(c.topStates)} states.` : 'There is not yet enough reporting to name one crop that leads today.', 'Open any crop page to see which state and which mandi is paying what.']),
    v(seed, 3, ['Prices are per quintal, which is 100 kg. Each price is also shown per kg so the numbers are easy to compare with a retail price.', 'Every crop shows a minimum, a modal (most common) and a maximum price. For most farmers the modal price is the number that matters.']),
    v(seed, 4, ['State, district and mandi names follow the official listing. If a name looks wrong, tell us on the corrections page.', 'The same crop can sell for different prices in different mandis on the same day. Arrival volume, quality and distance to the buyer all play a part.']),
    v(seed, 5, ['The figures refresh each time a new day of data is loaded. The date at the top of the page is the date of the arrivals reported.', 'For older days, open a crop or state page. Trend lines appear there once several days of prices are on file.']),
    v(seed, 6, [L_IND.en]),
  ];
}

export function stateProse(lang: Lang, seed: string, c: { name: string; date: string; markets: number; districts: number; crops: number; top: Named | null; hi: Named | null; lo: Named | null; multi: number; widest: string[] }): string[] {
  const wide = c.widest.length ? listJoin(c.widest, lang) : '';
  if (lang === 'hi') return [
    v(seed, 7, [wide ? `सबसे ज़्यादा मंडियों में दिखने वाली फसलें ${wide} हैं।` : 'अभी किसी फसल की सूची बनाने लायक आंकड़ा नहीं है।', 'फसल के नाम पर क्लिक करके राज्य के भीतर उसका भाव और मंडियां देखें।']),
    v(seed, 1, [`${c.name} के ${count(c.districts)} ज़िलों की ${count(c.markets)} मंडियों ने ${c.date} को भाव भेजे। इन मंडियों में ${count(c.crops)} फसलों के भाव दर्ज हुए।`, `${c.date} की रिपोर्ट में ${c.name} से ${count(c.markets)} मंडियां शामिल हैं, जो ${count(c.districts)} ज़िलों में फैली हैं।`]),
    v(seed, 2, [c.top ? `सबसे ज़्यादा मंडियों में दर्ज फसल ${c.top.name} है, जिसका सबसे आम भाव ${rs(c.top.modal)} प्रति क्विंटल रहा।` : 'राज्य में किसी एक फसल का भाव तय करने लायक आंकड़ा नहीं है।', c.multi > 0 ? `${count(c.multi)} फसलें कई मंडियों से रिपोर्ट हुई हैं, इसलिए उनका भाव ज़्यादा भरोसेमंद माना जा सकता है।` : 'ज़्यादातर फसलों का भाव अभी एक-दो मंडियों से ही आया है।']),
    v(seed, 3, [c.hi ? `राज्य में सबसे महंगा भाव ${c.hi.mandi ?? ''} मंडी में ${rs(c.hi.modal)} प्रति क्विंटल दर्ज हुआ।` : 'आज राज्य की कोई मंडी ऊंचा भाव नहीं बता सकी।', c.lo ? `सबसे सस्ता आम भाव ${c.lo.mandi ?? ''} में ${rs(c.lo.modal)} प्रति क्विंटल रहा।` : '']),
    v(seed, 4, ['नीचे मंडी के नाम पर क्लिक करके उसकी सभी फसलों के भाव देखें। फसल के नाम पर क्लिक करने से उस फसल का राज्य-वार भाव खुलेगा।', 'भाव संकेतात्मक हैं। खरीद या बिक्री से पहले अपनी मंडी में फोन करके ताज़ा भाव ज़रूर पूछ लें।']),
    v(seed, 5, ['इस राज्य के पन्ने पर मंडियां ज़िले के हिसाब से दी गई हैं, ताकि आप अपने पास की मंडी आसानी से ढूंढ सकें।', 'हर मंडी का भाव पिछले दिनों से तुलना करने लायक बनेगा, जैसे-जैसे रोज़ के आंकड़े जमा होंगे।']),
  ];
  return [
    v(seed, 7, [wide ? `The crops quoted by the widest set of mandis here are ${wide}.` : 'Too few crop quotes exist yet to name the widest-quoted crops.', 'Each crop name links to its state-level page where the mandi-by-mandi table sits.']),
    v(seed, 1, [`${count(c.markets)} mandis across ${count(c.districts)} districts of ${c.name} reported prices on ${c.date}. Together they quoted ${count(c.crops)} crops.`, `The ${c.date} listing for ${c.name} covers ${count(c.markets)} mandis in ${count(c.districts)} districts.`]),
    v(seed, 2, [c.top ? `The crop reported by the most mandis is ${c.top.name}, with a modal price of ${rs(c.top.modal)} per quintal.` : 'No single crop has enough reports in this state to name a clear leader today.', c.multi > 0 ? `${count(c.multi)} crops were reported by several mandis, so their averages are steadier than single-mandi quotes.` : 'Most crops in this state so far come from only one or two mandis, so read those prices with care.']),
    v(seed, 3, [c.hi ? `The highest modal price in the state is ${rs(c.hi.modal)} per quintal, at ${c.hi.mandi ?? 'one mandi'}.` : 'No mandi in the state has a usable high price today.', c.lo ? `The lowest modal price is ${rs(c.lo.modal)} per quintal, at ${c.lo.mandi ?? 'one mandi'}.` : '']),
    v(seed, 4, ['Open a mandi below to see every crop it reported. Open a crop to compare that crop across the state.', 'These are indicative mandi prices. Call the mandi or your buyer for the price on the day you plan to sell.']),
    v(seed, 5, ['Mandis are grouped by district so you can find the one nearest to you quickly.', 'Trend lines for each crop start showing once several days of prices have been recorded.']),
  ];
}

export function marketProse(lang: Lang, seed: string, c: { name: string; state: string; district: string; date: string; crops: number; top: Named | null; near: { mandi: string; modal: number; diff: number; crop: string; sameDistrict: boolean } | null; days: number; top3: string[]; stateName: string; quotes: number; spread: number | null }): string[] {
  const q = lang === 'hi' ? `इस मंडी की तालिका में ${count(c.quotes)} भाव हैं${c.spread != null ? `, और सबसे ऊंची व सबसे नीची फसल के आम भाव में ${rs(c.spread)} प्रति क्विंटल का फर्क है` : ''}।` : `The table holds ${count(c.quotes)} quotes${c.spread != null ? `, and the gap between the dearest and cheapest crop's modal price is ${rs(c.spread)} per quintal` : ''}.`;
  const t3 = c.top3.length ? listJoin(c.top3, 'en') : '';
  const t3hi = c.top3.length ? listJoin(c.top3, 'hi') : '';
  if (lang === 'hi') return [
    v(seed, 1, [`${c.name} मंडी में ${c.date} को ${count(c.crops)} फसलों के भाव दर्ज हुए। नीचे हर फसल का न्यूनतम, सबसे आम और अधिकतम भाव ₹ प्रति क्विंटल और ₹ प्रति किलो में है।`, `${c.name} (${c.state}, ${c.district} ज़िला) की ${c.date} की रिपोर्ट यहां है। ${count(c.crops)} फसलों की कीमतें तालिका में हैं।`]),
    v(seed, 2, [c.top ? `इस मंडी में सबसे ज़्यादा आवक वाली फसल ${c.top.name} है, उसका सबसे आम भाव ${rs(c.top.modal)} प्रति क्विंटल है।` : 'इस मंडी से अभी कोई एक फसल खास तौर पर नहीं उभरी।', `यह मंडी ${count(c.days)} दिन रिपोर्ट कर चुकी है।`]),
    v(seed, 3, [c.near ? `पास की मंडियों में ${c.near.crop} ${c.near.sameDistrict ? 'उसी ज़िले में' : 'राज्य में'} ${c.near.mandi} पर ${rs(c.near.modal)} प्रति क्विंटल पर बिक रही है, जो यहां से ${rs(Math.abs(c.near.diff))} ज़्यादा है।` : 'आज पास की किसी मंडी में इन फसलों का भाव यहां से ज़्यादा नहीं मिला।']),
    v(seed, 4, ['भाव मंडी के रिकॉर्ड पर आधारित हैं। गुणवत्ता, नमी और माल की मात्रा से असली भाव बदल सकता है।', 'बिक्री से पहले आढ़ती या मंडी समिति से पुष्टि कर लें।']),
    v(seed, 5, [t3hi ? `इस मंडी में सबसे ज़्यादा भाव दर्ज हुए: ${t3hi}।` : 'इस मंडी में अभी फसलों की गिनती कम है।', `${c.name} ${c.district} ज़िले में, ${c.stateName} में है।`]),
    v(seed, 6, [q, 'तालिका में फसल के नाम पर क्लिक करके उस फसल का राज्य-वार भाव देखें।']),
  ];
  return [
    v(seed, 1, [`${c.name} mandi recorded ${count(c.crops)} crops on ${c.date}. The table gives the minimum, modal and maximum price per quintal, with the per-kg figure beside it.`, `This is the ${c.date} report for ${c.name} in ${c.district} district, ${c.state}. ${count(c.crops)} crops were quoted.`, `${count(c.crops)} crops came through ${c.name} on ${c.date}. Each row shows the lowest, most common and highest price per quintal.`, `Quotes from ${c.name} for ${c.date} are listed below, one row per crop, in rupees per quintal and per kilo.`]),
    v(seed, 2, [c.top ? `The crop with the most arrivals here is ${c.top.name}, with a modal price of ${rs(c.top.modal)} per quintal.` : 'No single crop stands out at this mandi today.', `This mandi has reported on ${count(c.days)} day${c.days === 1 ? '' : 's'} so far.`, c.top ? `${c.top.name} is the crop this mandi quoted most often, at ${rs(c.top.modal)} a quintal in its modal figure.` : 'Arrivals here were spread thinly across crops today, so no leader emerges.', `On ${c.date} the mandi's busiest line was ${c.top ? c.top.name : 'not clear'}, and it has filed ${count(c.days)} day${c.days === 1 ? '' : 's'} of reports so far.`]),
    v(seed, 3, [c.near ? `Nearby, ${c.near.crop} fetched ${rs(c.near.modal)} per quintal at ${c.near.mandi}${c.near.sameDistrict ? ' in the same district' : ' elsewhere in the state'}, which is ${rs(Math.abs(c.near.diff))} more than here.` : 'No mandi close to this one paid more for the same crop today.', c.near ? `A mandi that pays more is ${c.near.mandi}, where ${c.near.crop} reached ${rs(c.near.modal)}, ${rs(Math.abs(c.near.diff))} above this mandi.` : 'Today the crops here are priced at or above every nearby mandi that reported.', c.near ? `For ${c.near.crop}, ${c.near.mandi} was ${rs(Math.abs(c.near.diff))} a quintal ahead on ${c.date}.` : 'No nearby mandi shows a better modal price for the crops quoted here.']),
    v(seed, 4, ['Prices come from the mandi record. Quality, moisture and the quantity brought in can move the price you actually get.', 'Confirm with the market committee or your commission agent before you sell.', 'The figures are what the mandi filed. The price you get on the day depends on grade, weight, moisture and the buyer in front of you.', 'Treat these as a reference point. Call the market office for the figure on the morning you plan to sell.']),
    v(seed, 5, [t3 ? `The crops with the most quotes here are ${t3}.` : 'This mandi has too few crop quotes today to name a leading group.', `${c.name} is in ${c.district} district of ${c.state}.`, t3 ? `Most of the quotes here are for ${t3}.` : 'The crop mix here is thin today.', `${c.name} sits in ${c.district} district, ${c.state}, and its busiest crops are ${t3 || 'not yet clear'}.`]),
    v(seed, 6, [q, 'Click a crop name in the table to see its state-wide page.', q, 'Each crop name in the table links to the state-wide page for that crop.']),
    v(seed, 7, ['Arrivals change through the week, so a crop missing today may appear again on another day.', 'If a crop is not in the table, it was not reported on the date shown, not that it is unavailable.']),
  ];
}

export function cropProse(lang: Lang, seed: string, c: { name: string; date: string; median: number | null; states: number; mandis: number; top: Named | null; low: Named | null; msp: { value: number; diff: number } | null; season: string | null; hiState: { name: string; modal: number } | null; loState: { name: string; modal: number } | null; most: { name: string; n: number } | null }): string[] {
  const mostLine = c.most ? (lang === 'hi' ? `सबसे ज़्यादा रिपोर्ट ${c.most.name} से आई है, जहां ${count(c.most.n)} मंडियों ने ${c.name} का भाव भेजा।` : `Most of the quotes come from ${c.most.name}, where ${count(c.most.n)} mandis reported ${c.name}.`) : '';
  const spread = c.hiState && c.loState ? (lang === 'hi' ? `राज्यों के बीच सबसे ऊंचा औसत ${c.hiState.name} में ${rs(c.hiState.modal)} और सबसे नीचा ${c.loState.name} में ${rs(c.loState.modal)} प्रति क्विंटल है।` : `Between states, the highest median is in ${c.hiState.name} at ${rs(c.hiState.modal)} and the lowest is in ${c.loState.name} at ${rs(c.loState.modal)} per quintal.`) : '';
  if (lang === 'hi') return [
    v(seed, 5, [spread || 'राज्यों के भाव की तुलना के लिए अभी पर्याप्त आंकड़ा नहीं है।', 'राज्य के नाम पर क्लिक करके उस राज्य की हर मंडी का भाव देखें।']),
    v(seed, 6, [`${c.name} का औसत ${count(c.mandis)} मंडियों के भाव से निकला है। किसी एक मंडी की रिपोर्ट से यह भाव बदल सकता है।`, 'जिस राज्य में मंडियां कम हैं, वहां का भाव सिर्फ़ संकेत है।']),
    v(seed, 7, [mostLine || 'किसी एक राज्य से ज़्यादातर भाव आए हों, ऐसा आज नहीं है।', 'हर राज्य की तालिका में मंडी-वार भाव मिलेगा।']),
    v(seed, 8, [`${c.name} के भाव राज्यों की तालिका में हैं। जिन राज्यों में पर्याप्त भाव हैं, उनके पन्ने भी बने हैं।`, `मौसम के साथ ${c.name} का भाव बदलता है, इसलिए एक दिन के भाव से नतीजा न निकालें।`]),
    v(seed, 1, [`${c.name} का आज का सबसे आम भाव ${rs(c.median)} प्रति क्विंटल है। यह भाव ${count(c.states)} राज्यों की ${count(c.mandis)} मंडियों के आंकड़ों से निकला है।`, `${c.date} को ${c.name} ${count(c.states)} राज्यों की मंडियों में बिका। नीचे राज्य-वार भाव और सबसे महंगी व सबसे सस्ती मंडी दी गई हैं।`]),
    v(seed, 2, [c.top ? `सबसे ऊंचा भाव ${c.top.name ?? ''} ${c.top.mandi ? `(${c.top.mandi})` : ''} में ${rs(c.top.modal)} प्रति क्विंटल मिला।` : '', c.low ? `सबसे नीचा भाव ${rs(c.low.modal)} प्रति क्विंटल रहा।` : ''].filter(Boolean).join(' ')),
    v(seed, 3, [c.msp ? (c.msp.diff >= 0 ? `सरकारी एमएसपी ${rs(c.msp.value)} प्रति क्विंटल (${c.season ?? 'मौजूदा सीज़न'}) से यह भाव ${rs(c.msp.diff)} ऊपर है।` : `सरकारी एमएसपी ${rs(c.msp.value)} प्रति क्विंटल (${c.season ?? 'मौजूदा सीज़न'}) से यह भाव ${rs(Math.abs(c.msp.diff))} नीचे है।`) : 'इस फसल का एमएसपी इस पन्ने पर अभी उपलब्ध नहीं है।']),
    v(seed, 4, ['एमएसपी सरकार की घोषित न्यूनतम समर्थन कीमत है, जबकि मंडी का भाव रोज़ बदलता है। दोनों को अलग-अलग समझें।', 'किसी राज्य पर क्लिक करके उस राज्य की मंडियों की सूची देखें।']),
  ];
  return [
    v(seed, 5, [spread || 'There are not yet enough state-level quotes to compare states for this crop.', 'Choose a state in the table to open its mandi-by-mandi list.']),
    v(seed, 6, [`${c.name} is quoted by ${count(c.mandis)} mandis in ${count(c.states)} states today, so the median leans on those reports.`, 'A state with only one or two mandis reporting should be read as a single data point, not a trend.']),
    v(seed, 7, [mostLine || 'No single state dominates the quotes for this crop today.', 'Each state row below links to the crop-in-state page with every mandi listed.']),
    v(seed, 8, [`The state table lists ${count(c.states)} states for ${c.name}, and each one with enough quotes links to its own state page.`, `${c.name} prices move with the season, so check the state rows again on another day before drawing a conclusion.`]),
    v(seed, 1, [`The median modal price for ${c.name} is ${rs(c.median)} per quintal across the mandis that reported on ${c.date}. That figure comes from ${count(c.mandis)} mandis in ${count(c.states)} states.`, `${c.name} sold in ${count(c.states)} states on ${c.date}. The state table below shows the modal price, the range and the mandi at each end.`]),
    v(seed, 2, [c.top ? `The highest modal price reported is ${rs(c.top.modal)} per quintal${c.top.mandi ? `, at ${c.top.mandi}` : ''}.` : '', c.low ? `The lowest is ${rs(c.low.modal)} per quintal.` : ''].filter(Boolean).join(' ')),
    v(seed, 3, [c.msp ? (c.msp.diff >= 0 ? `That is ${rs(c.msp.diff)} per quintal above the MSP of ${rs(c.msp.value)} for ${c.season ?? 'the current season'}.` : `That is ${rs(Math.abs(c.msp.diff))} per quintal below the MSP of ${rs(c.msp.value)} for ${c.season ?? 'the current season'}.`) : 'An MSP for this crop is not listed on the MSP page yet, so no comparison is shown.']),
    v(seed, 4, ['MSP is the government\'s announced minimum support price. Mandi prices move every day, so the two numbers answer different questions.', 'Pick a state in the table to see every mandi in it for this crop.']),
  ];
}

export interface CropStateCtx {
  crop: string; state: string; date: string; mandis: number; median: number | null; high: Named | null; low: Named | null; districts: number; current: number;
  national: number | null; rank: number; ofStates: number; topDistricts: { name: string; n: number }[];
}

/** Sentences built from this page's facts. Each slot has several phrasings; the phrasing is chosen with the data as well as the URL, so pages differ. */
function hiFactSentences(c: CropStateCtx, seed: string): string[] {
  const out: string[] = [];
  if (c.median != null && c.national != null && c.national > 0) {
    const d = ((c.median - c.national) / c.national) * 100;
    const dir = d >= 0 ? 'ऊपर' : 'नीचे';
    out.push(v(seed + '|nat|' + Math.round(d * 10), 40, [
      `${c.state} में ${c.crop} का सबसे आम भाव देश के औसत ${rs(c.national)} से ${Math.abs(d).toFixed(1)}% ${dir} है।`,
      `देश भर के सबसे आम भाव ${rs(c.national)} के मुकाबले ${c.state} में ${c.crop} ${Math.abs(d).toFixed(1)}% ${dir} बिक रहा है।`,
    ]));
  }
  if (c.ofStates > 1) out.push(v(seed + '|rank|' + c.rank, 41, [
    `${c.crop} के भाव की सूची में ${c.state} ${c.ofStates} राज्यों में ${c.rank} नंबर पर है।`,
    `${c.ofStates} राज्यों के बीच ${c.state} का ${c.crop} भाव ${c.rank} नंबर पर आता है।`,
  ]));
  if (c.topDistricts.length) {
    const names = listJoin(c.topDistricts.map((d) => `${d.name} (${count(d.n)})`), 'hi');
    out.push(v(seed + '|dist|' + c.topDistricts.length, 42, [
      `सबसे ज़्यादा मंडियां ${names} ज़िलों में हैं।`,
      `${names} ज़िलों से ${c.crop} के सबसे ज़्यादा भाव आए।`,
    ]));
  }
  if (c.high && c.low && c.low.modal > 0) {
    const pct = ((c.high.modal - c.low.modal) / c.low.modal * 100).toFixed(1);
    out.push(v(seed + '|spread|' + pct, 43, [
      `${c.high.mandi ?? 'सबसे ऊंची मंडी'} में ${rs(c.high.modal)} और ${c.low.mandi ?? 'सबसे नीची मंडी'} में ${rs(c.low.modal)} प्रति क्विंटल का भाव है, यानी ${pct}% का फर्क।`,
      `ऊंचे और नीचे भाव के बीच ${pct}% का अंतर है: ${c.high.mandi ?? 'सबसे ऊंची मंडी'} ${rs(c.high.modal)}, ${c.low.mandi ?? 'सबसे नीची मंडी'} ${rs(c.low.modal)}।`,
    ]));
  }
  out.push(v(seed + '|count|' + c.mandis + '|' + c.current, 44, [
    `${count(c.mandis)} मंडियों की रिपोर्ट से यह भाव बना है, जिनमें से ${count(c.current)} ने पिछले 7 दिनों में भाव भेजा।`,
    `पिछले 14 दिनों में ${count(c.mandis)} मंडियों ने ${c.crop} के भाव भेजे और ${count(c.current)} ने हाल के 7 दिनों में।`,
  ]));
  return out;
}

export function cropStateProse(lang: Lang, seed: string, c: CropStateCtx): string[] {
  if (lang === 'hi') return [
    ...hiFactSentences(c, seed),
    v(seed, 3, ['दो मंडियों के भाव में फर्क गुणवत्ता, ग्रेड और माल की आवक से आता है। ऊपर वाले भाव को ही पक्का भाव न मानें।', 'मंडी के नाम पर क्लिक करके उसकी बाकी फसलें भी देखें।']),
    v(seed, 9, [`${count(c.districts)} ज़िलों के बीच ${c.crop} का औसत ${rs(c.median)} प्रति क्विंटल है। मंडियों की संख्या कम हो तो यह औसत एक-दो रिपोर्ट से भी बदल सकता है।`, 'आगे के दिनों के रिकॉर्ड जमा होने पर इस पन्ने पर रुझान भी दिखेगा।']),
    v(seed, 11, ['तालिका में मंडी के नाम पर क्लिक करके उस मंडी की सभी फसलें और उनके भाव एक साथ खुल जाते हैं।', 'मंडी के नाम पर क्लिक करते ही उस मंडी का पूरा भाव-पत्र खुल जाता है।']),
    v(seed, 12, ['तालिका सबसे ऊंचे सबसे आम भाव से नीचे की ओर क्रम में है, इसलिए पहली पंक्ति इस राज्य का सबसे ऊंचा भाव है।', 'अगर आपकी जानी-पहचानी मंडी नहीं दिख रही, तो उसने पिछले 14 दिनों में इस फसल का भाव नहीं भेजा।']),
    v(seed, 1, [`${c.state} में ${c.crop} का सबसे आम भाव आज ${rs(c.median)} प्रति क्विंटल है। ${c.date} को ${count(c.mandis)} मंडियों ने इसका भाव भेजा।`, `${c.state} की ${count(c.districts)} ज़िलों में फैली ${count(c.mandis)} मंडियों में ${c.crop} का भाव नीचे तालिका में है।`]),
  ];
  const gap = c.high && c.low ? c.high.modal - c.low.modal : null;
  const gapPct = c.high && c.low && c.low.modal > 0 ? ((c.high.modal - c.low.modal) / c.low.modal) * 100 : null;
  const rangeEn = gap == null ? 'Only one mandi quoted this crop, so no range can be shown.' : `Across ${count(c.mandis)} mandis the modal price runs from ${rs(c.low!.modal)} to ${rs(c.high!.modal)} per quintal, a gap of ${rs(gap)} (${gapPct!.toFixed(1)}%).`;
  const cur = `Over the last 14 days, ${count(c.mandis)} mandis quoted ${c.crop} here, and ${count(c.current)} of them did so in the last 7 days.`;
  return [
    v(seed, 8, [rangeEn, 'A wide gap usually reflects grade, moisture or arrival volume rather than one mandi being unfair.']),
    v(seed, 10, [cur, 'The more mandis send fresh reports, the more this page can be trusted as a picture of the state.']),
    v(seed, 9, [`The state median of ${rs(c.median)} per quintal is the middle value of ${count(c.mandis)} quotes across ${count(c.districts)} districts, so one odd report will not move it much.`, 'Trend lines appear here once several days of this crop in this state are on file.']),
    v(seed, 11, ['Each mandi name in the table opens its own page, which lists every crop that mandi quoted on the same day.', `In all, ${count(c.current)} quotes for this crop came in during the past week, and the table below lists each one.`]),
    v(seed, 12, ['The rows are sorted from the highest modal price down, so the first row is the top price in this state today.', 'If a mandi you know is missing, it did not send a quote for this crop in the last fortnight.']),
    v(seed, 1, [`The state modal price for ${c.crop} in ${c.state} is ${rs(c.median)} per quintal today. ${count(c.mandis)} mandis sent quotes for ${c.date}.`, `${c.crop} is quoted in ${count(c.mandis)} mandis across ${count(c.districts)} districts of ${c.state}. The table lists each one.`]),
    v(seed, 2, [c.high ? `The top mandi is ${c.high.mandi ?? 'listed below'}, at ${rs(c.high.modal)} per quintal.` : '', c.low ? `The lowest is ${c.low.mandi ?? 'listed below'}, at ${rs(c.low.modal)} per quintal.` : ''].filter(Boolean).join(' ')),
    v(seed, 3, ['A gap between two mandis usually comes from grade, moisture and arrival volume. Check the variety column before you compare two rows.', 'Open a mandi name to see all of its crops, or go back to the crop page for the all-India picture.']),
  ];
}

export function mspProse(lang: Lang, seed: string, c: { season: string; count: number; top: { crop: string; diff: number } | null; low: { crop: string; diff: number } | null; names: string[]; maxPrice: { crop: string; value: number } | null; minPrice: { crop: string; value: number } | null; avg: number | null }): string[] {
  const names = listJoin(c.names, lang);
  const avgLine = c.avg == null ? '' : (lang === 'hi' ? `सूची की सभी फसलों का औसत एमएसपी ${rs(c.avg)} प्रति क्विंटल है।` : `Across the list, the average MSP works out to ${rs(c.avg)} per quintal.`);
  const hiLo = c.maxPrice && c.minPrice ? (lang === 'hi' ? `सबसे ऊंचा एमएसपी ${c.maxPrice.crop} का ${rs(c.maxPrice.value)} प्रति क्विंटल है और सबसे कम ${c.minPrice.crop} का ${rs(c.minPrice.value)}।` : `The highest MSP on the list is for ${c.maxPrice.crop} at ${rs(c.maxPrice.value)} per quintal, and the lowest is for ${c.minPrice.crop} at ${rs(c.minPrice.value)}.`) : '';
  if (lang === 'hi') return [
    v(seed, 5, [`इस सूची में ${names} शामिल हैं।`, 'हर फसल का आज का मंडी भाव उसके पन्ने पर मिलेगा।']),
    v(seed, 6, [hiLo || 'एमएसपी की पूरी सूची नीचे तालिका में है।', 'एमएसपी और मंडी भाव का फर्क रोज़ बदलता है, इसलिए दोनों को साथ पढ़ें।']),
    v(seed, 7, [avgLine || 'सूची में औसत निकालने लायक आंकड़ा नहीं है।', 'तालिका में फसल का नाम दबाकर उसका मंडी भाव वाला पन्ना खुलता है।']),
    v(seed, 8, [`इस पन्ने पर ${count(c.count)} फसलों के एमएसपी हैं। सरकार हर सीज़न में इन्हें घोषित करती है, और अगला सीज़न आने पर यह सूची बदल जाएगी।`, 'पुराने सीज़न का एमएसपी जानना हो तो पिछली घोषणा का रिकॉर्ड देखें।']),
    v(seed, 1, [`${c.season} के लिए ${count(c.count)} रबी फसलों के एमएसपी इस पन्ने पर हैं। हर फसल के आगे पिछले सीज़न से बदलाव दिया गया है।`, `यह ${c.season} की एमएसपी सूची है। कीमत प्रति क्विंटल में है और पिछले सीज़न से तुलना भी दी गई है।`]),
    v(seed, 2, [c.top ? `इस बार सबसे ज़्यादा बढ़ोतरी ${c.top.crop} में ${rs(c.top.diff)} प्रति क्विंटल रही।` : '', c.low ? `सबसे कम बढ़ोतरी ${c.low.crop} में ${rs(c.low.diff)} प्रति क्विंटल की है।` : ''].filter(Boolean).join(' ')),
    v(seed, 3, ['एमएसपी सरकार की घोषणा है, जो खरीद की गारंटी नहीं है। कई फसलों की असली खरीद सरकारी खरीद केंद्र पर होती है और कई जगह बाज़ार में कम भाव भी मिलता है।', 'फसल के नाम पर क्लिक करके उसका आज का मंडी भाव देखें।']),
  ];
  return [
    v(seed, 5, [`The ${c.season} list covers ${names}.`, 'Each crop name links to its mandi price page, where today\'s modal price can be set against this MSP.']),
    v(seed, 6, [hiLo || 'The full list of announced prices is in the table below.', 'Read the MSP next to the day\'s mandi price, because the two numbers answer different questions.']),
    v(seed, 7, [avgLine || 'There is not enough data on the list to average it.', 'Open a crop row to see the mandi modal price for that crop on the same day.']),
    v(seed, 1, [`This page lists the minimum support price (MSP) for ${count(c.count)} rabi crops for ${c.season}. Each row shows the new price, the previous season and the change.`, `These are the ${c.season} MSP figures, in rupees per quintal, with last season's price beside them.`]),
    v(seed, 2, [c.top ? `The largest rise is ${c.top.crop}, up ${rs(c.top.diff)} per quintal.` : '', c.low ? `The smallest rise is ${c.low.crop}, up ${rs(c.low.diff)} per quintal.` : ''].filter(Boolean).join(' ')),
    v(seed, 3, ['MSP is a floor announced by the government. It is not a guarantee that a farmer will be paid it in every mandi, and procurement depends on the crop and the state.', 'Click a crop name to see where its mandi price stands today against this MSP.']),
  ];
}

export function calcProse(lang: Lang, seed: string, kind: 'value' | 'profit', date: string): string[] {
  if (lang === 'hi') return kind === 'value' ? [
    v(seed, 1, [`यह कैलकुलेटर फसल की मात्रा को मंडी के भाव से गुणा करके कुल कीमत बताता है। ${date} के भाव पहले से भरे हैं, आप उन्हें बदल सकते हैं।`, 'अगर आपके पास मंडी का ताज़ा भाव है, तो उसे डालें। वह आंकड़ा ज़्यादा सटीक होगा।']),
    v(seed, 2, ['मात्रा किलो, क्विंटल या टन में डाली जा सकती है। सब कुछ क्विंटल में बदलकर हिसाब होता है: एक क्विंटल सौ किलो, एक टन दस क्विंटल।', 'तीन भाव दिखते हैं: न्यूनतम, सबसे आम और अधिकतम। असली बिक्री इनमें कहीं भी हो सकती है।']),
  ] : [
    v(seed, 1, ['This calculator reads the same mandi bhav per quintal and multiplies it by the crop you enter. Prices stay editable so you can test a better quote from your own mandi.']),
    v(seed, 2, ['Quantity can be given in kg, quintal or tonne. Everything is converted to quintals first: 100 kg makes one quintal and 10 quintals make one tonne.']),
  ];
  return lang === 'hi' ? [
    v(seed, 1, [`यह कैलकुलेटर प्रति एकड़ कमाई और खर्च का हिसाब करता है। उपज आपकी अपनी अनुमान होनी चाहिए, क्योंकि उसका कोई सरकारी आंकड़ा नहीं है। भाव ${date} के हैं।`]),
    v(seed, 2, ['कमाई = उपज (क्विंटल प्रति एकड़) × भाव (₹ प्रति क्विंटल)। मुनाफा = कमाई − प्रति एकड़ खर्च। सारे खर्च एक एकड़ के हिसाब से डालें।']),
  ] : [
    v(seed, 1, [`This calculator works out revenue, cost and profit per acre. Yield is your own estimate because no official yield figure is used. Prices are for ${date}.`]),
    v(seed, 2, ['Revenue = yield (quintal per acre) × price (₹ per quintal). Profit = revenue − costs per acre. Enter every cost for one acre so the numbers match.']),
  ];
}

const L_IND = { en: 'Mandi prices are indicative, reported by the markets themselves, and not guaranteed. The figures are per quintal unless marked otherwise.', hi: 'मंडी के भाव संकेतात्मक हैं, जो मंडियां खुद भेजती हैं। ये पक्के भाव नहीं हैं। भाव ज़्यादातर प्रति क्विंटल में हैं, जब तक अलग से न लिखा हो।' };

/** How to read a page of this type. Three variants per slot, chosen by URL, so pages of one type do not repeat word for word. */
export function readingNote(lang: Lang, seed: string, kind: 'hub' | 'state' | 'market' | 'crop' | 'crop-state' | 'msp'): string[] {
  const en: Record<string, string[][]> = {
    hub: [['Start with the state list if you know the mandi you sell in, or use the crop list if you know the crop.', 'Each row gives the number of mandis that reported and the crop reported by the most of them.']],
    state: [['The crop table ranks crops by how many mandis quoted them, so the most traded crops come first.', 'The district list shows where each mandi sits, which helps when you compare nearby markets.']],
    market: [['Read the modal column first. It is the price at which most of the day\'s arrivals changed hands.', 'The change column compares with the latest earlier day on file. Blank means no earlier figure exists yet.'], ['The nearby table only appears when a mandi close to this one paid more for the same crop, so an empty table is also a result.']],
    crop: [['The state table shows the spread of prices. A wide gap between minimum and maximum usually means mixed quality.', 'Use the highest and lowest mandi rows as a guide to where the crop fetched most and least on the day.']],
    'crop-state': [['Each row is one mandi in the state. Compare the same variety and grade before you judge two prices.', 'A mandi that shows only one or two rows did not report many varieties today, so its average may not be steady.'], ['The district column helps you find mandis close to your village, even when the mandi name is not familiar.']],
    msp: [['Read the change column as the rupee rise or fall in the minimum support price from the previous season.', 'The mandi column beside it shows the day\'s modal price, so you can see how the market sits against the announced floor.'], ['A crop with no mandi price in the last column has not been reported in the last 7 days, so there is nothing to compare yet.']],
  };
  const hi: Record<string, string[][]> = {
    hub: [['अगर आप अपनी मंडी जानते हैं तो राज्य की सूची से शुरू करें, वरना फसल की सूची से।', 'हर पंक्ति में रिपोर्ट करने वाली मंडियों की गिनती और सबसे ज़्यादा रिपोर्ट वाली फसल दी है।']],
    state: [['फसलों की तालिका में वे फसलें ऊपर हैं जिनके भाव सबसे ज़्यादा मंडियों से आए।', 'ज़िले की सूची से पता चलता है कि हर मंडी कहां है, जिससे पास की मंडियों की तुलना आसान होती है।']],
    market: [['पहले सबसे आम भाव वाला कॉलम देखें। यही वह भाव है जिस पर दिन की ज़्यादातर आवक बिकी।', 'बदलाव वाला कॉलम पिछले रिकॉर्ड दिन से तुलना करता है। खाली हो तो पिछला आंकड़ा अभी नहीं है।'], ['पास की मंडियों वाली तालिका तभी दिखती है जब कोई नज़दीकी मंडी उसी फसल का ज़्यादा भाव दे, इसलिए खाली तालिका भी एक नतीजा है।']],
    crop: [['राज्य की तालिका में भावों का फैलाव दिखता है। न्यूनतम और अधिकतम के बीच बड़ा फर्क आमतौर पर अलग-अलग गुणवत्ता की वजह से होता है।', 'सबसे महंगी और सबसे सस्ती मंडी की पंक्ति से पता चलता है कि उस दिन फसल कहां सबसे अच्छे भाव पर गई।']],
    'crop-state': [['हर पंक्ति राज्य की एक मंडी है। दो भाव तुलना करने से पहले एक ही किस्म और ग्रेड देखें।', 'जिस मंडी में एक-दो ही पंक्तियां हों, उसने आज कम किस्में भेजीं, इसलिए उसका औसत स्थिर न हो।'], ['ज़िले का कॉलम आपके गांव या कस्बे के पास की मंडी ढूंढने में मदद करता है, भले ही मंडी का नाम जाना-पहचाना न हो।']],
    msp: [['बदलाव वाला कॉलम बताता है कि पिछले सीज़न की तुलना में न्यूनतम समर्थन मूल्य कितने रुपये बढ़ा या घटा।', 'उसके साथ वाला मंडी कॉलम दिन का सबसे आम भाव दिखाता है, ताकि घोषित न्यूनतम मूल्य से बाज़ार की स्थिति का अंदाज़ा हो।'], ['जिस फसल के आगे मंडी भाव न हो, उसकी पिछले 7 दिनों में कोई रिपोर्ट नहीं आई, इसलिए अभी तुलना नहीं हो सकती।']],
  };
  const pool = (lang === 'hi' ? hi : en)[kind];
  return pool.map((slot, i) => v(seed, 20 + i, slot));
}

/** Method paragraph shared by all mandi pages: where prices come from, what the three numbers mean, and the date windows. */
export function methodNote(lang: Lang, seed: string, date: string): string[] {
  if (lang === 'hi') return [
    v(seed, 30, [`भाव मंडियों की रोज़ की आवक रिपोर्ट से लिए गए हैं, जो data.gov.in पर Agmarknet के ज़रिए छपती है। ताज़ा फ़ाइल ${date} की आवक दिखाती है।`, `यह पन्ना ${date} के रिकॉर्ड पर बना है। हर मंडी अपनी रिपोर्ट अलग समय पर भेजती है, इसलिए कुछ मंडियों का भाव एक दिन पहले का भी हो सकता है।`]),
    v(seed, 31, ['हर भाव के तीन आंकड़े होते हैं: न्यूनतम, सबसे आम (मॉडल) और अधिकतम। सभी भाव प्रति क्विंटल हैं, और प्रति किलो का आंकड़ा क्विंटल के भाव को 100 से भाग देकर निकाला गया है।', 'सबसे आम भाव वह भाव है जिस पर दिन की ज़्यादातर बिक्री हुई। इसे आमतौर पर औसत मानकर पढ़ा जाता है।']),
    v(seed, 32, ['कोई फसल तब ताज़ा मानी जाती है जब पिछले 7 दिनों में किसी मंडी ने उसकी रिपोर्ट भेजी हो। फसल-राज्य का पन्ना तब बनता है जब पिछले 14 दिनों में कम से कम तीन मंडियों ने भाव भेजे हों।', 'मंडी के नाम से APMC शब्द हटाया गया है, और एक ही मंडी के दो लिखे नाम एक कर दिए गए हैं।']),
  ];
  return [
    v(seed, 30, [`Prices come from the daily arrival reports that mandis file, republished on data.gov.in from Agmarknet. The latest file shows arrivals for ${date}.`, `This page is built from the ${date} record. Each mandi reports at its own time, so a few quotes may be a day older than the rest.`, `Arrivals on ${date} make up this page. The source is the mandi-level report published through data.gov.in, which mirrors Agmarknet.`, `Mandi officials file these figures each day, and the national open-data portal republishes them. This page reads the file dated ${date}.`]),
    v(seed, 31, ['Every price carries three numbers: minimum, modal and maximum. The modal price is the one at which most of the day\'s sales took place. All prices are per quintal, and the per-kg figure is the quintal price divided by 100.', 'Modal prices are read as a typical price for the day, not as a fixed rate for every sale.', 'Think of the modal figure as the middle of the day\'s deals. The minimum and maximum show how far the day\'s deals spread on either side.', 'A per-kg price here is simply the per-quintal price divided by one hundred, so a quintal rate of 2,400 reads as 24 rupees a kilo.']),
    v(seed, 32, ['A crop counts as current when a mandi has reported it in the last 7 days. A crop-in-state page needs at least three mandis reporting in the last 14 days.', 'APMC is dropped from market names, and two spellings that point to the same market are merged into one page.', 'Pages are only made for crops and markets that have reported recently, so an old mandi with no fresh quotes does not get a page of its own.', 'A crop-in-state page appears only when at least three mandis in that state quoted the crop in the last fortnight.']),
  ];
}
