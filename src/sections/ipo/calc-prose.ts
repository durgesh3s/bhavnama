/** Bilingual copy for the four IPO-section calculators. Worked examples use fixed sample inputs, labelled as examples. */
import type { Lang, FaqItem } from '../../seo/types';
import { inrPlain } from './logic';
import { listingGain, lotValue, categoryRows, allotmentChance, capitalGains } from './logic';
import type { CategoryCaps, CgtRates } from './logic';

export interface CalcCopy { intro: string; example: string; method: string; faqs: FaqItem[] }

export function lotCopy(lang: Lang, caps: CategoryCaps): CalcCopy {
  const lv = lotValue(50, 120)!; // 6000 per lot
  const rows = categoryRows(lv, caps);
  const r = rows[0], s = rows[1], b = rows[2];
  if (lang === 'hi') return {
    intro: 'IPO का प्राइस बैंड और लॉट साइज़ डालें। कैलकुलेटर बताएगा कि रिटेल, छोटे NII (sNII) और बड़े NII (bNII) श्रेणी में कितने लॉट और कितनी रकम बनती है।',
    example: `<p>मान लीजिए लॉट साइज़ 50 शेयर है और ऊपरी भाव ₹120 है। एक लॉट की रकम ₹${inrPlain(lv)} होती है। रिटेल में ₹2 लाख तक बोली लगती है, इसलिए ${r.maxLots} लॉट तक बोली बन सकती है, यानी ₹${inrPlain(r.maxAmount ?? 0)} तक। छोटे NII के लिए ₹2 लाख से ऊपर का पहला लॉट ${s.minLots} है, यानी ₹${inrPlain(s.minAmount ?? 0)}। बड़े NII के लिए ₹10 लाख से ऊपर का पहला लॉट ${b.minLots} है, यानी ₹${inrPlain(b.minAmount ?? 0)}।</p><p>ये संख्याएं केवल उदाहरण हैं। असली IPO के लिए ऊपर का चुनाव करें या अपने आंकड़े डालें।</p>`,
    method: '<p>कुल रकम = लॉट × लॉट साइज़ × भाव। रिटेल की सीमा ₹2 लाख है, छोटे NII ₹2 लाख से ऊपर और ₹10 लाख तक, और बड़े NII ₹10 लाख से ऊपर। सीमाएं SEBI के नियमों से ली गई हैं और पेज के स्रोत में दी गई हैं। अगर एक लॉट ही सीमा से बड़ा हो, तो उस श्रेणी में एक लॉट ही दिखाया जाता है।</p>',
    faqs: [
      { q: 'रिटेल निवेशक कितनी रकम तक बोली लगा सकता है?', a: `SEBI के नियम के अनुसार रिटेल बोली ₹${inrPlain(caps.retailMax)} तक है। इससे ज़्यादा बोली के लिए वह छोटे NII में आती है।` },
      { q: 'क्या भाव बदलने पर लॉट बदलते हैं?', a: 'हां। लॉट की रकम भाव पर निर्भर है, इसलिए भाव बदलते ही नतीजे बदल जाते हैं।' },
      { q: 'कट-ऑफ भाव क्या है?', a: 'रिटेल निवेशक आम तौर पर कट-ऑफ भाव पर बोली लगाते हैं, जो प्राइस बैंड की ऊपरी सीमा के बराबर होता है। इसलिए कैलकुलेटर ऊपरी भाव लेता है, जिसे आप बदल सकते हैं।' },
      { q: 'लॉट साइज़ कहां मिलेगा?', a: 'हर IPO के पेज पर लॉट साइज़ लिखा है। अगर वह स्रोत में नहीं है, तो उसे हाथ से डालें।' },
    ],
  };
  return {
    intro: 'Enter the price band and lot size of an IPO. The calculator shows how many lots and how much money fit each investor category: retail, small NII (sNII) and big NII (bNII).',
    example: `<p>Take a lot size of 50 shares and an upper price of ₹120. One lot then costs ₹${inrPlain(lv)}. Retail bids go up to ₹2 lakh, so up to ${r.maxLots} lots fit, which is ₹${inrPlain(r.maxAmount ?? 0)}. For small NII the first lot count above ₹2 lakh is ${s.minLots}, which is ₹${inrPlain(s.minAmount ?? 0)}. For big NII the first count above ₹10 lakh is ${b.minLots}, which is ₹${inrPlain(b.minAmount ?? 0)}.</p><p>These numbers are a sample. Enter the figures of a real issue to see its real limits.</p>`,
    method: '<p>Amount = lots × lot size × price. The retail ceiling is ₹2 lakh. Small NII runs from above ₹2 lakh up to ₹10 lakh. Big NII is above ₹10 lakh. The limits come from SEBI rules and are listed with their source on this page. If one lot is already above a limit, the calculator shows one lot for that category.</p>',
    faqs: [
      { q: 'How much can a retail investor bid?', a: `Under SEBI's rule a retail bid is up to ₹${inrPlain(caps.retailMax)}. A bid above that falls into the small NII category.` },
      { q: 'Does the amount change with the price?', a: 'Yes. One lot costs lot size times price, so every change in price changes the totals.' },
      { q: 'What is the cut-off price?', a: 'Retail investors usually bid at the cut-off price, which for most issues is the top of the price band. The calculator uses the top of the band, and you can change it.' },
      { q: 'Where do I find the lot size?', a: 'Each IPO page shows its lot size. If a figure is missing from the source, type it in by hand.' },
    ],
  };
}

