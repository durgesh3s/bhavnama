/** Fuel names, queries and units in both languages. One place, so titles, H1s, links and prose agree. */
import type { FuelKey } from './data';

export interface FuelMeta {
  en: string; hi: string;               // display names
  cityHi: string;                       // used in "{city} में {cityHi} का भाव"
  hubEn: string; hubEnSecondary: string; // hub primary + secondary (English)
  hubHi: string; hubHiSecondary: string; // hub primary + secondary (Devanagari)
  unitEn: string; unitHi: string;        // "per litre" / "प्रति लीटर"
  shortEn: string; shortHi: string;      // "/L" / "/kg" / "/cylinder"
  usageQty: number; usageEn: string; usageHi: string; // sentence about a typical monthly fill
  mileageEn: string; mileageHi: string;  // "km/l" / "km/kg"
  lineEn: string; lineHi: string;        // "petrol" line in hub intros
}

export const FUEL: Record<FuelKey, FuelMeta> = {
  petrol: {
    en: 'Petrol', hi: 'पेट्रोल', cityHi: 'पेट्रोल',
    hubEn: 'petrol price today', hubEnSecondary: 'petrol price in india',
    hubHi: 'आज पेट्रोल का भाव', hubHiSecondary: 'भारत में पेट्रोल का भाव',
    unitEn: 'per litre', unitHi: 'प्रति लीटर', shortEn: '/L', shortHi: '/लीटर',
    usageQty: 30, usageEn: 'litres', usageHi: 'लीटर', mileageEn: 'km/l', mileageHi: 'किमी/लीटर',
    lineEn: 'petrol', lineHi: 'पेट्रोल',
  },
  diesel: {
    en: 'Diesel', hi: 'डीज़ल', cityHi: 'डीज़ल',
    hubEn: 'diesel price today', hubEnSecondary: 'diesel price in india',
    hubHi: 'आज डीज़ल का भाव', hubHiSecondary: 'भारत में डीज़ल का भाव',
    unitEn: 'per litre', unitHi: 'प्रति लीटर', shortEn: '/L', shortHi: '/लीटर',
    usageQty: 30, usageEn: 'litres', usageHi: 'लीटर', mileageEn: 'km/l', mileageHi: 'किमी/लीटर',
    lineEn: 'diesel', lineHi: 'डीज़ल',
  },
  cng: {
    en: 'CNG', hi: 'सीएनजी', cityHi: 'सीएनजी',
    hubEn: 'cng price today', hubEnSecondary: 'cng price in india',
    hubHi: 'आज सीएनजी का भाव', hubHiSecondary: 'भारत में सीएनजी का भाव',
    unitEn: 'per kg', unitHi: 'प्रति किलो', shortEn: '/kg', shortHi: '/किलो',
    usageQty: 30, usageEn: 'kg', usageHi: 'किलो', mileageEn: 'km/kg', mileageHi: 'किमी/किलो',
    lineEn: 'CNG', lineHi: 'सीएनजी',
  },
  lpg: {
    en: 'LPG', hi: 'एलपीजी सिलेंडर', cityHi: 'एलपीजी सिलेंडर',
    hubEn: 'lpg price today', hubEnSecondary: 'lpg cylinder price in india',
    hubHi: 'आज एलपीजी सिलेंडर का भाव', hubHiSecondary: 'भारत में एलपीजी सिलेंडर का भाव',
    unitEn: 'per 14.2 kg cylinder', unitHi: 'प्रति 14.2 किलो सिलेंडर', shortEn: '/cylinder', shortHi: '/सिलेंडर',
    usageQty: 1, usageEn: 'cylinder', usageHi: 'सिलेंडर', mileageEn: '', mileageHi: '',
    lineEn: 'LPG cylinder', lineHi: 'एलपीजी सिलेंडर',
  },
};

