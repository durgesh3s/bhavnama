/** Copy for the browser-only file tools. Every tool works on the visitor's device; files are never uploaded. */
export interface ToolCopy {
  title: string; h1: string; description: string; primary: string; secondary: string[];
  intro: string; how: string[]; notes: string[]; faqs: { q: string; a: string }[];
}
export interface ToolDef { slug: string; kind: string; accept: string; en: ToolCopy; hi: ToolCopy }

const PRIV_EN = 'Your files are processed inside your browser and are never sent to our server, so private documents stay on your phone or computer.';
const PRIV_HI = 'आपकी फ़ाइलें आपके ब्राउज़र में ही प्रोसेस होती हैं और हमारे सर्वर पर कभी नहीं भेजी जातीं, इसलिए निजी दस्तावेज़ आपके फोन या कंप्यूटर में ही रहते हैं।';

export const TOOLS: ToolDef[] = [
  {
    slug: 'image-compressor', kind: 'img-compress', accept: 'image/jpeg,image/png,image/webp',
    en: {
      title: 'Compress Image Online: Reduce Photo Size in KB, Free', h1: 'Compress image online and reduce the photo size in KB',
      description: 'Compress JPG, PNG and WebP photos in your browser. Pick the quality, see the new size in KB at once and download. Nothing is uploaded.',
      primary: 'compress image online', secondary: ['reduce photo size in kb', 'image compressor'],
      intro: 'Drop one or more photos, choose a quality, and get smaller files in a few seconds. The before and after size in KB is shown for every photo.',
      how: ['Tap the box and choose your photos, or drag them in. You can add many at once.', 'Move the quality slider. Around 70 keeps a photo sharp for forms and WhatsApp; lower numbers give a smaller file.', 'Optionally set a maximum width, for example 1280 pixels, to shrink big camera photos much further.', 'Press Compress, check the new sizes, then download each file or all of them as one zip.'],
      notes: ['Most phone photos are 3 to 8 MB, far more than a website form, a job portal or an email needs. Compressing to JPEG or WebP at about 70 percent quality usually cuts a photo to 10 to 20 percent of its size without a visible change on a phone screen.', 'Compression works best on photos. A PNG screenshot or logo with flat colours does not shrink much when it is saved again as PNG, so this tool lets you save the result as JPEG or WebP instead. If the picture has a transparent background, JPEG will fill it with white.', PRIV_EN],
      faqs: [{ q: 'How do I reduce a photo to under 100 KB?', a: 'Set the maximum width to about 800 pixels and the quality to 60, then press Compress. If the result is still above 100 KB, lower the quality in steps of 10 until it fits. Photos with a lot of detail need a lower quality than plain ones.' }, { q: 'Does compressing lower the photo quality?', a: 'Yes, a little. JPEG and WebP compression removes detail the eye hardly notices. The original file is never changed, so you can always try again with a higher quality.' }, { q: 'Are my photos uploaded anywhere?', a: 'No. The photo is compressed by your own browser. Nothing is sent to our server, which is why the tool also works for ID photos and scanned documents.' }],
    },
    hi: {
      title: 'फोटो का साइज़ कम करें: इमेज KB में छोटी करें, मुफ़्त', h1: 'फोटो का साइज़ कम करें: इमेज को KB में छोटा करें',
      description: 'JPG, PNG और WebP फोटो को ब्राउज़र में ही छोटा करें। क्वालिटी चुनें, नया साइज़ KB में तुरंत देखें और डाउनलोड करें। कुछ भी अपलोड नहीं होता।',
      primary: 'फोटो का साइज़ कम करें', secondary: ['इमेज कंप्रेस ऑनलाइन', 'फोटो kb में छोटी करें'],
      intro: 'एक या कई फोटो डालें, क्वालिटी चुनें और कुछ सेकंड में छोटी फ़ाइलें पाएं। हर फोटो का पहले और बाद का साइज़ KB में दिखता है।',
      how: ['बॉक्स पर टैप करके अपनी फोटो चुनें, या उन्हें खींचकर डालें। एक साथ कई फोटो जोड़ सकते हैं।', 'क्वालिटी स्लाइडर चलाएं। फॉर्म और WhatsApp के लिए करीब 70 पर फोटो साफ़ रहती है; कम संख्या का मतलब छोटी फ़ाइल।', 'चाहें तो अधिकतम चौड़ाई तय करें, जैसे 1280 पिक्सल। इससे कैमरे की बड़ी फोटो और भी छोटी हो जाती है।', 'कंप्रेस दबाएं, नए साइज़ देखें, फिर हर फ़ाइल अलग से या सब एक zip में डाउनलोड करें।'],
      notes: ['ज़्यादातर फोन की फोटो 3 से 8 MB की होती है, जो किसी वेबसाइट फॉर्म, जॉब पोर्टल या ईमेल के लिए बहुत ज़्यादा है। JPEG या WebP में करीब 70 प्रतिशत क्वालिटी पर कंप्रेस करने से फोन की स्क्रीन पर बिना फर्क दिखे फोटो अक्सर अपने साइज़ के 10 से 20 प्रतिशत की रह जाती है।', 'कंप्रेशन फोटो पर सबसे अच्छा काम करता है। सपाट रंगों वाले PNG स्क्रीनशॉट या लोगो को दोबारा PNG में सेव करने पर वे ज़्यादा छोटे नहीं होते, इसलिए इस टूल में नतीजा JPEG या WebP में सेव करने का विकल्प है। अगर फोटो का बैकग्राउंड पारदर्शी है, तो JPEG उसे सफ़ेद भर देगा।', PRIV_HI],
      faqs: [{ q: 'फोटो को 100 KB से कम कैसे करें?', a: 'अधिकतम चौड़ाई करीब 800 पिक्सल और क्वालिटी 60 रखकर कंप्रेस दबाएं। अगर नतीजा अब भी 100 KB से ऊपर है, तो क्वालिटी 10-10 घटाते जाएं। ज़्यादा बारीकी वाली फोटो को सादी फोटो से कम क्वालिटी चाहिए।' }, { q: 'क्या कंप्रेस करने से फोटो की क्वालिटी घटती है?', a: 'हां, थोड़ी। JPEG और WebP कंप्रेशन वह बारीकी हटाता है जो आंख को मुश्किल से दिखती है। आपकी असली फ़ाइल नहीं बदलती, इसलिए ज़्यादा क्वालिटी के साथ दोबारा कोशिश कर सकते हैं।' }, { q: 'क्या मेरी फोटो कहीं अपलोड होती है?', a: 'नहीं। फोटो आपके अपने ब्राउज़र में ही कंप्रेस होती है। हमारे सर्वर पर कुछ नहीं जाता, इसीलिए यह टूल आईडी फोटो और स्कैन किए दस्तावेज़ों के लिए भी सुरक्षित है।' }],
    },
  },
  {
    slug: 'image-resizer', kind: 'img-resize', accept: 'image/jpeg,image/png,image/webp',
    en: {
      title: 'Resize Image Online: Change Photo Width and Height, Free', h1: 'Resize image online to an exact width, height or percentage',
      description: 'Resize JPG, PNG and WebP photos to exact pixels or a percentage. Keep the aspect ratio, choose the output format and download. Works in your browser.',
      primary: 'resize image online', secondary: ['change photo size in pixels', 'image resizer'],
      intro: 'Set the width and height in pixels, or scale by a percentage, and download the resized photos. The aspect ratio can stay locked so nothing looks stretched.',
      how: ['Choose one or more photos from your device.', 'Pick the mode: exact pixels (width and height) or a percentage of the original size.', 'Keep Lock aspect ratio ticked to change only one side and let the other follow. Untick it to force an exact width and height.', 'Choose the output format, press Resize and download the files.'],
      notes: ['Resizing is different from compressing. Resizing changes how many pixels the picture has, for example from 4000 by 3000 to 800 by 600. Compressing keeps the pixels and stores them more tightly. Many portals ask for an exact size such as 200 by 230 pixels, and that is what this tool is for.', 'Making a photo larger than the original does not add detail; it only stretches the pixels and looks soft. If you must enlarge, stay under about 150 percent. When the exact size has a different shape from the original, untick the aspect lock and crop the photo first on your phone so faces are not squashed.', PRIV_EN],
      faqs: [{ q: 'How do I resize a photo to 200 by 230 pixels?', a: 'Choose Exact pixels, untick Lock aspect ratio, type 200 for width and 230 for height, and press Resize. If the face looks squashed, crop the photo to the same shape first and then resize it.' }, { q: 'What is the difference between resizing and compressing?', a: 'Resizing changes the number of pixels, so the picture looks smaller on screen and the file usually becomes smaller too. Compressing keeps the pixels and reduces the file size by storing the picture more tightly.' }, { q: 'Which format should I choose for the output?', a: 'Use JPEG for photos, PNG when you need a transparent background or sharp text, and WebP for the smallest file on modern phones. Some government forms accept only JPEG, so check the form first.' }],
    },
    hi: {
      title: 'फोटो का साइज़ बदलें: चौड़ाई और ऊंचाई पिक्सल में, मुफ़्त', h1: 'फोटो का साइज़ बदलें: सही चौड़ाई, ऊंचाई या प्रतिशत में',
      description: 'JPG, PNG और WebP फोटो का साइज़ पिक्सल या प्रतिशत में बदलें। अनुपात बनाए रखें, फॉर्मेट चुनें और डाउनलोड करें। सब कुछ ब्राउज़र में।',
      primary: 'फोटो का साइज़ बदलें', secondary: ['फोटो पिक्सल में बदलें', 'इमेज रीसाइज़ ऑनलाइन'],
      intro: 'चौड़ाई और ऊंचाई पिक्सल में तय करें, या प्रतिशत से घटाएं-बढ़ाएं, और बदली हुई फोटो डाउनलोड करें। अनुपात लॉक रह सकता है ताकि फोटो खिंची हुई न दिखे।',
      how: ['अपने डिवाइस से एक या कई फोटो चुनें।', 'तरीका चुनें: सही पिक्सल (चौड़ाई और ऊंचाई) या असली साइज़ का प्रतिशत।', 'अनुपात लॉक टिक रखें तो एक तरफ़ बदलने पर दूसरी अपने आप बदलेगी। सही चौड़ाई और ऊंचाई ज़बरदस्ती चाहिए तो टिक हटा दें।', 'आउटपुट फॉर्मेट चुनें, रीसाइज़ दबाएं और फ़ाइलें डाउनलोड करें।'],
      notes: ['रीसाइज़ करना और कंप्रेस करना अलग बातें हैं। रीसाइज़ में फोटो के पिक्सल की गिनती बदलती है, जैसे 4000 गुणा 3000 से 800 गुणा 600। कंप्रेस में पिक्सल वही रहते हैं और उन्हें ज़्यादा कसकर सेव किया जाता है। कई पोर्टल 200 गुणा 230 पिक्सल जैसा सही साइज़ मांगते हैं, और यह टूल उसी के लिए है।', 'फोटो को असली से बड़ा करने पर बारीकी नहीं बढ़ती; पिक्सल बस खिंच जाते हैं और फोटो धुंधली लगती है। बड़ा करना ही पड़े तो करीब 150 प्रतिशत से ऊपर न जाएं। जब मांगा गया साइज़ असली फोटो की बनावट से अलग हो, तो अनुपात लॉक हटाने से पहले फोन में फोटो क्रॉप कर लें, ताकि चेहरा पिचका हुआ न दिखे।', PRIV_HI],
      faqs: [{ q: 'फोटो को 200 गुणा 230 पिक्सल कैसे करें?', a: 'सही पिक्सल चुनें, अनुपात लॉक का टिक हटाएं, चौड़ाई में 200 और ऊंचाई में 230 लिखें और रीसाइज़ दबाएं। अगर चेहरा पिचका दिखे, तो पहले फोटो को उसी बनावट में क्रॉप करें और फिर रीसाइज़ करें।' }, { q: 'रीसाइज़ और कंप्रेस में क्या फर्क है?', a: 'रीसाइज़ से पिक्सल की गिनती बदलती है, इसलिए फोटो स्क्रीन पर छोटी दिखती है और फ़ाइल भी अक्सर छोटी हो जाती है। कंप्रेस में पिक्सल वही रहते हैं और फ़ाइल को ज़्यादा कसकर सेव करके छोटा किया जाता है।' }, { q: 'आउटपुट में कौन-सा फॉर्मेट चुनूं?', a: 'फोटो के लिए JPEG, पारदर्शी बैकग्राउंड या साफ़ अक्षरों के लिए PNG, और नए फोन पर सबसे छोटी फ़ाइल के लिए WebP। कुछ सरकारी फॉर्म सिर्फ़ JPEG लेते हैं, इसलिए पहले फॉर्म की शर्त देख लें।' }],
    },
  },
  {
    slug: 'image-converter', kind: 'img-convert', accept: 'image/jpeg,image/png,image/webp',
    en: {
      title: 'Image Converter: JPG to PNG, PNG to JPG and WebP, Free', h1: 'Image converter for JPG, PNG and WebP, in your browser',
      description: 'Convert photos between JPG, PNG and WebP in your browser. Many files at once, quality control, instant download and nothing uploaded.',
      primary: 'image converter', secondary: ['jpg to png converter', 'png to jpg converter'],
      intro: 'Choose the photos, pick the format you need and download the converted copies. Use it to turn PNG screenshots into small JPEG files, or WebP images into JPG that every app opens.',
      how: ['Add your images. JPG, PNG and WebP are accepted.', 'Select the output format: JPEG, PNG or WebP.', 'For JPEG and WebP, set the quality. Higher numbers keep more detail and give a bigger file.', 'Press Convert and download the files one by one, or all together in a zip.'],
      notes: ['JPEG is the safe choice for photos and is accepted almost everywhere. PNG keeps sharp edges and transparency, which suits screenshots, logos and signatures, but photo files in PNG are large. WebP is newer and gives smaller files than both, although a few older apps and some government sites still refuse it.', 'Converting from JPEG to PNG does not bring back detail that JPEG already threw away, it only changes the container, so the file often becomes larger. Converting a transparent PNG to JPEG fills the transparent area with white, because JPEG has no transparency.', PRIV_EN],
      faqs: [{ q: 'How do I convert WebP to JPG?', a: 'Add the WebP file, choose JPEG as the output format, keep the quality at about 90 and press Convert. Phones that save photos as WebP will then give you a JPG that every app and form accepts.' }, { q: 'Why is my PNG bigger after converting from JPG?', a: 'PNG stores every pixel without losing detail, while JPG throws away detail to save space. Turning a JPG into PNG cannot restore what was lost, so the file just gets bigger. Keep JPG for photos.' }, { q: 'Can I convert many images together?', a: 'Yes. Select as many as your device can handle. Each one is converted in turn and you can download them as a single zip file.' }],
    },
    hi: {
      title: 'इमेज कन्वर्टर: JPG से PNG, PNG से JPG और WebP, मुफ़्त', h1: 'JPG, PNG और WebP इमेज कन्वर्टर, ब्राउज़र में ही',
      description: 'फोटो को JPG, PNG और WebP में बदलें, सीधे ब्राउज़र में। एक साथ कई फ़ाइलें, क्वालिटी का नियंत्रण, तुरंत डाउनलोड और कुछ भी अपलोड नहीं।',
      primary: 'इमेज कन्वर्टर', secondary: ['jpg से png', 'png से jpg कन्वर्टर'],
      intro: 'फोटो चुनें, जिस फॉर्मेट में चाहिए वह चुनें और बदली हुई कॉपी डाउनलोड करें। PNG स्क्रीनशॉट को छोटी JPEG फ़ाइल बनाने या WebP इमेज को ऐसी JPG बनाने में काम आता है जो हर ऐप में खुले।',
      how: ['अपनी इमेज जोड़ें। JPG, PNG और WebP चलती हैं।', 'आउटपुट फॉर्मेट चुनें: JPEG, PNG या WebP।', 'JPEG और WebP के लिए क्वालिटी तय करें। ज़्यादा संख्या में बारीकी ज़्यादा रहती है और फ़ाइल बड़ी होती है।', 'कन्वर्ट दबाएं और फ़ाइलें एक-एक करके या सब साथ में zip में डाउनलोड करें।'],
      notes: ['फोटो के लिए JPEG सबसे सुरक्षित चुनाव है और लगभग हर जगह चलता है। PNG तीखे किनारे और पारदर्शिता रखता है, जो स्क्रीनशॉट, लोगो और हस्ताक्षर के लिए ठीक है, पर PNG में फोटो की फ़ाइल बड़ी होती है। WebP नया है और दोनों से छोटी फ़ाइल देता है, हालांकि कुछ पुराने ऐप और कुछ सरकारी साइटें अब भी उसे नहीं लेतीं।', 'JPEG से PNG बनाने पर वह बारीकी वापस नहीं आती जो JPEG पहले ही हटा चुका है; सिर्फ़ फ़ाइल का रूप बदलता है, इसलिए फ़ाइल अक्सर बड़ी हो जाती है। पारदर्शी PNG को JPEG बनाने पर पारदर्शी हिस्सा सफ़ेद हो जाता है, क्योंकि JPEG में पारदर्शिता नहीं होती।', PRIV_HI],
      faqs: [{ q: 'WebP को JPG में कैसे बदलें?', a: 'WebP फ़ाइल जोड़ें, आउटपुट में JPEG चुनें, क्वालिटी करीब 90 रखें और कन्वर्ट दबाएं। जिन फोन में फोटो WebP में सेव होती है, वहां इससे ऐसी JPG मिलती है जो हर ऐप और फॉर्म में चलती है।' }, { q: 'JPG से PNG बनाने पर फ़ाइल बड़ी क्यों हो गई?', a: 'PNG हर पिक्सल को बिना बारीकी खोए रखता है, जबकि JPG जगह बचाने के लिए बारीकी हटा देता है। JPG को PNG बनाने से खोई बारीकी वापस नहीं आती, फ़ाइल बस बड़ी हो जाती है। फोटो के लिए JPG ही रखें।' }, { q: 'क्या कई इमेज एक साथ बदल सकते हैं?', a: 'हां। जितनी आपका डिवाइस संभाल सके उतनी चुनें। हर एक बारी-बारी से बदलती है और आप उन्हें एक zip फ़ाइल में डाउनलोड कर सकते हैं।' }],
    },
  },
  {
    slug: 'merge-pdf', kind: 'pdf-merge', accept: 'application/pdf',
    en: {
      title: 'Merge PDF Files Online: Combine PDFs into One, Free', h1: 'Merge PDF files online and combine them into one document',
      description: 'Join several PDF files into a single PDF in your browser. Reorder the files, then download. Free, no sign-in and nothing is uploaded.',
      primary: 'merge pdf files', secondary: ['combine pdf online', 'join pdf'],
      intro: 'Add two or more PDFs, put them in the order you want and download one combined file. Handy for joining ID proof, address proof and photo into a single upload.',
      how: ['Choose the PDF files, or drag them in. Add more at any time.', 'Use the up and down buttons to set the order. The first file becomes the first pages.', 'Remove any file you added by mistake.', 'Press Merge PDFs and download the combined file.'],
      notes: ['Many job portals, bank forms and visa sites accept only one PDF with a size limit. Merging your Aadhaar, PAN and bank statement into a single file solves that, and you can then use the PDF compressor of your phone or our image compressor on scans if the limit is small.', 'The pages are copied as they are, so text stays selectable and the layout does not change. Password protected PDFs cannot be merged until the password is removed. Very large files, over about 100 MB in total, may be slow on an older phone because everything happens on your device.', PRIV_EN],
      faqs: [{ q: 'How do I merge PDF files on my phone?', a: 'Open this page in your phone browser, tap the box, choose the PDFs from your files, set the order and press Merge PDFs. The merged file is saved to your downloads folder.' }, { q: 'Will merging change the quality of my PDF?', a: 'No. Pages are copied without being re-rendered, so text, images and layout stay exactly as they were. Only the page order and the file count change.' }, { q: 'Why does my protected PDF not merge?', a: 'A PDF locked with a password cannot be read by the browser. Remove the password first with the app that created it, then add the file here again.' }],
    },
    hi: {
      title: 'पीडीएफ जोड़ें: कई PDF को एक में मिलाएं, ऑनलाइन मुफ़्त', h1: 'पीडीएफ जोड़ें: कई PDF फ़ाइलों को एक दस्तावेज़ में मिलाएं',
      description: 'कई PDF फ़ाइलों को ब्राउज़र में ही एक PDF में जोड़ें। फ़ाइलों का क्रम बदलें और डाउनलोड करें। मुफ़्त, साइन-इन नहीं और कुछ अपलोड नहीं होता।',
      primary: 'पीडीएफ जोड़ें', secondary: ['पीडीएफ मर्ज ऑनलाइन', 'कई पीडीएफ एक में'],
      intro: 'दो या ज़्यादा PDF जोड़ें, मनचाहा क्रम तय करें और एक मिली हुई फ़ाइल डाउनलोड करें। पहचान पत्र, पते का सबूत और फोटो को एक ही अपलोड में भेजने के लिए काम का है।',
      how: ['PDF फ़ाइलें चुनें या खींचकर डालें। बाद में और भी जोड़ सकते हैं।', 'ऊपर-नीचे बटन से क्रम तय करें। पहली फ़ाइल के पेज सबसे पहले आएंगे।', 'गलती से जुड़ी कोई फ़ाइल हो तो उसे हटा दें।', 'पीडीएफ जोड़ें दबाएं और मिली हुई फ़ाइल डाउनलोड करें।'],
      notes: ['कई जॉब पोर्टल, बैंक फॉर्म और वीज़ा साइटें साइज़ की सीमा के साथ सिर्फ़ एक PDF लेती हैं। आधार, पैन और बैंक स्टेटमेंट को एक फ़ाइल में जोड़ने से यह दिक्कत हल हो जाती है, और सीमा छोटी हो तो स्कैन की फोटो को पहले हमारे इमेज कंप्रेसर से छोटा कर सकते हैं।', 'पेज जैसे हैं वैसे ही कॉपी होते हैं, इसलिए टेक्स्ट चुना जा सकता है और लेआउट नहीं बदलता। पासवर्ड वाली PDF तब तक नहीं जुड़ सकती जब तक पासवर्ड हटाया न जाए। कुल 100 MB से बड़ी फ़ाइलें पुराने फोन पर धीमी चल सकती हैं, क्योंकि सारा काम आपके डिवाइस पर होता है।', PRIV_HI],
      faqs: [{ q: 'फोन पर PDF फ़ाइलें कैसे जोड़ें?', a: 'इस पेज को फोन के ब्राउज़र में खोलें, बॉक्स पर टैप करें, फ़ाइलों में से PDF चुनें, क्रम तय करें और पीडीएफ जोड़ें दबाएं। मिली हुई फ़ाइल आपके डाउनलोड फ़ोल्डर में सेव हो जाती है।' }, { q: 'क्या जोड़ने से PDF की क्वालिटी बदलती है?', a: 'नहीं। पेज दोबारा बनाए बिना कॉपी होते हैं, इसलिए टेक्स्ट, इमेज और लेआउट वैसे ही रहते हैं। सिर्फ़ पेजों का क्रम और फ़ाइलों की गिनती बदलती है।' }, { q: 'मेरी सुरक्षित PDF क्यों नहीं जुड़ रही?', a: 'पासवर्ड से बंद PDF को ब्राउज़र पढ़ नहीं सकता। पहले उसे बनाने वाले ऐप से पासवर्ड हटाएं, फिर फ़ाइल यहां दोबारा जोड़ें।' }],
    },
  },
  {
    slug: 'split-pdf', kind: 'pdf-split', accept: 'application/pdf',
    en: {
      title: 'Split PDF Online: Extract Pages from a PDF, Free', h1: 'Split PDF: extract the pages you need',
      description: 'Pull selected pages out of a PDF, or split every page into its own file. Runs in your browser, nothing is uploaded, no sign-in needed.',
      primary: 'split pdf', secondary: ['extract pages from pdf', 'separate pdf pages'],
      intro: 'Open a PDF, type the pages you want, such as 1-3,5, and download them as a new PDF. Or split the whole file into one PDF per page.',
      how: ['Choose the PDF. The page count appears once it is read.', 'Pick Extract pages and type the pages, for example 1-3,5,8. Or pick Every page separately.', 'Press Split PDF.', 'Download the new PDF, or the zip with one file per page.'],
      notes: ['Page ranges use a dash for a run of pages and commas between groups. Typing 2-4,7 gives pages 2, 3, 4 and 7, in that order. Typing 5-3 is not allowed, write 3-5 instead. Pages are numbered from 1 as shown in a PDF reader, not by the number printed on the page.', 'Extracting pages is useful when a portal wants only the first page of a long document, or when you need to send only the signed page of a contract. Splitting every page is handy for scanned bundles where each page is a separate certificate. The extracted pages keep their text and images exactly.', PRIV_EN],
      faqs: [{ q: 'How do I take only page 1 out of a PDF?', a: 'Choose the file, pick Extract pages, type 1 and press Split PDF. The downloaded PDF contains only that page.' }, { q: 'Can I split a PDF into separate files for each page?', a: 'Yes. Choose Every page separately. You get a zip file that holds one small PDF for every page of the original.' }, { q: 'Does splitting reduce the quality?', a: 'No. The pages are copied as they are, so the text stays selectable and images keep their quality. The file is smaller only because it has fewer pages.' }],
    },
    hi: {
      title: 'पीडीएफ के पेज अलग करें: PDF से चुने हुए पेज निकालें', h1: 'पीडीएफ के पेज अलग करें और ज़रूरी पेज निकालें',
      description: 'PDF में से चुने हुए पेज निकालें, या हर पेज की अलग फ़ाइल बनाएं। ब्राउज़र में ही चलता है, कुछ अपलोड नहीं होता और साइन-इन नहीं चाहिए।',
      primary: 'पीडीएफ के पेज अलग करें', secondary: ['पीडीएफ से पेज निकालें', 'पीडीएफ स्प्लिट'],
      intro: 'PDF खोलें, जो पेज चाहिए वे लिखें, जैसे 1-3,5, और उन्हें नई PDF की तरह डाउनलोड करें। या पूरी फ़ाइल को हर पेज की अलग PDF में बांटें।',
      how: ['PDF चुनें। पढ़ने के बाद पेजों की गिनती दिख जाती है।', 'पेज निकालें चुनकर पेज लिखें, जैसे 1-3,5,8। या हर पेज अलग चुनें।', 'पीडीएफ अलग करें दबाएं।', 'नई PDF डाउनलोड करें, या वह zip जिसमें हर पेज की एक फ़ाइल है।'],
      notes: ['पेजों की लगातार कड़ी के लिए डैश और समूहों के बीच कॉमा लगता है। 2-4,7 लिखने पर पेज 2, 3, 4 और 7 उसी क्रम में मिलते हैं। 5-3 लिखना मना है, उसकी जगह 3-5 लिखें। पेज की गिनती PDF रीडर की तरह 1 से शुरू होती है, पेज पर छपे नंबर से नहीं।', 'किसी लंबे दस्तावेज़ का सिर्फ़ पहला पेज पोर्टल को भेजना हो, या अनुबंध का सिर्फ़ दस्तखत वाला पेज देना हो, तो पेज निकालना काम आता है। हर पेज अलग करना उन स्कैन बंडलों के लिए सही है जिनमें हर पेज एक अलग प्रमाणपत्र है। निकाले गए पेजों में टेक्स्ट और इमेज वैसे ही रहते हैं।', PRIV_HI],
      faqs: [{ q: 'PDF में से सिर्फ़ पेज 1 कैसे निकालें?', a: 'फ़ाइल चुनें, पेज निकालें चुनें, 1 लिखें और पीडीएफ अलग करें दबाएं। डाउनलोड हुई PDF में सिर्फ़ वही पेज होगा।' }, { q: 'क्या PDF को हर पेज की अलग फ़ाइल में बांट सकते हैं?', a: 'हां। हर पेज अलग चुनें। आपको एक zip फ़ाइल मिलेगी जिसमें असली PDF के हर पेज की एक छोटी PDF होगी।' }, { q: 'क्या अलग करने से क्वालिटी घटती है?', a: 'नहीं। पेज जैसे हैं वैसे ही कॉपी होते हैं, इसलिए टेक्स्ट चुना जा सकता है और इमेज की क्वालिटी वही रहती है। फ़ाइल सिर्फ़ इसलिए छोटी होती है कि उसमें पेज कम होते हैं।' }],
    },
  },
  {
    slug: 'jpg-to-pdf', kind: 'img-to-pdf', accept: 'image/jpeg,image/png,image/webp',
    en: {
      title: 'JPG to PDF Converter: Make a PDF from Photos, Free', h1: 'JPG to PDF converter: turn photos into one PDF',
      description: 'Combine JPG, PNG or WebP photos into a single PDF in your browser. Choose A4 or the photo size, set the order and download. Nothing is uploaded.',
      primary: 'jpg to pdf converter', secondary: ['photo to pdf', 'convert image to pdf'],
      intro: 'Add your photos or scans, arrange them, and download one PDF with one photo per page. Good for certificates, bills and ID cards photographed with a phone.',
      how: ['Add the photos. JPG, PNG and WebP work.', 'Set the order with the up and down buttons and remove any extra photo.', 'Choose the page: A4 with a margin, or each page the same size as its photo.', 'Press Create PDF and download it.'],
      notes: ['A4 pages with a small margin look like a proper document and print well. Matching the photo size keeps the picture edge to edge, which suits scanned receipts. Photos keep their own resolution inside the PDF, so a very large photo gives a large PDF. Shrink big photos first with the image compressor if the portal has a size limit.', 'The photos are placed upright and are not rotated automatically. If a photo from your phone looks sideways in the result, rotate it in your gallery app first. Photos with a transparent background are placed on a white page.', PRIV_EN],
      faqs: [{ q: 'How do I make a PDF from my phone photos?', a: 'Open this page, tap the box and choose the photos from your gallery, set the order, pick A4, and press Create PDF. The PDF is saved in your downloads folder.' }, { q: 'Can I put several photos on separate pages?', a: 'Yes. Every photo gets its own page, in the order shown in the list. Use the up and down buttons to change the order.' }, { q: 'How can I keep the PDF small?', a: 'Compress or resize the photos first with the image compressor, then convert them. A PDF cannot be smaller than the photos inside it.' }],
    },
    hi: {
      title: 'फोटो से पीडीएफ बनाएं: JPG to PDF कन्वर्टर, मुफ़्त', h1: 'फोटो से पीडीएफ बनाएं: कई फोटो को एक PDF में बदलें',
      description: 'JPG, PNG या WebP फोटो को ब्राउज़र में ही एक PDF में जोड़ें। A4 या फोटो के साइज़ का पेज चुनें, क्रम तय करें और डाउनलोड करें। कुछ अपलोड नहीं होता।',
      primary: 'फोटो से पीडीएफ बनाएं', secondary: ['jpg to pdf', 'इमेज को पीडीएफ में बदलें'],
      intro: 'अपनी फोटो या स्कैन जोड़ें, उन्हें क्रम में लगाएं और हर पेज पर एक फोटो वाली एक PDF डाउनलोड करें। फोन से खींचे गए प्रमाणपत्र, बिल और आईडी कार्ड के लिए सही है।',
      how: ['फोटो जोड़ें। JPG, PNG और WebP चलती हैं।', 'ऊपर-नीचे बटन से क्रम तय करें और फालतू फोटो हटा दें।', 'पेज चुनें: मार्जिन के साथ A4, या हर पेज उसकी फोटो के बराबर।', 'पीडीएफ बनाएं दबाएं और उसे डाउनलोड करें।'],
      notes: ['थोड़े मार्जिन वाले A4 पेज असली दस्तावेज़ जैसे लगते हैं और प्रिंट अच्छा आता है। फोटो के बराबर पेज रखने से तस्वीर किनारे तक फैली रहती है, जो स्कैन की हुई रसीदों के लिए ठीक है। PDF के अंदर फोटो अपना रिज़ॉल्यूशन रखती है, इसलिए बहुत बड़ी फोटो से बड़ी PDF बनती है। पोर्टल की साइज़ सीमा हो तो पहले बड़ी फोटो को इमेज कंप्रेसर से छोटा करें।', 'फोटो सीधी रखी जाती हैं और अपने आप घुमाई नहीं जातीं। अगर फोन की फोटो नतीजे में आड़ी दिखे, तो पहले गैलरी ऐप में उसे घुमा लें। पारदर्शी बैकग्राउंड वाली फोटो सफ़ेद पेज पर रखी जाती हैं।', PRIV_HI],
      faqs: [{ q: 'फोन की फोटो से PDF कैसे बनाएं?', a: 'यह पेज खोलें, बॉक्स पर टैप करके गैलरी से फोटो चुनें, क्रम तय करें, A4 चुनें और पीडीएफ बनाएं दबाएं। PDF आपके डाउनलोड फ़ोल्डर में सेव हो जाती है।' }, { q: 'क्या कई फोटो अलग-अलग पेज पर रख सकते हैं?', a: 'हां। हर फोटो को अपना पेज मिलता है, उसी क्रम में जो सूची में दिखता है। क्रम बदलने के लिए ऊपर-नीचे बटन इस्तेमाल करें।' }, { q: 'PDF को छोटा कैसे रखें?', a: 'पहले फोटो को इमेज कंप्रेसर से कंप्रेस या रीसाइज़ करें, फिर उन्हें बदलें। PDF अपनी फोटो से छोटी नहीं हो सकती।' }],
    },
  },
  {
    slug: 'csv-to-excel', kind: 'csv-to-xlsx', accept: '.csv,.txt,text/csv',
    en: {
      title: 'CSV to Excel Converter: Make an XLSX File Online, Free', h1: 'CSV to Excel converter: turn a CSV file into an XLSX workbook',
      description: 'Convert a CSV file to an Excel XLSX workbook in your browser. Commas, semicolons and tabs are detected, numbers stay numbers. Nothing is uploaded.',
      primary: 'csv to excel converter', secondary: ['csv to xlsx file', 'open csv in excel'],
      intro: 'Choose a CSV file and download it as an Excel workbook. Numbers become real numbers, so sums and filters work as soon as you open the file.',
      how: ['Choose your CSV file. Text files with a .txt ending also work.', 'The separator (comma, semicolon or tab) is detected for you and you can change it.', 'Check the preview of the first rows.', 'Press Convert to XLSX and download the workbook.'],
      notes: ['Opening a CSV directly in Excel often goes wrong: long numbers like phone numbers lose digits, leading zeros disappear, and Hindi text turns into strange symbols. This converter reads the file as UTF-8, so Hindi and other languages come through correctly, and writes proper cells.', 'Cells that look like plain numbers are stored as numbers. Anything with a leading zero, such as a pin code 011234 or a phone number, is kept as text so that no digit is lost. The workbook has one sheet with your data. Formatting such as colours and column widths is not part of a CSV, so add that in Excel afterwards.', PRIV_EN],
      faqs: [{ q: 'How do I convert a CSV file to Excel?', a: 'Choose the CSV file here, check the preview and press Convert to XLSX. The workbook downloads at once and opens in Excel, Google Sheets or LibreOffice.' }, { q: 'Why does Hindi text look broken when I open a CSV in Excel?', a: 'Excel often guesses the wrong encoding for CSV files. This tool reads the file as UTF-8, so Hindi text stays correct in the XLSX workbook it creates.' }, { q: 'Will leading zeros in phone numbers or pin codes be kept?', a: 'Yes. Values that start with a zero are stored as text, so 0123 stays 0123 instead of becoming 123.' }],
    },
    hi: {
      title: 'सीएसवी से एक्सेल बनाएं: CSV to Excel कन्वर्टर, मुफ़्त', h1: 'सीएसवी से एक्सेल बनाएं: CSV फ़ाइल को XLSX वर्कबुक में बदलें',
      description: 'CSV फ़ाइल को ब्राउज़र में ही Excel XLSX वर्कबुक में बदलें। कॉमा, सेमीकोलन और टैब पहचाने जाते हैं, संख्याएं संख्या ही रहती हैं। कुछ अपलोड नहीं होता।',
      primary: 'सीएसवी से एक्सेल बनाएं', secondary: ['csv फ़ाइल से एक्सेल वर्कबुक', 'csv फ़ाइल एक्सेल में खोलें'],
      intro: 'CSV फ़ाइल चुनें और उसे Excel वर्कबुक की तरह डाउनलोड करें। संख्याएं असली संख्या बनती हैं, इसलिए फ़ाइल खोलते ही जोड़ और फ़िल्टर काम करते हैं।',
      how: ['अपनी CSV फ़ाइल चुनें। .txt वाली टेक्स्ट फ़ाइल भी चलती है।', 'अलग करने वाला चिह्न (कॉमा, सेमीकोलन या टैब) अपने आप पहचाना जाता है, और आप उसे बदल सकते हैं।', 'पहली कुछ पंक्तियों का प्रीव्यू देखें।', 'XLSX में बदलें दबाएं और वर्कबुक डाउनलोड करें।'],
      notes: ['CSV को सीधे Excel में खोलने पर अक्सर गड़बड़ होती है: फोन नंबर जैसी लंबी संख्याओं के अंक कट जाते हैं, शुरू के शून्य गायब हो जाते हैं और हिंदी टेक्स्ट अजीब चिह्नों में बदल जाता है। यह कन्वर्टर फ़ाइल को UTF-8 में पढ़ता है, इसलिए हिंदी और दूसरी भाषाएं सही आती हैं, और सही सेल बनाता है।', 'जो सेल सादी संख्या जैसे दिखते हैं वे संख्या की तरह सेव होते हैं। शुरू में शून्य वाली कोई भी चीज़, जैसे पिन कोड 011234 या फोन नंबर, टेक्स्ट की तरह रखी जाती है ताकि कोई अंक न कटे। वर्कबुक में आपके डेटा की एक शीट होती है। रंग और कॉलम की चौड़ाई जैसी सजावट CSV में होती ही नहीं, इसलिए वह बाद में Excel में लगाएं।', PRIV_HI],
      faqs: [{ q: 'CSV फ़ाइल को Excel में कैसे बदलें?', a: 'यहां CSV फ़ाइल चुनें, प्रीव्यू देखें और XLSX में बदलें दबाएं। वर्कबुक तुरंत डाउनलोड होती है और Excel, Google Sheets या LibreOffice में खुलती है।' }, { q: 'CSV को Excel में खोलने पर हिंदी टेक्स्ट बिगड़ा क्यों दिखता है?', a: 'Excel अक्सर CSV की एन्कोडिंग गलत मान लेता है। यह टूल फ़ाइल को UTF-8 में पढ़ता है, इसलिए बनी XLSX वर्कबुक में हिंदी टेक्स्ट सही रहता है।' }, { q: 'क्या फोन नंबर या पिन कोड के शुरू के शून्य बने रहेंगे?', a: 'हां। जो वैल्यू शून्य से शुरू होती हैं वे टेक्स्ट की तरह सेव होती हैं, इसलिए 0123, 123 नहीं बनता।' }],
    },
  },
  {
    slug: 'excel-to-csv', kind: 'xlsx-to-csv', accept: '.xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    en: {
      title: 'Save Excel as CSV: Convert XLSX to CSV Online, Free', h1: 'Save Excel as CSV: convert an XLSX sheet to a CSV file',
      description: 'Convert the first sheet of an Excel XLSX file to CSV in your browser, with UTF-8 so Hindi text stays correct. Nothing is uploaded.',
      primary: 'save excel as csv', secondary: ['xlsx file to csv online', 'export excel sheet to csv'],
      intro: 'Choose an XLSX file and download its first sheet as a CSV file that opens in any tool. Hindi and other languages are kept correctly.',
      how: ['Choose your .xlsx file.', 'Pick the separator you need: comma, semicolon or tab.', 'Check the preview of the first rows.', 'Press Convert to CSV and download the file.'],
      notes: ['CSV is a plain text format that almost every program can import, which makes it the usual way to move a list into an accounting tool, a CRM or a mailing service. The file written here uses UTF-8 with a marker at the start, so Excel itself also opens the Hindi text correctly.', 'Only the first sheet is converted, because a CSV file can hold just one table. Formulas are saved as the values they show. Dates are saved as the serial numbers Excel stores inside the file, for example 46023, so format the date column as text in Excel before saving if you need readable dates. Old .xls files are not supported; open them in Excel and save as .xlsx first.', PRIV_EN],
      faqs: [{ q: 'How do I save an Excel sheet as CSV?', a: 'Choose the .xlsx file here, pick the separator and press Convert to CSV. The first sheet downloads as a CSV file you can open in any program.' }, { q: 'Why do my dates show as numbers like 46023?', a: 'Excel stores a date as a counting number internally. This converter writes the stored value. Change the date column to text in Excel before you convert if you want the date to appear as written.' }, { q: 'What happens to formulas and several sheets?', a: 'Formulas are written as the result they show. Only the first sheet is converted, since a CSV file holds a single table. Move the sheet you need to the front if it is not first.' }],
    },
    hi: {
      title: 'एक्सेल को सीएसवी में बदलें: XLSX से CSV कन्वर्टर, मुफ़्त', h1: 'एक्सेल को सीएसवी में बदलें: XLSX शीट को CSV फ़ाइल में सेव करें',
      description: 'Excel XLSX फ़ाइल की पहली शीट को ब्राउज़र में CSV में बदलें। UTF-8 में सेव होती है, इसलिए हिंदी टेक्स्ट सही रहता है। कुछ अपलोड नहीं होता।',
      primary: 'एक्सेल को सीएसवी में बदलें', secondary: ['xlsx फ़ाइल csv में', 'एक्सेल फ़ाइल csv में बदलें'],
      intro: 'XLSX फ़ाइल चुनें और उसकी पहली शीट को ऐसी CSV फ़ाइल की तरह डाउनलोड करें जो हर टूल में खुले। हिंदी और दूसरी भाषाएं सही बनी रहती हैं।',
      how: ['अपनी .xlsx फ़ाइल चुनें।', 'जो अलग करने वाला चिह्न चाहिए वह चुनें: कॉमा, सेमीकोलन या टैब।', 'पहली कुछ पंक्तियों का प्रीव्यू देखें।', 'CSV में बदलें दबाएं और फ़ाइल डाउनलोड करें।'],
      notes: ['CSV एक सादा टेक्स्ट फ़ॉर्मेट है जिसे लगभग हर प्रोग्राम ले सकता है, इसीलिए किसी सूची को अकाउंटिंग टूल, CRM या मेलिंग सर्विस में ले जाने का आम तरीका यही है। यहां बनी फ़ाइल शुरू में चिह्न के साथ UTF-8 में सेव होती है, इसलिए Excel में भी हिंदी टेक्स्ट सही खुलता है।', 'सिर्फ़ पहली शीट बदली जाती है, क्योंकि CSV फ़ाइल में एक ही तालिका रह सकती है। फ़ॉर्मूले वही वैल्यू बनकर सेव होते हैं जो वे दिखाते हैं। तारीखें वे क्रम-संख्याएं बनकर सेव होती हैं जो Excel फ़ाइल के अंदर रखता है, जैसे 46023, इसलिए पढ़ने लायक तारीख चाहिए तो सेव करने से पहले Excel में तारीख वाले कॉलम को टेक्स्ट बना लें। पुरानी .xls फ़ाइलें नहीं चलतीं; उन्हें Excel में खोलकर पहले .xlsx में सेव करें।', PRIV_HI],
      faqs: [{ q: 'Excel शीट को CSV में कैसे सेव करें?', a: 'यहां .xlsx फ़ाइल चुनें, अलग करने वाला चिह्न चुनें और CSV में बदलें दबाएं। पहली शीट CSV फ़ाइल की तरह डाउनलोड हो जाती है जो किसी भी प्रोग्राम में खुलती है।' }, { q: 'मेरी तारीखें 46023 जैसी संख्या क्यों दिख रही हैं?', a: 'Excel तारीख को अंदर एक गिनती की संख्या की तरह रखता है। यह कन्वर्टर वही रखी हुई वैल्यू लिखता है। तारीख जैसी लिखी है वैसी चाहिए तो बदलने से पहले Excel में उस कॉलम को टेक्स्ट बना लें।' }, { q: 'फ़ॉर्मूले और कई शीट का क्या होता है?', a: 'फ़ॉर्मूले उसी नतीजे की तरह लिखे जाते हैं जो वे दिखाते हैं। सिर्फ़ पहली शीट बदली जाती है, क्योंकि CSV में एक ही तालिका होती है। जो शीट चाहिए वह पहली न हो तो उसे आगे ले आएं।' }],
    },
  },
];
export const TOOL_BY_SLUG = Object.fromEntries(TOOLS.map((t) => [t.slug, t]));