export function listingCopy(lang: Lang): CalcCopy {
  const g = listingGain(100, 130, 2, 50, 40)!;
  if (lang === 'hi') return {
    intro: 'इश्यू भाव, लिस्टिंग के दिन का भाव, कितने लॉट और लॉट साइज़ डालें। कैलकुलेटर लाभ या हानि ₹ और % में दिखाएगा।',
    example: `<p>मान लीजिए इश्यू भाव ₹100 है, लिस्टिंग भाव ₹130 है, आपके पास 2 लॉट हैं और लॉट साइज़ 50 शेयर है। कुल 100 शेयर हुए। निवेश ₹${inrPlain(g.invested)} और बिक्री ₹${inrPlain(g.value + 40)} (शुल्क ₹40 घटाकर ₹${inrPlain(g.value)}) होती है। लाभ ₹${inrPlain(g.gain)}, यानी ${g.pct.toFixed(1)}%।</p>`,
    method: '<p>शेयर = लॉट × लॉट साइज़। निवेश = शेयर × इश्यू भाव। बिक्री मूल्य = शेयर × लिस्टिंग भाव − शुल्क। लाभ = बिक्री मूल्य − निवेश, और % = लाभ ÷ निवेश × 100। शुल्क (ब्रोकरेज, GST, STT आदि) आप खुद डालें, कैलकुलेटर उसका अनुमान नहीं लगाता। दो आम गलतियां: प्राइस बैंड को अंतिम इश्यू भाव समझ लेना, और यह भूल जाना कि ब्रोकरेज खरीद और बिक्री दोनों पर लगता है। कई लॉट हों तो पूरी संख्या डालें, क्योंकि कैलकुलेटर पहले लॉट को लॉट साइज़ से गुणा करता है।</p>',
    faqs: [
      { q: 'लिस्टिंग गेन में टैक्स शामिल है?', a: 'नहीं। यह कैलकुलेटर टैक्स नहीं जोड़ता। शेयर बेचने पर टैक्स के लिए ‘शेयर कैपिटल गेन टैक्स कैलकुलेटर’ देखें।' },
      { q: 'इश्यू भाव कहां से लें?', a: 'इश्यू भाव आम तौर पर प्राइस बैंड की ऊपरी सीमा या अंतिम कट-ऑफ भाव होता है। जो भाव आपने चुना है, वही डालें।' },
      { q: 'क्या नुकसान भी दिखता है?', a: 'हां। लिस्टिंग भाव इश्यू भाव से कम हो तो नुकसान ऋण चिन्ह के साथ दिखता है।' },
      { q: 'लिस्टिंग का भाव कब पता चलता है?', a: 'लिस्टिंग के दिन ट्रेडिंग शुरू होने पर। उससे पहले का अंदाज़ा सिर्फ अंदाज़ा है।' },
    ],
  };
  return {
    intro: 'Enter the issue price, the price you expect or see on listing day, how many lots you hold and the lot size. The calculator shows the gain or loss in rupees and as a percentage.',
    example: `<p>Say the issue price is ₹100, the listing price is ₹130, you hold 2 lots and each lot has 50 shares. That is 100 shares. You invested ₹${inrPlain(g.invested)} and the sale value is ₹${inrPlain(g.value + 40)}. After ₹40 of charges the value is ₹${inrPlain(g.value)}. The gain is ₹${inrPlain(g.gain)}, which is ${g.pct.toFixed(1)}%.</p>`,
    method: '<p>Shares = lots × lot size. Invested = shares × issue price. Sale value = shares × listing price − charges. Gain = sale value − invested, and the percentage = gain ÷ invested × 100. Enter brokerage, GST and other charges yourself; the calculator does not estimate them. Two common mistakes: using the price band instead of the final issue price, and forgetting that the charges are paid on both the buy and the sell side. If you hold several lots, enter the full count, because the calculator multiplies by lot size first.</p>',
    faqs: [
      { q: 'Does the listing gain include tax?', a: 'No. Use the share capital gains tax calculator for tax on a sale.' },
      { q: 'Where do I get the issue price?', a: 'It is usually the top of the price band or the final cut-off price. Enter the price you are using.' },
      { q: 'Can the calculator show a loss?', a: 'Yes. If the listing price is below the issue price, the result is negative.' },
      { q: 'When do I know the listing price?', a: 'Once trading starts on listing day. Any price before that is only an estimate.' },
    ],
  };
}

