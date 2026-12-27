/**
 * Trust and utility copy, English and Hindi. Pure data (no .astro imports).
 * Tokens: {ADDRESS} postal address, {SITE} brand (language specific), {site} lowercase English brand, {OP} operator name, {EMAIL} contact email.
 * Filled by fill() below so the brand and operator can change in one config file.
 */
import { SITE_NAME, SITE_NAME_HI, OPERATOR } from '../../config';
import type { Lang } from '../../seo/types';

export interface Sec { id?: string; h: string; p: string[]; ul?: string[] }
export interface Doc { primary: string; title: string; h1: string; description: string; updated: string; sections: Sec[] }

export const TRUST_SLUGS = ['about', 'contact', 'privacy-policy', 'terms', 'disclaimer', 'editorial-policy', 'data-sources', 'corrections'] as const;
export type TrustSlug = (typeof TRUST_SLUGS)[number];

/** Replace tokens. Brand and operator come from config.ts. */
export function fill(s: string, lang: Lang = 'en'): string {
  return s
    .replaceAll('{SITE}', lang === 'hi' ? SITE_NAME_HI : SITE_NAME)
    .replaceAll('{site}', SITE_NAME.toLowerCase())
    .replaceAll('{OP}', OPERATOR.name)
    .replaceAll('{EMAIL}', OPERATOR.email)
    .replaceAll('{ADDRESS}', OPERATOR.address);
}

const UPDATED = '2026-12-24T09:15:00+05:30';