/** Primary query of a city page: "petrol price in lucknow" / "लखनऊ में पेट्रोल का भाव". */
export function cityPrimary(f: FuelKey, cityName: string, cityHi: string, lang: 'en' | 'hi'): string {
  return lang === 'en' ? `${FUEL[f].en.toLowerCase()} price in ${cityName.toLowerCase()}` : `${cityHi} में ${FUEL[f].cityHi} का भाव`;
}
export const CALC = {
  fuelCost: { slug: 'fuel-cost-calculator', en: 'fuel trip cost calculator', hi: 'ईंधन खर्च कैलकुलेटर' },
  vehicles: { slug: 'petrol-vs-cng-vs-ev-calculator', en: 'petrol vs cng vs ev calculator', hi: 'पेट्रोल बनाम सीएनजी बनाम ईवी कैलकुलेटर' },
  mileage: { slug: 'mileage-calculator', en: 'mileage calculator', hi: 'माइलेज कैलकुलेटर' },
} as const;

/** Fuel-specific fact paragraphs. Three sets per fuel and language; each page picks one by hash.
 *  These keep same-city pages for different fuels from being near copies. */
export const FACTS: Record<FuelKey, { en: string[][]; hi: string[][] }> = {
  petrol: {
    en: [
      ['Petrol is sold by the litre at retail outlets, and the price you see already carries central excise, state VAT and dealer margin.', 'Because most cars in the country run on petrol, a small change in the rate touches a large share of daily travel costs.'],
      ['Oil companies revise petrol prices rather than following a fixed daily formula, so a figure can stay the same for weeks.', 'Pump prices can still differ a little from this figure because of local levies and rounding at the outlet.'],
      ['A litre is the unit most drivers use to compare costs, which is why petrol is the default in our calculators.', 'Check the board at the pump before you fill, since the board price is the one your bill will use.'],
    ],
    hi: [
      ['पेट्रोल पंप पर लीटर के हिसाब से बिकता है, और यहां दिया भाव केंद्रीय उत्पाद शुल्क, राज्य के वैट और डीलर के हिस्से के साथ आता है।', 'देश की ज़्यादातर कारें पेट्रोल पर चलती हैं, इसलिए इसके छोटे बदलाव का असर भी रोज़ के आने-जाने के खर्च पर पड़ता है।'],
      ['पेट्रोल का भाव तेल कंपनियां बदलती हैं, किसी रोज़ के तय फॉर्मूले से नहीं, इसलिए कई हफ़्तों तक एक ही भाव रह सकता है।', 'स्थानीय शुल्क और पंप पर गोलाई की वजह से भाव यहां के आंकड़े से थोड़ा अलग हो सकता है।'],
      ['ज़्यादातर ड्राइवर खर्च लीटर के हिसाब से ही समझते हैं, इसलिए हमारे कैलकुलेटर भी लीटर से शुरू होते हैं।', 'भरवाने से पहले पंप का बोर्ड ज़रूर देखें, क्योंकि बिल उसी भाव से बनेगा।'],
    ],
  },
  diesel: {
    en: [
      ['Diesel is sold by the litre like petrol, but most trucks, buses and many larger cars and SUVs run on it.', 'Freight and farm costs therefore follow diesel prices closely, and a change at the pump often shows up in the price of goods.'],
      ['Diesel carries its own excise and VAT rates, so its price does not always move in step with petrol.', 'When the gap between the two changes, a city can show a wider or narrower difference from its petrol figure.'],
      ['A diesel engine of similar size usually gives more km per litre than a petrol one, so compare cost per km rather than price per litre.', 'The mileage calculator on this site works that out from your own fill-ups.'],
    ],
    hi: [
      ['डीज़ल भी लीटर में बिकता है, पर ज़्यादातर ट्रक, बस और कई बड़ी गाड़ियां इसी पर चलती हैं।', 'इसलिए माल ढुलाई और खेती की लागत पर डीज़ल के भाव का सीधा असर पड़ता है।'],
      ['डीज़ल पर उत्पाद शुल्क और वैट की दरें पेट्रोल से अलग हैं, इसलिए दोनों के भाव हमेशा साथ नहीं चलते।', 'जब यह फ़र्क बदलता है, तो किसी शहर में पेट्रोल के मुकाबले डीज़ल का अंतर भी बदल जाता है।'],
      ['उसी आकार का डीज़ल इंजन आम तौर पर पेट्रोल इंजन से ज़्यादा किमी प्रति लीटर देता है।', 'इसलिए सिर्फ़ भाव नहीं, प्रति किमी खर्च देखें। माइलेज कैलकुलेटर यही हिसाब आपकी भरवाई से निकालता है।'],
    ],
  },
  cng: {
    en: [
      ['CNG is sold by the kilogram, and each city gas distributor sets its price within the rules, so the figure varies from city to city.', 'Many autos, taxis and buses run on CNG, which is why it is quoted per kilogram rather than per litre.'],
      ['In most cars a kilogram of CNG goes further than a litre of petrol, so the two prices cannot be compared without mileage.', 'For an honest comparison, enter the mileage in km per kg in the calculators.'],
      ['In many cities CNG prices change less often than petrol, but a distributor can still revise them without a large notice.', 'Check the date shown on this page and the board at the station before a long trip.'],
    ],
    hi: [
      ['सीएनजी किलो के हिसाब से बिकती है, और हर शहर की गैस वितरण कंपनी नियमों के भीतर अपना भाव तय करती है, इसलिए भाव शहर-शहर अलग है।', 'ऑटो, टैक्सी और कई बसें सीएनजी पर चलती हैं, इसलिए इसका भाव किलो में लिखा जाता है।'],
      ['ज़्यादातर गाड़ियों में एक किलो सीएनजी से पेट्रोल के एक लीटर से ज़्यादा दूरी मिलती है, इसलिए दोनों के भाव सीधे नहीं मिलाए जा सकते।', 'सही तुलना के लिए कैलकुलेटर में माइलेज किमी प्रति किलो लिखें।'],
      ['कई शहरों में सीएनजी का भाव पेट्रोल से कम बार बदलता है, पर वितरक बड़ी सूचना के बिना भी बदल सकता है।', 'लंबी यात्रा से पहले इस पेज की तारीख और स्टेशन का बोर्ड दोनों देखें।'],
    ],
  },
  lpg: {
    en: [
      ['A household LPG price is quoted per 14.2 kg cylinder, not per litre, so the figure here is the price of one full cylinder.', 'Delivery charges and tax can be added on the bill depending on the distributor.'],
      ['The 19 kg commercial cylinders used by restaurants and shops are priced separately, and we show that figure only where we have it.', 'A missing commercial figure means we do not hold it, not that the cylinder is free.'],
      ['Most households buy one cylinder every month or two, so the cylinder price matters more than the price per kilogram.', 'Keep the bill, because the price printed on it is the one that counts.'],
    ],
    hi: [
      ['घरेलू एलपीजी की कीमत 14.2 किलो के एक सिलेंडर पर लिखी जाती है, लीटर पर नहीं, इसलिए यहां का आंकड़ा एक पूरे सिलेंडर का भाव है।', 'डिलीवरी शुल्क और कर वितरक और बिल के हिसाब से जुड़ सकते हैं।'],
      ['होटल और दुकानों में चलने वाले 19 किलो के व्यावसायिक सिलेंडर का भाव अलग है, और वह हम वहीं दिखाते हैं जहां हमारे पास है।', 'व्यावसायिक भाव न दिखे तो इसका मतलब है कि हमारे पास नहीं है, मुफ़्त नहीं।'],
      ['घर में आम तौर पर महीने या दो महीने में एक सिलेंडर लगता है, इसलिए सिलेंडर का भाव किलो के भाव से ज़्यादा मायने रखता है।', 'बिल संभालकर रखें, क्योंकि उस पर छपा भाव ही असली है।'],
    ],
  },
};
