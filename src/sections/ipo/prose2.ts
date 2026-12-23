/** Bilingual prose for the hub, allotment, why-no-gmp and calculator pages. */
import type { Lang, FaqItem } from '../../seo/types';
import { fmtDate } from '../../lib/format';
import type { IpoView } from './model';
import { money, D } from './prose';

const pickIdx = (seed: string, n: number) => { let h = 0; for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % n; };
const P = <T,>(seed: string, opts: T[]): T => opts[pickIdx(seed, opts.length)];

export function hubProse(views: IpoView[], td: string, lang: Lang) {
  const c = (f: (x: IpoView) => boolean) => views.filter(f).length;
  const open = c((x) => x.tab === 'open'), up = c((x) => x.tab === 'upcoming'), aw = c((x) => x.tab === 'awaiting'), ls = c((x) => x.tab === 'listed');
  const sme = views.filter((x) => x.segment === 'sme').length;
  const dateTxt = fmtDate(td, lang);
  if (lang === 'hi') {
    const intro = [
      `${dateTxt} तक हमारे डेटा में ${open} IPO खुले हैं, ${up} आने वाले हैं, ${aw} बंद होकर लिस्टिंग का इंतज़ार कर रहे हैं और ${ls} लिस्ट हो चुके हैं। इनमें ${sme} SME इश्यू हैं।`,
      P(td + 'h', [
        'यह पेज IPO का कैलेंडर है। ऊपर के टैब से आप खुले, आने वाले, बंद-लिस्टिंग-बाकी और लिस्ट हो चुके IPO देख सकते हैं। हर IPO का नाम दबाने पर उसका अलग पेज खुलता है, जिसमें समय-सारणी, प्राइस बैंड, लॉट और अलॉटमेंट का लिंक होता है।',
        'आईपीओ कैलेंडर का मकसद एक जगह से तारीख़ें देखना है। कौन सा IPO अभी खुला है, किसका अलॉटमेंट आने वाला है और कौन सी कंपनी कब लिस्ट होगी, यह इस पेज से पता चल जाता है।',
      ]),
    ];
    const sections = [
      { h: 'टैब कैसे काम करते हैं', paras: [
        '‘खुले’ टैब में वे IPO हैं जिनकी बोली आज चल रही है। ‘आने वाले’ टैब में वे हैं जिनकी बोली अभी शुरू नहीं हुई। ‘बंद, लिस्टिंग बाकी’ टैब में वे IPO हैं जिनकी बोली बंद हो चुकी है और शेयर अभी एक्सचेंज पर नहीं आए। ‘लिस्ट हो चुके’ टैब में वे हैं जिनकी लिस्टिंग की तारीख़ निकल चुकी है।',
        'यह स्थिति हर बार पेज खुलने पर ब्राउज़र में दोबारा जांची जाती है, इसलिए दिन बदलने पर लेबल अपने-आप बदल जाते हैं। फिर भी अहम फैसले से पहले एक्सचेंज की सूचना देख लें।',
      ] },
      { h: 'मेनबोर्ड और SME', paras: [
        'फ़िल्टर से आप सिर्फ मेनबोर्ड या सिर्फ SME इश्यू देख सकते हैं। मेनबोर्ड इश्यू एक्सचेंज के मुख्य बोर्ड पर लिस्ट होते हैं। SME इश्यू छोटी कंपनियों के लिए होते हैं और उनका आवेदन आम तौर पर बड़ी रकम का होता है।',
      ] },
      { h: 'तारीख़ें कैसे जांची जाती हैं', paras: [
        'SEBI के T+3 नियम के तहत अलॉटमेंट बंद होने के एक कार्य-दिवस बाद होता है और लिस्टिंग तीन कार्य-दिवस बाद। हमारे डेटा में जो तारीख़ स्रोत में दी गई है, वही दिखाई जाती है। जो तारीख़ स्रोत में नहीं है, उसे हम अंदाज़े से नहीं भरते।',
        'हर IPO के पेज पर स्रोत का लिंक दिया गया है। डेटा हाथ से अपडेट होता है, इसलिए कोई तारीख़ कुछ घंटे पीछे हो सकती है।',
      ] },
      { h: 'इस पेज से आगे कहां जाएं', paras: [
        'अलॉटमेंट देखने के लिए ‘अलॉटमेंट स्टेटस’ पेज पर सभी रजिस्ट्रार के लिंक हैं। लॉट और रकम जानने के लिए ‘IPO लॉट कैलकुलेटर’ लगाएं। लिस्टिंग के बाद के संभावित लाभ का अंदाज़ा ‘IPO लिस्टिंग गेन कैलकुलेटर’ से मिलता है।',
        'हम कोई सलाह नहीं देते कि आवेदन करें या नहीं। यह केवल जानकारी है।',
      ] },
    ];
    const faqs: FaqItem[] = [
      { q: 'आज कौन से IPO खुले हैं?', a: open ? `आज ${open} IPO की बोली चल रही है। खुले टैब में उनकी तारीख़ें और प्राइस बैंड हैं।` : 'आज हमारे डेटा में कोई IPO खुला नहीं है। आने वाले टैब में अगली तारीख़ें देखें।' },
      { q: 'IPO कैलेंडर कितनी बार अपडेट होता है?', a: 'डेटा हाथ से अपडेट होता है और हर पेज पर अंतिम अपडेट की तारीख़ लिखी है। टैब के लेबल ब्राउज़र में खुलने पर अपने-आप ताज़ा होते हैं।' },
      { q: 'क्या SME IPO भी इसी पेज पर हैं?', a: sme ? `हां, ${sme} SME इश्यू इसी पेज पर हैं। फ़िल्टर से उन्हें अलग देख सकते हैं।` : 'इस समय हमारे डेटा में कोई SME इश्यू नहीं है।' },
    ];
    return { intro, sections, faqs, counts: { open, up, aw, ls } };
  }
  const intro = [
    `As of ${dateTxt} IST, our data has ${open} IPO open for bids, ${up} upcoming, ${aw} closed and waiting for listing, and ${ls} already listed. ${sme} of the issues are SME listings.`,
    P(td + 'e', [
      'This is the IPO calendar. Use the tabs to switch between open, upcoming, closed awaiting listing and listed issues. Each company name opens its own page with the timeline, price band, lot size and the allotment link.',
      'The calendar is for dates and numbers only. It is built so that you can see in one place which issue is taking bids today, which allotment is coming, and which company lists next.',
    ]),
  ];
  const sections = [
    { h: 'How the tabs work', paras: [
      'The Open tab lists issues that are taking bids today. Upcoming lists issues whose bidding has not started, and also issues whose dates are not confirmed yet. Closed awaiting listing covers issues whose bidding ended and whose shares are not yet trading, including any that list today. Listed covers issues whose listing date has passed.',
      'The status is worked out again in your browser each time you open the page, so the labels move on their own as days change. Still, check the exchange notice before you act on a date.',
    ] },
    { h: 'Mainboard and SME', paras: [
      'Use the filter to show only mainboard or only SME issues. Mainboard issues list on the main board of the exchange. SME issues are for smaller companies and need their own rules, and they usually need a bigger amount for each application.',
    ] },
    { h: 'How dates are checked', paras: [
      'Under SEBI\'s T+3 rule, allotment comes one working day after bidding closes and listing three working days after. Where a date is in our source we show it. Where it is not, we say so and do not fill it in by guesswork.',
      'Every IPO page names its source. The data is typed in by hand from those sources, so a date can be a few hours behind a fresh notice.',
    ] },
    { h: 'Where to go next', paras: [
      'For allotment, the allotment status page lists each registrar\'s link. To work out lots and amounts, open the lot calculator. To see a possible listing gain, use the listing gain calculator.',
      'We do not give advice on whether to apply, hold or sell. This page is information only.',
    ] },
  ];
  const faqs: FaqItem[] = [
    { q: 'Which IPOs are open today?', a: open ? `${open} IPO${open > 1 ? 's are' : ' is'} taking bids today. The Open tab shows their dates and price bands.` : 'No IPO in our data is taking bids today. Check the Upcoming tab for the next dates.' },
    { q: 'How often is the IPO calendar updated?', a: 'The data is updated by hand. Every page shows its last update date, and the status labels are recalculated when you open the page.' },
    { q: 'Are SME IPOs on this page too?', a: sme ? `Yes. ${sme} SME issue${sme > 1 ? 's are' : ' is'} on this page, and the filter shows them on their own.` : 'There are no SME issues in our data at the moment.' },
  ];
  return { intro, sections, faqs, counts: { open, up, aw, ls } };
}

