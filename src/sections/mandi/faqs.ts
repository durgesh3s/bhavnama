/** FAQs for mandi pages. Every answer uses this page's own data (never another page's primary query). */
import type { Lang, FaqItem } from '../../seo/types';
import { rs, rsKg } from './copy';
import { fmtDate } from '../../lib/format';
import { v } from './copy';

export function faqsFor(lang: Lang, kind: 'hub' | 'state' | 'market' | 'crop' | 'crop-state' | 'msp', d: Record<string, any>): FaqItem[] {
  const date = fmtDate(d.date, lang);
  if (lang === 'hi') {
    if (kind === 'hub') return [
      { q: 'मंडी भाव किस इकाई में होते हैं?', a: 'ज़्यादातर भाव प्रति क्विंटल (100 किलो) में हैं। हर भाव के साथ प्रति किलो का भाव भी दिया गया है।' },
      { q: 'क्या ये भाव पक्के हैं?', a: 'नहीं। ये मंडी के रिकॉर्ड पर आधारित संकेतात्मक भाव हैं। गुणवत्ता और आवक से असली भाव बदल सकता है।' },
      { q: 'भाव कब अपडेट होते हैं?', a: `यह पन्ना ${date} के आंकड़े दिखाता है। नया दिन आने पर पन्ना अपने आप बदल जाता है।` },
    ];
    if (kind === 'state') return [
      { q: `${d.name_hi} में सबसे ज़्यादा कौन सी फसल दर्ज हुई?`, a: d.top ? `${d.top.name} की रिपोर्ट सबसे ज़्यादा मंडियों से आई है, सबसे आम भाव ${rs(d.top.modal)} प्रति क्विंटल।` : 'आज इस राज्य में किसी एक फसल की गिनती पर्याप्त नहीं है।' },
      { q: `${d.name_hi} में कितनी मंडियों के भाव आए?`, a: `${date} को ${d.markets} मंडियों के भाव मिले, जो ${d.districts} ज़िलों में हैं।` },
      { q: `${d.name_hi} में सबसे ज़्यादा फसलों वाली मंडी कौन सी है?`, a: d.busiest ? `${d.busiest.name} ने ${date} को ${d.busiest.n} फसलों के भाव भेजे, जो राज्य की किसी भी दूसरी मंडी से ज़्यादा हैं।` : `${date} को राज्य में कोई एक मंडी सबसे आगे नहीं दिखी।` },
      { q: 'मंडी का भाव कैसे देखें?', a: 'नीचे मंडी के नाम पर क्लिक करें। वहां उस मंडी की सभी फसलों के न्यूनतम, सबसे आम और अधिकतम भाव होंगे।' },
    ];
    if (kind === 'crop') return [
      { q: `${d.nameHi} का आज का भाव कितना है?`, a: `${date} को ${d.nameHi} का सबसे आम भाव ${rs(d.median)} प्रति क्विंटल रहा, जो ${d.mandiCount} मंडियों से लिया गया है।` },
      { q: `${d.nameHi} का एमएसपी क्या है?`, a: d.msp ? `${d.msp.season} के लिए एमएसपी ${rs(d.msp.value)} प्रति क्विंटल है।` : 'इस फसल का एमएसपी इस पन्ने पर अभी उपलब्ध नहीं है।' },
      { q: 'सबसे महंगी और सबसे सस्ती मंडी कौन सी है?', a: d.top && d.low ? `आज सबसे ऊंचा भाव ${d.top.mandi} में ${rs(d.top.modal)} और सबसे नीचा ${d.low.mandi} में ${rs(d.low.modal)} प्रति क्विंटल रहा।` : 'आज इस फसल की दो से कम मंडियों से रिपोर्ट आई है।' },
    ];
    if (kind === 'crop-state') return [
      { q: `${d.state_hi} में ${d.nameHi} का भाव कितना है?`, a: `${date} को ${d.state_hi} की ${d.mandis} मंडियों का सबसे आम भाव ${rs(d.median)} प्रति क्विंटल है।` },
      { q: 'इस राज्य में सबसे महंगी मंडी कौन सी है?', a: d.top ? `${d.top.mandi} में ${rs(d.top.modal)} प्रति क्विंटल का भाव दर्ज हुआ है।` : 'आज यहां एक ही मंडी से भाव आया है।' },
    ];
    if (kind === 'msp') return [
      { q: 'एमएसपी क्या है?', a: 'एमएसपी सरकार द्वारा घोषित न्यूनतम समर्थन मूल्य है। यह मंडी के रोज़ के भाव से अलग है।' },
      { q: 'क्या हर मंडी में एमएसपी मिलता है?', a: 'नहीं। एमएसपी की गारंटी हर मंडी में नहीं होती। सरकारी खरीद फसल और राज्य के हिसाब से होती है।' },
    ];
    return [{ q: 'इस पन्ने का डेटा कितना ताज़ा है?', a: `आखिरी अपडेट ${date} के आंकड़ों से है।` }, { q: 'क्या भाव पक्के हैं?', a: 'नहीं, ये संकेतात्मक हैं।' }, { q: 'इस पन्ने के भाव कैसे इकट्ठे होते हैं?', a: 'मंडियों की रोज़ की रिपोर्ट से। पूरा तरीका डेटा स्रोत वाले पन्ने पर है।' }];
  }
  if (kind === 'hub') return [
    { q: 'What unit are mandi prices quoted in?', a: 'Most prices are per quintal, which is 100 kg. Each price also appears per kg so it can be compared with shop prices.' },
    { q: 'Are these mandi rates guaranteed?', a: 'No. They are indicative figures reported by the markets. Quality, grade and arrivals on the day can move the price you receive.' },
    { q: 'How often do the prices change?', a: `This page shows the arrivals reported for ${date}. When a new day of data is loaded, the figures on this page update.` },
  ];
  if (kind === 'state') return [
    { q: `Which crop is reported most in ${d.name}?`, a: d.top ? `${d.top.name} comes from the most mandis in ${d.name}, with a modal price of ${rs(d.top.modal)} per quintal.` : `No single crop has enough reports in ${d.name} to name a leader today.` },
    { q: `How many mandis reported in ${d.name}?`, a: `${d.markets} mandis across ${d.districts} districts sent prices for ${date}.` },
    { q: `Which mandi in ${d.name} reported the most crops?`, a: d.busiest ? `${d.busiest.name} reported ${d.busiest.n} crops on ${date}, more than any other mandi in ${d.name}.` : `No single mandi in ${d.name} stands out on ${date}.` },
    { q: 'How do I see the prices of one mandi?', a: v(`${d.name}-mandi`, 1, ['Click the mandi name in the list. That page shows every crop it reported, with minimum, modal and maximum prices.', 'Open any mandi name from the table. Its page lists each crop it quoted, along with the low, modal and high price.', 'Each mandi name is a link. Following it shows the full set of crop prices that mandi sent on the day.']) },
  ];
  if (kind === 'market') return [
    { q: `What is the top crop price at ${d.name}?`, a: d.top ? `${d.top.name} has the highest-volume modal price here at ${rs(d.top.modal)} per quintal.` : `${d.name} did not report a single dominant crop on ${date}.` },
    { q: `Can another mandi pay more than ${d.name}?`, a: d.near ? `Yes. ${d.near.mandi} reported a higher modal price for ${d.near.crop} on the same day, by ${rs(d.near.diff)} per quintal.` : `No nearby mandi reported a higher modal price for the same crop on ${date}.` },
    { q: 'Why do the rates differ from my own market quote?', a: 'The prices are the mandi record for the day. Your local quote can differ because of quality, moisture, quantity and the commission agent.' },
  ];
  if (kind === 'crop') return [
    { q: `What is the ${d.name} price today?`, a: `The median modal price for ${d.name} is ${rs(d.median)} per quintal (${rsKg(d.median)} per kg), from ${d.mandiCount} mandis on ${date}.` },
    { q: `Is the ${d.name} price above or below MSP?`, a: d.msp ? (d.msp.diff >= 0 ? `It is ${rs(d.msp.diff)} per quintal above the MSP of ${rs(d.msp.value)}.` : `It is ${rs(Math.abs(d.msp.diff))} per quintal below the MSP of ${rs(d.msp.value)}.`) : `An MSP for ${d.name} is not listed on the MSP page, so no comparison is shown.` },
    { q: `Which mandi has the highest ${d.name} price?`, a: d.top ? `${d.top.mandi}, at ${rs(d.top.modal)} per quintal on ${date}.` : 'Only one mandi reported this crop, so no high and low can be compared.' },
  ];
  if (kind === 'crop-state') return [
    { q: `What is the ${d.name} price in ${d.state} today?`, a: `The state median is ${rs(d.median)} per quintal from ${d.mandis} mandis on ${date}.` },
    { q: `Which mandi in ${d.state} pays the most for ${d.name}?`, a: d.top ? `${d.top.mandi} at ${rs(d.top.modal)} per quintal.` : 'Only one mandi reported in this window.' },
  ];
  return [
    { q: `What is the MSP for the ${d.season} season?`, a: `Each crop's MSP is listed per quintal on this page for the ${d.season} season, with last season's price beside it.` },
    { q: 'Does every farmer get the MSP?', a: 'No. MSP is the announced floor. Actual procurement depends on the crop, the state and the mandi.' },
    { q: 'How is the change calculated?', a: 'The change is the new MSP minus the previous season MSP, in rupees per quintal.' },
  ];
}
export type { FaqItem };
