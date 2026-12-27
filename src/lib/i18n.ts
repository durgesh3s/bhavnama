import type { Lang } from '../seo/types';
type Dict = Record<string, { en: string; hi: string }>;
export const UI: Dict = {
  home: { en: 'Home', hi: 'होम' },
  petrol: { en: 'Petrol', hi: 'पेट्रोल' }, diesel: { en: 'Diesel', hi: 'डीज़ल' }, cng: { en: 'CNG', hi: 'सीएनजी' }, lpg: { en: 'LPG', hi: 'एलपीजी' },
  fuel: { en: 'Fuel', hi: 'ईंधन' }, gold: { en: 'Gold', hi: 'सोना' }, silver: { en: 'Silver', hi: 'चांदी' }, ipo: { en: 'IPO', hi: 'आईपीओ' },
  mandi: { en: 'Mandi', hi: 'मंडी' }, holidays: { en: 'Holidays', hi: 'छुट्टियां' }, calculators: { en: 'Calculators', hi: 'कैलकुलेटर' },
  search: { en: 'Search', hi: 'खोजें' }, searchPh: { en: 'Search city, crop, IPO, calculator', hi: 'शहर, फसल, आईपीओ, कैलकुलेटर खोजें' },
  skip: { en: 'Skip to content', hi: 'सीधे सामग्री पर जाएं' },
  lastUpdated: { en: 'Last updated', hi: 'अंतिम अपडेट' }, source: { en: 'Source', hi: 'स्रोत' },
  indicative: { en: 'Indicative rate', hi: 'संकेतात्मक भाव' },
  notAvailable: { en: 'not available', hi: 'उपलब्ध नहीं' },
  perLitre: { en: 'per litre', hi: 'प्रति लीटर' }, perKg: { en: 'per kg', hi: 'प्रति किलो' }, perGram: { en: 'per gram', hi: 'प्रति ग्राम' },
  per10g: { en: 'per 10 grams', hi: 'प्रति 10 ग्राम' }, perQuintal: { en: 'per quintal', hi: 'प्रति क्विंटल' },
  share: { en: 'Share', hi: 'शेयर करें' }, copyLink: { en: 'Copy link', hi: 'लिंक कॉपी करें' }, copied: { en: 'Link copied', hi: 'लिंक कॉपी हो गया' },
  whatsapp: { en: 'WhatsApp', hi: 'व्हाट्सऐप' }, telegram: { en: 'Telegram', hi: 'टेलीग्राम' },
  followWa: { en: 'Follow on WhatsApp', hi: 'व्हाट्सऐप चैनल फॉलो करें' }, followTg: { en: 'Join Telegram', hi: 'टेलीग्राम से जुड़ें' },
  followTitle: { en: 'Get the daily updates on your phone', hi: 'रोज़ के अपडेट सीधे अपने फोन पर पाएं' },
  followBody: { en: 'Follow Bhavnama on WhatsApp or Telegram. Fuel, gold and silver rates, IPO dates and mandi prices are posted there every day, so you do not have to come back and check.', hi: 'भावनामा को व्हाट्सऐप या टेलीग्राम पर फॉलो करें। पेट्रोल-डीज़ल, सोना-चांदी के भाव, आईपीओ की तारीखें और मंडी भाव रोज़ वहीं मिलेंगे, बार-बार साइट खोलने की ज़रूरत नहीं।' },
  followLater: { en: 'Not now', hi: 'अभी नहीं' }, followClose: { en: 'Close', hi: 'बंद करें' },
  faq: { en: 'Frequently asked questions', hi: 'अक्सर पूछे जाने वाले सवाल' },
  related: { en: 'Related pages', hi: 'संबंधित पेज' },
  trust: { en: 'About the data', hi: 'डेटा के बारे में' },
  disclaimerFin: { en: 'Information only, not investment advice. Rates shown are indicative and can differ from what a shop, jeweller or broker quotes.', hi: 'यह केवल जानकारी है, निवेश की सलाह नहीं। यहां दिए भाव संकेतात्मक हैं और दुकान, ज्वेलर या ब्रोकर के भाव से अलग हो सकते हैं।' },
  provisional: { en: 'Provisional list: official notification pending. Dates may change.', hi: 'अनंतिम सूची: आधिकारिक अधिसूचना बाकी है। तारीखें बदल सकती हैं।' },
  previewBanner: { en: 'Preview build: some data here is sample data and is not real. This banner does not appear on the live site.', hi: 'प्रीव्यू बिल्ड: यहां कुछ डेटा नमूना है, असली नहीं। लाइव साइट पर यह बैनर नहीं दिखेगा।' },
  tableOfAll: { en: 'All', hi: 'सभी' },
  filterPh: { en: 'Type to filter', hi: 'फ़िल्टर करने के लिए लिखें' },
  calcLive: { en: "Today's rate, editable", hi: 'आज का भाव, बदल सकते हैं' },
  methodology: { en: 'Method and sources', hi: 'तरीका और स्रोत' },
  aboutSite: { en: 'About', hi: 'हमारे बारे में' }, contact: { en: 'Contact', hi: 'संपर्क' }, privacy: { en: 'Privacy Policy', hi: 'प्राइवेसी पॉलिसी' }, terms: { en: 'Terms', hi: 'नियम व शर्तें' },
  disclaimerPage: { en: 'Disclaimer', hi: 'अस्वीकरण' }, editorial: { en: 'Editorial policy', hi: 'संपादकीय नीति' }, dataSources: { en: 'Data sources', hi: 'डेटा स्रोत' }, corrections: { en: 'Corrections', hi: 'सुधार' },
  sitemap: { en: 'Sitemap', hi: 'साइटमैप' }, widgets: { en: 'Widgets', hi: 'विजेट' },
  footerTag: { en: 'Fuel, gold, IPO, mandi and holiday figures for India, each with its date and source.', hi: 'भारत के रोज़ के भाव और तारीखें: ईंधन, सोना, आईपीओ, मंडी और छुट्टियां।' },
  unitPerLitre: { en: '₹/L', hi: '₹/लीटर' },
};
export const t = (lang: Lang, key: string): string => UI[key]?.[lang] ?? UI[key]?.en ?? key;
/** Prefix a path for a language. '/x/' -> '/hi/x/' for hi. */
export const lp = (lang: Lang, path: string) => (lang === 'hi' ? '/hi' + (path === '/' ? '/' : path) : path);
export const stripLang = (path: string) => path.replace(/^\/hi(?=\/)/, '') || '/';
