/**
 * Bilingual prose for the IPO section. Every sentence that states a fact is built from the record.
 * Variants are chosen with pick() on the slug so text differs between IPOs even when the facts are similar.
 * Never write GMP, grey market or premium estimate text here (only the why-no-gmp page explains that topic).
 */
import type { Lang, FaqItem } from '../../seo/types';
import { fmtDate, inr } from '../../lib/format';
import { pick } from '../../lib/text';
import type { IpoView } from './model';
import { inrPlain, diffDays } from './logic';

export const D = (iso: string | null, lang: Lang) => (iso ? fmtDate(iso, lang) : null);
export const money = (n: number | null | undefined, lang: Lang) => (n == null ? null : lang === 'hi' ? '₹' + inrPlain(n) : inr(n));
export const plural = (n: number, en: string, hi: string, lang: Lang) => (lang === 'hi' ? `${n} ${hi}` : `${n} ${n === 1 ? en : en + 's'}`);

export interface Prose { intro: string[]; sections: { h: string; paras: string[] }[]; faqs: FaqItem[]; lede: string }

const nameOf = (v: IpoView, lang: Lang) => (lang === 'hi' ? v.shortHi : v.short);
const segText = (v: IpoView, lang: Lang) => {
  const ex = v.exchange ?? (lang === 'hi' ? 'एक्सचेंज' : 'the exchange');
  if (lang === 'hi') {
    if (v.segment === 'sme') return pick(v.slug + 'sh', [
      `यह SME इश्यू है, जो ${ex} के SME प्लेटफॉर्म पर लिस्ट होता है। SME इश्यू के अपने नियम होते हैं और आम तौर पर हर आवेदन के लिए ज़्यादा रकम लगती है।`,
      `छोटी कंपनियों का यह SME इश्यू ${ex} के SME सेगमेंट में आता है। इसका आकार मेनबोर्ड से छोटा होता है, पर न्यूनतम आवेदन की रकम अक्सर बड़ी होती है।`,
      `${ex} के SME सेगमेंट वाला यह इश्यू अलग नियमों पर चलता है। फैसले से पहले लॉट और रकम दोनों देख लें, क्योंकि SME में ये अक्सर मेनबोर्ड से बड़े होते हैं।`,
    ]);
    return pick(v.slug + 'mb', [
      `यह मेनबोर्ड इश्यू है, जो ${ex} के मुख्य बोर्ड पर लिस्ट होता है। इसका आकार आम तौर पर SME इश्यू से बड़ा होता है और निवेशकों का दायरा भी बड़ा होता है।`,
      `मेनबोर्ड का यह इश्यू ${ex} के मुख्य बोर्ड पर लिस्ट होगा। इसमें संस्थागत निवेशकों की भागीदारी आम तौर पर ज़्यादा दिखती है।`,
      `${ex} के मुख्य बोर्ड पर आने वाला यह मेनबोर्ड इश्यू है। बड़े इश्यू में निवेशकों की श्रेणियां भी ज़्यादा होती हैं, इसलिए सब्सक्रिप्शन के आंकड़े अलग-अलग दिख सकते हैं।`,
    ]);
  }
  if (v.segment === 'sme') return pick(v.slug + 'sh', [
    `This is an SME issue, listed on the SME platform of ${ex}. SME issues follow their own rules and usually need a bigger amount for each application.`,
    `The company is a smaller issuer using the SME segment of ${ex}. The issue size is usually below the mainboard range, but the minimum application is often larger.`,
    `This SME issue trades on the SME segment of ${ex} under separate listing rules. Check the lot and the amount per application before you decide, since both tend to be higher than on the mainboard.`,
  ]);
  return pick(v.slug + 'mb', [
    `This is a mainboard issue, listed on the main board of ${ex}. Mainboard issues are usually larger and draw a wider set of investors.`,
    `The company lists on the main board of ${ex}. Institutional investors usually take a bigger share of mainboard issues, so the category figures can look different from an SME issue.`,
    `A mainboard issue on ${ex}'s main board. Larger issues have more investor categories, so the subscription figures are worth reading category by category.`,
  ]);
};

