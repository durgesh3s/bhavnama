/**
 * Static prose for the gold and silver pages, English and Hindi. Hindi is written in everyday words
 * (सोना, चांदी, भाव), not word for word. Numbers come from data in entries.ts, never from this file.
 * Rule: never say IBJA, jeweller's rate or city rate. Local jewellers' rates simply differ.
 */
import type { Lang } from '../../seo/types';

export const DISCLAIMER = {
  en: 'Information only, not investment advice. The rate on this page is an indicative rate calculated from the international spot price. Shops and jewellers set their own rates, which differ.',
  hi: 'यह केवल जानकारी है, निवेश की सलाह नहीं। इस पेज का भाव संकेतात्मक है, जो अंतरराष्ट्रीय स्पॉट भाव से निकाला जाता है। दुकानें और ज्वेलर अपना भाव खुद तय करते हैं, इसलिए उनका भाव अलग हो सकता है।',
};

export const GOLD = {
  en: {
    lede: 'The indicative gold rate in India for today, per gram and per tola, for 24K, 22K, 18K and 14K gold. It is calculated from the international spot price, import duty and GST, and it is not a shop quote.',
    methodTitle: 'How this indicative rate is worked out',
    karatTitle: 'Which karat should you look at',
    karatBody: '24K is pure gold, 99.9% fine, and is the base for every other figure on this page. 22K is 91.6% gold and is the usual karat for Indian jewellery. 18K is 75% gold and is common in lighter, studded pieces. 14K is 58.5% gold and is used for everyday designs in some markets. The table multiplies the 24K figure by each karat\'s purity, so the 22K value is always 91.6% of the 24K value for the same weight.',
    tolaTitle: 'Tola and sovereign',
    tolaBody: 'One tola is 11.6638 grams, the traditional unit in India. One sovereign is 8 grams. Gold is often quoted per tola in local markets and per sovereign in some other countries, so both are shown in the table. To convert any weight yourself, use the tola to gram converter.',
    localTitle: 'Why local rates can differ',
    localBody: 'The indicative rate uses one international spot price and one exchange rate, then adds the national duty. A local jeweller adds their own margin, the day\'s buying and selling spread, making charges for ornaments, and sometimes a city-level premium. Gold coins and bars can carry a different premium again. So the price you are quoted in a shop can be higher or lower than this page, and you should ask the seller for the exact breakdown before you buy or sell.',
    calcTitle: 'Calculators that use this rate',
    faqTitle: 'Questions about the gold rate',
  },
  hi: {
    lede: 'आज का सोने का संकेतात्मक भाव, प्रति ग्राम और प्रति तोला, 24K, 22K, 18K और 14K के लिए। यह अंतरराष्ट्रीय स्पॉट भाव, आयात शुल्क और GST से निकाला जाता है। यह किसी दुकान का कोटेशन नहीं है।',
    methodTitle: 'यह संकेतात्मक भाव कैसे निकलता है',
    karatTitle: 'कौन सा कैरेट देखें',
    karatBody: '24K शुद्ध सोना है, 99.9% शुद्ध, और इस पेज के बाकी सारे भाव इसी से बनते हैं। 22K में 91.6% सोना होता है, और भारत के गहनों में आम तौर पर यही कैरेट मिलता है। 18K में 75% सोना होता है, जो हल्के और नग वाले गहनों में चलता है। 14K में 58.5% सोना होता है और कुछ बाज़ारों में रोज़ के डिज़ाइन में इस्तेमाल होता है। तालिका में 24K भाव को हर कैरेट की शुद्धता से गुणा किया गया है, इसलिए एक ही वज़न पर 22K का भाव हमेशा 24K का 91.6% होता है।',
    tolaTitle: 'तोला और सॉवरेन',
    tolaBody: 'एक तोला 11.6638 ग्राम का होता है, भारत में यही पारंपरिक इकाई है। एक सॉवरेन 8 ग्राम का होता है। स्थानीय बाज़ार में सोना अक्सर तोले में बोला जाता है और कुछ दूसरे देशों में सॉवरेन में, इसलिए तालिका में दोनों दिखाए गए हैं। कोई भी वज़न खुद बदलने के लिए तोला से ग्राम वाला कन्वर्टर इस्तेमाल करें।',
    localTitle: 'स्थानीय भाव अलग क्यों हो सकते हैं',
    localBody: 'संकेतात्मक भाव एक अंतरराष्ट्रीय स्पॉट भाव और एक विनिमय दर से बनता है, फिर उस पर राष्ट्रीय शुल्क जुड़ता है। स्थानीय ज्वेलर अपना मुनाफ़ा, उस दिन का खरीद-बिक्री का अंतर, गहनों पर मेकिंग चार्ज और कभी-कभी शहर के हिसाब से प्रीमियम जोड़ते हैं। सिक्के और बार पर भी अलग प्रीमियम लग सकता है। इसलिए दुकान पर जो भाव मिलता है वह इस पेज से ऊपर या नीचे हो सकता है। खरीदने या बेचने से पहले दुकानदार से पूरा हिसाब पूछें।',
    calcTitle: 'इस भाव से चलने वाले कैलकुलेटर',
    faqTitle: 'सोने के भाव के बारे में सवाल',
  },
};

