/** Calculator page copy and entry fields. Worked examples are computed from today's data with the same logic the island uses. */
import type { FaqItem, Lang } from '../../../seo/types';
import { lp } from '../../../lib/i18n';
import { num } from '../../../lib/format';
import { cityBySlug, fuelData } from '../data';
import { fuelTripCost, compareVehicles, mileage } from './fuel.logic';
import { CALC } from '../meta';

export type CalcKind = 'fuel-cost' | 'vehicles' | 'mileage';
const money = (n: number, d = 2) => `₹${num(n, d)}`;

export interface CalcModel {
  kind: CalcKind; url: string; primary: string; secondary: string[]; alternate: string;
  title: string; h1: string; description: string; intro: string; example: string; method: string;
  faqs: FaqItem[]; sources: { name: string; href?: string }[]; related: { text: string; href: string }[]; updated: string;
}

function refCity() {
  return cityBySlug('lucknow') ?? fuelData().cities.find((c) => c.petrol != null) ?? fuelData().cities[0];
}
const P = (xs: string[]) => xs.map((x) => `<p>${x}</p>`).join('');

export function calcModel(kind: CalcKind, lang: Lang): CalcModel {
  const en = lang === 'en';
  const url = lp(lang, `/${kind === 'fuel-cost' ? CALC.fuelCost.slug : kind === 'vehicles' ? CALC.vehicles.slug : CALC.mileage.slug}/`);
  const alternate = lp(en ? 'hi' : 'en', url.replace(/^\/hi/, ''));
  const city = refCity();
  const pPrice = city.petrol ?? 100;
  const cngPrice = city.cng ?? 100;
  const updated = fuelData().updatedAt;
  const related = [
    { text: en ? 'Petrol price today in India' : 'आज पेट्रोल का भाव', href: lp(lang, '/petrol-price/') },
    { text: en ? 'Diesel price today in India' : 'आज डीज़ल का भाव', href: lp(lang, '/diesel-price/') },
    { text: en ? 'CNG price today in India' : 'आज सीएनजी का भाव', href: lp(lang, '/cng-price/') },
    { text: en ? 'Petrol price in Lucknow' : 'लखनऊ में पेट्रोल का भाव', href: lp(lang, `/petrol-price/${city.slug}/`) },
  ];
  const sources = [{ name: 'goodreturns.in city fuel rates', href: 'https://www.goodreturns.in/petrol-price.html' }, { name: en ? 'Data sources' : 'डेटा स्रोत', href: lp(lang, '/data-sources/') }];

  if (kind === 'fuel-cost') {
    const r = fuelTripCost({ distanceKm: 120, trip: 'return', mileage: 15, price: pPrice, people: 4 });
    const v = r.ok ? r.value : { totalKm: 0, fuelUnits: 0, cost: 0, perPerson: 0 };
    const primary = en ? CALC.fuelCost.en : CALC.fuelCost.hi;
    return {
      kind, url, primary, secondary: en ? ['trip fuel cost calculator'] : [], alternate,
      title: en ? 'Fuel Trip Cost Calculator India: Petrol, Diesel, CNG' : 'ईंधन खर्च कैलकुलेटर: यात्रा का पेट्रोल, डीज़ल, सीएनजी खर्च',
      h1: en ? 'Fuel trip cost calculator' : 'ईंधन खर्च कैलकुलेटर: यात्रा का खर्च',
      description: en ? 'Estimate the petrol, diesel or CNG cost of a trip and split it per person. City prices are prefilled and editable.' : 'यात्रा में पेट्रोल, डीज़ल या सीएनजी का खर्च निकालें और हर व्यक्ति का हिस्सा देखें। शहर का भाव पहले से भरा है, बदल सकते हैं।',
      intro: en ? 'Enter the distance, how you travel, your vehicle mileage and how many people share the cost. The fuel price is prefilled from our city list and can be changed.' : 'दूरी, यात्रा का तरीका, गाड़ी का माइलेज और कितने लोग खर्च बांटेंगे, यह लिखें। ईंधन का भाव हमारी शहर सूची से पहले से भरा है, जिसे बदला जा सकता है।',
      example: P(en ? [
        `Take ${city.name}, where petrol is ${money(pPrice)} a litre. A 120 km trip, return, makes 240 km. At 15 km per litre the car needs ${num(v.fuelUnits, 2)} litres, so the fuel costs ${money(v.cost)}. Four people sharing it pay ${money(v.perPerson)} each.`,
        `Change the trip to one way and the cost is halved. Change the mileage to 12 km per litre for a heavier car and the fuel need rises by a quarter.`,
      ] : [
        `${city.nameHi} में पेट्रोल ${money(pPrice)} प्रति लीटर है। 120 किमी का आना-जाना कुल 240 किमी हुआ। 15 किमी प्रति लीटर पर गाड़ी को ${num(v.fuelUnits, 2)} लीटर चाहिए, यानी ईंधन का खर्च ${money(v.cost)}। चार लोग बांटें तो हर एक का हिस्सा ${money(v.perPerson)} होगा।`,
        `यात्रा एक तरफ़ा कर दें तो खर्च आधा हो जाएगा। भारी गाड़ी का माइलेज 12 किमी प्रति लीटर लिखें तो ईंधन की ज़रूरत करीब एक-चौथाई बढ़ जाएगी।`,
      ]),
      method: P(en ? [
        'The calculator first finds the total distance. A return trip doubles the one-way distance. It then divides that distance by your mileage to get the fuel needed, in litres for petrol and diesel or kilograms for CNG.',
        'The fuel needed is multiplied by the price per unit to get the trip cost. Dividing by the number of people gives the share for each person. Prices are indicative, and tolls, parking and wear are not included.',
      ] : [
        'कैलकुलेटर पहले कुल दूरी निकालता है। आना-जाना हो तो एक तरफ़ा दूरी को दोगुना किया जाता है। फिर उस दूरी को माइलेज से भाग देकर ईंधन की मात्रा निकलती है: पेट्रोल व डीज़ल में लीटर, सीएनजी में किलो।',
        'ईंधन की मात्रा को भाव से गुणा करने पर यात्रा का खर्च आता है, और उसे लोगों की संख्या से भाग देने पर हर व्यक्ति का हिस्सा। भाव संकेतात्मक हैं, और टोल, पार्किंग या गाड़ी की घिसावट इसमें शामिल नहीं है।',
      ]),
      faqs: en ? [
        { q: 'Where does the fuel price come from?', a: `The prefilled price is the figure we hold for the city you pick, from the source listed below. If a city has no figure, the field is empty and you type the price yourself.` },
        { q: 'What mileage should I enter?', a: 'Use your own vehicle figure from the owner manual or your fuel log: total km divided by litres filled. The 15 km per litre in the example is only a sample value.' },
        { q: 'Does the calculator include tolls and parking?', a: 'No. It covers fuel only. Add tolls, parking and any other trip costs to the result yourself.' },
        { q: 'Can I use it for CNG?', a: 'Yes. Pick CNG and enter the mileage in km per kg. The price and result are then shown per kilogram.' },
      ] : [
        { q: 'ईंधन का भाव कहां से आता है?', a: 'भरा हुआ भाव हमारे उस शहर का आंकड़ा है जो आपने चुना है, और स्रोत नीचे दिया है। अगर शहर का आंकड़ा नहीं है तो खाना खाली होगा और भाव आप खुद लिख सकते हैं।' },
        { q: 'कौन सा माइलेज लिखें?', a: 'अपनी गाड़ी का आंकड़ा लिखें, जो ओनर मैनुअल या आपके ईंधन रिकॉर्ड से मिलेगा: कुल किमी को भरे हुए लीटर से भाग दें। उदाहरण का 15 किमी प्रति लीटर सिर्फ़ नमूना है।' },
        { q: 'क्या टोल और पार्किंग इसमें हैं?', a: 'नहीं। यह सिर्फ़ ईंधन का खर्च है। टोल, पार्किंग और बाकी खर्च आप अलग से जोड़ें।' },
        { q: 'क्या सीएनजी के लिए भी चलेगा?', a: 'हां। सीएनजी चुनें और माइलेज किमी प्रति किलो लिखें। भाव और नतीजा प्रति किलो दिखेगा।' },
      ],
      sources, related, updated,
    };
  }

  if (kind === 'vehicles') {
    const r = compareVehicles({ monthlyKm: 1000, petrolKmPerL: 15, petrolPrice: pPrice, cngKmPerKg: 20, cngPrice: cngPrice, evKmPerKwh: 6, tariff: 8, cngExtra: 60000, evExtra: 500000 });
    const v = r.ok ? r.value : { petrolMonthly: 0, cngMonthly: 0, evMonthly: 0, cngPaybackMonths: null, evPaybackMonths: null, cheapest: 'petrol' as const };
    const primary = en ? CALC.vehicles.en : CALC.vehicles.hi;
    const pb = (m: number | null) => (m == null ? (en ? 'no payback, running cost is not lower' : 'वसूली नहीं, चलने का खर्च कम नहीं') : `${num(m, 1)} ${en ? 'months' : 'महीने'}`);
    return {
      kind, url, primary, secondary: [], alternate,
      title: en ? 'Petrol vs CNG vs EV Calculator: Monthly Cost and Payback' : 'पेट्रोल बनाम सीएनजी बनाम ईवी कैलकुलेटर: महीने का खर्च',
      h1: en ? 'Petrol vs CNG vs EV calculator' : 'पेट्रोल बनाम सीएनजी बनाम ईवी कैलकुलेटर',
      description: en ? 'Compare monthly running cost of petrol, CNG and EV, and see how many months the extra purchase cost takes to pay back.' : 'पेट्रोल, सीएनजी और ईवी का महीने का चलने का खर्च देखें, और जानें कि अतिरिक्त खरीद खर्च कितने महीनों में वसूल होगा।',
      intro: en ? 'Compare what each type of car costs to run each month, using prefilled city prices, your mileage and your electricity tariff. Payback shows how long the extra purchase cost takes to recover.' : 'शहर के भाव पहले से भरे हैं। अपना माइलेज और बिजली दर लिखें और देखें कि पेट्रोल, सीएनजी और ईवी में महीने का खर्च कितना है। वसूली बताती है कि अतिरिक्त खर्च कितने महीनों में निकलेगा।',
      example: P(en ? [
        `For 1,000 km a month, a petrol car at 15 km per litre and ${money(pPrice)} a litre costs ${money(v.petrolMonthly, 0)}. A CNG car at 20 km per kg and ${money(cngPrice)} per kg costs ${money(v.cngMonthly, 0)}. An EV at 6 km per kWh and ₹8 per unit costs ${money(v.evMonthly, 0)}.`,
        `If the CNG kit costs ₹60,000 extra, the payback against petrol is ${pb(v.cngPaybackMonths)}. A ₹5,00,000 EV premium pays back in ${pb(v.evPaybackMonths)} at these numbers. Change any input to see your own case.`,
      ] : [
        `महीने के 1,000 किमी पर, 15 किमी प्रति लीटर और ${money(pPrice)} प्रति लीटर वाली पेट्रोल गाड़ी का खर्च ${money(v.petrolMonthly, 0)} है। 20 किमी प्रति किलो और ${money(cngPrice)} प्रति किलो वाली सीएनजी गाड़ी का ${money(v.cngMonthly, 0)}। 6 किमी प्रति kWh और ₹8 प्रति यूनिट पर ईवी का ${money(v.evMonthly, 0)} है।`,
        `सीएनजी किट का अतिरिक्त खर्च ₹60,000 हो तो पेट्रोल के मुकाबले वसूली ${pb(v.cngPaybackMonths)} में होगी। ₹5,00,000 का ईवी अतिरिक्त खर्च इन आंकड़ों पर ${pb(v.evPaybackMonths)} में निकलेगा। अपने आंकड़े लिखकर अपना हिसाब देखें।`,
      ]),
      method: P(en ? [
        'Monthly cost is the monthly distance divided by the mileage, multiplied by the price per unit. For EV the unit is one kWh of electricity at your tariff.',
        'Payback is the extra purchase cost divided by the monthly saving against petrol. If the car is not cheaper to run than petrol, the calculator shows no payback. Maintenance, insurance, depreciation and subsidies are not included.',
      ] : [
        'महीने का खर्च = महीने की दूरी ÷ माइलेज × भाव प्रति यूनिट। ईवी के लिए यूनिट एक kWh बिजली है, जो आपकी बिजली दर पर गिनी जाती है।',
        'वसूली = अतिरिक्त खरीद खर्च ÷ पेट्रोल के मुकाबले मासिक बचत। अगर गाड़ी पेट्रोल से सस्ती नहीं चलती तो वसूली नहीं दिखेगी। सर्विस, बीमा, मूल्यह्रास और सब्सिडी इसमें शामिल नहीं हैं।',
      ]),
      faqs: en ? [
        { q: 'Are the example prices and mileage real?', a: `The city prices are from our list for ${city.name}. The mileage, tariff and extra costs are example values, so replace them with your own numbers.` },
        { q: 'What electricity tariff should I use?', a: 'Use the per-unit rate on your electricity bill, including fixed charges spread over your monthly units if you want an exact figure.' },
        { q: 'Why does payback show a dash or no payback?', a: 'Payback needs a monthly saving. If the chosen vehicle costs the same or more to run than petrol at your inputs, there is nothing to recover.' },
        { q: 'Does this cover maintenance?', a: 'No. It compares fuel or electricity only. Service, insurance and resale are outside this calculator.' },
      ] : [
        { q: 'क्या उदाहरण के भाव और माइलेज असली हैं?', a: `शहर के भाव हमारी सूची से हैं, ${city.nameHi} के लिए। माइलेज, बिजली दर और अतिरिक्त खर्च नमूना हैं, इसलिए अपने आंकड़े लिखें।` },
        { q: 'कौन सी बिजली दर लिखें?', a: 'बिजली के बिल पर लिखी प्रति यूनिट दर लें। सटीक हिसाब चाहिए तो फिक्स चार्ज को महीने की यूनिट में बांटकर जोड़ सकते हैं।' },
        { q: 'वसूली में डैश या "वसूली नहीं" क्यों आता है?', a: 'वसूली के लिए महीने की बचत चाहिए। अगर चुनी गाड़ी आपके आंकड़ों पर पेट्रोल जितनी या उससे महंगी चलती है, तो वसूली नहीं होती।' },
        { q: 'क्या इसमें सर्विस का खर्च है?', a: 'नहीं। यह सिर्फ़ ईंधन या बिजली का खर्च देखता है। सर्विस, बीमा और दोबारा बेचने का भाव इसमें नहीं है।' },
      ],
      sources, related, updated,
    };
  }

  // mileage
  const r = mileage({ km: 400, fuelQty: 25, price: pPrice });
  const v = r.ok ? r.value : { perUnit: 0, costPerKm: 0, cost: 0 };
  const primary = en ? CALC.mileage.en : CALC.mileage.hi;
  return {
    kind, url, primary, secondary: [], alternate,
    title: en ? 'Mileage Calculator: km per Litre and Cost per km' : 'माइलेज कैलकुलेटर: किमी प्रति लीटर और प्रति किमी खर्च',
    h1: en ? 'Mileage calculator: km per litre and cost per km' : 'माइलेज कैलकुलेटर',
    description: en ? 'Work out your car mileage from one tank: km per litre or per kg, and the cost per km. Price prefilled from your city.' : 'एक टंकी से अपनी गाड़ी का माइलेज निकालें: किमी प्रति लीटर या प्रति किलो, और प्रति किमी खर्च। भाव शहर से पहले से भरा है।',
    intro: en ? 'Enter the km you drove since the last fill, the litres or kilograms you put in, and the price. The mileage and cost per km come out at once.' : 'पिछली बार भरवाने के बाद चलाए गए किमी, भरे गए लीटर या किलो, और भाव लिखें। माइलेज और प्रति किमी खर्च तुरंत दिख जाएगा।',
    example: P(en ? [
      `Say you drove 400 km and filled 25 litres of petrol at ${money(pPrice)} a litre in ${city.name}. The fill cost ${money(v.cost)}, the car did ${num(v.perUnit, 2)} km per litre, and each km cost ${money(v.costPerKm)}.`,
      'Use the same method for diesel, and for CNG enter kilograms and the price per kilogram. A tank read over several fills is more reliable than one fill.',
      'Keep a short log of the date, odometer reading and amount paid. After three or four fills the average shows your real mileage with much less noise from traffic.',
    ] : [
      `मान लें आपने 400 किमी चलाए और ${city.nameHi} में ${money(pPrice)} प्रति लीटर पर 25 लीटर पेट्रोल भरवाया। भरवाने का खर्च ${money(v.cost)} हुआ, गाड़ी ने ${num(v.perUnit, 2)} किमी प्रति लीटर दिया, और हर किमी का खर्च ${money(v.costPerKm)} बैठा।`,
      'डीज़ल के लिए यही तरीका है। सीएनजी के लिए किलो और प्रति किलो भाव लिखें। एक भरवाने से बेहतर है कई बार के औसत का हिसाब।',
      'हर भरवाई की तारीख, ओडोमीटर का आंकड़ा और दिया गया भुगतान एक छोटी डायरी में लिखें। तीन-चार भरवाई के बाद औसत आपका असली माइलेज दिखाएगा, जिसमें ट्रैफिक का असर कम होगा।',
    ]),
    method: P(en ? [
      'Mileage is the distance divided by the quantity of fuel filled. Cost per km is the amount paid divided by the distance.',
      'For the most accurate reading, fill the tank to the top each time and reset the odometer at that fill. One tank can be off because of traffic, load and tyre pressure.',
    ] : [
      'माइलेज = चली गई दूरी ÷ भरा गया ईंधन। प्रति किमी खर्च = कुल भुगतान ÷ दूरी।',
      'सबसे सही आंकड़े के लिए हर बार टंकी पूरी भरवाएं और उसी समय ओडोमीटर का हिसाब रखें। एक टंकी ट्रैफिक, लोड और टायर के दबाव से कम या ज़्यादा हो सकती है।',
    ]),
    faqs: en ? [
      { q: 'How do I measure mileage correctly?', a: 'Fill to the top, note the odometer, drive normally, and fill to the top again. Divide the km by the litres from the second fill.' },
      { q: 'Why is my mileage lower than the brand claim?', a: 'Brand figures come from test cycles. City traffic, AC, load and speed usually lower the real figure.' },
      { q: 'Can I use it for CNG?', a: 'Yes. Pick CNG and enter the kilograms filled. The result is km per kg.' },
      { q: 'Is the price shown the official rate?', a: 'The prefilled price is the indicative figure we hold for your city. Use the price on your receipt if it differs.' },
    ] : [
      { q: 'माइलेज सही कैसे नापें?', a: 'टंकी पूरी भरवाएं, ओडोमीटर नोट करें, सामान्य तरीके से चलाएं और फिर पूरी टंकी भरवाएं। दूसरी भरवाई के लीटर से किमी को भाग दें।' },
      { q: 'कंपनी के बताए माइलेज से मेरा माइलेज कम क्यों है?', a: 'कंपनी का आंकड़ा टेस्ट चक्र से आता है। शहर का ट्रैफिक, एसी, लोड और रफ़्तार असली माइलेज घटा देते हैं।' },
      { q: 'क्या सीएनजी के लिए चलेगा?', a: 'हां। सीएनजी चुनें और भरे गए किलो लिखें। नतीजा किमी प्रति किलो होगा।' },
      { q: 'क्या दिखाया गया भाव सरकारी है?', a: 'भरा हुआ भाव हमारे शहर का संकेतात्मक आंकड़ा है। अगर आपकी रसीद में अलग है तो रसीद का भाव लिखें।' },
    ],
    sources, related, updated,
  };
}