/** Status sentence. Uses build-day status; the browser script updates the label on the page. */
function statusPara(v: IpoView, lang: Lang, td: string): string {
  const n = nameOf(v, lang); const o = D(v.open, lang); const c = D(v.close, lang); const l = D(v.listing, lang);
  const days = v.open && v.close ? diffDays(v.open, v.close) + 1 : null;
  if (lang === 'hi') {
    switch (v.status) {
      case 'open': return `${n} IPO अभी खुला है। बोली ${o} से शुरू हुई और ${c} को बंद होगी${v.close === td ? ', यानी आज आख़िरी दिन है' : ''}। आख़िरी दिन तक का समय ही आवेदन के लिए बचा है, इसलिए आवेदन ज़्यादा देर न करें।`;
      case 'upcoming': return `${n} IPO अभी खुला नहीं है। योजना के हिसाब से बोली ${o} से ${c} तक चलेगी${days ? ` (कुल ${days} दिन)` : ''}। तारीख़ बदल भी सकती है, इसलिए खुलने से पहले एक्सचेंज की सूचना देख लें।`;
      case 'closed': return `${n} IPO की बोली ${c} को बंद हो चुकी है। अब कंपनी अलॉटमेंट की प्रक्रिया पूरी कर रही है और शेयर ${l ?? 'लिस्टिंग की तारीख़ की पुष्टि होने पर'} लिस्ट होने की उम्मीद है।`;
      case 'listing-today': return `${n} के शेयर आज ${l} को लिस्ट हो रहे हैं। लिस्टिंग के दिन ट्रेडिंग आम तौर पर एक्सचेंज के सामान्य समय पर शुरू होती है।`;
      case 'listed': return `${n} के शेयर ${v.exchange ?? 'एक्सचेंज'} पर ${l ?? 'पिछली तारीख़ को'} लिस्ट हो चुके हैं।${v.listingPrice ? ` हमारे स्रोत में लिस्टिंग भाव ${money(v.listingPrice, 'hi')} दर्ज है।` : ''}`;
      default: return `${n} IPO की तारीख़ें हमारे स्रोत में अभी पक्की नहीं हैं। पुष्टि होने पर यह पेज अपडेट होगा।`;
    }
  }
  switch (v.status) {
    case 'open': return pick(v.slug + 'so', [`${n} IPO is open for bids now. Bidding started on ${o} and closes on ${c}${v.close === td ? ', which is today' : ''}. The last day is the final chance to apply, so do not leave it too late.`, `Bids for ${n} are coming in right now. The window runs from ${o} to ${c}${v.close === td ? ', so today is the last day' : ''}, and the bidding desk shuts at close.`]);
    case 'upcoming': return `${n} IPO has not opened yet. Bidding is planned from ${o} to ${c}${days ? `, a window of ${days} days` : ''}. Dates can still move, so check the exchange notice before you plan.`;
    case 'closed': return pick(v.slug + 'sc', [`Bidding for ${n} IPO closed on ${c}. The company is now finishing allotment, and the shares are expected to list on ${l ?? 'a date not yet confirmed'}.`, `${n} stopped taking bids on ${c}. Allotment comes next, and listing is due on ${l ?? 'a date that is not yet confirmed'}.`]);
    case 'listing-today': return `${n} shares list today, ${l}. Trading usually starts on the listing day at the exchange's normal opening time.`;
    case 'listed': return `${n} has been listed on ${v.exchange ?? 'the exchange'} since ${l}.${v.listingPrice ? ` The listing price in our source is ${money(v.listingPrice, 'en')}.` : ''}`;
    default: return `The dates for ${n} IPO are not confirmed in our source yet. This page will show them once they are published.`;
  }
}

