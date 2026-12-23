/** UI labels for the fuel calculator islands (English and Hindi). */
export type Lang = 'en' | 'hi';
export const L = {
  en: {
    city: 'City', fuel: 'Fuel', petrol: 'Petrol', diesel: 'Diesel', cng: 'CNG', price: 'Price', priceHint: "today's rate, editable",
    noPrice: 'not available for this city, type a price', distance: 'Distance', distanceUnit: 'km', trip: 'Trip', oneWay: 'One way', ret: 'Return',
    mileage: 'Mileage', people: 'People sharing', peopleUnit: 'people', exampleHint: 'example, check your vehicle',
    totalKm: 'Total distance', fuelNeed: 'Fuel needed', cost: 'Trip cost', perPerson: 'Cost per person',
    err: { empty: 'Enter a number in this field.', range: 'This value is outside the range we can calculate.' },
    fields: { distance: 'distance', mileage: 'mileage', price: 'price', people: 'number of people', monthlyKm: 'monthly km', petrolKmPerL: 'petrol mileage', petrolPrice: 'petrol price', cngKmPerKg: 'CNG mileage', cngPrice: 'CNG price', evKmPerKwh: 'EV km per kWh', tariff: 'electricity tariff', cngExtra: 'CNG extra cost', evExtra: 'EV extra cost', fuelQty: 'fuel filled', km: 'km driven' },
    monthlyKm: 'Km per month', petrolMileage: 'Petrol mileage', petrolPrice: 'Petrol price', cngMileage: 'CNG mileage', cngPrice: 'CNG price',
    evMileage: 'EV km per kWh', tariff: 'Electricity (₹ per kWh)', cngExtra: 'Extra cost of CNG kit or car', evExtra: 'Extra cost of EV over petrol car',
    petrolMonthly: 'Petrol per month', cngMonthly: 'CNG per month', evMonthly: 'EV per month', cheapest: 'Lowest running cost',
    cngPayback: 'CNG payback', evPayback: 'EV payback', months: 'months', noPayback: 'no saving, so no payback',
    km: 'Km driven', fuelQty: 'Fuel filled', priceNow: 'Price per unit', kmPerUnit: 'Km per litre', kmPerKg: 'Km per kg', costPerKm: 'Cost per km', tankCost: 'Amount paid',
    unitL: 'litres', unitKg: 'kg', sample: 'example, edit as needed',
    cheapestName: { petrol: 'Petrol', cng: 'CNG', ev: 'EV' },
  },
  hi: {
    city: 'शहर', fuel: 'ईंधन', petrol: 'पेट्रोल', diesel: 'डीज़ल', cng: 'सीएनजी', price: 'भाव', priceHint: 'आज का भाव, बदल सकते हैं',
    noPrice: 'इस शहर का भाव उपलब्ध नहीं, भाव खुद लिखें', distance: 'दूरी', distanceUnit: 'किमी', trip: 'यात्रा', oneWay: 'एक तरफ़ा', ret: 'आना-जाना',
    mileage: 'माइलेज', people: 'कितने लोग बांटेंगे', peopleUnit: 'लोग', exampleHint: 'उदाहरण, अपनी गाड़ी का आंकड़ा लिखें',
    totalKm: 'कुल दूरी', fuelNeed: 'कितना ईंधन लगेगा', cost: 'यात्रा का खर्च', perPerson: 'प्रति व्यक्ति खर्च',
    err: { empty: 'इस खाने में संख्या लिखें।', range: 'यह संख्या हमारी गणना की सीमा से बाहर है।' },
    fields: { distance: 'दूरी', mileage: 'माइलेज', price: 'भाव', people: 'लोगों की संख्या', monthlyKm: 'महीने के किमी', petrolKmPerL: 'पेट्रोल माइलेज', petrolPrice: 'पेट्रोल भाव', cngKmPerKg: 'सीएनजी माइलेज', cngPrice: 'सीएनजी भाव', evKmPerKwh: 'ईवी किमी प्रति यूनिट', tariff: 'बिजली दर', cngExtra: 'सीएनजी का अतिरिक्त खर्च', evExtra: 'ईवी का अतिरिक्त खर्च', fuelQty: 'भरा गया ईंधन', km: 'चलाए गए किमी' },
    monthlyKm: 'महीने में किमी', petrolMileage: 'पेट्रोल माइलेज (किमी/लीटर)', petrolPrice: 'पेट्रोल भाव (₹/लीटर)', cngMileage: 'सीएनजी माइलेज (किमी/किलो)', cngPrice: 'सीएनजी भाव (₹/किलो)',
    evMileage: 'ईवी किमी प्रति kWh', tariff: 'बिजली (₹ प्रति kWh)', cngExtra: 'सीएनजी किट या गाड़ी का अतिरिक्त खर्च', evExtra: 'पेट्रोल गाड़ी से ईवी का अतिरिक्त खर्च',
    petrolMonthly: 'पेट्रोल, महीने का खर्च', cngMonthly: 'सीएनजी, महीने का खर्च', evMonthly: 'ईवी, महीने का खर्च', cheapest: 'सबसे सस्ता चलने वाला',
    cngPayback: 'सीएनजी में वसूली', evPayback: 'ईवी में वसूली', months: 'महीने', noPayback: 'बचत नहीं, इसलिए वसूली नहीं',
    km: 'चलाए गए किमी', fuelQty: 'भरा गया ईंधन', priceNow: 'प्रति यूनिट भाव', kmPerUnit: 'किमी प्रति लीटर', kmPerKg: 'किमी प्रति किलो', costPerKm: 'प्रति किमी खर्च', tankCost: 'कुल भुगतान',
    unitL: 'लीटर', unitKg: 'किलो', sample: 'उदाहरण, ज़रूरत हो तो बदलें',
    cheapestName: { petrol: 'पेट्रोल', cng: 'सीएनजी', ev: 'ईवी' },
  },
} as const;
export const labels = (lang: Lang) => L[lang];
