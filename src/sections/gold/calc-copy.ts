/**
 * Static text for the five gold and silver calculators, English and Hindi.
 * Worked examples (which contain today's numbers) are built in entries.ts from the same logic the calculators use.
 * Anchor texts in `related` equal the primary query of the page they point to (keyword-ownership rule).
 */
export interface CalcText {
  title: string; h1: string; primary: string; secondary: string[]; description: string;
  intro: string; method: string[]; tips: string[]; faqs: { q: string; a: string }[];
  sources: string[]; related: { text: string; key: string }[];
}
export type CalcKey = 'gold-price' | 'gold-loan' | 'old-gold' | 'silver-price' | 'tola-to-gram';

export const CALC_TEXT: Record<CalcKey, { en: CalcText; hi: CalcText }> = {
  'gold-price': {
    en: {
      title: 'Gold Price Calculator India: Jewellery Cost with GST',
      h1: 'Gold price calculator: jewellery cost with GST',
      primary: 'gold price calculator',
      secondary: ['gold jewellery price calculator', 'gold making charge calculator'],
      description: 'Work out gold jewellery cost from weight, karat, indicative rate, making charge, wastage and 3% GST. Every value can be edited.',
      intro: 'Enter the weight, karat and making charge of a piece of gold jewellery. The rate starts at today\'s indicative 24K rate, and you can change it to match the quote from your seller.',
      method: [
        'Metal value = weight in grams × 24K rate per gram × karat purity. For 22K the purity is 0.916, for 18K it is 0.75 and for 14K it is 0.585.',
        'Making charge is either a percentage of the metal value (plus wastage) or a fixed rupee amount per gram. Pick the mode your seller quotes in. Leave it blank if there is no making charge.',
        'Wastage is an optional percentage for the metal lost while the piece is made. Many sellers do not charge it on plain gold, so it is blank by default.',
        'GST is charged at 3% on the whole value, making charge included. The CBIC GST rate for gold jewellery applies to the total, so there is no separate GST rate on making charges.',
      ],
      tips: [
        'Ask the seller for the weight on a scale in front of you, in grams, and the making charge as a percentage or per gram.',
        'Compare the total with the metal value on the same page. The gap is the making charge, wastage and GST you pay on top of the gold.',
      ],
      faqs: [
        { q: 'Is making charge always a percentage?', a: 'No. Sellers quote it either as a percentage of the metal value or as a fixed amount per gram. This calculator has both modes, and the total follows the mode you choose.' },
        { q: 'Is GST charged on making charges?', a: 'Yes. The 3% GST applies to the whole value of the jewellery, and that includes making charges. The CBIC GST guidance on jewellery says the same.' },
        { q: 'Why is my shop\'s total different from this calculator?', a: 'Each shop sets its own rate, margin and making charge for each design. This calculator shows a cost you can check line by line. It is not a quote from any shop.' },
        { q: 'What does 22K gold mean?', a: '22K means 22 parts of gold in 24, which is 91.6% pure gold. It is the usual karat for plain and traditional jewellery in India.' },
      ],
      sources: ['indicative rate from the international spot price (gold-api.com) and the ECB exchange rate (Frankfurter)', 'import duty and GST from the CBIC'],
      related: [{ text: 'gold rate today', key: 'gold-rate' }, { text: 'gold loan calculator', key: 'gold-loan' }, { text: 'old gold value calculator', key: 'old-gold' }, { text: 'tola to gram', key: 'tola-to-gram' }],
    },
    hi: {
      title: 'सोने की कीमत कैलकुलेटर: गहनों का कुल दाम, GST के साथ',
      h1: 'सोने की कीमत कैलकुलेटर: गहनों का कुल दाम GST के साथ',
      primary: 'सोने की कीमत कैलकुलेटर',
      secondary: ['गहनों की कीमत कैलकुलेटर', 'सोने का मेकिंग चार्ज कैलकुलेटर', 'sone ki keemat calculator'],
      description: 'वज़न, कैरेट, संकेतात्मक भाव, मेकिंग चार्ज और 3% GST से गहने का कुल दाम निकालें। हर अंक बदला जा सकता है।',
      intro: 'गहने का वज़न, कैरेट और मेकिंग चार्ज डालें। भाव आज के 24K संकेतात्मक भाव से शुरू होता है, और आप उसे अपने विक्रेता के भाव के हिसाब से बदल सकते हैं।',
      method: [
        'धातु का मूल्य = वज़न (ग्राम में) × 24K का प्रति ग्राम भाव × कैरेट की शुद्धता। 22K के लिए शुद्धता 0.916 है, 18K के लिए 0.75 और 14K के लिए 0.585।',
        'मेकिंग चार्ज या तो धातु के मूल्य का प्रतिशत हो सकता है (वेस्टेज के साथ), या प्रति ग्राम तय रुपये। विक्रेता जिस तरीके से बताए, वही चुनें। मेकिंग चार्ज न हो तो खाली छोड़ दें।',
        'वेस्टेज एक वैकल्पिक प्रतिशत है, जो गहना बनाते समय खोई धातु के लिए लिया जाता है। साधारण सोने पर कई विक्रेता इसे नहीं लेते, इसलिए यह डिफ़ॉल्ट रूप से खाली है।',
        'GST पूरे मूल्य पर 3% लगता है, मेकिंग चार्ज समेत। सोने के गहनों पर CBIC का GST दर कुल रकम पर लागू होती है, मेकिंग चार्ज पर अलग दर नहीं है।',
      ],
      tips: [
        'विक्रेता से सामने तौलकर ग्राम में वज़न लें, और मेकिंग चार्ज प्रतिशत में या प्रति ग्राम में पूछें।',
        'इस पेज पर कुल रकम को धातु के मूल्य से मिलाएं। दोनों का अंतर ही मेकिंग चार्ज, वेस्टेज और GST है जो सोने के ऊपर आपको देना होगा।',
      ],
      faqs: [
        { q: 'क्या मेकिंग चार्ज हमेशा प्रतिशत में होता है?', a: 'नहीं। विक्रेता इसे धातु के मूल्य का प्रतिशत भी बताते हैं और प्रति ग्राम तय रकम भी। इस कैलकुलेटर में दोनों तरीके हैं, और कुल रकम आपके चुने तरीके से बदलती है।' },
        { q: 'क्या मेकिंग चार्ज पर भी GST लगता है?', a: 'हां। 3% GST गहने के पूरे मूल्य पर लगता है, और उसमें मेकिंग चार्ज भी शामिल है। CBIC की GST जानकारी में यही लिखा है।' },
        { q: 'दुकान का कुल दाम इस कैलकुलेटर से अलग क्यों है?', a: 'हर दुकान अपना भाव, मुनाफ़ा और हर डिज़ाइन का मेकिंग चार्ज खुद तय करती है। यह कैलकुलेटर एक ऐसा हिसाब दिखाता है जिसे आप लाइन दर लाइन जांच सकते हैं। यह किसी दुकान का कोटेशन नहीं है।' },
        { q: '22K सोने का मतलब क्या है?', a: '22K का मतलब है 24 में से 22 हिस्से सोना, यानी 91.6% शुद्ध सोना। भारत में सादे और पारंपरिक गहनों के लिए यही कैरेट आम तौर पर मिलता है।' },
      ],
      sources: ['संकेतात्मक भाव अंतरराष्ट्रीय स्पॉट भाव (gold-api.com) और ECB विनिमय दर (Frankfurter) से', 'आयात शुल्क और GST CBIC से'],
      related: [{ text: 'सोने का भाव', key: 'gold-rate' }, { text: 'सोने पर लोन कैलकुलेटर', key: 'gold-loan' }, { text: 'पुराने सोने की कीमत कैलकुलेटर', key: 'old-gold' }, { text: 'तोला से ग्राम', key: 'tola-to-gram' }],
    },
  },
  'gold-loan': {
    en: {
      title: 'Gold Loan Calculator: RBI LTV, EMI and Interest',
      h1: 'Gold loan calculator: eligible amount, EMI and interest',
      primary: 'gold loan calculator',
      secondary: ['gold loan emi calculator', 'loan against gold calculator'],
      description: 'See how much loan your gold can get under RBI LTV limits, then compare EMI, bullet and interest-only costs. Every value is editable.',
      intro: 'Enter the weight and karat of your gold, the rate, the interest rate and the tenure. The calculator applies the RBI loan-to-value cap for your loan size and shows the eligible amount, the EMI and the total interest.',
      method: [
        'Collateral value = weight in grams × karat purity × 24K rate per gram.',
        'The RBI directions on lending against gold and silver set a maximum loan-to-value (LTV) by loan size: 85% up to ₹2.5 lakh, 80% above ₹2.5 lakh up to ₹5 lakh, and 75% above ₹5 lakh. The calculator takes the largest loan each slab allows, so the eligible amount does not fall sharply at a slab edge.',
        'EMI uses the reducing-balance formula: P × r × (1 + r)^n ÷ ((1 + r)^n − 1), where P is the loan, r is the monthly rate and n is the number of months. At 0% the EMI is simply P ÷ n.',
        'Bullet repayment charges simple interest, and the principal and interest are paid at the end. Interest-only repayment pays the monthly interest every month and returns the principal at the end.',
      ],
      tips: [
        'Enter the loan you want in the requested field. If it is above the eligible amount, the calculator shows the eligible amount instead and says so.',
        'Compare the total interest across the three repayment types for the same loan and tenure before you choose.',
      ],
      faqs: [
        { q: 'What is the maximum gold loan I can get?', a: 'It depends on the value of your gold and the RBI slab for the loan size. For loans up to ₹2.5 lakh the cap is 85% of the collateral value. A lender may set a lower limit, so the offer from your lender is what counts.' },
        { q: 'Is the cap measured on the loan amount or on the loan with interest?', a: 'This calculator applies the LTV cap to the loan amount. Ask your lender how they measure it, because the rules leave some room for each lender\'s practice.' },
        { q: 'Which repayment type costs least?', a: 'It depends on what you can pay. Interest-only keeps the monthly outgo low, but the full principal is due at the end. EMI repays both over time. The total interest is shown for each type so you can compare them on the same loan.' },
        { q: 'Does the calculator value my gold the way a lender does?', a: 'No. A lender tests the purity and weight and uses its own rate. This calculator uses the indicative rate, which you can edit to match the rate your lender uses.' },
      ],
      sources: ['RBI Master Direction on lending against gold and silver collateral (LTV slabs)', 'indicative rate from the international spot price (gold-api.com) and the ECB exchange rate'],
      related: [{ text: 'gold rate today', key: 'gold-rate' }, { text: 'gold price calculator', key: 'gold-price' }, { text: 'old gold value calculator', key: 'old-gold' }],
    },
    hi: {
      title: 'सोने पर लोन कैलकुलेटर: RBI LTV, EMI और ब्याज',
      h1: 'सोने पर लोन कैलकुलेटर: कितना लोन मिलेगा, EMI और ब्याज',
      primary: 'सोने पर लोन कैलकुलेटर',
      secondary: ['गोल्ड लोन EMI कैलकुलेटर', 'सोना गिरवी लोन कैलकुलेटर'],
      description: 'RBI की LTV सीमा के हिसाब से सोने पर मिलने वाला लोन देखें, फिर EMI, बुलेट और केवल ब्याज वाली रकम की तुलना करें।',
      intro: 'सोने का वज़न और कैरेट, भाव, ब्याज दर और अवधि डालें। कैलकुलेटर लोन की रकम के हिसाब से RBI की LTV सीमा लगाता है और पात्र रकम, EMI और कुल ब्याज दिखाता है।',
      method: [
        'गिरवी सोने का मूल्य = वज़न (ग्राम में) × कैरेट की शुद्धता × 24K का प्रति ग्राम भाव।',
        'RBI के सोना-चांदी गिरवी पर कर्ज़ के नियमों में लोन की रकम के हिसाब से अधिकतम LTV (लोन-टू-वैल्यू) तय है: ₹2.5 लाख तक 85%, ₹2.5 लाख से ऊपर और ₹5 लाख तक 80%, और ₹5 लाख से ऊपर 75%। कैलकुलेटर हर स्लैब में मिलने वाली सबसे बड़ी रकम लेता है, इसलिए स्लैब की सीमा पर पात्र रकम अचानक नहीं गिरती।',
        'EMI घटते बकाया वाले फ़ॉर्मूले से निकलती है: P × r × (1 + r)^n ÷ ((1 + r)^n − 1)। यहां P लोन है, r महीने की दर है और n महीनों की संख्या। 0% पर EMI सीधे P ÷ n होती है।',
        'बुलेट भुगतान में सादा ब्याज लगता है, और मूलधन व ब्याज अंत में चुकाए जाते हैं। केवल ब्याज वाले भुगतान में हर महीने ब्याज देना होता है और अंत में मूलधन लौटाना होता है।',
      ],
      tips: [
        'चाहिए वाली रकम भरें। वह पात्र रकम से ज़्यादा हो तो कैलकुलेटर पात्र रकम दिखाता है और बताता है।',
        'चुनने से पहले एक ही लोन और अवधि के लिए तीनों भुगतान तरीकों का कुल ब्याज मिलाएं।',
      ],
      faqs: [
        { q: 'सोने पर मुझे अधिकतम कितना लोन मिल सकता है?', a: 'यह आपके सोने के मूल्य और लोन की रकम के RBI स्लैब पर निर्भर है। ₹2.5 लाख तक के लोन पर सीमा गिरवी सोने के मूल्य का 85% है। बैंक या NBFC कम सीमा भी रख सकते हैं, इसलिए आपका असली ऑफ़र ही मान्य है।' },
        { q: 'क्या LTV सीमा लोन की रकम पर लगती है या ब्याज समेत रकम पर?', a: 'यह कैलकुलेटर LTV सीमा लोन की रकम पर लगाता है। कैसे नापा जाता है, यह अपने लेंडर से पूछें, क्योंकि हर लेंडर अपने तरीके से लागू कर सकता है।' },
        { q: 'कौन सा भुगतान तरीका सबसे सस्ता पड़ता है?', a: 'यह इस पर निर्भर है कि आप हर महीने कितना दे सकते हैं। केवल ब्याज वाले तरीके में महीने का खर्च कम रहता है, पर पूरा मूलधन अंत में देना होता है। EMI में मूलधन और ब्याज धीरे-धीरे चुकते हैं। हर तरीके का कुल ब्याज दिखता है, ताकि आप तुलना कर सकें।' },
        { q: 'क्या यह कैलकुलेटर सोने का मूल्य वैसे ही आंकता है जैसे लेंडर आंकता है?', a: 'नहीं। लेंडर शुद्धता और वज़न जांचता है और अपना भाव लगाता है। यह कैलकुलेटर संकेतात्मक भाव लेता है, जिसे आप अपने लेंडर के भाव से मिला सकते हैं।' },
      ],
      sources: ['RBI के सोना-चांदी गिरवी पर कर्ज़ के दिशानिर्देश (LTV स्लैब)', 'संकेतात्मक भाव अंतरराष्ट्रीय स्पॉट भाव (gold-api.com) और ECB विनिमय दर से'],
      related: [{ text: 'सोने का भाव', key: 'gold-rate' }, { text: 'सोने की कीमत कैलकुलेटर', key: 'gold-price' }, { text: 'पुराने सोने की कीमत कैलकुलेटर', key: 'old-gold' }],
    },
  },
  'old-gold': {
    en: {
      title: 'Old Gold Value Calculator: Estimate Your Old Gold',
      h1: 'Old gold value calculator: estimate your old gold',
      primary: 'old gold value calculator',
      secondary: ['old gold price calculator', 'old gold value india'],
      description: 'Estimate old gold value from weight, karat and the deduction a buyer may take for stones or solder. Uses the indicative rate, editable.',
      intro: 'Enter the weight and karat of your old gold, then a deduction if the piece has stones, solder or other metal. The calculator shows the pure gold in the piece and its value at the indicative rate.',
      method: [
        'Pure gold = weight × karat purity. An 18K chain of 20 g holds 20 × 0.75 = 15 g of pure gold.',
        'Value = pure gold × 24K rate per gram. The 24K rate already includes import duty, so the figure is in line with the indicative rate on the gold rate page.',
        'Deduction is a percentage taken off the pure gold for stones, solder, wear or any metal that is not gold. Buyers set their own deduction after testing the piece.',
        'The result is an estimate. A buyer will test purity and weight and make their own offer, and that offer is what you are paid.',
      ],
      tips: [
        'Look for a hallmark on the piece: 999 for 24K, 916 for 22K, 750 for 18K and 585 for 14K.',
        'If the karat is unknown, pick the lower karat to get a cautious figure, and then ask a buyer to test it.',
      ],
      faqs: [
        { q: 'How do I find the karat of old gold?', a: 'Check the hallmark stamped on the piece. 916 means 22K, 750 means 18K and 585 means 14K. If there is no mark, a buyer can test the purity on the spot.' },
        { q: 'Why does the buyer offer less than this value?', a: 'Buyers test the purity, take off a deduction for stones, solder and wear, and apply their own margin. Treat this calculator as a rough guide, not an offer.' },
        { q: 'What deduction should I enter?', a: 'If the piece is plain gold, enter 0. If it has stones, enamel, heavy solder or other metal, enter the share you expect the buyer to deduct. You can test a few values to see the range.' },
        { q: 'Does the rate change during the day?', a: 'The indicative rate is recorded once a day from the spot price and the exchange rate. A buyer\'s offer uses the rate on the day you sell.' },
      ],
      sources: ['indicative rate from the international spot price (gold-api.com) and the ECB exchange rate (Frankfurter)', 'import duty from the CBIC'],
      related: [{ text: 'gold rate today', key: 'gold-rate' }, { text: 'gold price calculator', key: 'gold-price' }, { text: 'gold loan calculator', key: 'gold-loan' }],
    },
    hi: {
      title: 'पुराने सोने की कीमत कैलकुलेटर: पुराने गहनों का अनुमान',
      h1: 'पुराने सोने की कीमत कैलकुलेटर: पुराने गहनों का अनुमान',
      primary: 'पुराने सोने की कीमत कैलकुलेटर',
      secondary: ['पुराना सोना कैलकुलेटर', 'पुराने गहने की कीमत', 'purani gold ki value'],
      description: 'वज़न, कैरेट और पत्थर या सोल्डर पर कटौती से पुराने सोने का मूल्य अनुमानित करें। संकेतात्मक भाव से, हर अंक बदला जा सकता है।',
      intro: 'पुराने सोने का वज़न और कैरेट डालें। अगर गहने में पत्थर, सोल्डर या दूसरी धातु है तो कटौती प्रतिशत भरें। कैलकुलेटर उसमें शुद्ध सोना और संकेतात्मक भाव पर उसकी कीमत दिखाता है।',
      method: [
        'शुद्ध सोना = वज़न × कैरेट की शुद्धता। 20 ग्राम की 18K चेन में 20 × 0.75 = 15 ग्राम शुद्ध सोना है।',
        'मूल्य = शुद्ध सोना × 24K का प्रति ग्राम भाव। 24K भाव में आयात शुल्क पहले से शामिल है, इसलिए यह सोने के भाव वाले पेज के संकेतात्मक भाव से मेल खाता है।',
        'कटौती शुद्ध सोने पर ली गई प्रतिशत है, पत्थर, सोल्डर, घिसावट या किसी गैर-सोने धातु के लिए। खरीदार जांच के बाद अपनी कटौती तय करते हैं।',
        'नतीजा एक अनुमान है। खरीदार शुद्धता और वज़न जांचकर अपना ऑफ़र देता है, और वही ऑफ़र आपको मिलता है।',
      ],
      tips: [
        'गहने पर हॉलमार्क देखें: 24K के लिए 999, 22K के लिए 916, 18K के लिए 750 और 14K के लिए 585।',
        'अगर कैरेट पता न हो तो कम कैरेट चुनें, ताकि अनुमान सावधानी वाला रहे, फिर खरीदार से जांच करवाएं।',
      ],
      faqs: [
        { q: 'पुराने सोने का कैरेट कैसे पता करें?', a: 'गहने पर लगी हॉलमार्क की मुहर देखें। 916 का मतलब 22K, 750 का 18K और 585 का 14K है। मुहर न हो तो खरीदार मौके पर शुद्धता जांच सकता है।' },
        { q: 'खरीदार इस मूल्य से कम ऑफ़र क्यों देता है?', a: 'खरीदार शुद्धता जांचता है, पत्थर, सोल्डर और घिसावट पर कटौती करता है और अपना मुनाफ़ा जोड़ता है। इस कैलकुलेटर को मोटा अनुमान समझें, ऑफ़र नहीं।' },
        { q: 'कितनी कटौती डालें?', a: 'सादा सोना हो तो 0 डालें। पत्थर, इनेमल, भारी सोल्डर या दूसरी धातु हो तो उतनी कटौती डालें जितनी खरीदार की उम्मीद हो। कुछ मान डालकर दायरा देख सकते हैं।' },
        { q: 'क्या भाव दिन भर बदलता है?', a: 'संकेतात्मक भाव दिन में एक बार स्पॉट भाव और विनिमय दर से दर्ज होता है। खरीदार का ऑफ़र उस दिन के भाव से बनता है जिस दिन आप बेचते हैं।' },
      ],
      sources: ['संकेतात्मक भाव अंतरराष्ट्रीय स्पॉट भाव (gold-api.com) और ECB विनिमय दर (Frankfurter) से', 'आयात शुल्क CBIC से'],
      related: [{ text: 'सोने का भाव', key: 'gold-rate' }, { text: 'सोने की कीमत कैलकुलेटर', key: 'gold-price' }, { text: 'सोने पर लोन कैलकुलेटर', key: 'gold-loan' }],
    },
  },
  'silver-price': {
    en: {
      title: 'Silver Price Calculator: Silver Cost with Making and GST',
      h1: 'Silver price calculator: cost with making and GST',
      primary: 'silver price calculator',
      secondary: ['silver making charge calculator', 'silver weight price calculator'],
      description: 'Calculate silver cost in grams or kilograms with making charge and 3% GST, from today\'s indicative silver rate. Every value is editable.',
      intro: 'Enter the weight of the silver, the rate per gram, an optional making charge and the GST. The rate starts at today\'s indicative silver rate per gram.',
      method: [
        'Metal value = weight in grams × silver rate per gram. The indicative silver rate is for 999 pure silver.',
        'Making charge is either a percentage of the metal value or a fixed rupee amount per gram. Use the percentage mode for a dealer\'s premium on coins and bars, or the per gram mode for a fixed charge on utensils or ornaments.',
        'GST is 3% on the total, making charge included. The rate is the same as for gold under the CBIC rate schedule.',
        'Silver per kilogram is the per gram rate times 1,000, before any premium or GST.',
      ],
      tips: [
        'Weigh the item in grams on a scale you trust, then enter the weight in g or kg.',
        'For a silver item below 999 purity, reduce the weight by its fine silver share before you enter it.',
      ],
      faqs: [
        { q: 'Is GST on silver 3%?', a: 'Under the CBIC rate schedule, silver articles and jewellery carry 3% GST, the same rate as gold. Check the current schedule if you are registered for GST.' },
        { q: 'Does the silver rate include purity?', a: 'The indicative rate is for 999 pure silver. Lower purity items contain less silver, so reduce the weight to the fine silver content.' },
        { q: 'Why can a dealer quote more than this calculator?', a: 'Dealers add their own margin, the spread between buying and selling, and a premium for coins and bars. Enter that premium as a percentage to see the total you would pay.' },
        { q: 'How often is the silver rate updated?', a: 'The indicative silver rate is recorded once a day from the spot price and the exchange rate, so it is not a live price.' },
      ],
      sources: ['indicative silver rate from the international spot price (gold-api.com) and the ECB exchange rate (Frankfurter)', 'import duty and GST from the CBIC'],
      related: [{ text: 'silver rate today', key: 'silver-rate' }, { text: 'gold price calculator', key: 'gold-price' }, { text: 'tola to gram', key: 'tola-to-gram' }],
    },
    hi: {
      title: 'चांदी की कीमत कैलकुलेटर: मेकिंग और GST के साथ',
      h1: 'चांदी की कीमत कैलकुलेटर: मेकिंग और GST के साथ कुल दाम',
      primary: 'चांदी की कीमत कैलकुलेटर',
      secondary: ['चांदी का मेकिंग चार्ज कैलकुलेटर', 'चांदी के वज़न से दाम'],
      description: 'ग्राम या किलो में चांदी का दाम निकालें, मेकिंग चार्ज और 3% GST के साथ, आज के संकेतात्मक चांदी भाव से। हर अंक बदला जा सकता है।',
      intro: 'चांदी का वज़न, प्रति ग्राम भाव, चाहें तो मेकिंग चार्ज और GST डालें। भाव आज के संकेतात्मक चांदी के प्रति ग्राम भाव से शुरू होता है।',
      method: [
        'धातु का मूल्य = वज़न (ग्राम में) × चांदी का प्रति ग्राम भाव। संकेतात्मक चांदी का भाव 999 शुद्ध चांदी का है।',
        'मेकिंग चार्ज धातु के मूल्य का प्रतिशत हो सकता है या प्रति ग्राम तय रकम। सिक्के और बार पर विक्रेता का प्रीमियम प्रतिशत में डालें। बर्तन या गहने पर तय चार्ज प्रति ग्राम में डालें।',
        'GST कुल रकम पर 3% है, मेकिंग चार्ज समेत। CBIC की दर सूची में यह सोने जैसी ही दर है।',
        'प्रति किलो भाव = प्रति ग्राम भाव × 1,000, किसी प्रीमियम या GST से पहले।',
      ],
      tips: [
        'चीज़ को भरोसेमंद तराज़ू पर ग्राम में तौलें, फिर वज़न ग्राम या किलो में डालें।',
        '999 से कम शुद्धता की चांदी हो तो वज़न घटाकर शुद्ध चांदी का हिस्सा डालें।',
      ],
      faqs: [
        { q: 'क्या चांदी पर GST 3% है?', a: 'CBIC की दर सूची में चांदी के सामान और गहनों पर 3% GST है, जो सोने जैसी दर है। अगर आप GST रजिस्टर्ड हैं तो मौजूदा सूची ज़रूर देखें।' },
        { q: 'क्या इस भाव में शुद्धता शामिल है?', a: 'संकेतात्मक भाव 999 शुद्ध चांदी का है। कम शुद्धता की चीज़ में चांदी कम होती है, इसलिए वज़न को शुद्ध चांदी के हिस्से तक घटाएं।' },
        { q: 'दुकानदार इस कैलकुलेटर से ज़्यादा भाव क्यों बताता है?', a: 'दुकानदार अपना मुनाफ़ा, खरीद-बिक्री का अंतर और सिक्के-बार का प्रीमियम जोड़ते हैं। वह प्रीमियम प्रतिशत में डालें, ताकि कुल रकम दिख सके।' },
        { q: 'चांदी का भाव कितनी बार बदलता है?', a: 'संकेतात्मक चांदी का भाव दिन में एक बार स्पॉट भाव और विनिमय दर से दर्ज होता है। इसलिए यह लाइव भाव नहीं है।' },
      ],
      sources: ['संकेतात्मक चांदी भाव अंतरराष्ट्रीय स्पॉट भाव (gold-api.com) और ECB विनिमय दर (Frankfurter) से', 'आयात शुल्क और GST CBIC से'],
      related: [{ text: 'चांदी का भाव', key: 'silver-rate' }, { text: 'सोने की कीमत कैलकुलेटर', key: 'gold-price' }, { text: 'तोला से ग्राम', key: 'tola-to-gram' }],
    },
  },
  'tola-to-gram': {
    en: {
      title: 'Tola to Gram Converter: Tola, Sovereign, Gram, Ounce',
      h1: 'Tola to gram converter',
      primary: 'tola to gram',
      secondary: ['gram to tola', 'sovereign to gram', 'troy ounce to gram'],
      description: 'Convert tola to gram, sovereign to gram and troy ounce to gram. 1 tola is 11.6638 g, 1 sovereign is 8 g, 1 troy ounce is 31.1035 g.',
      intro: 'Type a value in any unit and see it in grams, tola, sovereign, troy ounce and kilograms. The conversion factors are fixed.',
      method: [
        '1 tola = 11.6638 grams. 1 sovereign = 8 grams. 1 troy ounce = 31.1035 grams.',
        'To convert from tola to grams, multiply by 11.6638. To convert grams to tola, divide by 11.6638.',
        'Gold and silver prices in dollars are quoted per troy ounce, which is why the ounce is included. It is not the 28.35 gram avoirdupois ounce used for food.',
        'Results are shown to four decimal places. A zero value gives zero in every unit, and negative values are not accepted.',
      ],
      tips: [
        'To price a weight, convert it to grams first, then multiply by the per gram rate on the gold rate page.',
        'Sellers may quote in tola, sovereign or grams. Convert the figure to grams before you compare two quotes.',
      ],
      faqs: [
        { q: 'How many grams is 1 tola?', a: '1 tola is 11.6638 grams. It is the traditional unit used for gold in India.' },
        { q: 'Is a sovereign the same as a tola?', a: 'No. A sovereign is 8 grams and a tola is 11.6638 grams, so 1 tola is about 1.46 sovereigns.' },
        { q: 'How many grams is a troy ounce?', a: 'A troy ounce is 31.1035 grams, the unit in which gold and silver spot prices are quoted in dollars.' },
        { q: 'How do I work out the value of a tola?', a: 'Convert the tola to grams with the factor above, then multiply by the per gram rate. The gold rate page shows that rate for each karat.' },
      ],
      sources: ['unit factors: standard tola (11.6638 g), sovereign (8 g) and troy ounce (31.1035 g)'],
      related: [{ text: 'gold rate today', key: 'gold-rate' }, { text: 'silver rate today', key: 'silver-rate' }, { text: 'gold price calculator', key: 'gold-price' }],
    },
    hi: {
      title: 'तोला से ग्राम: तोला, सॉवरेन, ग्राम और औंस बदलें',
      h1: 'तोला से ग्राम कन्वर्टर',
      primary: 'तोला से ग्राम',
      secondary: ['ग्राम से तोला', 'सॉवरेन से ग्राम', 'ट्रॉय औंस से ग्राम'],
      description: 'तोला से ग्राम, सॉवरेन से ग्राम और ट्रॉय औंस से ग्राम बदलें। 1 तोला = 11.6638 ग्राम, 1 सॉवरेन = 8 ग्राम, 1 ट्रॉय औंस = 31.1035 ग्राम।',
      intro: 'कोई भी मान किसी भी इकाई में डालें और उसे ग्राम, तोला, सॉवरेन, ट्रॉय औंस और किलो में देखें। बदलने के अंक तय हैं।',
      method: [
        '1 तोला = 11.6638 ग्राम। 1 सॉवरेन = 8 ग्राम। 1 ट्रॉय औंस = 31.1035 ग्राम।',
        'तोला से ग्राम में बदलने के लिए 11.6638 से गुणा करें। ग्राम से तोला में बदलने के लिए 11.6638 से भाग दें।',
        'डॉलर में सोने और चांदी का भाव ट्रॉय औंस में बोला जाता है, इसलिए औंस भी दिया है। यह खाने वाला 28.35 ग्राम का औंस नहीं है।',
        'नतीजे चार दशमलव तक दिखते हैं। शून्य मान पर हर इकाई में शून्य आता है, और ऋणात्मक मान स्वीकार नहीं होते।',
      ],
      tips: [
        'किसी वज़न का दाम निकालने के लिए पहले उसे ग्राम में बदलें, फिर सोने के भाव वाले पेज का प्रति ग्राम भाव गुणा करें।',
        'विक्रेता तोला, सॉवरेन या ग्राम में भाव बता सकते हैं। दो कोटेशन की तुलना से पहले दोनों को ग्राम में बदलें।',
      ],
      faqs: [
        { q: '1 तोला कितने ग्राम का होता है?', a: '1 तोला 11.6638 ग्राम का होता है। भारत में सोने के लिए यही पारंपरिक इकाई है।' },
        { q: 'क्या सॉवरेन और तोला एक ही हैं?', a: 'नहीं। सॉवरेन 8 ग्राम का होता है और तोला 11.6638 ग्राम का, इसलिए 1 तोला लगभग 1.46 सॉवरेन के बराबर है।' },
        { q: 'एक ट्रॉय औंस कितने ग्राम का होता है?', a: 'एक ट्रॉय औंस 31.1035 ग्राम का होता है। डॉलर में सोने और चांदी का स्पॉट भाव इसी इकाई में बोला जाता है।' },
        { q: 'तोले की कीमत कैसे निकालें?', a: 'ऊपर दिए अंक से तोले को ग्राम में बदलें, फिर प्रति ग्राम भाव से गुणा करें। सोने का भाव वाला पेज हर कैरेट का प्रति ग्राम भाव दिखाता है।' },
      ],
      sources: ['इकाई अंक: मानक तोला (11.6638 ग्राम), सॉवरेन (8 ग्राम) और ट्रॉय औंस (31.1035 ग्राम)'],
      related: [{ text: 'सोने का भाव', key: 'gold-rate' }, { text: 'चांदी का भाव', key: 'silver-rate' }, { text: 'सोने की कीमत कैलकुलेटर', key: 'gold-price' }],
    },
  },
};