function priceLotPara(v: IpoView, lang: Lang): string {
  const n = nameOf(v, lang);
  if (lang === 'hi') {
    if (v.priceHigh && v.lot) return pick(v.slug + 'plh', [`${n} का प्राइस बैंड ${money(v.priceLow, 'hi') ?? '—'} से ${money(v.priceHigh, 'hi')} प्रति शेयर है। एक लॉट में ${v.lot} शेयर हैं, इसलिए ऊपरी भाव पर एक लॉट की रकम ${money(v.lotAmount, 'hi')} बनती है। रिटेल निवेशक कम से कम एक लॉट के लिए बोली लगाते हैं।`, `${n} में बोली लॉट में लगती है और हर लॉट में ${v.lot} शेयर हैं। ${money(v.priceLow, 'hi') ?? '—'} से ${money(v.priceHigh, 'hi')} के भाव में, ऊपरी भाव पर एक लॉट ${money(v.lotAmount, 'hi')} का है। ज़्यादातर रिटेल निवेशक इसी रकम को ध्यान में रखकर बोली लगाते हैं।`]);
    return `${n} के लिए प्राइस बैंड या लॉट साइज़ हमारे स्रोत में नहीं है, इसलिए एक लॉट की रकम नहीं दिखाई जा सकती। पूरी जानकारी के लिए RHP देखें।`;
  }
  if (v.priceHigh && v.lot) return pick(v.slug + 'pl', [`The price band is ${money(v.priceLow, 'en') ?? '—'} to ${money(v.priceHigh, 'en')} a share. One lot is ${v.lot} shares, so one lot at the top price costs ${money(v.lotAmount, 'en')}. Retail investors bid for at least one lot.`, `Bids are placed in lots of ${v.lot} shares. Between ${money(v.priceLow, 'en') ?? '—'} and ${money(v.priceHigh, 'en')} a share, one lot costs ${money(v.lotAmount, 'en')} at the top price, which is the figure most retail bidders plan around.`]);
  return pick(v.slug + 'pln', [`The price band or lot size for ${n} is not stated in our source, so the amount for one lot is not shown. The RHP has the full figures.`, `${n} has no lot size or top price in our source yet, so we cannot give a rupee amount for one lot. The RHP lists both once they are fixed.`, `Our record for ${n} is missing the price band or the lot size. Until both appear, no per-lot amount is shown, and the RHP is the reference.`]);
}

function categoryPara(v: IpoView, lang: Lang): string {
  const [r, s, b] = v.rows; const n = nameOf(v, lang);
  if (!v.lotAmount || !r.minAmount) return lang === 'hi'
    ? pick(v.slug + 'cgh', ['श्रेणी-वार लॉट की गणना तभी होती है जब लॉट साइज़ और भाव दोनों मालूम हों।', `${v.shortHi} के लिए रिटेल, sNII और bNII की गिनती तब बनेगी जब लॉट और भाव दोनों स्रोत में आ जाएं।`])
    : pick(v.slug + 'cge', ['Lot counts for each investor category need both a lot size and a price, so they are not shown here.', `${v.short}'s retail, sNII and bNII counts wait for a lot size and a price. Once both are in our source, the table fills in.`]);
  if (lang === 'hi') {
    const over = r.overCap ? ` एक लॉट ही ₹2 लाख की रिटेल सीमा से ऊपर है, इसलिए रिटेल बोली एक लॉट की होगी।` : ` इसलिए रिटेल निवेशक 1 से ${r.maxLots} लॉट तक बोली लगा सकते हैं।`;
    const sn = s.possible ? `छोटे NII (sNII) की बोली ₹2 लाख से ऊपर और ₹10 लाख तक रहती है, यानी ${s.minLots} से ${s.maxLots} लॉट।` : `छोटे NII (sNII) की श्रेणी में एक लॉट ₹10 लाख की सीमा से ऊपर है, इसलिए यह श्रेणी इस भाव पर नहीं बनती।`;
    return `${n} के लिए SEBI के नियमों के हिसाब से: रिटेल निवेशक ₹2 लाख तक बोली लगाते हैं।${over} ${sn} बड़े NII (bNII) की बोली ₹10 लाख से ऊपर शुरू होती है, जो ${b.minLots} लॉट या उससे ज़्यादा पर बनती है।`;
  }
  const over = r.overCap ? ` One lot is already above the ₹2 lakh retail limit, so a retail bid is one lot.` : ` So a retail investor can bid between 1 and ${r.maxLots} lots.`;
  const sn = s.possible ? `A small NII bid is more than ₹2 lakh and up to ₹10 lakh, which is ${s.minLots} to ${s.maxLots} lots.` : `At this price one lot is already above the ₹10 lakh small NII ceiling, so that category does not form at this price.`;
  const lead = pick(v.slug + 'cl', [`Under the SEBI categories, a retail investor bids up to ₹2 lakh for ${n}.`, `For ${n}, the retail limit under SEBI's rules is ₹2 lakh per application.`, `${n} follows the usual SEBI split. Retail applications stop at ₹2 lakh.`]);
  return `${lead}${over} ${sn} A big NII bid is more than ₹10 lakh, starting at ${b.minLots} lots.`;
}

