/** Copy for the non-tool pages of the "more" section (en + hi). Facts about schemes come only from data/manual/schemes.json. */
import type { Lang, FaqItem } from '../../seo/types';
export interface Sec { h: string; p?: string[]; ul?: string[]; ol?: string[] }
type Link = { text: string; href: string };
const lp = (lang: Lang, p: string) => (lang === 'hi' ? '/hi' + p : p);
const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONTHS_HI = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
const dt = (iso: string, hi: boolean) => { if (!iso) return ''; const [y, m, d] = iso.split('-').map(Number); return `${d} ${(hi ? MONTHS_HI : MONTHS_EN)[m - 1]} ${y}`; };

const en = {
  howHeading: 'How to use it', goodHeading: 'Good to know',
  toolsHub: {
    crumb: 'File tools', primary: 'free file tools online', secondary: ['online pdf and image tools'],
    title: 'Free File Tools Online: Image, PDF and CSV, No Upload', h1: 'Free file tools online for images, PDFs and spreadsheets',
    description: 'Compress or resize photos, merge or split PDFs, make a PDF from photos and convert CSV and Excel. Everything runs in your browser; nothing is uploaded.',
    intro: 'Eight small tools for the jobs that come up with every online form: shrinking a photo, joining two PDFs, turning photos into one PDF, or opening a CSV in Excel. They run on your own device.',
    sections: [
      { h: 'Why these tools run in your browser', p: ['Most online file tools upload your document to a server, convert it there and send it back. That is slow on a mobile connection and risky for Aadhaar, PAN, bank statements or salary slips. These tools work differently: the page loads once, then the browser itself reads and converts the file. Nothing leaves your phone or laptop, and you can even switch off the internet after the page has loaded.'] },
      { h: 'Which tool for which job', ul: ['A form says "photo under 100 KB": use the image compressor, or the image resizer if it also asks for an exact pixel size.', 'A portal accepts only PDF: turn photos into a PDF, then join several PDFs into one with the PDF merger.', 'You need only one page of a long document: use the PDF splitter.', 'A list arrives as CSV and you want Excel, or the other way round: use the CSV and Excel converters.'] },
      { h: 'Limits', p: ['Because the work happens on your device, very large files can be slow on an older phone. The tools do not edit text inside a PDF, remove passwords or read scanned text. Converting Word documents to PDF is not offered, since it cannot be done reliably inside a browser.'] },
    ] as Sec[],
    faqs: [{ q: 'Are these file tools really free?', a: 'Yes. There is no sign-in, no watermark and no limit on how many files you convert, apart from what your device can handle.' }, { q: 'Is it safe to use them for ID documents?', a: 'The files are processed inside your browser and are not sent to our server, so they stay on your device. As always, avoid using a shared or public computer for personal documents.' }, { q: 'Do the tools work on a phone?', a: 'Yes. They are built for phone screens. Choose files from your gallery or files app and download the result to your phone.' }] as FaqItem[],
  },
  weather: {
    crumb: 'Weather', primary: 'city weather forecast', secondary: ['weather today india'],
    title: 'City Weather Forecast for 7 Days in India, with Rain Alert', h1: 'City weather forecast for 7 days, with a free rain alert',
    description: 'Today’s temperature and a 7-day forecast for Indian cities with rain chance, plus a free Telegram rain alert. Data from Open-Meteo.',
    intro: 'Pick your city to see the temperature now and the forecast for the next seven days. Your city is remembered on this device, and the rain chance is shown for each day.',
    sections: [
      { h: 'How to read the forecast', p: ['Each row shows the day, the expected weather, the highest and lowest temperature and the rain chance. The rain chance is the probability that some measurable rain falls on that day at the place, not how much will fall. A 30 percent chance means that on about three days in ten with a similar forecast, it rains.', 'Forecasts are most reliable for the next two or three days. The days at the end of the week can change, so look again before you plan a trip or a farm job.'] },
      { h: 'Free rain alert on Telegram', p: ['Press the alert button to receive a Telegram message on a day when the chance of rain for today or tomorrow in your city is 60 percent or more. You will not get more than one message a day for the same city, and you can stop all alerts by sending /stop to the bot. The check runs a few times a day, after our data refresh.'] },
      { h: 'Where the data comes from', p: ['Forecasts come from Open-Meteo, a free weather service that combines several national weather models. The city positions are the ones used on the rest of this site for fuel prices. Open-Meteo is not an official forecast of the India Meteorological Department, so for storm or cyclone warnings always follow the IMD and your state authorities.'] },
    ] as Sec[],
    faqs: [{ q: 'Is this forecast official?', a: 'No. It comes from Open-Meteo, a free weather service. For official warnings such as heavy rain, heat wave or cyclone, follow the India Meteorological Department.' }, { q: 'What does the rain chance mean?', a: 'It is the probability that some measurable rain falls on that day. It does not tell you how heavy the rain will be.' }, { q: 'How do I stop the rain alert?', a: 'Open the chat with the bot on Telegram and send /stop. Every alert you set will be removed.' }] as FaqItem[],
    related: (l: Lang): Link[] => [{ text: 'petrol price today', href: lp(l, '/petrol-price/') }, { text: 'places to visit this month', href: lp(l, '/places-to-visit-this-month/') }],
  },
  tourist: {
    crumb: 'Places to visit this month', primary: 'places to visit this month in india', secondary: ['best time to visit india'],
    title: 'Places to Visit This Month in India: Best Time and Weather', h1: 'Places to visit this month in India, with this week’s weather',
    description: 'Where to go in India this month: places that are in season, what the weather is usually like, and this week’s forecast. Written by hand, month by month.',
    intro: 'Choose a month to see the places in India that are usually at their best then. For the current month each place also shows this week’s live forecast.',
    sections: (places: any[]): Sec[] => [
      { h: 'Month by month', p: MONTHS_EN.map((m, i) => { const n = places.filter((p) => p.months.includes(i + 1)).map((p) => p.name); return `${m}: ${n.length ? n.join(', ') : 'no place in our list is at its best'}.`; }) },
      { h: 'How we chose these places', p: ['The list is short on purpose and written by hand. A place appears in a month only when that month falls in its usual good season: comfortable temperature, no heavy monsoon and open roads. These are general patterns, not a forecast for the year, and a single season can be earlier or later than usual.', 'We do not give festival dates because they change every year. Check the official tourism website of the state and the weather forecast a few days before you book trains, hotels or permits.'] },
      { h: 'Plan around the weather', p: ['Mountain roads in Himachal, Uttarakhand and Ladakh can close because of snow or landslides, so keep a spare day. On the coast and in the south, the monsoon months from June to September bring heavy rain and rough seas. In the plains of north India, winter mornings can be foggy, which delays trains and flights.'] },
    ],
    faqs: [{ q: 'Which place is best to visit this month?', a: 'Pick the current month in the list above. The places shown are those that are usually at their best in that month, and the forecast line tells you how the week looks.' }, { q: 'Is the best season the same every year?', a: 'No. The pattern is usual, but the monsoon can arrive or leave early or late, so check the forecast before you travel.' }, { q: 'Do you list hotels or prices?', a: 'No. This page is only a guide to when and where. Prices change often, so check them on the booking site.' }] as FaqItem[],
    related: (l: Lang): Link[] => [{ text: 'city weather forecast', href: lp(l, '/weather/') }, { text: 'petrol price today', href: lp(l, '/petrol-price/') }],
  },
  mandi: {
    crumb: 'Best mandi price', primary: 'best mandi price today', secondary: ['highest mandi rate today'],
    title: 'Best Mandi Price Today: Top Mandis for Your Crop', h1: 'Best mandi price today: which mandi pays the most for your crop',
    description: 'See which mandis reported the highest price for wheat, onion, tomato and more today, across India or in your state. Prices per quintal.',
    intro: 'Choose a crop and, if you like, a state. The table lists the mandis that reported the highest modal price for that crop on the latest data day.',
    sections: [
      { h: 'What the price means', p: ['The price shown is the modal price in rupees per quintal, where one quintal is 100 kilograms. The modal price is the rate at which most of the crop was traded in that mandi on the day, so it is a better guide than the single highest or lowest deal. Each mandi appears once, with the highest modal price reported there for the crop.'] },
      { h: 'How to use it before you sell', ul: ['Look at your own state first. A mandi that is far away may pay more, but transport, loading and waiting time can eat the difference.', 'Compare the top mandi with your local one. A gap of a few rupees per quintal is normal, a large gap deserves a phone call to check.', 'Remember that quality and variety change the price. A good grade fetches a higher rate than the mixed lot.'] },
      { h: 'Where the data comes from', p: ['The prices are the daily mandi arrival and price reports published by the Government of India on the Open Government Data platform (data.gov.in), taken from Agmarknet. A crop needs at least 15 reports on the day to be listed. Not every mandi reports every day, and a few reports contain mistakes, so treat the table as a guide and confirm the rate with the mandi before you load a truck.'] },
    ] as Sec[],
    faqs: [{ q: 'What is the modal price?', a: 'It is the price at which the largest quantity of the crop was traded in the mandi that day, in rupees per quintal.' }, { q: 'Why is a mandi missing from the list?', a: 'A mandi appears only if it reported a price for the crop on the latest data day. Mandis that did not report, or reported a zero price, are left out.' }, { q: 'Can I trust these prices to sell my crop?', a: 'Use them as a guide. Rates change during the day and by quality, so confirm with the mandi or your commission agent before you decide.' }] as FaqItem[],
    related: (l: Lang): Link[] => [{ text: 'mandi bhav today', href: lp(l, '/mandi-bhav/') }, { text: 'msp list', href: lp(l, '/msp/') }],
  },
  ipo: {
    crumb: 'IPO reminder', primary: 'ipo date reminder', secondary: ['ipo allotment reminder'],
    title: 'IPO Date Reminder: Get a Telegram Alert or Calendar Entry', h1: 'IPO date reminder: never miss the open, close or allotment date',
    description: 'Set a free reminder for an IPO’s open, close, allotment or listing date, as a Telegram message or a calendar file. Dates only, no tips.',
    intro: 'Pick an upcoming IPO date from the list and choose how to be reminded: a Telegram message on the morning of that day, or a calendar entry for your phone.',
    sections: [
      { h: 'The four dates of an IPO', ul: ['Open: the first day you can apply.', 'Close: the last day to apply, usually three working days after the open.', 'Allotment: the day shares are allotted. Check the status on the registrar’s site after this date.', 'Listing: the day the shares start trading on the stock exchange.'] },
      { h: 'How the reminders work', p: ['A Telegram reminder is sent on the morning of the date you pick, once, and then removed. You press Start in the bot only once to confirm. A calendar entry is a small file that opens in your phone’s calendar with a notification set for the evening before. Nothing is stored for calendar files; they are made on your device.'] },
      { h: 'What this page does not do', p: ['It does not give price predictions or advice on whether to apply, and it shows no unofficial price signals. The dates are those in our IPO calendar and can change if the company or the exchange revises them, so confirm them in the official offer document and exchange notices.'] },
    ] as Sec[],
    faqs: [{ q: 'Is the reminder free?', a: 'Yes. Telegram reminders and calendar files are free and need no sign-in.' }, { q: 'What time will the Telegram reminder arrive?', a: 'It is sent when our data refresh finishes on the morning of the date, usually around 4 to 5 in the morning, India time.' }, { q: 'Can the dates change?', a: 'Yes. A company can revise the dates. Our calendar is updated when that happens, but always confirm in the official notice.' }] as FaqItem[],
    related: (l: Lang): Link[] => [{ text: 'ipo calendar', href: lp(l, '/ipo/') }],
  },
  schemes: {
    crumb: 'Government schemes', primary: 'government schemes list', secondary: ['sarkari yojana'],
    title: 'Government Schemes List: Benefit, Eligibility, How to Apply', h1: 'Government schemes list with benefit, eligibility and how to apply',
    description: 'Central government schemes with the benefit, who can apply and how, each checked on the official page. Includes a free eligibility checker.',
    intro: 'Each scheme here has the benefit amount, the eligibility rules and the official place to apply, taken from the government’s own page. Use the checker to see which ones fit you.',
    sections: (checked: string): Sec[] => [
      { h: 'How we check these schemes', p: [`Every fact on these pages was read on the official government page of the scheme and is linked at the bottom of each page. The facts were last checked on ${dt(checked, false)}. When an official page does not give a detail, such as a list of documents, we say so and leave it out instead of copying it from a blog.`] },
      { h: 'Why the list is short', p: ['We list only schemes whose details we could confirm on an official page. Many other schemes exist, including state schemes, and they are not shown here until they have been checked the same way. Benefit amounts and rules change, so always confirm on the official site before you apply.'] },
      { h: 'Avoid fake websites', p: ['Applying for a government scheme is free on the official portal or at a bank, post office or Common Service Centre. Genuine government sites end in .gov.in or .nic.in. Never pay an agent to “guarantee” a benefit, and never share an OTP with anyone who calls you about a scheme.'] },
    ],
    faqs: [{ q: 'Do I have to pay to apply for these schemes?', a: 'Applying through the official portal, a bank, a post office or a Common Service Centre is free of cost for the schemes on this list. Be careful with anyone who asks for a fee to arrange the benefit.' }, { q: 'Are state schemes included?', a: 'Not yet. This list has central government schemes that were checked on their official pages.' }, { q: 'How current is the information?', a: 'Each page shows the date it was checked on the official site. Rules and amounts can change, so confirm on the official page before applying.' }] as FaqItem[],
    related: (l: Lang): Link[] => [{ text: 'bank holidays 2027', href: lp(l, '/bank-holidays/') }],
  },
  checker: {
    crumb: 'Eligibility checker', primary: 'scheme eligibility checker', secondary: ['am i eligible for government schemes'],
    title: 'Scheme Eligibility Checker: Which Government Schemes Fit You', h1: 'Scheme eligibility checker: see which government schemes fit you',
    description: 'Answer a few questions and see which government schemes you may be eligible for, with the reason and a link to each scheme. Nothing is sent anywhere.',
    intro: 'Answer seven short questions. The checker compares your answers with the official rules of each scheme on this site and tells you where you are likely to qualify and why.',
    sections: (names: string[]): Sec[] => [
      { h: 'What the checker covers', p: [`It covers the schemes whose rules we have confirmed on official pages: ${names.join(', ')}. A result is a first guide, not an approval. The final decision is always taken by the department or the bank after you apply.`] },
      { h: 'How to read the result', ul: ['Likely eligible: you meet the conditions we can check from your answers.', 'Check the details: you may qualify, but some conditions need documents or a declaration that this form cannot see.', 'Not eligible: one of the rules is not met, and the reason is written next to it.'] },
      { h: 'Your answers stay with you', p: ['The checker runs in your browser. Your age, work and other answers are not sent to our server or stored anywhere.'] },
    ],
    faqs: [{ q: 'Does a “likely eligible” result guarantee the benefit?', a: 'No. It only means your answers match the rules we checked. The scheme authority takes the final decision after you apply with your documents.' }, { q: 'Why are some questions about tax or government jobs?', a: 'Some schemes exclude income-tax payers or government employees. We ask only the questions that change a result.' }, { q: 'Where can I read the official rules?', a: 'Every scheme page links to the official source it was checked against.' }] as FaqItem[],
  },
  schemeDetail(s: any, checked: string) {
    const nm = s.name as string; const d = dt(checked, false);
    const docs: string[] = s.documents_en ?? [];
    const sections: Sec[] = [
      { h: 'What you get', p: [s.benefit_en] },
      { h: 'Who can apply', ul: s.who_en?.length ? s.who_en : undefined, p: [s.eligibility?.notes_en ?? ''].filter(Boolean) },
      { h: 'Documents', ...(docs.length ? { ul: docs } : { p: ['The official page we read does not list the documents. Ask the bank, post office or Common Service Centre where you apply, or read the scheme guidelines on the official site.'] }) },
      { h: 'How to apply', p: [s.how_to_apply_en ?? 'Follow the steps on the official site.'] },
      { h: 'Check before you apply', p: [`These details were read on the official page on ${d}. Rules and amounts change from time to time, so confirm them on the official site. The scheme is free to apply for; do not pay anyone to arrange it. Use our eligibility checker for a quick first guide.`] },
    ];
    const faqs: FaqItem[] = [
      { q: `What is ${nm}?`, a: s.benefit_en },
      { q: `Who is eligible for ${nm}?`, a: [...(s.who_en ?? []), s.eligibility?.notes_en ?? ''].filter(Boolean).join('. ').replace(/\.\./g, '.') },
      { q: `How do I apply for ${nm}?`, a: s.how_to_apply_en ?? 'Follow the steps on the official site.' },
    ];
    return { primary: nm.toLowerCase(), title: `${nm}: Benefit, Eligibility and How to Apply`, h1: `${nm}: benefit, who can apply and how to apply`,
      description: `Benefit, who can apply, documents and how to apply for ${nm}, read from the official source on ${d}.`.slice(0, 155), intro: s.benefit_en, sections, faqs };
  },
};