export function allotCopy(lang: Lang): CalcCopy {
  const a = allotmentChance(10, 1)!; const b = allotmentChance(10, 3)!;
  const pct = (x: number) => (x * 100).toFixed(1);
  if (lang === 'hi') return {
    intro: 'रिटेल श्रेणी का सब्सक्रिप्शन (कितने गुना) और अपने कितने आवेदन (PAN) हैं, यह डालें। कैलकुलेटर एक अनुमान देगा कि कम से कम एक शेयर मिलने की कितनी संभावना है।',
    example: `<p>मान लीजिए रिटेल श्रेणी 10 गुना सब्सक्राइब हुई है और आपने एक आवेदन किया है। हर आवेदन को लगभग ${pct(a.perApplication)}% मौका मिलता है और कुल संभावना भी ${pct(a.atLeastOne)}% है। अगर आपके तीन आवेदन हों (जैसे परिवार के अलग PAN से), तो कम से कम एक शेयर मिलने की संभावना बढ़कर ${pct(b.atLeastOne)}% हो जाती है।</p>`,
    method: '<p>अगर श्रेणी 1 गुना या कम सब्सक्राइब है, तो सबको शेयर मिलने की संभावना 100% मानी जाती है। ज़्यादा सब्सक्राइब होने पर हर आवेदन का मौका लगभग 1 ÷ सब्सक्रिप्शन होता है। कई आवेदनों के लिए फॉर्मूला 1 − (1 − p) की n-वीं घात है। यह सरल अनुमान है, असली लॉटरी में लॉट साइज़ और दूसरे नियम भी लगते हैं।</p>',
    faqs: [
      { q: 'यह संभावना पक्की है?', a: 'नहीं। यह एक सरल अनुमान है, जो सिर्फ सब्सक्रिप्शन के आंकड़े पर आधारित है। असली अलॉटमेंट रजिस्ट्रार के नतीजे से होता है।' },
      { q: 'सब्सक्रिप्शन का आंकड़ा कहां से लें?', a: 'IPO के पेज पर स्रोत में दिए गए आंकड़े देखें, या एक्सचेंज और रजिस्ट्रार के ताज़ा आंकड़े।' },
      { q: 'एक से ज़्यादा PAN से आवेदन करने में नियम?', a: 'हर PAN से आवेदन अलग गिना जाता है। एक ही व्यक्ति के नाम पर बार-बार आवेदन करना नियमों के खिलाफ है। अपने परिवार के वैध अलग PAN ही डालें।' },
      { q: 'क्या कम सब्सक्रिप्शन में भी लॉटरी होती है?', a: 'नहीं। जब श्रेणी 1 गुना या उससे कम सब्सक्राइब हो, तो आम तौर पर सबको शेयर मिल जाते हैं।' },
    ],
  };
  return {
    intro: 'Enter the retail subscription (times subscribed) and how many applications you make with different PANs. The calculator gives an estimate of the chance to get at least one share.',
    example: `<p>Say the retail category is subscribed 10 times and you apply once. Each application has about a ${pct(a.perApplication)}% chance, so your overall chance is ${pct(a.atLeastOne)}%. With three applications from three valid PANs in your family, the chance of at least one share rises to ${pct(b.atLeastOne)}%.</p>`,
    method: '<p>If a category is subscribed 1 time or less, every applicant is treated as certain to get shares. When it is oversubscribed, each application has about 1 ÷ subscription. For n applications the chance is 1 − (1 − p) to the power n. This is a simple estimate. Real allotment also depends on lot size and the lottery rules.</p>',
    faqs: [
      { q: 'Is this chance guaranteed?', a: 'No. It is a simple estimate from the subscription figure. Real allotment comes from the registrar result.' },
      { q: 'Where do I get the subscription figure?', a: 'Use the figures on the IPO page, or the latest numbers from the exchange or registrar.' },
      { q: 'Can I apply with several PANs?', a: 'Each valid PAN counts as a separate application. Applying again in one person\'s name is not allowed. Use only valid PANs that belong to separate people in your family.' },
      { q: 'What if the category is not oversubscribed?', a: 'Then the calculator shows a 100% chance, because usually everyone gets shares in that case.' },
    ],
  };
}