function timelinePara(v: IpoView, lang: Lang): string {
  const a = D(v.allotment, lang); const l = D(v.listing, lang);
  if (lang === 'hi') {
    if (a || l) return `T+3 नियम के तहत अलॉटमेंट बंद होने के एक कार्य-दिवस बाद आता है और लिस्टिंग तीन कार्य-दिवस बाद। ${v.short} के लिए स्रोत में अलॉटमेंट ${a ?? 'की तारीख़ अभी नहीं है'} और लिस्टिंग ${l ?? 'की तारीख़ अभी नहीं है'} दी गई है।`;
    return `T+3 नियम के तहत अलॉटमेंट बंद होने के एक कार्य-दिवस बाद आता है और लिस्टिंग तीन कार्य-दिवस बाद। ${v.short} की अलॉटमेंट और लिस्टिंग की तारीख़ अभी स्रोत में नहीं है।`;
  }
  if (v.expected) return pick(v.slug + 'te', [`Under the T+3 rule, allotment comes one working day after close and listing three working days after close. Our source has no announced allotment or listing date for ${v.short} yet. By the rule it would be about ${D(v.expected.allotment, 'en')} for allotment and ${D(v.expected.listing, 'en')} for listing. Treat those as estimates until the company or exchange confirms.`, `No allotment or listing date for ${v.short} is announced in our source. Counting from the close, the T+3 rule points to ${D(v.expected.allotment, 'en')} for allotment and ${D(v.expected.listing, 'en')} for listing. These are our arithmetic, not company dates.`]);
  return pick(v.slug + 'tl', [`Under the T+3 rule, allotment comes one working day after close and listing three working days after close. For ${v.short} the sourced allotment date is ${a ?? 'not yet announced'} and the listing date is ${l ?? 'not yet announced'}.`, `The T+3 rule puts allotment one working day after bidding closes and listing three working days after. For ${v.short}, our source gives allotment as ${a ?? 'not yet announced'} and listing as ${l ?? 'not yet announced'}.`]);
}