export function allotmentProse(window: IpoView[], lang: Lang, td: string) {
  const n = window.length;
  if (lang === 'hi') return {
    intro: [
      n ? `${fmtDate(td, 'hi')} तक ${n} IPO अलॉटमेंट की खिड़की में हैं या उसके आसपास हैं। उनके नाम नीचे दिए हैं। अलॉटमेंट की जांच रजिस्ट्रार के पेज पर PAN या एप्लिकेशन नंबर से होती है।` : `${fmtDate(td, 'hi')} तक हमारे डेटा में कोई IPO अलॉटमेंट की खिड़की में नहीं है। अगली तारीख़ों के लिए IPO कैलेंडर देखें।`,
      'अलॉटमेंट वह चरण है जिसमें तय होता है कि आपको कितने शेयर मिले। बहुत ज़्यादा सब्सक्राइब हुए इश्यू में लॉटरी से शेयर बंटते हैं, इसलिए सबको पूरे शेयर नहीं मिलते। जिसे शेयर नहीं मिलते, उसका पैसा तय तारीख़ तक वापस आ जाता है।',
    ],
    sections: [
      { h: 'अलॉटमेंट कैसे देखें', paras: [
        'तीन रास्ते हैं। पहला, रजिस्ट्रार की वेबसाइट पर जाकर इश्यू चुनें और PAN या एप्लिकेशन नंबर डालें। दूसरा, NSE या BSE की वेबसाइट पर अलॉटमेंट का लिंक देखें, जहां इश्यू का नाम चुनना होता है। तीसरा, अपने ब्रोकर या UPI ऐप में IPO सेक्शन देखें।',
        'सावधान रहें कि नकली लिंक और फोन कॉल से बचें। कोई भी आपसे OTP या पासवर्ड न मांगे। हमारे पेज केवल आधिकारिक रजिस्ट्रार के लिंक देते हैं।',
      ] },
      { h: 'रजिस्ट्रार की सूची', paras: [
        'नीचे की तालिका में हर रजिस्ट्रार का नाम और उसका अलॉटमेंट लिंक है। कुछ लिंक किसी कारण से सीधे खुल न पाएं, तो उसी रजिस्ट्रार का होम पेज खोलें और वहां से IPO स्टेटस ढूंढें। अंतिम जांच की तारीख़ हर लाइन के साथ दी गई है।',
      ] },
      { h: 'अलॉटमेंट के बाद क्या होता है', paras: [
        'अगर शेयर मिले तो वे डीमैट खाते में जमा होते हैं और T+3 की लिस्टिंग के दिन ट्रेड होने लगते हैं। अगर शेयर नहीं मिले तो रकम ब्लॉक से खुल जाती है। रिफंड और डीमैट क्रेडिट की तारीख़ें हर IPO के पेज पर हैं।',
      ] },
    ],
    faqs: [
      { q: 'IPO अलॉटमेंट स्टेटस कहां देखें?', a: 'रजिस्ट्रार के पेज पर या NSE/BSE पर, PAN या एप्लिकेशन नंबर से।' },
      { q: 'अलॉटमेंट कब आता है?', a: 'T+3 नियम के तहत बोली बंद होने के एक कार्य-दिवस बाद, अगर स्रोत में तारीख़ दी गई हो।' },
      { q: 'शेयर न मिलें तो क्या करें?', a: 'आपकी रकम तय तारीख़ तक वापस आती है। इसके लिए कुछ करने की ज़रूरत नहीं, बस बैंक खाते में आने की जांच करें।' },
    ],
  };
  return {
    intro: [
      n ? `As of ${fmtDate(td, 'en')}, ${n} IPO${n > 1 ? 's are' : ' is'} in or near the allotment window in our data. Their names are listed below. Allotment is checked on the registrar's page with your PAN or application number.` : `As of ${fmtDate(td, 'en')}, no IPO in our data is in the allotment window. The IPO calendar shows the next dates.`,
      'Allotment is the step that decides how many shares you get. When an issue is heavily oversubscribed, shares in the retail category are given out by lottery, so not everyone gets full shares. If you get no shares, the blocked money is released by the refund date.',
    ],
    sections: [
      { h: 'How to check allotment', paras: [
        'There are three routes. First, go to the registrar\'s website, pick the issue and enter your PAN or application number. Second, use the allotment page of the exchange (NSE or BSE), where you choose the issue by name. Third, check the IPO section in your broker or UPI app.',
        'Be careful of fake links and calls. Nobody from a registrar or exchange should ask for your OTP or password. Our pages link only to registrar and exchange pages.',
      ] },
      { h: 'Registrar links', paras: [
        'The table below lists each registrar with its allotment link and the date we last checked it. If a link does not open for you, go to the registrar\'s home page and look for the IPO status section there.',
      ] },
      { h: 'After allotment', paras: [
        'If you get shares, they are credited to your demat account and start trading on the listing day, which is three working days after close under T+3. If you get none, the blocked amount is released. Refund and demat credit dates are on each IPO page.',
      ] },
    ],
    faqs: [
      { q: 'Where do I check IPO allotment status?', a: 'On the registrar\'s page or on NSE and BSE, using your PAN or application number.' },
      { q: 'When is allotment announced?', a: 'Under T+3, one working day after bidding closes, where our source gives the date.' },
      { q: 'What if I get no shares?', a: 'The blocked money is released by the refund date. Check your bank account to confirm.' },
    ],
  };
}