export const SILVER = {
  en: {
    lede: 'The indicative silver rate in India for today, per gram, per 10 grams, per 100 grams and per kilogram. It is calculated from the international spot price, import duty and GST, and it is not a shop rate.',
    methodTitle: 'How this indicative rate is worked out',
    purityTitle: 'Silver purity',
    purityBody: 'Most silver sold for investment is 999 fine, meaning 99.9% silver. Silver jewellery and utensils are often sold as 925 (sterling, 92.5%) or lower. The rate on this page is for pure silver. A silver item of lower purity contains less metal, so its metal value is lower, and the gap is the purity difference.',
    localTitle: 'Why local silver rates can differ',
    localBody: 'The indicative silver rate uses one international spot price and one exchange rate, then adds import duty. Dealers add their own margin, the spread between buying and selling, making charges on ornaments, and sometimes a premium for coins and bars. The rate you get from a shop or a bullion dealer can be above or below this page on the same day.',
    calcTitle: 'Calculators that use this rate',
    faqTitle: 'Questions about the silver rate',
  },
  hi: {
    lede: 'आज का चांदी का संकेतात्मक भाव, प्रति ग्राम, 10 ग्राम, 100 ग्राम और प्रति किलो। यह अंतरराष्ट्रीय स्पॉट भाव, आयात शुल्क और GST से निकाला जाता है। यह किसी दुकान का भाव नहीं है।',
    methodTitle: 'यह संकेतात्मक भाव कैसे निकलता है',
    purityTitle: 'चांदी की शुद्धता',
    purityBody: 'निवेश के लिए बिकने वाली ज़्यादातर चांदी 999 शुद्ध होती है, यानी 99.9% चांदी। चांदी के गहने और बर्तन अक्सर 925 (स्टर्लिंग, 92.5%) या उससे कम शुद्धता में बिकते हैं। इस पेज का भाव शुद्ध चांदी का है। कम शुद्धता वाली चीज़ में धातु कम होती है, इसलिए उसकी धातु की कीमत कम होती है।',
    localTitle: 'स्थानीय चांदी का भाव अलग क्यों हो सकता है',
    localBody: 'संकेतात्मक चांदी का भाव एक अंतरराष्ट्रीय स्पॉट भाव और एक विनिमय दर से बनता है, फिर उस पर आयात शुल्क जुड़ता है। विक्रेता अपना मुनाफ़ा, खरीद और बिक्री का अंतर, गहनों पर मेकिंग चार्ज और सिक्के व बार पर कभी-कभी प्रीमियम जोड़ते हैं। इसलिए उसी दिन दुकान का भाव इस पेज से ऊपर या नीचे हो सकता है।',
    calcTitle: 'इस भाव से चलने वाले कैलकुलेटर',
    faqTitle: 'चांदी के भाव के बारे में सवाल',
  },
};

export const CALC_COMMON = {
  en: { note: 'Information only, not investment advice.', methodFallback: 'Every value is worked out in your browser from the numbers you type.' },
  hi: { note: 'यह केवल जानकारी है, निवेश की सलाह नहीं।', methodFallback: 'हर हिसाब आपके ब्राउज़र में, आपके डाले गए अंकों से होता है।' },
};

export const HIST = {
  en: {
    lede: 'Daily indicative gold rate for each day of this month, with the monthly high, low and average for the 24K rate per gram.',
    body: 'Each row is one day\'s snapshot. A day is recorded once, after the spot price and the exchange rate are read. The rate is indicative and is calculated from the international spot price with import duty, so it can differ from what a shop quotes on the same day.',
    more: 'People look up a month\'s rate for different reasons: to estimate what an earlier purchase cost, to compare the price of a jewellery bill with the indicative level of that month, or to see which way the market moved before a wedding or festival. This page shows the indicative figure for each recorded day. It is not a buying or selling price, and it does not say when to buy or sell. For the current month\'s 10-day table and trend chart, use the current rate page.',
    howto: 'To read the table, look at the change column first. It compares each day with the day before in our record. The average is a simple mean of the daily readings, not a weighted one. Days missing from the table were not recorded, so the average covers only the days shown. For the method behind each figure, see the data sources page. For today\'s figure and the 10-day table, go back to the current rate page.',
  },
  hi: {
    lede: 'इस महीने के हर दिन का संकेतात्मक सोने का भाव, साथ में 24K के प्रति ग्राम भाव का महीने का उच्चतम, न्यूनतम और औसत भाव।',
    body: 'हर पंक्ति एक दिन का रिकॉर्ड है। स्पॉट भाव और विनिमय दर पढ़ने के बाद दिन का भाव दर्ज होता है। यह भाव संकेतात्मक है और अंतरराष्ट्रीय स्पॉट भाव व आयात शुल्क से निकाला जाता है, इसलिए उसी दिन दुकान का भाव इससे अलग हो सकता है।',
    more: 'लोग किसी महीने का भाव अलग-अलग वजह से देखते हैं: पुरानी खरीद की रकम का अंदाज़ा लेने, गहने के बिल की रकम को उस महीने के संकेतात्मक भाव से मिलाने, या शादी या त्योहार से पहले बाज़ार किस तरफ़ गया यह समझने के लिए। यह पेज हर दर्ज दिन का संकेतात्मक आंकड़ा दिखाता है। यह न खरीद का भाव है, न बिक्री का, और यह नहीं बताता कि कब खरीदें या बेचें। मौजूदा महीने की 10 दिन की तालिका और रुझान के लिए मौजूदा भाव वाला पेज देखें।',
    howto: 'तालिका पढ़ते समय पहले बदलाव वाला कॉलम देखें। वह हर दिन की तुलना उसके पिछले दिन के रिकॉर्ड से करता है। औसत सीधा माध्य है, भारित नहीं। जो दिन तालिका में नहीं हैं, उनका भाव दर्ज नहीं हुआ, इसलिए औसत केवल दिखाए गए दिनों पर बना है। हर आंकड़े का तरीका स्रोत वाले पेज पर है, और आज का भाव व 10 दिन की तालिका मौजूदा भाव वाले पेज पर।',
  },
};