function subPara(v: IpoView, lang: Lang): string {
  if (lang === 'hi') return v.sub
    ? `हमारे स्रोत के अनुसार सब्सक्रिप्शन: रिटेल ${v.sub.retail ?? '—'} गुना, NII ${v.sub.nii ?? '—'} गुना, QIB ${v.sub.qib ?? '—'} गुना, कुल ${v.sub.total ?? '—'} गुना। ये आंकड़े स्रोत के समय के हैं और बुक बंद होने तक बदल सकते हैं।`
    : pick(v.slug + 'sbh', [`${v.short} के सब्सक्रिप्शन के आंकड़े अभी हमारे स्रोत में नहीं हैं। एक्सचेंज या रजिस्ट्रार से ताज़ा आंकड़े देखें और शुरुआती आंकड़ों को अंतिम न मानें।`, `${v.short} पर अभी सब्सक्रिप्शन की कोई गिनती हमारे पास नहीं है। बोली बढ़ने पर रजिस्ट्रार और ${v.exchange ?? 'एक्सचेंज'} के आंकड़े देखें।`, `सब्सक्रिप्शन का आंकड़ा ${v.short} के स्रोत में नहीं है। जब तक वह न आए, कैटेगरी-वार भराव के बारे में कोई अनुमान न लगाएं।`]);
  return v.sub
    ? `The subscription figures in our source are: retail ${v.sub.retail ?? 'not stated'} times, NII ${v.sub.nii ?? 'not stated'} times, QIB ${v.sub.qib ?? 'not stated'} times, and total ${v.sub.total ?? 'not stated'} times. These were the figures at the time of the source and can change until the book closes.`
    : pick(v.slug + 'sbe', [`Subscription figures for ${v.short} are not in our source yet. Check the exchange or the registrar for the latest numbers, and treat any early figure as provisional.`, `No subscription count for ${v.short} is recorded in our source. Early numbers from ${v.exchange ?? 'the exchange'} change through the bidding days, so wait for the final book before reading anything into them.`, `Our source has no category-wise subscription for ${v.short}. The exchange and the registrar publish these during bidding, and they are the figures to use.`]);
}

function registrarPara(v: IpoView, lang: Lang, regName: string | null): string {
  if (lang === 'hi') return regName
    ? pick(v.slug + 'rgh', [`इस इश्यू के रजिस्ट्रार ${regName} हैं। अलॉटमेंट की जांच उनके पेज पर की जा सकती है। सभी रजिस्ट्रार के लिंक ‘अलॉटमेंट स्टेटस’ पेज पर हैं।`, `${regName} इस इश्यू का रजिस्ट्रार है। उनके पेज पर PAN या एप्लिकेशन नंबर डालकर अलॉटमेंट देखा जा सकता है।`])
    : pick(v.slug + 'rnh', [`हमारे स्रोत में रजिस्ट्रार का नाम नहीं है। सभी रजिस्ट्रार के लिंक ‘अलॉटमेंट स्टेटस’ पेज पर दिए हैं, वहीं से जांच करें।`, `रजिस्ट्रार का नाम अभी हमारे स्रोत में नहीं है। नाम आने पर यहीं दिखेगा। तब तक ‘अलॉटमेंट स्टेटस’ पेज पर सभी रजिस्ट्रार के लिंक हैं।`]);
  return regName
    ? pick(v.slug + 'rg', [`The registrar for this issue is ${regName}. You can check allotment on their page, and the links for all registrars are on the allotment status page.`, `${regName} is the registrar for this issue. Their allotment page takes your PAN or application number, and the allotment status page has the same link with the other registrars.`])
    : pick(v.slug + 'rn', [`Our source does not name the registrar. The allotment status page lists every registrar with its link, so check there once allotment opens.`, `The registrar is not named in our source yet. Once it is, it will appear here. Until then, the allotment status page has the links for all registrars.`]);
}