export function cgtCopy(lang: Lang, rates: CgtRates): CalcCopy {
  const ex = capitalGains(100000, 260000, '2026-01-10', '2026-03-10', rates)!;
  const lt = capitalGains(100000, 400000, '2024-01-10', '2026-06-10', rates)!;
  if (lang === 'hi') return {
    intro: 'खरीद और बिक्री की रकम और तारीख़ें डालें। कैलकुलेटर बताएगा कि लाभ शॉर्ट-टर्म है या लॉन्ग-टर्म, कितनी छूट लागू होती है और अनुमानित टैक्स कितना है।',
    example: `<p>उदाहरण 1: ₹1,00,000 में 10 जनवरी 2026 को खरीदे और 10 मार्च 2026 को ₹2,60,000 में बेचे। होल्डिंग दो महीने की है, इसलिए लाभ शॉर्ट-टर्म है। लाभ ₹${inrPlain(ex.gain)} है और ${rates.stcgPct}% पर टैक्स ₹${inrPlain(ex.tax)} बनता है।</p><p>उदाहरण 2: ₹1,00,000 में 10 जनवरी 2024 को खरीदे और 10 जून 2026 को ₹4,00,000 में बेचे। लाभ ₹${inrPlain(lt.gain)} है। ₹${inrPlain(rates.exemption)} की छूट के बाद करयोग्य लाभ ₹${inrPlain(lt.taxable)} बनता है और ${rates.ltcgPct}% पर टैक्स ₹${inrPlain(lt.tax)} होता है।</p>`,
    method: `<p>लाभ = बिक्री − खरीद − खर्च। अगर शेयर ${rates.holdingDays} दिन से कम रखे गए, तो लाभ शॉर्ट-टर्म (STCG) है और ${rates.stcgPct}% टैक्स लगता है। अगर ${rates.holdingDays} दिन से ज़्यादा रखे गए, तो लॉन्ग-टर्म (LTCG) है, जिस पर सालाना ₹${inrPlain(rates.exemption)} तक की छूट के बाद ${rates.ltcgPct}% टैक्स लगता है। घाटे पर टैक्स शून्य दिखाया जाता है। सरचार्ज और सेस शामिल नहीं हैं। ये दरें ITR और आयकर विभाग के नियमों से ली गई हैं और पेज के स्रोत में दी गई हैं।</p>`,
    faqs: [
      { q: 'क्या यह ITR भरने के लिए काफी है?', a: 'नहीं। यह सिर्फ अनुमान है। सरचार्ज, सेस, पिछले साल के घाटे, और दूसरे कैपिटल गेन इसमें नहीं जुड़ते। टैक्स सलाहकार से पुष्टि करें।' },
      { q: 'छूट साल में एक बार मिलती है?', a: `लॉन्ग-टर्म लाभ पर ₹${inrPlain(rates.exemption)} की छूट एक वित्त वर्ष में कुल मिलाकर है, हर सौदे पर अलग से नहीं। अगर उसी साल में और बिक्री हुई हो, तो वह हिसाब अलग से करें।` },
      { q: 'STT क्यों ज़रूरी है?', a: 'ये दरें तभी लागू होती हैं जब शेयर लेन-देन पर STT दिया गया हो। इसका पूरा नियम पेज के स्रोत में है।' },
      { q: 'होल्डिंग अवधि कैसे गिनें?', a: `हम ${rates.holdingDays} दिन गिनते हैं। ${rates.holdingDays} दिन या उससे कम शॉर्ट-टर्म और उससे ज़्यादा लॉन्ग-टर्म।` },
    ],
  };
  return {
    intro: 'Enter the buy and sell amounts and dates. The calculator shows whether the gain is short term or long term, the exemption that applies, and the estimated tax.',
    example: `<p>Example 1: buy for ₹1,00,000 on 10 Jan 2026 and sell for ₹2,60,000 on 10 Mar 2026. The holding is two months, so the gain is short term. The gain is ₹${inrPlain(ex.gain)}. Example 2: buy for ₹1,00,000 on 10 Jan 2024 and sell for ₹4,00,000 on 10 Jun 2026. The gain is ₹${inrPlain(lt.gain)}. After the ₹${inrPlain(rates.exemption)} exemption, the taxable gain is ₹${inrPlain(lt.taxable)}, and at ${rates.ltcgPct}% the tax is ₹${inrPlain(lt.tax)}.</p><p>At ${rates.stcgPct}% the short-term tax on example 1 is ₹${inrPlain(ex.tax)}.</p>`,
    method: `<p>Gain = sale − buy − expenses. Shares held ${rates.holdingDays} days or fewer give a short-term gain (STCG), taxed at ${rates.stcgPct}%. Shares held more than ${rates.holdingDays} days give a long-term gain (LTCG). The first ₹${inrPlain(rates.exemption)} of long-term gain in a financial year is exempt, and the rest is taxed at ${rates.ltcgPct}%. A loss gives zero tax here. Surcharge and cess are not included. The rates come from Income Tax India and are cited on this page.</p>`,
    faqs: [
      { q: 'Is this enough for my ITR?', a: 'No. It is an estimate only. Surcharge, cess, past losses and other capital gains are not included. Confirm with a tax adviser.' },
      { q: 'Is the exemption per sale or per year?', a: 'The ₹1.25 lakh exemption on long-term gains applies once per financial year across all sales, not per sale. If you had other sales that year, add them up separately.' },
      { q: 'Why does STT matter?', a: 'The concessional rates apply only where STT was paid on the trade. The exact conditions are in the source linked on this page.' },
      { q: 'How is the holding period counted?', a: `The calculator counts days. ${rates.holdingDays} days or fewer is short term, and more than ${rates.holdingDays} days is long term.` },
    ],
  };
}