export function whyProse(lang: Lang) {
  const src = 'https://newsonair.gov.in/sebi-cautions-investors-against-relying-on-unofficial-grey-market-premium-figures-for-ipos/';
  if (lang === 'hi') return {
    src,
    intro: [
      'IPO के बारे में सबसे ज़्यादा पूछे जाने वाले सवालों में से एक यह है कि इश्यू का ‘प्रीमियम’ क्या चल रहा है। यह पेज बताता है कि हम ऐसा कोई अनुमान क्यों नहीं दिखाते।',
      'SEBI ने 23 नवंबर 2026 को निवेशकों को सलाह दी कि वे अनधिकृत, अनौपचारिक प्रीमियम के आंकड़ों पर भरोसा न करें। ये आंकड़े किसी नियामक के नहीं होते और अक्सर बाज़ार की भावना के आधार पर बिना किसी जांच के बनते हैं। समाचार स्रोत: newsonair.gov.in।',
    ],
    sections: [
      { h: 'हम ऐसे आंकड़े क्यों नहीं दिखाते', paras: [
        'जो आंकड़े किसी आधिकारिक स्रोत से नहीं आते, वे निवेशक को गलत दिशा में ले जा सकते हैं। अनौपचारिक प्रीमियम आपके आवेदन का फैसला बदल सकता है, जबकि उसका कोई पक्का आधार नहीं होता। इसलिए यह साइट ऐसे किसी आंकड़े, शब्द या लिंक को नहीं दिखाती।',
        'यह फैसला SEBI की सलाह के साथ है। हम उस सलाह का पालन करते हैं और उसी तरह की जानकारी देते हैं जो नियामक और एक्सचेंज प्रकाशित करते हैं।',
      ] },
      { h: 'इसके बदले क्या देखें', paras: [
        'पहला, RHP (रेड हेरिंग प्रॉस्पेक्टस)। इसमें कंपनी का कारोबार, कर्ज़, मुनाफ़ा और इश्यू का उद्देश्य लिखा होता है। दूसरा, प्राइस बैंड और लॉट साइज़, जो बताते हैं कि आपको कितनी रकम लगानी होगी। तीसरा, हर श्रेणी का सब्सक्रिप्शन, जो एक्सचेंज और रजिस्ट्रार के आधिकारिक आंकड़ों में मिलता है।',
        'चौथा, कंपनी का वित्तीय विवरण और उसके प्रमोटर। पांचवां, अपनी जोखिम-क्षमता और ज़रूरत। हमारे कैलकुलेटर इसमें मदद करते हैं: IPO लॉट कैलकुलेटर से रकम, और IPO लिस्टिंग गेन कैलकुलेटर से अपनी मान्यता के हिसाब से लाभ।',
      ] },
      { h: 'हमारा नियम', paras: [
        'इस साइट पर किसी IPO के लिए अनौपचारिक प्रीमियम का आंकड़ा, उसका शब्द या उसका स्रोत लिंक नहीं होता। अगर आपको कहीं और ऐसा आंकड़ा दिखे, तो उसे आधिकारिक जानकारी न मानें।',
      ] },
    ],
    faqs: [
      { q: 'IPO प्रीमियम पर यह साइट क्यों चुप है?', a: 'SEBI ने 23 नवंबर 2026 को अनौपचारिक प्रीमियम के आंकड़ों पर भरोसा न करने की सलाह दी है। हम ऐसे आंकड़े नहीं दिखाते।' },
      { q: 'आवेदन से पहले सबसे ज़रूरी क्या है?', a: 'RHP पढ़ें, प्राइस बैंड और लॉट देखें, और अपनी रकम और जोखिम तय करें।' },
    ],
  };
  return {
    src,
    intro: [
      'A common question on every IPO is what the premium is running at. This page explains why Aaj ka Bhav does not show that figure, and what to look at instead.',
      'On 23 November 2026 SEBI advised investors not to rely on unofficial grey market premium figures for IPOs. Those numbers are not published by a regulator, and they are often built without any check. Source: newsonair.gov.in, linked below.',
    ],
    sections: [
      { h: 'Why we do not show these figures', paras: [
        'A figure that has no official basis can push an investor toward an application without a clear reason. An unofficial premium can change, disappear or be quoted wrongly, and it gives no information about the company itself. For that reason this site does not show any premium estimate, its label, its wording or a link to a source that publishes one.',
        'We follow the SEBI advisory and publish the kind of information regulators and exchanges publish: dates, price bands, lot sizes, registrar links and listing prices.',
      ] },
      { h: 'What to look at instead', paras: [
        'Start with the RHP (red herring prospectus). It covers the business, debt, profit history, the purpose of the issue and the risks. Then check the price band and lot size, because they show how much money one application needs.',
        'Next, read the subscription by category from the exchange or registrar. Then look at the financials and the promoter background. Our lot calculator works out the amount in each investor category, and the listing gain calculator shows what a given listing price would mean for your lots.',
      ] },
      { h: 'Our rule', paras: [
        'No unofficial premium figure, label or source link appears on any IPO page here. If you see such a figure somewhere else, treat it as unverified.',
      ] },
    ],
    faqs: [
      { q: 'Why does this site not show IPO GMP?', a: 'SEBI advised on 23 November 2026 against relying on unofficial premium figures. We do not publish them.' },
      { q: 'What should I check before applying?', a: 'Read the RHP, check the price band and lot, and decide the amount you are willing to put at risk.' },
    ],
  };
}