function listingPara(v: IpoView, lang: Lang): string {
  if (lang === 'hi') {
    if (v.listingPrice && v.priceHigh) {
      const g = ((v.listingPrice - v.priceHigh) / v.priceHigh) * 100;
      return `लिस्टिंग भाव ${money(v.listingPrice, 'hi')} है। ऊपरी प्राइस बैंड ${money(v.priceHigh, 'hi')} के मुकाबले यह ${g >= 0 ? '' : '-'}${Math.abs(g).toFixed(1)}% ${g >= 0 ? 'ऊपर' : 'नीचे'} है। यह तुलना केवल जानकारी के लिए है। अंतिम इश्यू भाव बुक-बिल्डिंग के बाद तय होता है और ऊपरी बैंड से अलग हो सकता है।`;
    }
    if (v.listingPrice) return `लिस्टिंग भाव ${money(v.listingPrice, 'hi')} है। हमारे स्रोत में इश्यू भाव नहीं है, इसलिए लाभ का हिसाब नहीं दिखाया गया।`;
    return `लिस्टिंग के बाद का भाव अभी हमारे पास नहीं है। लिस्टिंग के बाद ट्रेडिंग का भाव एक्सचेंज पर देखें। ‘लिस्टिंग गेन कैलकुलेटर’ से अपनी मान्यता के हिसाब से लाभ का अंदाज़ा लगा सकते हैं।`;
  }
  if (v.listingPrice && v.priceHigh) {
    const g = ((v.listingPrice - v.priceHigh) / v.priceHigh) * 100;
    return `The listing price is ${money(v.listingPrice, 'en')}. Against the top of the price band (${money(v.priceHigh, 'en')}) that is ${g >= 0 ? 'up' : 'down'} ${Math.abs(g).toFixed(1)}%. This comparison is for information only. The final issue price is set after book building and can differ from the band.`;
  }
  if (v.listingPrice) return `The listing price is ${money(v.listingPrice, 'en')}. Our source has no issue price, so no gain is calculated here.`;
  return `No listing price is recorded yet. Once trading starts, the price on the exchange is the live reference. You can estimate a listing gain with the listing gain calculator.`;
}

const disclaimerPara = (v: IpoView, lang: Lang) => lang === 'hi'
  ? pick(v.slug + 'dh', [`यह पेज केवल जानकारी के लिए है। इसमें यह नहीं बताया गया कि आवेदन करें, रखें या बेचें। आवेदन से पहले ${v.short} का RHP (रेड हेरिंग प्रॉस्पेक्टस) ज़रूर पढ़ें।`, `यहां की तारीख़ें और संख्याएं स्रोतों से ली गई हैं, सलाह नहीं। ${v.short} में पैसा लगाने से पहले RHP पढ़ें और अपनी जोखिम-क्षमता तय करें।`])
  : pick(v.slug + 'de', [`This page gives dates and numbers from the sources we list. It does not say whether to apply, hold or sell. Read the RHP (red herring prospectus) before you decide.`, `Dates and figures here come from the sources named on this page, and they are not advice. Before you put money into ${v.short}, read its RHP and weigh the risk against your own goals.`, `Information only. We do not tell you to apply, hold or sell ${v.short}. The red herring prospectus is the document to read first.`]);