const hi = {
  howHeading: 'कैसे इस्तेमाल करें', goodHeading: 'काम की बातें',
  toolsHub: {
    crumb: 'फ़ाइल टूल', primary: 'मुफ़्त फ़ाइल टूल ऑनलाइन', secondary: ['पीडीएफ और इमेज टूल'],
    title: 'मुफ़्त फ़ाइल टूल ऑनलाइन: इमेज, PDF और CSV, बिना अपलोड', h1: 'इमेज, PDF और स्प्रेडशीट के लिए मुफ़्त फ़ाइल टूल ऑनलाइन',
    description: 'फोटो छोटी या रीसाइज़ करें, PDF जोड़ें या बांटें, फोटो से PDF बनाएं और CSV-Excel बदलें। सब कुछ ब्राउज़र में चलता है; कुछ अपलोड नहीं होता।',
    intro: 'हर ऑनलाइन फॉर्म में आने वाले छोटे कामों के लिए आठ टूल: फोटो छोटी करना, दो PDF जोड़ना, फोटो से एक PDF बनाना, या CSV को Excel में खोलना। ये आपके अपने डिवाइस पर चलते हैं।',
    sections: [
      { h: 'ये टूल ब्राउज़र में क्यों चलते हैं', p: ['ज़्यादातर ऑनलाइन फ़ाइल टूल आपका दस्तावेज़ सर्वर पर अपलोड करते हैं, वहां बदलते हैं और वापस भेजते हैं। मोबाइल कनेक्शन पर यह धीमा है और आधार, पैन, बैंक स्टेटमेंट या सैलरी स्लिप के लिए जोखिम भरा भी। ये टूल अलग तरह से काम करते हैं: पेज एक बार लोड होता है, फिर ब्राउज़र खुद फ़ाइल पढ़ता और बदलता है। कुछ भी आपके फोन या लैपटॉप से बाहर नहीं जाता, और पेज लोड होने के बाद आप इंटरनेट बंद भी कर सकते हैं।'] },
      { h: 'कौन-सा काम, कौन-सा टूल', ul: ['फॉर्म कहता है "फोटो 100 KB से कम": इमेज कंप्रेसर इस्तेमाल करें, और सही पिक्सल साइज़ भी मांगा हो तो इमेज रीसाइज़र।', 'पोर्टल सिर्फ़ PDF लेता है: फोटो से PDF बनाएं, फिर कई PDF को पीडीएफ जोड़ें से एक करें।', 'लंबे दस्तावेज़ का सिर्फ़ एक पेज चाहिए: पीडीएफ अलग करें टूल इस्तेमाल करें।', 'सूची CSV में आई और Excel चाहिए, या उल्टा: CSV और Excel कन्वर्टर इस्तेमाल करें।'] },
      { h: 'सीमाएं', p: ['काम आपके डिवाइस पर होता है, इसलिए बहुत बड़ी फ़ाइलें पुराने फोन पर धीमी चल सकती हैं। ये टूल PDF के अंदर का टेक्स्ट नहीं बदलते, पासवर्ड नहीं हटाते और स्कैन किया हुआ टेक्स्ट नहीं पढ़ते। Word से PDF बदलना यहां नहीं मिलता, क्योंकि वह ब्राउज़र के अंदर भरोसे से नहीं हो सकता।'] },
    ] as Sec[],
    faqs: [{ q: 'क्या ये फ़ाइल टूल सच में मुफ़्त हैं?', a: 'हां। साइन-इन नहीं, वॉटरमार्क नहीं, और जितनी फ़ाइलें आपका डिवाइस संभाल सके उतनी बदलने की कोई सीमा नहीं।' }, { q: 'क्या पहचान पत्र जैसे दस्तावेज़ों के लिए ये सुरक्षित हैं?', a: 'फ़ाइलें आपके ब्राउज़र में ही प्रोसेस होती हैं और हमारे सर्वर पर नहीं भेजी जातीं, इसलिए वे आपके डिवाइस पर रहती हैं। फिर भी निजी दस्तावेज़ों के लिए साझा या सार्वजनिक कंप्यूटर इस्तेमाल न करें।' }, { q: 'क्या ये टूल फोन पर चलते हैं?', a: 'हां। ये फोन की स्क्रीन के लिए बने हैं। गैलरी या फ़ाइल ऐप से फ़ाइलें चुनें और नतीजा फोन में डाउनलोड करें।' }] as FaqItem[],
  },
  weather: {
    crumb: 'मौसम', primary: 'मौसम का पूर्वानुमान', secondary: ['आज का मौसम'],
    title: 'मौसम का पूर्वानुमान: शहर का 7 दिन का मौसम और बारिश अलर्ट', h1: 'शहर का मौसम का पूर्वानुमान, 7 दिन का, मुफ़्त बारिश अलर्ट के साथ',
    description: 'भारत के शहरों का आज का तापमान और 7 दिन का मौसम, बारिश की संभावना के साथ, और मुफ़्त Telegram बारिश अलर्ट। डेटा Open-Meteo से।',
    intro: 'अपना शहर चुनें और अभी का तापमान तथा अगले सात दिन का पूर्वानुमान देखें। आपका शहर इसी डिवाइस पर याद रहता है, और हर दिन की बारिश की संभावना दिखती है।',
    sections: [
      { h: 'पूर्वानुमान कैसे पढ़ें', p: ['हर पंक्ति में दिन, अपेक्षित मौसम, सबसे ज़्यादा और सबसे कम तापमान और बारिश की संभावना दिखती है। बारिश की संभावना यह बताती है कि उस दिन उस जगह कुछ बारिश होने की कितनी संभावना है, यह नहीं कि कितनी होगी। 30 प्रतिशत का मतलब है कि ऐसे पूर्वानुमान वाले दस में से करीब तीन दिन बारिश होती है।', 'अगले दो-तीन दिन का पूर्वानुमान सबसे भरोसेमंद होता है। हफ़्ते के आख़िरी दिन बदल सकते हैं, इसलिए सफ़र या खेती का काम तय करने से पहले दोबारा देखें।'] },
      { h: 'Telegram पर मुफ़्त बारिश अलर्ट', p: ['अलर्ट बटन दबाएं, और जिस दिन आपके शहर में आज या कल बारिश की संभावना 60 प्रतिशत या ज़्यादा होगी, उस दिन Telegram पर मैसेज पाएं। एक शहर के लिए एक दिन में एक से ज़्यादा मैसेज नहीं आएगा, और बॉट को /stop भेजकर सारे अलर्ट बंद किए जा सकते हैं। जांच हमारे डेटा अपडेट के बाद दिन में कई बार होती है।'] },
      { h: 'डेटा कहां से आता है', p: ['पूर्वानुमान Open-Meteo से आता है, जो कई राष्ट्रीय मौसम मॉडल को मिलाने वाली मुफ़्त मौसम सेवा है। शहरों की जगहें वही हैं जो इस साइट पर ईंधन के भाव के लिए इस्तेमाल होती हैं। Open-Meteo भारतीय मौसम विज्ञान विभाग का आधिकारिक पूर्वानुमान नहीं है, इसलिए आंधी या चक्रवात की चेतावनी के लिए हमेशा IMD और राज्य प्रशासन की बात मानें।'] },
    ] as Sec[],
    faqs: [{ q: 'क्या यह पूर्वानुमान आधिकारिक है?', a: 'नहीं। यह Open-Meteo से आता है, जो मुफ़्त मौसम सेवा है। भारी बारिश, लू या चक्रवात जैसी आधिकारिक चेतावनी के लिए भारतीय मौसम विज्ञान विभाग देखें।' }, { q: 'बारिश की संभावना का क्या मतलब है?', a: 'यह उस दिन कुछ बारिश होने की संभावना है। इससे यह पता नहीं चलता कि बारिश कितनी तेज़ होगी।' }, { q: 'बारिश अलर्ट कैसे बंद करें?', a: 'Telegram पर बॉट की चैट खोलें और /stop भेजें। आपके लगाए सारे अलर्ट हट जाएंगे।' }] as FaqItem[],
    related: (l: Lang): Link[] => [{ text: 'आज का पेट्रोल भाव', href: lp(l, '/petrol-price/') }, { text: 'इस महीने कहां घूमें', href: lp(l, '/places-to-visit-this-month/') }],
  },
  tourist: {
    crumb: 'इस महीने कहां घूमें', primary: 'इस महीने कहां घूमें', secondary: ['घूमने का सबसे अच्छा समय'],
    title: 'इस महीने कहां घूमें: भारत में घूमने की जगह और मौसम', h1: 'इस महीने कहां घूमें: भारत की जगहें और इस हफ़्ते का मौसम',
    description: 'भारत में इस महीने कहां घूमें: जो जगहें इस मौसम में सबसे अच्छी हैं, उनका आम मौसम और इस हफ़्ते का पूर्वानुमान। महीने के हिसाब से, हाथ से लिखी सूची।',
    intro: 'एक महीना चुनें और भारत की वे जगहें देखें जो उस समय आम तौर पर सबसे अच्छी होती हैं। मौजूदा महीने के लिए हर जगह के साथ इस हफ़्ते का लाइव पूर्वानुमान भी दिखता है।',
    sections: (places: any[]): Sec[] => [
      { h: 'महीने के हिसाब से', p: MONTHS_HI.map((m, i) => { const n = places.filter((p) => p.months.includes(i + 1)).map((p) => p.name_hi); return `${m}: ${n.length ? n.join(', ') : 'हमारी सूची की कोई जगह इस महीने सबसे अच्छी नहीं है'}।`; }) },
      { h: 'ये जगहें कैसे चुनी गईं', p: ['सूची जानबूझकर छोटी रखी गई है और हाथ से लिखी है। कोई जगह किसी महीने में तभी आती है जब वह महीना उसके आम अच्छे मौसम में पड़ता हो: आरामदायक तापमान, भारी मानसून नहीं और खुली सड़कें। ये आम पैटर्न हैं, साल का पूर्वानुमान नहीं, और कोई एक मौसम सामान्य से जल्दी या देर से भी आ सकता है।', 'हम त्योहारों की तारीख़ें नहीं देते क्योंकि वे हर साल बदलती हैं। ट्रेन, होटल या परमिट बुक करने से कुछ दिन पहले राज्य की आधिकारिक पर्यटन वेबसाइट और मौसम का पूर्वानुमान देखें।'] },
      { h: 'मौसम के हिसाब से योजना बनाएं', p: ['हिमाचल, उत्तराखंड और लद्दाख की पहाड़ी सड़कें बर्फ़ या भूस्खलन से बंद हो सकती हैं, इसलिए एक दिन अतिरिक्त रखें। तट पर और दक्षिण में जून से सितंबर के मानसून में भारी बारिश और ऊंची लहरें रहती हैं। उत्तर भारत के मैदानों में सर्दी की सुबह कोहरा हो सकता है, जिससे ट्रेन और उड़ानें देर होती हैं।'] },
    ],
    faqs: [{ q: 'इस महीने घूमने के लिए सबसे अच्छी जगह कौन-सी है?', a: 'ऊपर की सूची में मौजूदा महीना चुनें। दिखने वाली जगहें वे हैं जो उस महीने आम तौर पर सबसे अच्छी होती हैं, और पूर्वानुमान की पंक्ति बताती है कि हफ़्ता कैसा रहेगा।' }, { q: 'क्या सबसे अच्छा मौसम हर साल एक जैसा होता है?', a: 'नहीं। पैटर्न आम है, पर मानसून जल्दी या देर से आ-जा सकता है, इसलिए सफ़र से पहले पूर्वानुमान देखें।' }, { q: 'क्या आप होटल या कीमतें बताते हैं?', a: 'नहीं। यह पेज सिर्फ़ कब और कहां जाएं, इसका गाइड है। कीमतें अक्सर बदलती हैं, इसलिए उन्हें बुकिंग साइट पर देखें।' }] as FaqItem[],
    related: (l: Lang): Link[] => [{ text: 'शहर का मौसम का पूर्वानुमान', href: lp(l, '/weather/') }, { text: 'आज का पेट्रोल भाव', href: lp(l, '/petrol-price/') }],
  },
  mandi: {
    crumb: 'सबसे अच्छा मंडी भाव', primary: 'सबसे अच्छा मंडी भाव', secondary: ['आज का सबसे ऊंचा मंडी भाव'],
    title: 'सबसे अच्छा मंडी भाव आज: अपनी फसल की टॉप मंडियां', h1: 'सबसे अच्छा मंडी भाव आज: आपकी फसल का सबसे ज़्यादा दाम कौन-सी मंडी दे रही है',
    description: 'आज गेहूं, प्याज़, टमाटर और बाकी फसलों का सबसे ऊंचा भाव किन मंडियों में रहा, पूरे भारत में या अपने राज्य में। भाव प्रति क्विंटल।',
    intro: 'फसल चुनें और चाहें तो राज्य भी। तालिका में वे मंडियां दिखती हैं जिन्होंने ताज़ा डेटा वाले दिन उस फसल का सबसे ऊंचा मॉडल भाव दर्ज किया।',
    sections: [
      { h: 'भाव का मतलब', p: ['यहां दिखने वाला भाव रुपये प्रति क्विंटल का मॉडल भाव है, जहां एक क्विंटल 100 किलो का होता है। मॉडल भाव वह दर है जिस पर उस दिन उस मंडी में फसल का ज़्यादातर हिस्सा बिका, इसलिए वह किसी एक सबसे ऊंचे या सबसे नीचे सौदे से बेहतर गाइड है। हर मंडी एक बार आती है, उस फसल के लिए वहां दर्ज सबसे ऊंचे मॉडल भाव के साथ।'] },
      { h: 'बेचने से पहले कैसे इस्तेमाल करें', ul: ['पहले अपना राज्य देखें। दूर की मंडी ज़्यादा दे सकती है, पर ढुलाई, लदाई और इंतज़ार का खर्च फर्क खा सकता है।', 'सबसे ऊंची मंडी की अपनी स्थानीय मंडी से तुलना करें। कुछ रुपये प्रति क्विंटल का फर्क आम है, बड़ा फर्क हो तो फोन करके पक्का करें।', 'याद रखें कि क्वालिटी और किस्म से भाव बदलता है। अच्छी ग्रेड को मिली-जुली खेप से ऊंचा भाव मिलता है।'] },
      { h: 'डेटा कहां से आता है', p: ['भाव भारत सरकार के ओपन गवर्नमेंट डेटा प्लेटफ़ॉर्म (data.gov.in) पर Agmarknet से छपने वाली रोज़ की मंडी आवक और भाव रिपोर्ट से हैं। किसी फसल को सूची में आने के लिए उस दिन कम से कम 15 रिपोर्ट चाहिए। हर मंडी रोज़ रिपोर्ट नहीं करती, और कुछ रिपोर्ट में गलतियां होती हैं, इसलिए तालिका को गाइड मानें और ट्रक लादने से पहले मंडी से दर पक्की कर लें।'] },
    ] as Sec[],
    faqs: [{ q: 'मॉडल भाव क्या होता है?', a: 'यह वह भाव है जिस पर उस दिन उस मंडी में फसल की सबसे ज़्यादा मात्रा बिकी, रुपये प्रति क्विंटल में।' }, { q: 'कोई मंडी सूची में क्यों नहीं है?', a: 'मंडी तभी आती है जब उसने ताज़ा डेटा वाले दिन उस फसल का भाव दर्ज किया हो। जिन्होंने रिपोर्ट नहीं की या शून्य भाव दिया, वे छूट जाती हैं।' }, { q: 'क्या फसल बेचने के लिए इन भावों पर भरोसा कर सकते हैं?', a: 'इन्हें गाइड की तरह इस्तेमाल करें। दर दिन में और क्वालिटी के हिसाब से बदलती है, इसलिए फ़ैसले से पहले मंडी या अपने आढ़ती से पक्का करें।' }] as FaqItem[],
    related: (l: Lang): Link[] => [{ text: 'आज का मंडी भाव', href: lp(l, '/mandi-bhav/') }, { text: 'एमएसपी सूची', href: lp(l, '/msp/') }],
  },
  ipo: {
    crumb: 'आईपीओ रिमाइंडर', primary: 'आईपीओ तारीख रिमाइंडर', secondary: ['आईपीओ अलॉटमेंट रिमाइंडर'],
    title: 'आईपीओ तारीख रिमाइंडर: Telegram अलर्ट या कैलेंडर एंट्री', h1: 'आईपीओ तारीख रिमाइंडर: खुलने, बंद होने या अलॉटमेंट की तारीख न चूकें',
    description: 'आईपीओ के खुलने, बंद होने, अलॉटमेंट या लिस्टिंग की तारीख का मुफ़्त रिमाइंडर लगाएं, Telegram मैसेज या कैलेंडर फ़ाइल से। सिर्फ़ तारीख़ें, कोई सलाह नहीं।',
    intro: 'सूची से आने वाली आईपीओ तारीख चुनें और तय करें कि याद कैसे दिलाया जाए: उस दिन की सुबह Telegram मैसेज, या आपके फोन के लिए कैलेंडर एंट्री।',
    sections: [
      { h: 'आईपीओ की चार तारीख़ें', ul: ['खुलना: वह पहला दिन जब आप आवेदन कर सकते हैं।', 'बंद होना: आवेदन का आख़िरी दिन, आम तौर पर खुलने के तीन कामकाजी दिन बाद।', 'अलॉटमेंट: वह दिन जब शेयर आवंटित होते हैं। इस तारीख के बाद रजिस्ट्रार की साइट पर स्थिति देखें।', 'लिस्टिंग: वह दिन जब शेयर शेयर बाज़ार में ट्रेड होना शुरू करते हैं।'] },
      { h: 'रिमाइंडर कैसे काम करते हैं', p: ['Telegram रिमाइंडर आपकी चुनी तारीख की सुबह एक बार आता है और फिर हट जाता है। पक्का करने के लिए बॉट में सिर्फ़ एक बार Start दबाना होता है। कैलेंडर एंट्री एक छोटी फ़ाइल है जो आपके फोन के कैलेंडर में खुलती है और एक दिन पहले शाम की सूचना के साथ आती है। कैलेंडर फ़ाइलों के लिए कुछ भी सेव नहीं होता; वे आपके डिवाइस पर बनती हैं।'] },
      { h: 'यह पेज क्या नहीं करता', p: ['यह भाव की भविष्यवाणी या आवेदन करने की सलाह नहीं देता, और कोई अनौपचारिक भाव-संकेत नहीं दिखाता। तारीख़ें हमारे आईपीओ कैलेंडर की हैं और कंपनी या एक्सचेंज के बदलने पर बदल सकती हैं, इसलिए उन्हें आधिकारिक ऑफ़र दस्तावेज़ और एक्सचेंज नोटिस में पक्का करें।'] },
    ] as Sec[],
    faqs: [{ q: 'क्या रिमाइंडर मुफ़्त है?', a: 'हां। Telegram रिमाइंडर और कैलेंडर फ़ाइल मुफ़्त हैं और इनके लिए साइन-इन नहीं चाहिए।' }, { q: 'Telegram रिमाइंडर कितने बजे आएगा?', a: 'वह तारीख की सुबह हमारे डेटा अपडेट के ख़त्म होने पर भेजा जाता है, आम तौर पर भारतीय समय में सुबह 4 से 5 बजे के बीच।' }, { q: 'क्या तारीख़ें बदल सकती हैं?', a: 'हां। कंपनी तारीख़ें बदल सकती है। हमारा कैलेंडर तब अपडेट होता है, पर हमेशा आधिकारिक नोटिस में पक्का करें।' }] as FaqItem[],
    related: (l: Lang): Link[] => [{ text: 'आईपीओ कैलेंडर', href: lp(l, '/ipo/') }],
  },
  schemes: {
    crumb: 'सरकारी योजनाएं', primary: 'सरकारी योजनाएं', secondary: ['सरकारी योजना सूची'],
    title: 'सरकारी योजनाएं: लाभ, पात्रता और आवेदन कैसे करें', h1: 'सरकारी योजनाएं: सूची, लाभ, पात्रता और आवेदन कैसे करें',
    description: 'केंद्र सरकार की योजनाएं, लाभ, कौन आवेदन कर सकता है और कैसे, हर बात आधिकारिक पेज से जांची हुई। मुफ़्त पात्रता जांच भी।',
    intro: 'यहां हर योजना में लाभ की रकम, पात्रता के नियम और आवेदन की आधिकारिक जगह सरकार के अपने पेज से ली गई है। चेकर से देखें कि कौन-सी आपके लिए ठीक है।',
    sections: (checked: string): Sec[] => [
      { h: 'हम ये योजनाएं कैसे जांचते हैं', p: [`इन पेजों की हर बात योजना के आधिकारिक सरकारी पेज पर पढ़ी गई है और हर पेज के नीचे उसका लिंक है। जानकारी आख़िरी बार ${dt(checked, true)} को जांची गई। जब आधिकारिक पेज किसी बात को नहीं बताता, जैसे दस्तावेज़ों की सूची, तो हम किसी ब्लॉग से नक़ल करने की जगह साफ़ लिखते हैं कि वह नहीं मिली।`] },
      { h: 'सूची छोटी क्यों है', p: ['हम सिर्फ़ वही योजनाएं रखते हैं जिनका ब्योरा हम आधिकारिक पेज पर पक्का कर सके। राज्यों की योजनाओं समेत और भी कई योजनाएं हैं, और वे तब तक यहां नहीं दिखतीं जब तक उन्हें इसी तरह जांचा न जाए। रकम और नियम बदलते रहते हैं, इसलिए आवेदन से पहले आधिकारिक साइट पर पक्का करें।'] },
      { h: 'नकली वेबसाइट से बचें', p: ['सरकारी योजना के लिए आधिकारिक पोर्टल पर या बैंक, डाकघर या कॉमन सर्विस सेंटर में आवेदन मुफ़्त है। असली सरकारी साइटें .gov.in या .nic.in पर ख़त्म होती हैं। लाभ की "गारंटी" के लिए किसी एजेंट को पैसे न दें, और योजना के बारे में फोन करने वाले किसी को OTP न बताएं।'] },
    ],
    faqs: [{ q: 'क्या इन योजनाओं में आवेदन के लिए पैसे देने पड़ते हैं?', a: 'इस सूची की योजनाओं के लिए आधिकारिक पोर्टल, बैंक, डाकघर या कॉमन सर्विस सेंटर से आवेदन मुफ़्त है। जो भी लाभ दिलाने के नाम पर फ़ीस मांगे, उससे सावधान रहें।' }, { q: 'क्या राज्य की योजनाएं भी हैं?', a: 'अभी नहीं। इस सूची में केंद्र सरकार की वे योजनाएं हैं जो उनके आधिकारिक पेज पर जांची गई हैं।' }, { q: 'जानकारी कितनी ताज़ा है?', a: 'हर पेज पर वह तारीख दिखती है जब उसे आधिकारिक साइट पर जांचा गया। नियम और रकम बदल सकते हैं, इसलिए आवेदन से पहले आधिकारिक पेज पर पक्का करें।' }] as FaqItem[],
    related: (l: Lang): Link[] => [{ text: 'बैंक छुट्टियां 2027', href: lp(l, '/bank-holidays/') }],
  },
  checker: {
    crumb: 'पात्रता जांच', primary: 'योजना पात्रता जांच', secondary: ['क्या मैं सरकारी योजना के लिए पात्र हूं'],
    title: 'योजना पात्रता जांच: कौन-सी सरकारी योजना आपके लिए है', h1: 'योजना पात्रता जांच: देखें कौन-सी सरकारी योजनाएं आपके लिए हैं',
    description: 'कुछ सवालों के जवाब दें और देखें कि आप किन सरकारी योजनाओं के पात्र हो सकते हैं, कारण और हर योजना के लिंक के साथ। कुछ भी कहीं नहीं भेजा जाता।',
    intro: 'सात छोटे सवालों के जवाब दें। चेकर आपके जवाबों को इस साइट की हर योजना के आधिकारिक नियमों से मिलाता है और बताता है कि आप कहां पात्र हो सकते हैं और क्यों।',
    sections: (names: string[]): Sec[] => [
      { h: 'चेकर में क्या शामिल है', p: [`इसमें वे योजनाएं हैं जिनके नियम हमने आधिकारिक पेज पर पक्के किए हैं: ${names.join(', ')}। नतीजा पहला अंदाज़ा है, मंज़ूरी नहीं। अंतिम फ़ैसला आवेदन के बाद विभाग या बैंक ही लेता है।`] },
      { h: 'नतीजा कैसे पढ़ें', ul: ['पात्र होने की संभावना: आपके जवाबों से जांची जा सकने वाली शर्तें आप पूरी करते हैं।', 'ब्योरा जांचें: आप पात्र हो सकते हैं, पर कुछ शर्तों के लिए दस्तावेज़ या घोषणा चाहिए जो यह फॉर्म नहीं देख सकता।', 'पात्र नहीं: कोई नियम पूरा नहीं होता, और कारण उसके साथ लिखा है।'] },
      { h: 'आपके जवाब आपके पास रहते हैं', p: ['चेकर आपके ब्राउज़र में चलता है। आपकी आयु, काम और बाकी जवाब हमारे सर्वर पर नहीं भेजे जाते और कहीं सेव नहीं होते।'] },
    ],
    faqs: [{ q: 'क्या "पात्र होने की संभावना" का मतलब लाभ पक्का है?', a: 'नहीं। इसका मतलब बस इतना है कि आपके जवाब हमारे जांचे नियमों से मेल खाते हैं। आवेदन और दस्तावेज़ों के बाद योजना का प्राधिकारी अंतिम फ़ैसला लेता है।' }, { q: 'कुछ सवाल कर या सरकारी नौकरी के बारे में क्यों हैं?', a: 'कुछ योजनाएं आयकर दाताओं या सरकारी कर्मचारियों को बाहर रखती हैं। हम सिर्फ़ वही सवाल पूछते हैं जो नतीजा बदलते हैं।' }, { q: 'आधिकारिक नियम कहां पढ़ें?', a: 'हर योजना के पेज पर उस आधिकारिक स्रोत का लिंक है जिससे उसे जांचा गया।' }] as FaqItem[],
  },
  schemeDetail(s: any, checked: string) {
    const nm = s.name_hi as string; const d = dt(checked, true);
    const docs: string[] = s.documents_hi ?? [];
    const sections: Sec[] = [
      { h: 'क्या मिलता है', p: [s.benefit_hi] },
      { h: 'कौन आवेदन कर सकता है', ul: s.who_hi?.length ? s.who_hi : undefined, p: [s.eligibility?.notes_hi ?? ''].filter(Boolean) },
      { h: 'दस्तावेज़', ...(docs.length ? { ul: docs } : { p: ['हमने जो आधिकारिक पेज पढ़ा, उसमें दस्तावेज़ों की सूची नहीं मिली। जहां आवेदन कर रहे हैं, उस बैंक, डाकघर या कॉमन सर्विस सेंटर से पूछें, या आधिकारिक साइट पर योजना के दिशा-निर्देश पढ़ें।'] }) },
      { h: 'आवेदन कैसे करें', p: [s.how_to_apply_hi ?? 'आधिकारिक साइट पर दिए चरण अपनाएं।'] },
      { h: 'आवेदन से पहले जांच लें', p: [`ये ब्योरे ${d} को आधिकारिक पेज पर पढ़े गए थे। नियम और रकम समय-समय पर बदलते हैं, इसलिए उन्हें आधिकारिक साइट पर पक्का करें। योजना के लिए आवेदन मुफ़्त है; इसे दिलाने के नाम पर किसी को पैसे न दें। जल्दी अंदाज़े के लिए हमारी पात्रता जांच इस्तेमाल करें।`] },
    ];
    const faqs: FaqItem[] = [
      { q: `${nm} क्या है?`, a: s.benefit_hi },
      { q: `${nm} के लिए कौन पात्र है?`, a: [...(s.who_hi ?? []), s.eligibility?.notes_hi ?? ''].filter(Boolean).join('। ').replace(/।।/g, '।') },
      { q: `${nm} के लिए आवेदन कैसे करें?`, a: s.how_to_apply_hi ?? 'आधिकारिक साइट पर दिए चरण अपनाएं।' },
    ];
    return { primary: nm, title: `${nm}: लाभ, पात्रता और आवेदन कैसे करें`, h1: `${nm}: लाभ, कौन आवेदन कर सकता है और कैसे करें`,
      description: `${nm} का लाभ, कौन आवेदन कर सकता है, दस्तावेज़ और आवेदन कैसे करें, ${d} को आधिकारिक स्रोत से पढ़ा।`.slice(0, 155), intro: s.benefit_hi, sections, faqs };
  },
};
export const P = { en, hi } as { en: typeof en; hi: typeof en };