export const TRUST: Record<TrustSlug, { en: Doc; hi: Doc }> = {
  about: {
    en: {
      primary: 'about {site}', title: 'About {SITE}: who runs this site and why', h1: 'About {SITE}',
      description: 'Who runs Bhavnama, what it covers, and how its daily prices and dates are sourced and checked.', updated: UPDATED,
      sections: [
        { h: 'What {SITE} is', p: [
          '{SITE} is an independent information site for daily prices and dates in India. It shows petrol and diesel prices by city, an indicative gold and silver rate, IPO dates and allotment links, mandi (wholesale market) prices for crops, and bank and stock-market holidays. A small set of calculators uses the same figures.',
          'Every section is written in English and Hindi. The Hindi pages are not word-for-word translations. They are written for readers who think in Hindi, using everyday words such as sona, chandi, bhav and mandi.',
        ] },
        { h: 'Who runs it', p: [
          '{OP} runs {SITE} as a sole proprietor based in India. Questions, corrections and press enquiries go to {EMAIL}. The site has no paid editorial team and no outside investor decides what we publish.',
        ] },
        { h: 'Why we built it', p: [
          'People check petrol, gold and IPO dates many times a day. Many pages that show them are slow, load advertising before the number, or do not say when the number last changed. We put the number first, then the date it applies to, where it came from, and how it compares with the last value we recorded.',
        ] },
        { h: 'What we will not do', p: [
          'Some things stay out of the site on purpose.',
        ], ul: [
          'We do not publish unofficial pre-listing premium figures for IPOs, in line with the SEBI advisory of 23 November 2026.',
          'We do not give buy, sell or hold advice for gold, silver, shares or IPO applications.',
          'We do not present a jeweller\'s rate or a city rate as ours. Our gold and silver figure is labelled as an indicative rate.',
          'We do not charge for any page and we do not ask readers to create an account.',
        ] },
        { h: 'Our promise on numbers', p: [
          'If a value is not in our data, we show a dash and the words not available. We do not estimate a missing price from memory or copy it from another city. Each figure carries its date and a link to its source. When a figure is wrong, we correct it and record the change on the corrections page.',
        ] },
        { h: 'Contact', p: [
          'For questions, write to {EMAIL}. If your question is about how a number was made, read the editorial policy and the data sources page first, because most answers are there.',
        ] },
      ],
    },
    hi: {
      primary: 'भावनामा के बारे में', title: 'भावनामा के बारे में: कौन चलाता है और क्यों', h1: 'भावनामा के बारे में',
      description: 'भावनामा किसने बनाया, इस पर क्या मिलता है, और रोज़ के भाव व तारीखें कहां से ली जाती हैं और कैसे जांची जाती हैं।', updated: UPDATED,
      sections: [
        { h: '{SITE} क्या है', p: [
          '{SITE} भारत में रोज़ के भाव और तारीखों की एक स्वतंत्र जानकारी वाली साइट है। यहां शहर-वार पेट्रोल और डीज़ल का भाव, सोने-चांदी का संकेतात्मक भाव, आईपीओ की तारीखें और अलॉटमेंट के लिंक, फसलों के मंडी भाव, और बैंक व शेयर बाज़ार की छुट्टियां मिलती हैं। कुछ छोटे कैलकुलेटर भी इन्हीं आंकड़ों से चलते हैं।',
          'हर हिस्सा अंग्रेज़ी और हिंदी दोनों में है। हिंदी पेज शब्द-दर-शब्द अनुवाद नहीं हैं। ये उन पाठकों के लिए लिखे गए हैं जो हिंदी में सोचते हैं, इसलिए सोना, चांदी, भाव और मंडी जैसे रोज़मर्रा के शब्द इस्तेमाल होते हैं।',
        ] },
        { h: 'इसे कौन चलाता है', p: [
          '{OP} {SITE} को एकल स्वामित्व के रूप में चलाते हैं, और वे भारत में रहते हैं। सवाल, सुधार और प्रेस से जुड़ी बातें {EMAIL} पर भेजें। साइट पर कोई भुगतान पाने वाली संपादकीय टीम नहीं है, और कोई बाहरी निवेशक यह तय नहीं करता कि क्या छपेगा।',
        ] },
        { h: 'हमने यह क्यों बनाया', p: [
          'लोग पेट्रोल, सोने और आईपीओ की तारीखें दिन में कई बार देखते हैं। इन्हें दिखाने वाले कई पेज धीमे होते हैं, नंबर से पहले विज्ञापन लाते हैं, या यह नहीं बताते कि नंबर आख़िरी बार कब बदला था। हम सबसे पहले नंबर रखते हैं, फिर वह तारीख जिस पर वह लागू है, वह स्रोत जहां से वह आया, और पिछली दर्ज की गई कीमत से तुलना।',
        ] },
        { h: 'हम क्या नहीं करते', p: [
          'कुछ बातें जानबूझकर इस साइट से बाहर रखी गई हैं।',
        ], ul: [
          'हम आईपीओ का गैर-आधिकारिक प्री-लिस्टिंग आंकड़े नहीं छापते। यह फैसला 23 नवंबर 2026 की SEBI की सलाह के अनुरूप है।',
          'हम सोना, चांदी, शेयर या आईपीओ में पैसा लगाने, बेचने या रोके रखने की सलाह नहीं देते।',
          'हम किसी ज्वेलर या किसी शहर का भाव अपना भाव बनाकर नहीं दिखाते। हमारा सोने-चांदी का आंकड़ा संकेतात्मक भाव के रूप में लिखा जाता है।',
          'हम किसी पेज के पैसे नहीं लेते और पढ़ने के लिए खाता बनाने को नहीं कहते।',
        ] },
        { h: 'आंकड़ों पर हमारा वादा', p: [
          'अगर कोई मान हमारे डेटा में नहीं है, तो हम डैश और शब्द उपलब्ध नहीं दिखाते। हम याद से या किसी दूसरे शहर से अंदाज़ा लगाकर कीमत नहीं भरते। हर आंकड़े के साथ उसकी तारीख और स्रोत का लिंक होता है। कोई आंकड़ा गलत निकले तो हम उसे सुधारते हैं और बदलाव सुधार वाले पेज पर दर्ज करते हैं।',
        ] },
        { h: 'संपर्क', p: [
          'सवालों के लिए {EMAIL} पर लिखें। अगर आपका सवाल इस बारे में है कि कोई संख्या कैसे बनी, तो पहले संपादकीय नीति और डेटा स्रोत वाला पेज पढ़ें, क्योंकि ज़्यादातर जवाब वहीं मिल जाएंगे।',
        ] },
      ],
    },
  },
  contact: {
    en: {
      primary: 'contact {site}', title: 'Contact {SITE}: email for questions and corrections', h1: 'Contact {SITE}',
      description: 'Email {SITE} for questions, corrections or data feedback. Here is what to include so we can act on it quickly.', updated: UPDATED,
      sections: [
        { h: 'Email', p: [
          'The fastest way to reach us is email at {EMAIL}. The site has no contact form and no chat box, so there is no backend to fill in. The mailto button at the top of this page opens your email app with the address already filled in. Postal address: {ADDRESS}.',
          'Please write in English or Hindi. Either is fine.',
        ] },
        { h: 'What to include', p: [
          'A message with these details takes less time to check.',
        ], ul: [
          'The address of the page (URL) you are writing about.',
          'The figure you think is wrong, and the figure you expected to see.',
          'The source you checked, with a link or the name of the publication.',
          'Your city, if the question is about a local price.',
        ] },
        { h: 'Corrections', p: [
          'If your message is a correction, please also read our corrections page. We check the source again and change the page only when the source supports the change.',
        ] },
        { h: 'Press and advertising', p: [
          'Press enquiries and advertising questions also go to the same address. Please put the word Press or Advertising at the start of the subject line so that we can sort it quickly.',
        ] },
        { h: 'What we cannot help with', p: [
          'We cannot give personal investment, tax or legal advice. For a decision about shares, IPO applications or tax, please talk to a registered adviser. For a problem with a bank, fuel card or your own account, contact that company directly. We do not hold any account data.',
        ] },
        { h: 'Reply times', p: [
          'We reply during the working week when we can. We cannot promise a reply time. A message that says a live price looks wrong is handled first, because a wrong number matters most when it is on the screen.',
        ] },
      ],
    },
    hi: {
      primary: '{SITE} से संपर्क', title: '{SITE} से संपर्क: सवाल और सुधार के लिए ईमेल', h1: '{SITE} से संपर्क करें',
      description: 'सवाल, सुधार या डेटा से जुड़ी राय के लिए {SITE} को ईमेल करें। जल्दी जवाब के लिए क्या लिखें, यह भी बताया गया है।', updated: UPDATED,
      sections: [
        { h: 'ईमेल', p: [
          'हम तक पहुंचने का सबसे तेज़ तरीका ईमेल है: {EMAIL}। साइट पर कोई कॉन्टैक्ट फॉर्म या चैट बॉक्स नहीं है, इसलिए भरने के लिए कोई बैकएंड नहीं है। इस पेज के ऊपर वाला मेल बटन आपके ईमेल ऐप को पता पहले से भरकर खोल देता है। डाक का पता: {ADDRESS}।',
          'आप हिंदी या अंग्रेज़ी में लिख सकते हैं, दोनों चलेंगे।',
        ] },
        { h: 'संदेश में क्या लिखें', p: [
          'इन बातों के साथ संदेश जल्दी जांचा जा सकता है।',
        ], ul: [
          'जिस पेज के बारे में लिख रहे हैं, उसका पता (URL)।',
          'जो नंबर आपको गलत लगता है, और जो नंबर आपने उम्मीद से देखा।',
          'जो स्रोत आपने जांचा, उसका लिंक या अखबार या वेबसाइट का नाम।',
          'आपका शहर, अगर सवाल किसी स्थानीय भाव के बारे में है।',
        ] },
        { h: 'सुधार', p: [
          'अगर आपका संदेश किसी गलती के बारे में है, तो सुधार वाला पेज भी पढ़ें। हम स्रोत को दोबारा देखते हैं और पेज तभी बदलते हैं जब स्रोत उस बदलाव को सही ठहराता हो।',
        ] },
        { h: 'प्रेस और विज्ञापन', p: [
          'प्रेस से जुड़े सवाल और विज्ञापन के बारे में पूछताछ भी उसी पते पर भेजें। विषय (subject) की शुरुआत में Press या Advertising लिखें, ताकि हम उसे जल्दी छांट सकें।',
        ] },
        { h: 'हम किन बातों में मदद नहीं कर सकते', p: [
          'हम निजी निवेश, टैक्स या कानूनी सलाह नहीं दे सकते। शेयर, आईपीओ आवेदन या टैक्स के फैसले के लिए किसी पंजीकृत सलाहकार से बात करें। बैंक, फ्यूल कार्ड या अपने खाते की दिक्कत हो तो उसी कंपनी से संपर्क करें। हमारे पास किसी का खाता डेटा नहीं होता।',
        ] },
        { h: 'जवाब का समय', p: [
          'हम कार्य-सप्ताह में जितना हो सके जवाब देते हैं। जवाब का समय पक्का नहीं कह सकते। अगर संदेश बताता है कि लाइव भाव गलत लग रहा है, तो उसे पहले देखा जाता है, क्योंकि स्क्रीन पर गलत नंबर सबसे ज़्यादा नुकसान करता है।',
        ] },
      ],
    },
  },
  'privacy-policy': {
    en: {
      primary: '{site} privacy policy', title: '{SITE} privacy policy: cookies, ads and analytics', h1: '{SITE} privacy policy',
      description: 'How {SITE} uses cookies, Google AdSense, analytics and consent, and what personal data we hold.', updated: UPDATED,
      sections: [
        { h: 'Summary', p: [
          '{SITE} shows prices and dates without asking you for an account, a phone number or a payment. This policy explains the few places where data can be collected by the tools we use: web analytics, optional session recording, and advertising once it is switched on.',
        ] },
        { h: 'Analytics', p: [
          'We use Cloudflare Web Analytics, which does not set cookies. Microsoft Clarity is used only when its setting is turned on. Clarity can record anonymised page views, clicks and scrolling so that we can find layout problems. Each tool is switched off when its setting is empty.',
        ] },
        { h: 'Advertising and cookies', p: [
          'When advertising is enabled, Google and its partners, including Google AdSense, may use cookies and similar technologies to show ads, measure them and limit how often you see the same ad. Google can show ads based on your visits to this and other sites. You can review or change these settings at adssettings.google.com.',
          'Visitors in the European Economic Area, the United Kingdom and Switzerland will see a consent message, from a Google-certified consent tool, before personalised ads are shown.',
        ] },
        { h: 'Google partner sites', p: [
          'Google and its partner sites use cookies to show ads. You can read how Google uses information from sites and apps that use its services at https://policies.google.com/technologies/partner-sites.',
        ] },
        { h: 'Consent', p: [
          'Where a consent message is shown, you can accept or refuse non-essential cookies. You can change your choice later through the privacy options on the site once they are available. Your browser settings can also block cookies.',
        ] },
        { h: 'Your location and language', p: [
          'If you allow it, the site asks your browser for your location once, to show the nearest city\'s fuel rates, mandi bhav and bank holidays. The coordinates are matched with a city list inside your browser and are never sent to or stored on our server. Your chosen city and language are kept only in your browser storage, and you can clear them at any time.',
        ] },
        { h: 'Data we hold', p: [
          'We do not run a user database, and we do not ask for your name or phone number. Our hosting provider can keep standard server logs, such as the time of a request and the page requested, for security and to keep the site running.',
        ] },
        { h: 'Your rights', p: [
          'If you want us to delete an email you sent us, write to {EMAIL} and we will do so. For other rights under data protection law, such as access or correction, use the same address and say which information you mean.',
        ] },
        { h: 'Changes to this policy', p: [
          'We update this policy when the tools we use change. The date of the last change is shown at the bottom of this page.',
        ] },
      ],
    },
    hi: {
      primary: 'प्राइवेसी पॉलिसी', title: '{SITE} की प्राइवेसी पॉलिसी: कुकी, विज्ञापन और एनालिटिक्स', h1: 'प्राइवेसी पॉलिसी',
      description: '{SITE} कुकी, Google AdSense, एनालिटिक्स और सहमति कैसे इस्तेमाल करता है, और हम कौन सा निजी डेटा रखते हैं।', updated: UPDATED,
      sections: [
        { h: 'संक्षेप में', p: [
          '{SITE} भाव और तारीखें दिखाने के लिए आपसे खाता, फ़ोन नंबर या भुगतान नहीं मांगता। यह नीति बताती है कि उन कुछ जगहों पर कौन सा डेटा जमा हो सकता है जहां हमारे इस्तेमाल किए गए टूल काम करते हैं: वेब एनालिटिक्स, वैकल्पिक सेशन रिकॉर्डिंग, और विज्ञापन जब वे चालू होंगे।',
        ] },
        { h: 'एनालिटिक्स', p: [
          'हम Cloudflare Web Analytics इस्तेमाल करते हैं, जो कुकी नहीं लगाता। Microsoft Clarity सिर्फ तभी चलता है जब उसकी सेटिंग चालू हो। Clarity गुमनाम पेज व्यू, क्लिक और स्क्रॉलिंग रिकॉर्ड कर सकता है, ताकि हम लेआउट की दिक्कतें ढूंढ सकें। जिस टूल की सेटिंग खाली है, वह बंद रहता है।',
        ] },
        { h: 'विज्ञापन और कुकी', p: [
          'विज्ञापन चालू होने पर Google और उसके साझेदार, जिनमें Google AdSense शामिल है, विज्ञापन दिखाने, उनका असर मापने और एक ही विज्ञापन बार-बार दिखने की संख्या सीमित करने के लिए कुकी और मिलते-जुलते तरीके इस्तेमाल कर सकते हैं। Google इस साइट और दूसरी साइटों पर आपकी विज़िट के आधार पर विज्ञापन दिखा सकता है। ये सेटिंग adssettings.google.com पर देखी या बदली जा सकती हैं।',
          'यूरोपीय आर्थिक क्षेत्र, ब्रिटेन और स्विट्ज़रलैंड के विज़िटर को, निजीकृत विज्ञापन दिखाने से पहले, Google द्वारा प्रमाणित सहमति टूल का संदेश दिखेगा।',
        ] },
        { h: 'Google के साझेदार साइट', p: [
          'Google और उसकी साझेदार साइटें विज्ञापन दिखाने के लिए कुकी इस्तेमाल करती हैं। Google उन साइटों और ऐप से जानकारी कैसे लेता है, यह https://policies.google.com/technologies/partner-sites पर पढ़ा जा सकता है।',
        ] },
        { h: 'सहमति', p: [
          'जब सहमति का संदेश दिखे, तो आप गैर-ज़रूरी कुकी स्वीकार या अस्वीकार कर सकते हैं। बाद में भी साइट पर प्राइवेसी विकल्पों से अपनी पसंद बदल सकते हैं, जब वे उपलब्ध होंगे। आपके ब्राउज़र की सेटिंग भी कुकी रोक सकती है।',
        ] },
        { h: 'आपकी लोकेशन और भाषा', p: [
          'आप अनुमति दें तो साइट आपके ब्राउज़र से एक बार लोकेशन मांगती है, ताकि सबसे नज़दीकी शहर का ईंधन भाव, मंडी भाव और बैंक छुट्टियां दिखा सके। निर्देशांक आपके ब्राउज़र के अंदर ही शहरों की सूची से मिलाए जाते हैं, हमारे सर्वर पर न भेजे जाते हैं न रखे जाते हैं। चुना हुआ शहर और भाषा सिर्फ आपके ब्राउज़र की स्टोरेज में रहते हैं, जिन्हें आप कभी भी हटा सकते हैं।',
        ] },
        { h: 'हमारे पास कौन सा डेटा है', p: [
          'हम कोई यूज़र डेटाबेस नहीं चलाते और आपका नाम या फ़ोन नंबर नहीं मांगते। होस्टिंग प्रदाता सुरक्षा और सर्वर चलाने के लिए मानक लॉग रख सकता है, जैसे अनुरोध का समय और देखा गया पेज।',
        ] },
        { h: 'आपके अधिकार', p: [
          'अगर आप चाहते हैं कि आपके भेजे गए ईमेल हटाए जाएं, तो {EMAIL} पर लिखें, हम ऐसा करेंगे। डेटा संरक्षण कानून के तहत दूसरे अधिकारों, जैसे जानकारी देखना या सुधारना, के लिए भी उसी पते पर लिखें और बताएं कि किस जानकारी की बात है।',
        ] },
        { h: 'इस नीति में बदलाव', p: [
          'जब हमारे इस्तेमाल किए गए टूल बदलते हैं, तब हम यह नीति अपडेट करते हैं। आख़िरी बदलाव की तारीख इस पेज के नीचे दिखती है।',
        ] },
      ],
    },
  },
  terms: {
    en: {
      primary: '{site} terms of use', title: '{SITE} terms of use: what you may and may not do', h1: '{SITE} terms of use',
      description: 'Terms for using {SITE}: information only, no warranty on live figures, acceptable use and third-party links.', updated: UPDATED,
      sections: [
        { h: 'Using the site', p: [
          'By using {SITE} you agree to these terms. If you do not agree, please stop using the site. These terms apply to every page, in English and Hindi.',
        ] },
        { h: 'Information only', p: [
          'The prices, dates and holidays on {SITE} are given for information. They can be delayed, incomplete or different from what a shop, bank or exchange shows you. Check the official source before you act on a figure, especially for money, travel, tax or investment.',
        ] },
        { h: 'No warranty', p: [
          'We try to keep the data correct and current, but we do not guarantee that every value is complete or up to date. To the extent the law allows, we are not liable for any loss that comes from relying on the site.',
        ] },
        { h: 'Acceptable use', p: [
          'Please use the site in good faith. In particular:',
        ], ul: [
          'Do not scrape the site at a rate that slows it down for other readers.',
          'Do not present our figures as your own, or as an official government figure.',
          'Do not use the site to send spam, or to harm other users or the servers.',
        ] },
        { h: 'Widgets and embeds', p: [
          'Widgets and embed codes can be copied to your own website, as long as the Data backlink stays visible and the figures are not changed. We may stop an embed that is misused.',
        ] },
        { h: 'Third-party links', p: [
          'The site links to official websites, registrars, exchanges and partner sites. We do not control those sites and are not responsible for their content or their privacy practices.',
        ] },
        { h: 'Intellectual property', p: [
          'The text, design and layout of the site belong to {OP}. Official data keeps the terms of its original publisher, as set out on the data sources page.',
        ] },
        { h: 'Changes and governing law', p: [
          'We may change these terms. The current version is always on this page. These terms are governed by the laws of India, and courts in India have jurisdiction over any dispute.',
        ] },
      ],
    },
    hi: {
      primary: 'इस्तेमाल की शर्तें', title: '{SITE} की इस्तेमाल की शर्तें: क्या कर सकते हैं, क्या नहीं', h1: 'इस्तेमाल की शर्तें',
      description: '{SITE} इस्तेमाल करने की शर्तें: केवल जानकारी, लाइव आंकड़ों की गारंटी नहीं, सही इस्तेमाल और बाहरी लिंक।', updated: UPDATED,
      sections: [
        { h: 'साइट का इस्तेमाल', p: [
          '{SITE} इस्तेमाल करके आप इन शर्तों से सहमत होते हैं। अगर सहमत नहीं हैं, तो साइट का इस्तेमाल बंद कर दें। ये शर्तें हर पेज पर लागू होती हैं, अंग्रेज़ी और हिंदी दोनों में।',
        ] },
        { h: 'केवल जानकारी के लिए', p: [
          '{SITE} पर दिए भाव, तारीखें और छुट्टियां जानकारी के लिए हैं। ये देर से अपडेट हो सकती हैं, अधूरी हो सकती हैं, या वह नहीं हो सकतीं जो किसी दुकान, बैंक या एक्सचेंज पर दिखती है। पैसे, यात्रा, टैक्स या निवेश से जुड़े किसी आंकड़े पर कदम उठाने से पहले आधिकारिक स्रोत ज़रूर जांचें।',
        ] },
        { h: 'कोई गारंटी नहीं', p: [
          'हम डेटा सही और ताज़ा रखने की कोशिश करते हैं, लेकिन यह गारंटी नहीं देते कि हर मान पूरा या अपडेट है। कानून जितनी इजाज़त देता है, उतनी हद तक साइट पर भरोसा करने से होने वाले किसी नुकसान की ज़िम्मेदारी हम नहीं लेते।',
        ] },
        { h: 'सही इस्तेमाल', p: [
          'कृपया साइट का इस्तेमाल ईमानदारी से करें। खासकर:',
        ], ul: [
          'साइट को इतनी तेज़ी से स्क्रैप न करें कि दूसरे पाठकों के लिए वह धीमी हो जाए।',
          'हमारे आंकड़ों को अपना, या किसी सरकारी आधिकारिक आंकड़े जैसा पेश न करें।',
          'साइट का इस्तेमाल स्पैम भेजने या दूसरे यूज़र और सर्वर को नुकसान पहुंचाने के लिए न करें।',
        ] },
        { h: 'विजेट और एम्बेड', p: [
          'विजेट और एम्बेड कोड आपकी अपनी वेबसाइट पर कॉपी किए जा सकते हैं, बशर्ते Data वाला बैकलिंक दिखता रहे और आंकड़े न बदले जाएं। गलत इस्तेमाल होने पर हम किसी एम्बेड को बंद कर सकते हैं।',
        ] },
        { h: 'बाहरी लिंक', p: [
          'साइट सरकारी वेबसाइटों, रजिस्ट्रार, एक्सचेंज और साझेदार साइटों के लिंक देती है। उन साइटों पर हमारा नियंत्रण नहीं है, इसलिए उनकी सामग्री और प्राइवेसी नीति की ज़िम्मेदारी हमारी नहीं है।',
        ] },
        { h: 'बौद्धिक संपदा', p: [
          'साइट का लेखन, डिज़ाइन और लेआउट {OP} का है। सरकारी या आधिकारिक डेटा पर उसके मूल प्रकाशक की शर्तें लागू रहती हैं, जैसा डेटा स्रोत वाले पेज पर बताया गया है।',
        ] },
        { h: 'बदलाव और लागू कानून', p: [
          'हम ये शर्तें बदल सकते हैं। मौजूदा संस्करण हमेशा इसी पेज पर मिलेगा। ये शर्तें भारत के कानूनों से चलती हैं, और किसी विवाद पर भारत की अदालतों का अधिकार क्षेत्र होगा।',
        ] },
      ],
    },
  },
  disclaimer: {
    en: {
      primary: '{site} disclaimer', title: '{SITE} disclaimer: information only, not advice', h1: '{SITE} disclaimer',
      description: 'Indicative gold rates, IPO dates, mandi prices and holidays on {SITE} are information only, not investment or legal advice.', updated: UPDATED,
      sections: [
        { h: 'Information only', p: [
          '{SITE} publishes information. Nothing on this site is investment advice, a recommendation to buy or sell gold, silver, shares or IPO applications, or tax or legal advice.',
        ] },
        { h: 'Indicative gold and silver rates', p: [
          'The gold and silver rate is an indicative figure we calculate from the international spot price, the dollar to rupee rate and the import duty stored on our data sources page. It is not the rate of a bullion dealer, a jeweller or any trade association. Local rates can differ because of making charges, wastage, GST, city premiums and dealer margins.',
        ] },
        { h: 'IPO information', p: [
          'IPO dates and allotment links come from issue documents, registrars and exchanges, as far as we could read them. Dates can change. The site does not publish unofficial pre-listing premium figures, and it does not predict listing gains or allotment chances. Any allotment chance figure is an estimate, labelled as one.',
        ] },
        { h: 'Fuel prices', p: [
          'Petrol and diesel prices come from published sources. They can differ from the pump price on a given day, because of state taxes, local levies and recent revisions that we have not yet recorded.',
        ] },
        { h: 'Mandi prices', p: [
          'Mandi prices are wholesale prices reported by market committees, quoted per quintal. They are not retail prices. The price a farmer gets depends on quality, grade and buyer. Use the figures as a guide only.',
        ] },
        { h: 'Holidays', p: [
          'Bank and stock-market holidays are based on published notices. Where a list is marked provisional, the official notice is still pending and dates may change. Always check with your bank or exchange before you travel or make a payment.',
        ] },
        { h: 'Your decisions', p: [
          'We take care with every number, but the responsibility for a decision lies with the person who makes it. Please read our terms and the data sources page before you rely on any figure.',
        ] },
      ],
    },
    hi: {
      primary: 'अस्वीकरण', title: '{SITE} का अस्वीकरण: केवल जानकारी, सलाह नहीं', h1: 'अस्वीकरण',
      description: '{SITE} पर संकेतात्मक सोना भाव, आईपीओ तारीखें, मंडी भाव और छुट्टियां केवल जानकारी हैं, निवेश या कानूनी सलाह नहीं।', updated: UPDATED,
      sections: [
        { h: 'केवल जानकारी', p: [
          '{SITE} जानकारी छापता है। इस साइट पर कुछ भी निवेश की सलाह नहीं है, न सोना, चांदी, शेयर या आईपीओ खरीदने या बेचने की सिफ़ारिश है, और न टैक्स या कानूनी सलाह है।',
        ] },
        { h: 'संकेतात्मक सोना और चांदी भाव', p: [
          'सोने और चांदी का भाव एक संकेतात्मक आंकड़ा है, जिसे हम अंतरराष्ट्रीय स्पॉट भाव, डॉलर-रुपये की दर और हमारे डेटा स्रोत पेज पर दर्ज आयात शुल्क से निकालते हैं। यह किसी बुलियन डीलर, ज्वेलर या किसी व्यापार संघ का भाव नहीं है। मेकिंग चार्ज, वेस्टेज, GST, शहर के प्रीमियम और डीलर के मार्जिन से स्थानीय भाव अलग हो सकते हैं।',
        ] },
        { h: 'आईपीओ की जानकारी', p: [
          'आईपीओ की तारीखें और अलॉटमेंट के लिंक इश्यू के दस्तावेज़, रजिस्ट्रार और एक्सचेंज से लिए जाते हैं, जहां तक हम उन्हें पढ़ सके। तारीखें बदल सकती हैं। साइट गैर-आधिकारिक प्री-लिस्टिंग आंकड़े नहीं छापती, और लिस्टिंग पर होने वाले मुनाफ़े या अलॉटमेंट की संभावना का अनुमान नहीं लगाती। जहां कोई अलॉटमेंट संभावना दिखाई जाती है, वह अनुमान है और उसी रूप में लिखी जाती है।',
        ] },
        { h: 'पेट्रोल और डीज़ल', p: [
          'पेट्रोल और डीज़ल के भाव प्रकाशित स्रोतों से लिए जाते हैं। किसी दिन वे पंप के भाव से अलग हो सकते हैं, क्योंकि राज्य के टैक्स, स्थानीय शुल्क और हाल के बदलाव, जो हमने अभी दर्ज नहीं किए, असर डालते हैं।',
        ] },
        { h: 'मंडी भाव', p: [
          'मंडी भाव मंडी समितियों द्वारा बताए गए थोक भाव हैं, जो प्रति क्विंटल लिखे जाते हैं। ये खुदरा भाव नहीं हैं। किसान को मिलने वाला भाव गुणवत्ता, ग्रेड और खरीदार पर निर्भर करता है। आंकड़ों को केवल मार्गदर्शन मानें।',
        ] },
        { h: 'छुट्टियां', p: [
          'बैंक और शेयर बाज़ार की छुट्टियां प्रकाशित सूचनाओं पर आधारित हैं। जिस सूची पर अनंतिम लिखा हो, उसकी आधिकारिक सूचना अभी बाकी है और तारीखें बदल सकती हैं। यात्रा या भुगतान से पहले अपने बैंक या एक्सचेंज से ज़रूर पुष्टि करें।',
        ] },
        { h: 'आपके फैसले', p: [
          'हम हर आंकड़े का ध्यान रखते हैं, लेकिन फैसले की ज़िम्मेदारी उसी व्यक्ति की है जो फैसला लेता है। किसी आंकड़े पर भरोसा करने से पहले हमारी शर्तें और डेटा स्रोत वाला पेज ज़रूर पढ़ें।',
        ] },
      ],
    },
  },
  'editorial-policy': {
    en: {
      primary: '{site} editorial policy', title: '{SITE} editorial policy: how we collect and check data', h1: '{SITE} editorial policy',
      description: 'How {SITE} collects, checks, labels and updates prices and dates, and how we handle errors and calculator method.', updated: UPDATED,
      sections: [
        { h: 'Our aim', p: [
          'Our aim is simple: a reader who lands on a page should get the right number, the date it applies to, and its source within two seconds. Everything else on the page supports that answer. We would rather show a dash than a number we cannot stand behind.',
        ] },
        { h: 'Where data comes from', p: [
          'We use official notices, published rate pages, exchange holiday circulars, registrar status pages and a public government open-data feed for mandi prices. Each record keeps the address of the page it came from and the date we read it.',
        ] },
        { h: 'How we check', p: [
          'A value is shown only after it passes the checks we have written for it. A value with a missing field, a wrong date format or an impossible number is not published. Where a value cannot be checked, we leave it out and say so on the page.',
        ] },
        { h: 'Labels', p: [
          'We label estimates and indicative figures as such. The gold and silver rate is always called an indicative rate. A holiday list that is not yet official is marked provisional. A calculator says when a result is an estimate.',
        ] },
        { h: 'Updates and time stamps', p: [
          'Each page shows when its data last changed, in Indian Standard Time (IST). We do not move a date forward unless the data itself has changed. A page that has not changed keeps its date, even if a new version of the site was built.',
        ] },
        { h: 'Automated and manual data', p: [
          'Some figures are collected by small programs and some are entered by a person from the source page. Both kinds are checked against the same rules. A missing or badly formatted value stops the update instead of publishing a wrong number.',
        ] },
        { h: 'Errors and corrections', p: [
          'We fix errors as soon as we find them, and we record significant corrections on the corrections page. A correction does not need a long delay. It needs the source to support it.',
        ] },
        { h: 'Calculators', p: [
          'Calculators use the same data as the pages and show the method next to the result. The formula is written on the page, and the result changes as you change an input. Where a value is prefilled from today\'s data, the page says so and lets you edit it.',
        ] },
        { h: 'What we do not publish', p: [
          'Some things are not part of our editorial scope:',
        ], ul: [
          'Unofficial pre-listing premium figures or any other unofficial IPO pricing figure.',
          'City-level gold rates, because we do not have a licensed city feed.',
          'Predictions of prices, listing gains or returns.',
        ] },
        { h: 'Independence', p: [
          'We do not accept payment to change a number, to hide a correction or to rank a product. If advertising is shown, it is kept apart from the figures and is never placed next to a rate in a way that could look like part of it.',
        ] },
      ],
    },
    hi: {
      primary: 'संपादकीय नीति', title: '{SITE} की संपादकीय नीति: डेटा कैसे जुटाते और जांचते हैं', h1: 'संपादकीय नीति',
      description: '{SITE} भाव और तारीखें कैसे जुटाता, जांचता और अपडेट करता है, गलतियां कैसे संभालता है और कैलकुलेटर का तरीका क्या है।', updated: UPDATED,
      sections: [
        { h: 'हमारा मकसद', p: [
          'मकसद सीधा है: जो पाठक पेज पर आए, उसे दो सेकंड में सही नंबर, वह तारीख जिस पर वह लागू है, और उसका स्रोत मिल जाए। बाकी सब कुछ उस जवाब को सहारा देता है। जिस नंबर की ज़िम्मेदारी हम नहीं ले सकते, उसकी जगह हम डैश दिखाना बेहतर मानते हैं।',
        ] },
        { h: 'डेटा कहां से आता है', p: [
          'हम सरकारी सूचनाएं, प्रकाशित भाव वाले पेज, एक्सचेंज की छुट्टी की सूचनाएं, रजिस्ट्रार के स्टेटस पेज और मंडी भाव के लिए सरकारी ओपन-डेटा फ़ीड इस्तेमाल करते हैं। हर रिकॉर्ड के साथ उस पेज का पता और वह तारीख दर्ज रहती है जब हमने उसे पढ़ा।',
        ] },
        { h: 'हम कैसे जांचते हैं', p: [
          'कोई मान तभी दिखाया जाता है जब वह हमारी जांच पास करे। जिस मान में कोई फ़ील्ड गायब हो, तारीख का फ़ॉर्मेट गलत हो, या नंबर असंभव हो, वह प्रकाशित नहीं होता। जिस मान की जांच नहीं हो सकती, उसे हम हटा देते हैं और पेज पर यह बताते हैं।',
        ] },
        { h: 'लेबल', p: [
          'अनुमान और संकेतात्मक आंकड़ों पर हम उसी तरह का लेबल लगाते हैं। सोने और चांदी के भाव को हमेशा संकेतात्मक भाव कहा जाता है। जो छुट्टी सूची अभी आधिकारिक नहीं है, उसे अनंतिम लिखा जाता है। कैलकुलेटर भी बताता है कि नतीजा अनुमान है या नहीं।',
        ] },
        { h: 'अपडेट और समय', p: [
          'हर पेज बताता है कि उसका डेटा आख़िरी बार कब बदला, भारतीय मानक समय (IST) में। तारीख तब तक आगे नहीं बढ़ाई जाती जब तक डेटा खुद न बदले। जो पेज नहीं बदला, उसकी तारीख वही रहती है, भले ही साइट का नया संस्करण बना हो।',
        ] },
        { h: 'स्वचालित और हाथ से भरा डेटा', p: [
          'कुछ आंकड़े छोटे प्रोग्राम जुटाते हैं और कुछ लोग स्रोत पेज से हाथ से भरते हैं। दोनों तरह के डेटा एक ही नियमों से जांचे जाते हैं। कोई मान गायब हो या गलत फ़ॉर्मेट में हो, तो अपडेट रुक जाता है, गलत नंबर नहीं छपता।',
        ] },
        { h: 'गलतियां और सुधार', p: [
          'गलती मिलते ही हम उसे सुधारते हैं, और बड़े सुधार सुधार वाले पेज पर दर्ज करते हैं। सुधार में लंबी देर की ज़रूरत नहीं होती। ज़रूरत इस बात की होती है कि स्रोत उसका समर्थन करे।',
        ] },
        { h: 'कैलकुलेटर', p: [
          'कैलकुलेटर उसी डेटा से चलते हैं जो पेजों पर है, और नतीजे के साथ तरीका भी दिखाते हैं। फ़ॉर्मूला पेज पर लिखा रहता है, और कोई इनपुट बदलने पर नतीजा बदल जाता है। जहां आज के डेटा से कोई मान पहले से भरा है, पेज यह बताता है और आपको उसे बदलने देता है।',
        ] },
        { h: 'हम क्या नहीं छापते', p: [
          'कुछ चीज़ें हमारे संपादकीय दायरे में नहीं आतीं:',
        ], ul: [
          'गैर-आधिकारिक प्री-लिस्टिंग आंकड़े या आईपीओ का कोई दूसरा गैर-आधिकारिक आंकड़ा।',
          'शहर-वार सोने के भाव, क्योंकि हमारे पास शहर स्तर का लाइसेंसी फ़ीड नहीं है।',
          'कीमतों, लिस्टिंग मुनाफ़े या रिटर्न के अनुमान।',
        ] },
        { h: 'स्वतंत्रता', p: [
          'हम किसी भाव को बदलने, कोई सुधार छिपाने या किसी उत्पाद की रैंकिंग बदलने के लिए पैसे नहीं लेते। अगर विज्ञापन दिखाए जाएं, तो वे आंकड़ों से अलग रखे जाते हैं और किसी भाव के पास ऐसे नहीं लगाए जाते कि वे उसी का हिस्सा लगें।',
        ] },
      ],
    },
  },
  'data-sources': {
    en: {
      primary: '{site} data sources', title: '{SITE} data sources: gold, fuel, mandi, IPO, holidays', h1: '{SITE} data sources and method',
      description: 'Where each {SITE} figure comes from, how the indicative gold rate is calculated, and which constants we checked.', updated: UPDATED,
      sections: [
        { id: 'gold', h: 'Gold and silver: indicative rate', p: [
          'Our rate is computed from the international spot price of gold and silver, quoted in US dollars per troy ounce, and from the dollar to rupee rate published by the European Central Bank through Frankfurter.',
          'The formula for 24 carat gold per gram is: spot price in dollars per troy ounce × dollar to rupee rate ÷ 31.1035 × (1 + import duty). The import duty is the rate in our constants table below. 22 carat is 24 carat × 0.916, 18 carat is 24 carat × 0.75 and 14 carat is 24 carat × 0.585. Silver per gram uses the same steps with the silver spot price and the silver duty.',
          'GST at 3 per cent is shown on the page as a separate line. It is not included in the indicative rate. A 10 gram figure is the per gram rate multiplied by 10, and a kilogram figure is the per gram rate multiplied by 1,000.',
          'Jewellers\' rates differ from ours. They add making charges, wastage, their own margin and local premiums, and they may use other benchmarks or quote a rate for a different day. Our figure is not the rate of any dealer, city or association, and it is not the IBJA rate.',
        ] },
        { id: 'fuel', h: 'Petrol, diesel, CNG and LPG', p: [
          'There is no free official feed for city-wise fuel prices. We enter each city\'s petrol, diesel, CNG and LPG values by hand from the published pages of oil companies and fuel price trackers. We record the page we read and the date. We do not scrape sites.',
          'A value appears only where we have it. If a city has no CNG or LPG value, the page shows a dash, not an estimate. The revision date is the day the price last changed, where we know it.',
        ] },
        { id: 'mandi', h: 'Mandi bhav: wholesale market prices', p: [
          'Mandi prices come from the government open-data platform (data.gov.in), which republishes daily prices reported by market committees. Prices are quoted per quintal (100 kg). We also show the price per kilogram. State and crop names are normalised with a small alias list, so a name spelt in an older form is shown in its current form.',
          'Mandi prices are wholesale and change by quality and by day. Each market page shows the minimum, modal (most common) and maximum price for each crop, with the arrival date.',
        ] },
        { id: 'ipo', h: 'IPO dates and allotment', p: [
          'IPO dates come from the issue documents and the exchanges\' public notices, entered by hand. The timeline follows the SEBI schedule for allotment, refund, demat credit and listing. The exact listing date is always the one in the exchange notice.',
          'Allotment links point to each registrar\'s own status page. We do not publish unofficial pre-listing premium figures, and we do not show subscription or listing predictions.',
        ] },
        { id: 'holidays', h: 'Bank and stock-market holidays', p: [
          'Bank holidays follow the Reserve Bank of India\'s list under the Negotiable Instruments Act, together with state notifications. All Sundays and the second and fourth Saturdays are calculated by our code, not typed in. Stock-market holidays come from the NSE and BSE circulars.',
          'Where an official list is not yet out, the page says the list is provisional.',
        ] },
        { id: 'constants', h: 'Rules and constants', p: [
          'Tax rates, import duties, MSP, SEBI limits and gold loan rules are stored as constants. Each one has its source link and the date we checked it. The table below lists them all. A constant marked as unverified is not used for any public figure until it is confirmed against the official source.',
        ] },
      ],
    },
    hi: {
      primary: 'डेटा स्रोत और तरीका', title: '{SITE} का डेटा स्रोत और तरीका: सोना, ईंधन, मंडी, आईपीओ, छुट्टियां', h1: 'डेटा स्रोत और तरीका',
      description: '{SITE} का हर आंकड़ा कहां से आता है, संकेतात्मक सोना भाव कैसे बनता है, और कौन से नियम हमने जांचे हैं।', updated: UPDATED,
      sections: [
        { id: 'gold', h: 'सोना और चांदी: संकेतात्मक भाव', p: [
          'हमारा भाव अंतरराष्ट्रीय स्पॉट भाव से बनता है। सोने और चांदी का स्पॉट भाव अमेरिकी डॉलर में प्रति ट्रॉय औंस मिलता है। डॉलर-रुपये की दर यूरोपीय सेंट्रल बैंक की प्रकाशित दर है, जो Frankfurter के ज़रिए ली जाती है।',
          '24 कैरेट सोने का प्रति ग्राम भाव इस फ़ॉर्मूले से निकलता है: स्पॉट भाव (डॉलर प्रति ट्रॉय औंस) × डॉलर-रुपये की दर ÷ 31.1035 × (1 + आयात शुल्क)। आयात शुल्क नीचे दी गई constants तालिका में दर्ज दर है। 22 कैरेट = 24 कैरेट × 0.916, 18 कैरेट = 24 कैरेट × 0.75 और 14 कैरेट = 24 कैरेट × 0.585 है। चांदी का प्रति ग्राम भाव वही चरण लेता है, बस चांदी के स्पॉट भाव और चांदी के शुल्क के साथ।',
          'पेज पर 3 प्रतिशत GST अलग पंक्ति में दिखाया जाता है। वह संकेतात्मक भाव में शामिल नहीं है। 10 ग्राम का भाव प्रति ग्राम भाव को 10 से गुणा करके निकलता है, और एक किलो का भाव 1,000 से।',
          'ज्वेलर के भाव हमारे भाव से अलग होते हैं। वे मेकिंग चार्ज, वेस्टेज, अपना मार्जिन और स्थानीय प्रीमियम जोड़ते हैं, और कभी दूसरा मानक या दूसरे दिन का भाव इस्तेमाल करते हैं। हमारा आंकड़ा किसी डीलर, शहर या संघ का भाव नहीं है, और IBJA का भाव भी नहीं है।',
        ] },
        { id: 'fuel', h: 'पेट्रोल, डीज़ल, CNG और LPG', p: [
          'शहर-वार ईंधन भाव के लिए कोई मुफ़्त सरकारी फ़ीड नहीं है। हम हर शहर का पेट्रोल, डीज़ल, CNG और LPG भाव तेल कंपनियों और ईंधन भाव के प्रकाशित पेजों से हाथ से भरते हैं। हम जो पेज पढ़ते हैं और जिस दिन पढ़ते हैं, वह दर्ज करते हैं। हम साइटों को स्क्रैप नहीं करते।',
          'किसी शहर का मान जहां हमारे पास है, वहीं दिखता है। किसी शहर में CNG या LPG का मान नहीं है, तो पेज पर डैश दिखता है, अनुमान नहीं। संशोधन की तारीख वह दिन है जब भाव आख़िरी बार बदला, जहां हमें वह पता है।',
        ] },
        { id: 'mandi', h: 'मंडी भाव: थोक बाज़ार के भाव', p: [
          'मंडी भाव सरकारी ओपन-डेटा प्लेटफ़ॉर्म (data.gov.in) से आते हैं, जो मंडी समितियों के बताए रोज़ के भाव फिर से प्रकाशित करता है। भाव प्रति क्विंटल (100 किलो) लिखे जाते हैं। हम प्रति किलो भाव भी दिखाते हैं। राज्यों और फसलों के नाम एक छोटी उपनाम सूची से ठीक किए जाते हैं, ताकि पुराने लिखे नाम भी सही रूप में दिखें।',
          'मंडी भाव थोक के होते हैं और गुणवत्ता व दिन के हिसाब से बदलते हैं। हर मंडी के पेज पर फसल का न्यूनतम, मॉडल (सबसे आम) और अधिकतम भाव आवक की तारीख के साथ दिखता है।',
        ] },
        { id: 'ipo', h: 'आईपीओ की तारीखें और अलॉटमेंट', p: [
          'आईपीओ की तारीखें इश्यू के दस्तावेज़ों और एक्सचेंज की सार्वजनिक सूचनाओं से हाथ से भरी जाती हैं। समय-सारिणी SEBI के अलॉटमेंट, रिफ़ंड, डीमैट क्रेडिट और लिस्टिंग के क्रम का पालन करती है। लिस्टिंग की सटीक तारीख हमेशा एक्सचेंज की सूचना में लिखी तारीख होती है।',
          'अलॉटमेंट के लिंक हर रजिस्ट्रार के अपने स्टेटस पेज पर ले जाते हैं। हम गैर-आधिकारिक प्री-लिस्टिंग आंकड़े नहीं छापते, और सब्सक्रिप्शन या लिस्टिंग का अनुमान भी नहीं दिखाते।',
        ] },
        { id: 'holidays', h: 'बैंक और शेयर बाज़ार की छुट्टियां', p: [
          'बैंक छुट्टियां भारतीय रिज़र्व बैंक की उस सूची पर आधारित हैं जो परक्राम्य लिखत अधिनियम के तहत जारी होती है, साथ में राज्यों की अधिसूचनाएं भी। सभी रविवार और दूसरे व चौथे शनिवार हमारा कोड निकालता है, हाथ से नहीं भरे जाते। शेयर बाज़ार की छुट्टियां NSE और BSE के सर्कुलर से ली जाती हैं।',
          'जहां आधिकारिक सूची अभी नहीं आई, वहां पेज पर लिखा होता है कि सूची अनंतिम है।',
        ] },
        { id: 'constants', h: 'नियम और constants', p: [
          'टैक्स की दरें, आयात शुल्क, MSP, SEBI की सीमाएं और गोल्ड लोन के नियम constants के रूप में दर्ज हैं। हर एक के साथ उसका स्रोत लिंक और वह तारीख है जब हमने उसे जांचा। नीचे की तालिका सबकी सूची देती है। जो constant अभी सत्यापित नहीं है, उसे आधिकारिक स्रोत से पक्का होने तक किसी सार्वजनिक आंकड़े में इस्तेमाल नहीं किया जाता।',
        ] },
      ],
    },
  },
  corrections: {
    en: {
      primary: '{site} corrections', title: '{SITE} corrections: report a wrong price or date', h1: '{SITE} corrections',
      description: 'How to report a wrong price, date or holiday on {SITE}, how we check it, and how corrections are published.', updated: UPDATED,
      sections: [
        { h: 'How to report a mistake', p: [
          'If a price, date or holiday on {SITE} looks wrong, please tell us. Write to {EMAIL} and include the page address, the figure shown, the figure you believe is right, and the source you checked. A link to the source helps us most.',
        ] },
        { h: 'What happens next', p: [
          'We check the figure against its source on the same day where we can. If the source confirms the error, we correct the page and update its last-updated time. If the source supports the figure as shown, we keep it and tell you why, when you ask.',
          'Anyone can check a figure against its source link. That is why each value on the site carries one, and why a source link in your message helps us most. A correction that arrives with the source is usually settled within the same day.',
        ] },
        { h: 'When we do not change a value', p: [
          'A figure is not changed because a different site shows another number. Different sites use different times, benchmarks and rounding. We compare against the source the figure came from, and we explain any gap that remains.',
        ] },
        { h: 'Corrections log', p: [
          'Significant corrections are listed here with the date, the page address and what changed. Small typographical fixes are not listed one by one. The log starts at launch, so no corrections are recorded yet.',
        ] },
        { h: 'Your privacy when you report', p: [
          'We do not publish the name or email address of the person who reports an error. We publish the correction itself, not the message that prompted it, unless you give us permission to credit you.',
        ] },
      ],
    },
    hi: {
      primary: 'सुधार', title: '{SITE} की सुधार नीति: गलत भाव या तारीख की सूचना दें', h1: 'सुधार',
      description: '{SITE} पर गलत भाव, तारीख या छुट्टी की सूचना कैसे दें, हम उसे कैसे जांचते हैं, और सुधार कैसे छपते हैं।', updated: UPDATED,
      sections: [
        { h: 'गलती की सूचना कैसे दें', p: [
          'अगर {SITE} पर कोई भाव, तारीख या छुट्टी गलत लगे, तो हमें बताएं। {EMAIL} पर लिखें और पेज का पता, दिखा हुआ आंकड़ा, वह आंकड़ा जो आपके हिसाब से सही है, और जो स्रोत आपने जांचा, वह लिखें। स्रोत का लिंक सबसे ज़्यादा मदद करता है।',
        ] },
        { h: 'इसके बाद क्या होता है', p: [
          'हम जहां संभव हो, उसी दिन आंकड़े को उसके स्रोत से मिलाते हैं। अगर स्रोत गलती की पुष्टि करे, तो पेज सुधारा जाता है और उसका आख़िरी अपडेट समय बदला जाता है। अगर स्रोत पेज पर दिए आंकड़े का समर्थन करे, तो हम उसे रखते हैं और पूछने पर कारण बताते हैं।',
          'कोई भी व्यक्ति आंकड़े को उसके स्रोत लिंक से जांच सकता है। इसीलिए साइट पर हर मान के साथ स्रोत लिंक रखा जाता है, और इसीलिए आपके संदेश में स्रोत का लिंक सबसे ज़्यादा मदद करता है। स्रोत के साथ आया सुधार आम तौर पर उसी दिन निपट जाता है।',
        ] },
        { h: 'कब हम मान नहीं बदलते', p: [
          'सिर्फ़ इसलिए आंकड़ा नहीं बदला जाता कि कोई दूसरी साइट अलग संख्या दिखा रही है। अलग साइटें अलग समय, मानक और राउंडिंग इस्तेमाल करती हैं। हम उसी स्रोत से मिलाते हैं जहां से आंकड़ा आया, और जो फ़र्क बचे, उसे समझाते हैं।',
        ] },
        { h: 'सुधारों की सूची', p: [
          'बड़े सुधार यहां तारीख, पेज के पते और क्या बदला, इसके साथ दर्ज होते हैं। छोटे टाइपो सुधार अलग-अलग नहीं गिने जाते। यह सूची लॉन्च के साथ शुरू होती है, इसलिए अभी तक कोई सुधार दर्ज नहीं है।',
        ] },
        { h: 'सूचना देते समय आपकी प्राइवेसी', p: [
          'गलती बताने वाले व्यक्ति का नाम या ईमेल हम सार्वजनिक नहीं करते। हम सुधार खुद छापते हैं, वह संदेश नहीं जिसने उसे शुरू किया, जब तक आप श्रेय देने की अनुमति न दें।',
        ] },
      ],
    },
  },
};