export function companyProse(v: IpoView, lang: Lang, td: string, regName: string | null, noteText: string | null): Prose {
  const n = nameOf(v, lang);
  const o = D(v.open, lang); const c = D(v.close, lang);
  const pick1 = (opts: string[]) => pick(v.slug + lang, opts);
  const lede = lang === 'hi'
    ? `${n} IPO की खुलने और बंद होने की तारीख़ें, प्राइस बैंड, लॉट साइज़, हर श्रेणी की रकम, अलॉटमेंट का तरीका और लिस्टिंग की जानकारी एक ही पेज पर।`
    : `${v.short} IPO dates, price band, lot size, amount for each investor category, the allotment route and the listing details on one page.`;
  const intro = [
    statusPara(v, lang, td),
    pick1(lang === 'hi'
      ? [`इस IPO के लिए ${v.segmentLabel.hi} श्रेणी का इश्यू है। ${segText(v, lang)}`, segText(v, lang)]
      : [segText(v, lang), `Segment: ${v.segmentLabel.en}. ${segText(v, lang)}`]),
  ];
  const sections = [
    { h: lang === 'hi' ? 'प्राइस बैंड और लॉट' : 'Price band and lot', paras: [priceLotPara(v, lang), categoryPara(v, lang)] },
    { h: lang === 'hi' ? 'T+3 की समय-सारणी' : 'Timeline under T+3', paras: [timelinePara(v, lang)] },
    { h: lang === 'hi' ? 'सब्सक्रिप्शन, रजिस्ट्रार और लिस्टिंग' : 'Subscription, registrar and listing', paras: [subPara(v, lang), registrarPara(v, lang, regName), listingPara(v, lang)] },
    { h: lang === 'hi' ? 'स्रोत की टिप्पणी और जोखिम' : 'Source note and caution', paras: [noteText ? (lang === 'hi' ? `स्रोत की टिप्पणी: ${noteText}` : `Source note: ${noteText}`) : (lang === 'hi' ? 'इस रिकॉर्ड पर स्रोत की कोई अतिरिक्त टिप्पणी नहीं है।' : 'The source has no extra note on this record.'), disclaimerPara(v, lang)] },
  ];
  const faqs: FaqItem[] = lang === 'hi' ? [
    { q: `${n} IPO कब खुला है?`, a: v.open && v.close ? `${n} IPO की बोली ${o} से ${c} तक है। ऊपर की समय-सारणी में हर चरण की तारीख़ दी है।` : `${n} IPO की तारीख़ें हमारे स्रोत में अभी पक्की नहीं हैं।` },
    { q: `${n} IPO का लॉट साइज़ कितना है?`, a: v.lot ? `एक लॉट में ${v.lot} शेयर हैं।${v.lotAmount ? ` ऊपरी भाव पर एक लॉट की रकम ${money(v.lotAmount, 'hi')} है।` : ''}` : 'लॉट साइज़ हमारे स्रोत में नहीं है।' },
    { q: `${n} IPO अलॉटमेंट स्टेटस कैसे देखें?`, a: pick(v.slug + 'fah', [`रजिस्ट्रार के पेज पर PAN या एप्लिकेशन नंबर डालकर जांच करें। सभी रजिस्ट्रार के लिंक ‘अलॉटमेंट स्टेटस’ पेज पर हैं।`, `${n} चुनकर रजिस्ट्रार के पेज पर PAN या एप्लिकेशन नंबर डालें। बाकी रजिस्ट्रार के लिंक ‘अलॉटमेंट स्टेटस’ पेज पर हैं।`]) },
    { q: `${n} के शेयर कब लिस्ट होंगे?`, a: v.listing ? `हमारे स्रोत के अनुसार लिस्टिंग ${D(v.listing, 'hi')} को है।` : `लिस्टिंग की तारीख़ अभी स्रोत में नहीं है। T+3 नियम के हिसाब से यह बंद होने के तीन कार्य-दिवस बाद होती है।` },
    { q: `क्या ${n} IPO में पैसा लगाना चाहिए?`, a: `यह पेज सलाह नहीं देता। फैसला करने से पहले कंपनी के बारे में RHP पढ़ें और अपनी जोखिम-क्षमता देखें।` },
  ] : [
    { q: `When is the ${v.short} IPO open?`, a: v.open && v.close ? `Bidding runs from ${o} to ${c}. The timeline above lists each step in order.` : `The dates for ${v.short} IPO are not confirmed in our source yet.` },
    { q: `What is the lot size of ${v.short} IPO?`, a: v.lot ? `One lot is ${v.lot} shares.${v.lotAmount ? ` At the top price one lot costs ${money(v.lotAmount, 'en')}.` : ''}` : 'The lot size is not stated in our source.' },
    { q: `How do I check ${v.short} IPO allotment?`, a: pick(v.slug + 'fa', [`Use the registrar's allotment page with your PAN or application number. Links for every registrar are on the allotment status page.`, `Go to the registrar's IPO status page, pick ${v.short} and enter your PAN or application number. The allotment status page lists each registrar.`]) },
    { q: `When will ${v.short} shares list?`, a: v.listing ? `Our source gives the listing date as ${D(v.listing, 'en')}.` : `No listing date is confirmed in our source yet. Under T+3 listing is three working days after close.` },
    { q: `Should I invest in ${v.short} IPO?`, a: `This page does not give advice. Read the RHP and decide based on your own risk and goals.` },
  ];
  return { lede, intro, sections, faqs };
}

export const wordCount = (s: string) => s.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
