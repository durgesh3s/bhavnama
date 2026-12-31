/** Prose and FAQs for holiday pages. Every sentence that varies takes its data from the model; pick() varies wording per page. */
import type { Lang, FaqItem } from '../../seo/types';
import { pick, listJoin } from '../../lib/text';
import { fmtDate } from '../../lib/format';
import { model, l, yearClosures, monthClosures, dayLabel, monthName, todayStatus, statusWord, nextFor, YEAR } from './model';
import type { StateInfo } from './data';
import { rbiStates, rbiMeta } from './data';
import { appliesTo, WEEKLY_LABEL, weekdayOf, isoOf, daysInMonth, weeklyDatesInMonth, type LongWeekend } from './logic';

const fmtRange = (lw: LongWeekend, lang: Lang) => `${fmtDate(lw.start, lang)} to ${fmtDate(lw.end, lang)} (${lw.days} days)`;

function nationalDate(name: string): string | null {
  const h = model().national2027.find((x) => x.name === name);
  return h ? h.date : null;
}

// ---------- State page ----------
export function stateProse(s: StateInfo, lang: Lang): string[] {
  const m = model();
  const weekly = m.weekly2027.sundays + m.weekly2027.sat2 + m.weekly2027.sat4;
  const nat = m.national2027.length;
  const reg = m.regional2027.length;
  const seed = s.slug;
  const st = todayStatus(s.slug);
  const next = nextFor(s.slug);
  const longest = m.longWeekends2027.slice().sort((a, b) => b.days - a.days)[0];
  const firstReg = m.regional2027[0];
  const natDate = (n: string, fb: string) => nationalDate(n) ?? fb;
  const republic = natDate('Republic Day', `${YEAR}-01-26`);
  const gandhi = natDate('Mahatma Gandhi Jayanti', `${YEAR}-10-02`);
  const typeEn = s.type === 'ut' ? 'union territory' : 'state';
  const typeHi = s.type === 'ut' ? 'केंद्र शासित प्रदेश' : 'राज्य';
  const p: string[] = [];

  if (lang === 'en') {
    p.push(pick(seed + '1', [
      `${s.name} follows the national bank calendar. In ${YEAR} that means ${weekly} weekly closures, ${nat} national holidays and ${reg} regional dates on our list.`,
      `A bank in ${s.name} is shut on ${weekly} days in ${YEAR} because of the weekly rule alone: every Sunday and the second and fourth Saturday of each month.`,
      `Every ${typeEn} follows the same weekly pattern, and ${s.name} is no different. Sundays and 2nd and 4th Saturdays account for ${weekly} closed days in ${YEAR}, before any holiday is added.`,
      `For ${s.name}, the RBI's national calendar applies in full. Expect ${weekly} weekly closures next year, with ${nat} national holidays and ${reg} regional dates sitting on top.`,
    ]));
    p.push(pick(seed + '2', [
      `The status box above answers for today, ${fmtDate(m.today, 'en')}. The table uses the same rules: a Sunday or a 2nd or 4th Saturday is closed, a national holiday closes every bank, and a regional date stays "check with your branch" until a source maps it to ${s.name}.`,
      `Today's answer for ${s.name} is ${statusWord(st, 'en').toLowerCase()}. The rule behind it: weekly closures and national holidays apply everywhere, while a state-only date applies only where a source names the state.`,
      `The answer above is worked out from the same list that builds the year table. Weekly closures come from the calendar, national holidays from the RBI list, and nothing for ${s.name} is guessed.`,
    ]));
    p.push(pick(seed + '3', [
      `Regional dates need care. ${reg} regional entries fall in ${YEAR}, for example ${firstReg ? `${firstReg.name} on ${fmtDate(firstReg.date, 'en')}` : 'the festival dates'}. The RBI matrix is organised by office, and no 2027 state mapping is published yet, so we do not say a ${s.name} branch is open or shut on those days.`,
      `We cannot yet say which regional dates apply in ${s.name}. Our source gives no state mapping for them, so each one is labelled "check with your branch" in the table. If a state notification for ${s.name} is found, the date will move to the state holiday list.`,
      `Regional entries are the one part of the list we cannot settle from the data we have. ${firstReg ? `${firstReg.name} (${fmtDate(firstReg.date, 'en')}) is one example.` : ''} Ask the branch before you plan a visit on those days.`,
    ]));
    p.push(pick(seed + '4', [
      `If your branch is in ${s.capital}, check its notice board for dates that are not in this list, because branch-level closures can differ from the state calendar.`,
      `The list on this page covers ${s.name} as a whole. A branch in ${s.capital} can still close for a local reason, and a quick call to the branch settles any doubt.`,
    ]));
    p.push(pick(seed + '9', [
      `${s.name} is a ${typeEn}, with ${s.capital} as its main administrative centre. For a bank customer, that matters only for branch notices, which can add local dates; the national and weekly rules are the same for a ${typeEn} as for any other.`,
      `Because ${s.name} is a ${typeEn}, the central government's list and the RBI calendar are the main sources. ${s.capital} branches follow those lists, and we have no separate city-level list to add.`,
    ]));
    if (next) {
      p.push(pick(seed + '5', [
        `After today, the next listed holiday that could affect ${s.name} is ${next.name} on ${fmtDate(next.date, 'en')} (${dayLabel(next.date, 'en').split(', ')[1]}).`,
        `The next date on the list for ${s.name} is ${next.name}, on ${fmtDate(next.date, 'en')}. Plan cheque clearing and cash runs around it.`,
      ]));
    } else {
      p.push(`No listed holiday falls after today in our ${YEAR} data for ${s.name}.`);
    }
    if (longest) {
      p.push(pick(seed + '6', [
        `The longest run of closed days in ${YEAR} is ${longest.days} days, from ${fmtDate(longest.start, 'en')} to ${fmtDate(longest.end, 'en')}. Long weekends are counted from national holidays and the weekly rule, so the same stretches hold in ${s.name} unless a state date is added.`,
        `Long weekends for banks in ${s.name} in ${YEAR} include ${m.longWeekends2027.slice(0, 4).map((x) => fmtRange(x, 'en')).join('; ')}. Two-day weekends are normal and are not listed.`,
      ]));
    }
    p.push(pick(seed + '7', [
      `National holidays such as Republic Day on ${fmtDate(republic, 'en')} and Mahatma Gandhi Jayanti on ${fmtDate(gandhi, 'en')} close every bank in ${s.name}. The month tabs show them one by one.`,
      `Republic Day (${fmtDate(republic, 'en')}) and Gandhi Jayanti (${fmtDate(gandhi, 'en')}) are the two fixed national dates in ${YEAR}. Both close banks in ${s.name} whichever branch you visit.`,
    ]));
    p.push(pick(seed + '8', [
      `To keep these dates on your phone, download the ICS file. It holds every closure for ${s.name} from December 2026 to December 2027. The Google Calendar button subscribes to the same file, so updates reach you when the list changes.`,
      `The calendar file for ${s.name} covers December 2026 through 2027. Open it in any calendar app, or use the Google Calendar button to subscribe.`,
    ]));
    p.push(`For the all-India list, go to the bank holidays hub. Month pages show every state's national holidays for one month at a time.`);
  } else {
    p.push(pick(seed + '1', [
      `${s.name_hi} में बैंक राष्ट्रीय कैलेंडर पर चलते हैं। ${YEAR} में साप्ताहिक नियम से ${weekly} बंदी, ${nat} राष्ट्रीय छुट्टियां और ${reg} क्षेत्रीय तारीखें सूची में हैं।`,
      `${YEAR} में ${s.name_hi} के बैंक साप्ताहिक नियम से ही ${weekly} दिन बंद रहेंगे: हर रविवार और हर महीने का दूसरा व चौथा शनिवार।`,
      `हर ${typeHi} में बैंकों का साप्ताहिक ढांचा एक जैसा है, और ${s.name_hi} भी इससे अलग नहीं। रविवार और दूसरे-चौथे शनिवार मिलकर ${YEAR} में ${weekly} दिन बनते हैं, छुट्टियां इनके ऊपर जुड़ती हैं।`,
      `${s.name_hi} पर RBI का राष्ट्रीय कैलेंडर पूरी तरह लागू होता है। अगले साल ${weekly} साप्ताहिक बंदी होगी, और उनके ऊपर ${nat} राष्ट्रीय व ${reg} क्षेत्रीय तारीखें हैं।`,
    ]));
    p.push(pick(seed + '2', [
      `ऊपर का बॉक्स आज (${fmtDate(m.today, 'hi')}) का जवाब देता है। नीचे की तालिका के नियम भी यही हैं: रविवार या दूसरा/चौथा शनिवार बंद, राष्ट्रीय छुट्टी सब जगह बंद, और क्षेत्रीय तारीख तब तक "अपनी शाखा से पूछें" रहती है जब तक उसे ${s.name_hi} से नहीं जोड़ा जाता।`,
      `${s.name_hi} के लिए आज का जवाब है: ${statusWord(st, 'hi')}। साप्ताहिक बंदी और राष्ट्रीय छुट्टियां हर जगह लागू होती हैं, जबकि राज्य की अपनी तारीख केवल तभी लागू होती है जब कोई स्रोत उसका नाम लेता हो।`,
    ]));
    p.push(pick(seed + '3', [
      `क्षेत्रीय तारीखों पर सावधानी चाहिए। ${YEAR} में ${reg} क्षेत्रीय तारीखें हैं, जैसे ${firstReg ? `${firstReg.name_hi ?? firstReg.name} (${fmtDate(firstReg.date, 'hi')})` : 'त्योहारों की तारीखें'}। RBI की सूची दफ़्तर के हिसाब से बनती है और 2027 की राज्यवार मैपिंग अभी नहीं आई, इसलिए ${s.name_hi} की शाखा के लिए हम इन दिनों को खुला या बंद नहीं कहते।`,
      `${s.name_hi} के लिए कौन-सी क्षेत्रीय तारीख लागू है, यह हमारे स्रोत से तय नहीं होता। इसलिए तालिका में हर क्षेत्रीय तारीख के आगे "अपनी शाखा से पूछें" लिखा है।`,
    ]));
    p.push(pick(seed + '4', [
      `${s.capital} या राज्य के किसी भी शहर की शाखा में जाने से पहले उसका नोटिस बोर्ड देखें, क्योंकि शाखा-स्तर की बंदी राज्य के कैलेंडर से अलग हो सकती है।`,
      `${s.name_hi} के ज़्यादातर लोग राष्ट्रीय कैलेंडर से ही काम करते हैं, फिर भी स्थानीय कारण से शाखा कभी बंद हो सकती है। शक हो तो शाखा को फ़ोन करके पक्का कर लें।`,
    ]));
    p.push(pick(seed + '9', [
      `${s.name_hi} एक ${typeHi} है और इसकी प्रशासनिक राजधानी ${s.capital} है। बैंक की छुट्टियां राष्ट्रीय स्तर पर तय होती हैं, इसलिए ${typeHi} होने से साप्ताहिक या राष्ट्रीय नियम नहीं बदलते; शहर की शाखा का अलग नोटिस हो तो वही मानें।`,
      `${s.capital} शहर की बैंक शाखाएं इसी राष्ट्रीय कैलेंडर से चलती हैं। ${s.name_hi} के लिए अलग शहर-स्तर की सूची हमारे पास नहीं है, इसलिए स्थानीय नोटिस ही अतिरिक्त जानकारी होगी।`,
      `${s.name_hi} के बैंक ग्राहक ज़्यादातर इसी सूची से योजना बनाते हैं। ${s.capital} या किसी और शहर की शाखा में जाने से पहले उसका नोटिस देख लें, क्योंकि शाखा-स्तर की बंदी इस पेज पर नहीं होती।`,
    ]));
    if (next) {
      p.push(pick(seed + '5', [
        `आज के बाद ${s.name_hi} पर असर डालने वाली अगली सूचीबद्ध छुट्टी ${next.name_hi ?? next.name} है, जो ${fmtDate(next.date, 'hi')} को है।`,
        `${s.name_hi} की सूची में अगली तारीख ${next.name_hi ?? next.name} है, ${fmtDate(next.date, 'hi')}। चेक क्लियरिंग और नकद काम की योजना उसके हिसाब से बनाएं।`,
      ]));
    } else {
      p.push(`हमारी ${YEAR} की सूची में आज के बाद ${s.name_hi} के लिए कोई छुट्टी दर्ज नहीं है।`);
    }
    if (longest) {
      p.push(pick(seed + '6', [
        `${YEAR} में बैंकों की सबसे लंबी लगातार बंद अवधि ${longest.days} दिन की है, ${fmtDate(longest.start, 'hi')} से ${fmtDate(longest.end, 'hi')} तक। लंबे सप्ताहांत राष्ट्रीय छुट्टियों और साप्ताहिक नियम से गिने गए हैं।`,
        `${s.name_hi} में ${YEAR} के लंबे सप्ताहांत ये हैं: ${m.longWeekends2027.slice(0, 4).map((x) => fmtRange(x, 'hi')).join('; ')}। दो दिन के सामान्य सप्ताहांत यहां नहीं गिने गए।`,
      ]));
    }
    p.push(pick(seed + '7', [
      `गणतंत्र दिवस (${fmtDate(republic, 'hi')}) और महात्मा गांधी जयंती (${fmtDate(gandhi, 'hi')}) जैसी राष्ट्रीय छुट्टियां ${s.name_hi} के हर बैंक में बंद रहती हैं। महीने-टैब में हर महीने की तारीखें अलग दिखती हैं।`,
      `${YEAR} की दो तय राष्ट्रीय तारीखें गणतंत्र दिवस (${fmtDate(republic, 'hi')}) और गांधी जयंती (${fmtDate(gandhi, 'hi')}) हैं। दोनों पर ${s.name_hi} में बैंक बंद रहेंगे।`,
    ]));
    p.push(pick(seed + '8', [
      `फ़ोन के कैलेंडर में ये तारीखें रखने के लिए ICS फ़ाइल डाउनलोड करें। इसमें दिसंबर 2026 से दिसंबर 2027 तक ${s.name_hi} की सभी बंद तारीखें हैं। गूगल कैलेंडर वाला बटन उसी फ़ाइल को जोड़ता है।`,
      `${s.name_hi} की कैलेंडर फ़ाइल दिसंबर 2026 से 2027 तक की तारीखें देती है। किसी भी कैलेंडर ऐप में खोलें, या गूगल कैलेंडर बटन से जोड़ें।`,
    ]));
    p.push(`पूरे देश की सूची के लिए बैंक छुट्टियां वाला मुख्य पेज देखें। महीने के पेज हर राज्य की राष्ट्रीय छुट्टियां एक महीने के हिसाब से दिखाते हैं।`);
  }
  return p;
}

export function stateFaqs(s: StateInfo, lang: Lang): FaqItem[] {
  const m = model();
  const st = todayStatus(s.slug);
  const weekly = m.weekly2027.sundays + m.weekly2027.sat2 + m.weekly2027.sat4;
  if (lang === 'hi') {
    return [
      { q: `${s.name_hi} में आज बैंक खुला है?`, a: pick(s.slug + 'q1', [`आज की स्थिति: ${statusWord(st, 'hi')}। ${statusReasonHi(st)}`, `${statusWord(st, 'hi')}। ${statusReasonHi(st)} ऊपर का बॉक्स आपके ब्राउज़र में भी दोबारा जांचा जाता है।`]) },
      { q: pick(s.slug + 'qq2', [`${YEAR} में ${s.name_hi} में कितने दिन बैंक बंद रहते हैं?`, `${s.name_hi} (${s.capital}) में ${YEAR} की बैंक बंदी कितनी है?`]), a: pick(s.slug + 'q2', [`साप्ताहिक नियम से ${weekly} दिन। इसके अलावा ${m.national2027.length} राष्ट्रीय छुट्टियां और ${m.regional2027.length} क्षेत्रीय तारीखें हैं, जिनकी शाखा से पुष्टि करें।`, `${weekly} दिन रविवार और दूसरे-चौथे शनिवार से बनते हैं। राष्ट्रीय छुट्टियां (${m.national2027.length}) और क्षेत्रीय तारीखें (${m.regional2027.length}) इनके ऊपर हैं।`]) },
      { q: 'क्या क्षेत्रीय छुट्टी पर बैंक बंद होगा?', a: pick(s.slug + 'q3', ['हमारे स्रोत में क्षेत्रीय छुट्टियां अभी राज्यों से नहीं जुड़ीं। इसलिए इन दिनों के लिए हम "अपनी शाखा से पूछें" लिखते हैं। शाखा का नोटिस ही आखिरी जवाब है।', 'क्षेत्रीय तारीख पर सीधा जवाब देना हमारे लिए अभी संभव नहीं, क्योंकि राज्य की मैपिंग नहीं मिली। शाखा से पूछना सबसे पक्का तरीका है।']) },
      { q: 'कैलेंडर में ये तारीखें कैसे जोड़ें?', a: 'ICS फ़ाइल डाउनलोड करें और अपने कैलेंडर ऐप में खोलें, या गूगल कैलेंडर वाला बटन दबाएं। दोनों एक ही फ़ाइल इस्तेमाल करते हैं।' },
    ];
  }
  return [
    { q: pick(s.slug + 'qq1', [`Is the bank open today in ${s.name}?`, `Are banks open today in ${s.name} (${s.capital})?`]), a: pick(s.slug + 'q1', [`Today's answer: ${statusWord(st, 'en').toLowerCase()}. ${statusReasonEn(st)}`, `${statusWord(st, 'en')}. ${statusReasonEn(st)} The status box is rechecked in your browser on load.`]) },
    { q: pick(s.slug + 'qq2', [`How many days are banks closed in ${s.name} in ${YEAR}?`, `How many bank holidays does ${s.name} get in ${YEAR}?`]), a: pick(s.slug + 'q2', [`${weekly} days come from the weekly rule alone: every Sunday plus the 2nd and 4th Saturday. The list also has ${m.national2027.length} national holidays and ${m.regional2027.length} regional dates to confirm with your branch.`, `${weekly} closed days in ${YEAR} are the weekly ones. On top, ${m.national2027.length} national holidays apply, and ${m.regional2027.length} regional dates need a branch check.`]) },
    { q: `Does a regional holiday close my bank in ${s.name}?`, a: pick(s.slug + 'q3', ['Our source does not yet map regional dates to states, so this page says "check with your branch" for them instead of guessing. The branch notice is the final word.', 'We have no state mapping for regional dates in this list, so we will not say a branch is closed on one. Ask the branch.']) },
    { q: 'How do I add these dates to my calendar?', a: 'Download the ICS file from this page and open it in your calendar app, or use the Google Calendar button. Both use the same file.' },
  ];
}

function statusReasonEn(st: ReturnType<typeof todayStatus>): string {
  switch (st.code) {
    case 'open': return 'No listed holiday applies today, and it is not a Sunday or a 2nd or 4th Saturday.';
    case 'closed-weekly': return `${st.name} is a weekly closure for banks.`;
    case 'closed-national': return `${st.name} is a national bank holiday.`;
    case 'closed-state': return `${st.name} is on the official RBI holiday list for this state.`;
    case 'check-branch': return `${st.name} is a regional date that our source does not map to a state yet, so check with your branch.`;
    default: return '';
  }
}
function statusReasonHi(st: ReturnType<typeof todayStatus>): string {
  switch (st.code) {
    case 'open': return 'आज कोई सूचीबद्ध छुट्टी लागू नहीं होती और यह रविवार या दूसरा/चौथा शनिवार भी नहीं है।';
    case 'closed-weekly': return `${st.name_hi} बैंकों की साप्ताहिक छुट्टी है।`;
    case 'closed-national': return `${st.name_hi} बैंकों की राष्ट्रीय छुट्टी है।`;
    case 'closed-state': return `${st.name_hi} इस राज्य की RBI की आधिकारिक छुट्टी सूची में है।`;
    case 'check-branch': return `${st.name_hi} एक क्षेत्रीय तारीख है जिसे हमारा स्रोत अभी किसी राज्य से नहीं जोड़ता, इसलिए शाखा से पूछें।`;
    default: return '';
  }
}

// ---------- Month page ----------
export function monthProse(m: number, lang: Lang): string[] {
  const md = model();
  const cl = monthClosures(m, null);
  const nat = cl.filter((c) => c.kind === 'national');
  const reg = cl.filter((c) => c.kind === 'regional');
  const wk = weeklyDatesInMonth(YEAR, m);
  const sats = wk.filter((d) => weekdayOf(d) === 6).map((d) => Number(d.slice(8)));
  const sundays = wk.filter((d) => weekdayOf(d) === 0).length;
  const lw = md.longWeekends2027.filter((x) => x.start.slice(5, 7) === String(m).padStart(2, '0') || x.end.slice(5, 7) === String(m).padStart(2, '0'));
  const name = monthName(m, lang);
  const seed = 'month' + m;
  const p: string[] = [];
  const days = daysInMonth(YEAR, m);
  if (lang === 'en') {
    p.push(pick(seed + 'a', [
      `${name} ${YEAR} has ${days} days. Banks are closed on ${wk.length} of them under the weekly rule: ${sundays} Sundays and ${wk.length - sundays} second or fourth Saturdays.`,
      `In ${name} ${YEAR}, banks have ${wk.length} weekly closures (${sundays} Sundays plus ${wk.length - sundays} second and fourth Saturdays). The list of national and regional dates for the month is below.`,
    ]));
    p.push(nat.length
      ? `National bank holidays in ${name} ${YEAR}: ${listJoin(nat.map((c) => `${c.name} (${fmtDate(c.date, 'en')})`))}. They close every bank in every state.`
      : `No national bank holiday is listed for ${name} ${YEAR} in our source. Only the weekly closures apply to all banks this month.`);
    p.push(reg.length
      ? `${reg.length} regional date${reg.length > 1 ? 's' : ''} also fall in ${name}: ${listJoin(reg.map((c) => `${c.name} on ${fmtDate(c.date, 'en')}`))}. A regional date is not mapped to any state in our source, so check with your branch before you plan a visit.`
      : `No regional date is listed for ${name} ${YEAR}. If your branch posts a notice, follow it.`);
    p.push(lw.length
      ? `Long weekends that touch ${name}: ${lw.map((x) => fmtRange(x, 'en')).join('; ')}. Plan cheque clearing and cash withdrawals before these stretches.`
      : `${name} has no run of three or more closed days in our data, so a normal weekend is the longest break this month.`);
    p.push(`Second and fourth Saturday dates in ${name} ${YEAR} are ${sats.filter((x) => x <= 14 || (x >= 22 && x <= 28)).map((x) => x).join(', ') || 'not applicable'}. Those are the dates when banks close. The first, third and fifth Saturdays are working days for most branches.`);
    p.push(`For the state-by-state view, use the state pages linked below. Each one shows the same month with the closures for that state, and the ICS download works for the full year.`);
  } else {
    p.push(pick(seed + 'a', [
      `${name} ${YEAR} में ${days} दिन हैं। साप्ताहिक नियम से इनमें से ${wk.length} दिन बैंक बंद रहते हैं: ${sundays} रविवार और ${wk.length - sundays} दूसरे या चौथे शनिवार।`,
      `${name} ${YEAR} में बैंकों की ${wk.length} साप्ताहिक छुट्टियां हैं (${sundays} रविवार और ${wk.length - sundays} दूसरे-चौथे शनिवार)। महीने की राष्ट्रीय और क्षेत्रीय तारीखें नीचे दी हैं।`,
    ]));
    p.push(nat.length
      ? `${name} ${YEAR} की राष्ट्रीय बैंक छुट्टियां: ${nat.map((c) => `${c.name_hi} (${fmtDate(c.date, 'hi')})`).join(', ')}। ये हर राज्य के हर बैंक में बंद रहती हैं।`
      : `${name} ${YEAR} के लिए हमारे स्रोत में कोई राष्ट्रीय बैंक छुट्टी दर्ज नहीं है। इस महीने सिर्फ साप्ताहिक छुट्टियां सब बैंकों पर लागू होंगी।`);
    p.push(reg.length
      ? `इसी महीने ${reg.length} क्षेत्रीय तारीख${reg.length > 1 ? 'एं' : ''} भी हैं: ${reg.map((c) => `${c.name_hi} (${fmtDate(c.date, 'hi')})`).join(', ')}। हमारे स्रोत में इन्हें किसी राज्य से नहीं जोड़ा गया है, इसलिए शाखा से पुष्टि करके ही जाएं।`
      : `${name} ${YEAR} में कोई क्षेत्रीय तारीख दर्ज नहीं है। शाखा कोई नोटिस लगाए तो उसे मानें।`);
    p.push(lw.length
      ? `इस महीने के लंबे सप्ताहांत: ${lw.map((x) => fmtRange(x, 'hi')).join('; ')}। इन दिनों से पहले नकद निकासी और चेक जमा का काम निपटा लें।`
      : `${name} में हमारी सूची के हिसाब से तीन या ज़्यादा दिन की लगातार छुट्टी नहीं बनती।`);
    p.push(`दूसरे और चौथे शनिवार ${name} ${YEAR} में ये तारीखें हैं: ${sats.filter((x) => x <= 14 || (x >= 22 && x <= 28)).join(', ') || 'लागू नहीं'}। इन दिनों बैंक बंद रहते हैं। पहला, तीसरा और पांचवां शनिवार ज़्यादातर शाखाओं में कामकाजी दिन होता है।`);
    p.push(`राज्य के हिसाब से देखने के लिए नीचे दिए राज्य-पेज खोलें। हर पेज पर इसी महीने की तारीखें उस राज्य के हिसाब से होंगी।`);
  }
  return p;
}

export function monthFaqs(m: number, lang: Lang): FaqItem[] {
  const name = monthName(m, lang);
  const cl = monthClosures(m, null).filter((c) => c.kind !== 'weekly');
  const list = cl.length ? cl.map((c) => `${c.name} (${fmtDate(c.date, lang)})`).join(', ') : '—';
  if (lang === 'hi') {
    return [
      { q: `${name} ${YEAR} में बैंक कितने दिन बंद रहेंगे?`, a: `साप्ताहिक नियम से ${weeklyDatesInMonth(YEAR, m).length} दिन, और इनके अलावा ${cl.length} सूचीबद्ध तारीख${cl.length === 1 ? '' : 'एं'}: ${list}।` },
      { q: 'दूसरा और चौथा शनिवार कब बंद रहता है?', a: 'हर महीने का दूसरा (8 से 14 तारीख के बीच) और चौथा (22 से 28 तारीख के बीच) शनिवार बैंक बंद रहता है। पहला, तीसरा और पांचवां शनिवार खुला रहता है।' },
      { q: 'क्या क्षेत्रीय तारीख पर बैंक बंद होगा?', a: 'हमारे स्रोत में क्षेत्रीय तारीखें राज्यों से नहीं जुड़ीं, इसलिए उनके लिए शाखा से पुष्टि करें।' },
    ];
  }
  return [
    { q: `How many days are banks closed in ${name} ${YEAR}?`, a: `${weeklyDatesInMonth(YEAR, m).length} days from the weekly rule, plus ${cl.length} listed date${cl.length === 1 ? '' : 's'}: ${list}.` },
    { q: 'When is the 2nd and 4th Saturday closure?', a: 'Banks close on the second Saturday (the 8th to 14th) and the fourth Saturday (the 22nd to 28th) of each month. The first, third and fifth Saturdays are working days.' },
    { q: 'Does a regional date close my bank?', a: 'Our source does not map regional dates to states yet, so for those dates we say check with your branch.' },
  ];
}

// ---------- Hub ----------
export function hubProse(lang: Lang): string[] {
  const m = model();
  const wk = m.weekly2027.sundays + m.weekly2027.sat2 + m.weekly2027.sat4;
  const p: string[] = [];
  if (lang === 'en') {
    p.push(`This page lists the bank holidays for ${YEAR} across India. Banks close on every Sunday and on the second and fourth Saturday of each month. In ${YEAR} that adds up to ${wk} weekly closures, before the ${m.national2027.length} national holidays and ${m.regional2027.length} regional dates are counted.`);
    p.push(`Two rules explain almost every question. First, the weekly rule (Sundays and 2nd and 4th Saturdays) is computed, so it never goes out of date. Second, national holidays close every bank, while regional dates depend on the state and the branch. We do not claim a regional date is a closure for your state until a source says so.`);
    p.push(`Use the month tabs below to see one month at a time. Each month also has its own page, and each state has a page with the status box for today and an ICS calendar file.`);
    p.push(`The longest closed stretches in ${YEAR} are the long weekends. ${m.longWeekends2027.slice(0, 4).map((x) => fmtRange(x, 'en')).join('; ')}. These counts use the national and weekly rules only.`);
    p.push(`Our data was checked on ${fmtDate(m.checked_on, 'en')}. The RBI holiday matrix showed December 2026 when we checked, but no 2027 entries were visible there, so the 2027 list is marked provisional until an official RBI list appears.`);
  } else {
    p.push(`इस पेज पर ${YEAR} में पूरे भारत की बैंक छुट्टियां हैं। बैंक हर रविवार और हर महीने के दूसरे व चौथे शनिवार को बंद रहते हैं। ${YEAR} में यह साप्ताहिक नियम ${wk} छुट्टियां बनाता है, और इनके ऊपर ${m.national2027.length} राष्ट्रीय व ${m.regional2027.length} क्षेत्रीय तारीखें हैं।`);
    p.push(`ज़्यादातर सवाल दो नियमों से हल हो जाते हैं। पहला, साप्ताहिक नियम (रविवार और दूसरा/चौथा शनिवार) हिसाब से निकलता है, इसलिए यह पुराना नहीं होता। दूसरा, राष्ट्रीय छुट्टी सब बैंकों में बंद होती है, जबकि क्षेत्रीय तारीख राज्य और शाखा पर निर्भर करती है।`);
    p.push(`नीचे के महीने-टैब से एक बार में एक महीना देखें। हर महीने का अलग पेज है, और हर राज्य का पेज आज की स्थिति, पूरे साल की तालिका और ICS कैलेंडर फ़ाइल देता है।`);
    p.push(`${YEAR} के सबसे लंबे बंद दिन लंबे सप्ताहांत हैं: ${m.longWeekends2027.slice(0, 4).map((x) => fmtRange(x, 'hi')).join('; ')}। ये गिनती केवल राष्ट्रीय और साप्ताहिक नियम से है।`);
    p.push(`हमारा डेटा ${fmtDate(m.checked_on, 'hi')} को जांचा गया था। RBI की होलिडे मैट्रिक्स में जांच के समय दिसंबर 2026 दिख रहा था, 2027 की प्रविष्टियां नहीं दिख रही थीं, इसलिए 2027 की सूची तब तक अनंतिम है जब तक RBI की आधिकारिक सूची नहीं आती।`);
  }
  return p;
}

export function hubFaqs(lang: Lang): FaqItem[] {
  const m = model();
  const wk = m.weekly2027.sundays + m.weekly2027.sat2 + m.weekly2027.sat4;
  if (lang === 'hi') {
    return [
      { q: `${YEAR} में बैंक कितने दिन बंद रहते हैं?`, a: `साप्ताहिक नियम से ${wk} दिन। इनके ऊपर राष्ट्रीय और क्षेत्रीय छुट्टियां हैं।` },
      { q: 'क्या बैंक हर शनिवार बंद रहता है?', a: 'नहीं। सिर्फ दूसरा और चौथा शनिवार बंद रहता है। पहला, तीसरा और पांचवां शनिवार आम तौर पर खुला रहता है।' },
      { q: 'राज्य की छुट्टी कैसे पता करें?', a: 'राज्य के पेज पर जाएं। वहां आज की स्थिति, पूरे साल की सूची और कैलेंडर फ़ाइल मिल जाएगी।' },
    ];
  }
  return [
    { q: `How many days are banks closed in ${YEAR}?`, a: `${wk} days come from the weekly rule. The national and regional holidays come on top of that.` },
    { q: 'Are all Saturdays closed for banks?', a: 'No. Only the second and fourth Saturdays are closed. The first, third and fifth Saturdays are normally working days.' },
    { q: 'How do I find my state holidays?', a: 'Open your state page. It has today\'s status, the full year list and a calendar file for your state.' },
  ];
}

// ---------- Today page ----------
export function todayProse(lang: Lang): string[] {
  const m = model();
  const st = todayStatus(null);
  if (lang === 'en') {
    return [
      `The answer on this page is for today, ${fmtDate(m.today, 'en', false)}, and it is worked out the same way for every state. A bank is closed on a Sunday, on the second Saturday, on the fourth Saturday and on any national holiday. Other days are open, unless a regional date applies to your state.`,
      `In the all-India view a regional date cannot be answered with a yes or a no, because our source does not map it to states yet. For those days the state answer says "check with your branch". The table below gives the answer for every state and union territory at once.`,
      `Today the generic answer is "${statusWord(st, 'en')}". ${statusReasonEn(st) || 'No listed holiday applies today.'} The answer updates in your browser when the page loads, so it stays right even if the page was built earlier.`,
      `Pick a state above to see its page. The state page shows the full list for the year, the long weekends, and the ICS calendar.`,
      `The rules come from the Negotiable Instruments Act, under which banks are closed on listed holidays. The list we use is provisional until the official 2027 RBI notice is published.`,
    ];
  }
  return [
    `इस पेज का जवाब आज, ${fmtDate(m.today, 'hi', false)}, के लिए है, और हर राज्य के लिए यह एक ही नियम से निकलता है। रविवार, दूसरा शनिवार, चौथा शनिवार और कोई भी राष्ट्रीय छुट्टी बैंक बंद होने के दिन हैं। बाकी दिन खुले रहते हैं, जब तक आपके राज्य पर कोई क्षेत्रीय तारीख लागू न हो।`,
    `पूरे भारत वाले जवाब में क्षेत्रीय तारीख पर "हां" या "ना" नहीं कहा जा सकता, क्योंकि हमारा स्रोत उसे अभी राज्यों से नहीं जोड़ता। ऐसे दिनों पर राज्य का जवाब "अपनी शाखा से पूछें" होता है। नीचे की तालिका सभी राज्यों और केंद्र शासित प्रदेशों का जवाब एक साथ दिखाती है।`,
    `आज का सामान्य जवाब है: ${statusWord(st, 'hi')}। ${statusReasonHi(st) || 'आज कोई सूचीबद्ध छुट्टी लागू नहीं होती।'} यह जवाब पेज खुलने पर आपके ब्राउज़र में दोबारा जांचा जाता है, इसलिए पुराना बिल्ड भी सही दिखेगा।`,
    `ऊपर से कोई राज्य चुनें। राज्य के पेज पर पूरे साल की सूची, लंबे सप्ताहांत और कैलेंडर फ़ाइल मिलती है।`,
    `ये नियम नेगोशिएबल इंस्ट्रूमेंट्स एक्ट, 1881 से जुड़े हैं, जिसके तहत सूचीबद्ध दिनों पर बैंक बंद रहते हैं। 2027 की सूची तब तक अनंतिम है जब तक RBI की आधिकारिक अधिसूचना नहीं आती।`,
  ];
}

export function todayFaqs(lang: Lang): FaqItem[] {
  const m = model();
  if (lang === 'hi') {
    return [
      { q: 'रविवार को बैंक खुला रहता है?', a: 'नहीं। रविवार को बैंक बंद रहते हैं, चाहे राज्य कोई भी हो।' },
      { q: 'क्या आज बैंक खुला है, यह बदल सकता है?', a: `यह पेज आपके ब्राउज़र में खोलने पर दोबारा जांचा जाता है। आज की तारीख ${fmtDate(m.today, 'hi')} है।` },
      { q: 'शेयर बाजार भी आज बंद है?', a: 'शेयर बाजार की छुट्टियां अलग होती हैं। उनके लिए शेयर बाजार छुट्टियां वाला पेज देखें।' },
      { q: 'Aaj bank khula hai kya?', a: `${fmtDate(m.today, 'hi')} को पूरे भारत (राष्ट्रीय नियम) के लिए बैंक ${statusWord(todayStatus(null), 'hi')}। अपने राज्य का जवाब ऊपर राज्य चुनकर देखें।` },
      { q: 'UP, Bihar ya Haryana me aaj bank khula hai ya band?', a: 'ऊपर के बॉक्स में राज्य चुनें। नीचे की तालिका में हर राज्य और केंद्र शासित प्रदेश की आज की स्थिति एक साथ दिखती है।' },
      { q: 'Kal bank khula rahega ya band?', a: 'नीचे "कल और अगले 7 दिन" तालिका में कल से अगले सात दिन की स्थिति है। रविवार और दूसरा/चौथा शनिवार बंद रहते हैं।' },
    ];
  }
  return [
    { q: 'Are banks open on Sunday?', a: 'No. Banks are closed on every Sunday in every state.' },
    { q: 'Does the answer change during the day?', a: `The page checks the date again in your browser when it loads. Today is ${fmtDate(m.today, 'en')} in India time.` },
    { q: 'Are stock markets open today too?', a: 'Stock market holidays are a separate list. See the stock market holidays page for NSE and BSE.' },
  ];
}

// ---------- Market page ----------
export function marketProse(lang: Lang): string[] {
  const m = model();
  const nse = m.exchanges.find((e) => e.name === 'NSE');
  const bse = m.exchanges.find((e) => e.name === 'BSE');
  const nseN = nse?.holidays.length ?? 0;
  const bseN = bse?.holidays.length ?? 0;
  if (lang === 'en') {
    return [
      `NSE lists ${nseN} trading holidays in our copy of the calendar and BSE lists ${bseN}. Both exchanges are also closed on Saturdays and Sundays, so the tables list only the weekday holidays from the exchange calendars.`,
      `The two lists are not identical. NSE's calendar includes Diwali Laxmi Pujan on 29 October 2027, while the BSE calendar we checked does not. Check the exchange notice before you rely on either date for a trade.`,
      `The Muhurat trading session, usually held on Diwali evening, is a short special session. We show it only when an exchange has announced the date. None had been announced in the sources we checked on ${fmtDate(m.market_checked_on, 'en')}.`,
      `Today's answer uses the same list as the table, so a closed date appears in both places.`,
      `Stock market holidays are not the same as bank holidays. Banks can be closed on days when the market is open, and the reverse can also be true, so use this page for trades and the bank pages for cheques and transfers.`,
    ];
  }
  return [
    `हमारी सूची में NSE की ${nseN} और BSE की ${bseN} ट्रेडिंग छुट्टियां हैं। दोनों एक्सचेंज शनिवार और रविवार को भी बंद रहते हैं, इसलिए तालिकाओं में सिर्फ़ सप्ताह के दिनों की छुट्टियां हैं।`,
    `दोनों सूचियां एक जैसी नहीं हैं। NSE की सूची में 29 अक्टूबर 2027 को दिवाली लक्ष्मी पूजन है, जबकि हमने जिस BSE सूची की जांच की उसमें यह नहीं है। किसी ट्रेड से पहले एक्सचेंज की सूचना ज़रूर देख लें।`,
    `मुहूर्त ट्रेडिंग दिवाली की शाम का एक छोटा खास सत्र होता है। हम इसे तभी दिखाते हैं जब एक्सचेंज इसकी तारीख घोषित करे। हमारे जांचे गए स्रोतों में ${fmtDate(m.market_checked_on, 'hi')} तक ऐसी कोई घोषणा नहीं थी।`,
    `आज का जवाब उसी सूची से निकलता है जो तालिका में है, इसलिए बंद तारीख दोनों जगह दिखेगी।`,
    `शेयर बाजार की छुट्टियां और बैंक की छुट्टियां एक जैसी नहीं होतीं। बैंक किसी दिन बंद हो सकता है जब बाजार खुला हो, और उल्टा भी। ट्रेड के लिए यह पेज देखें और चेक या ट्रांसफ़र के लिए बैंक वाले पेज।`,
  ];
}

export function marketFaqs(lang: Lang): FaqItem[] {
  if (lang === 'hi') {
    return [
      { q: 'क्या NSE और BSE की छुट्टियां एक जैसी हैं?', a: 'लगभग, पर पूरी तरह नहीं। 29 अक्टूबर 2027 की दिवाली छुट्टी NSE की सूची में है, BSE की जांची गई सूची में नहीं।' },
      { q: 'मुहूर्त ट्रेडिंग कब होगी?', a: 'अभी तक किसी एक्सचेंज ने 2027 की मुहूर्त ट्रेडिंग की तारीख घोषित नहीं की है। घोषणा होने पर यहां जोड़ दी जाएगी।' },
      { q: 'शनिवार को शेयर बाजार खुलता है?', a: 'आम तौर पर नहीं। शनिवार और रविवार को NSE और BSE बंद रहते हैं।' },
    ];
  }
  return [
    { q: 'Are the NSE and BSE holidays the same?', a: 'Almost, but not exactly. The 29 October 2027 Diwali holiday is on the NSE list and not on the BSE list we checked.' },
    { q: 'When is the Muhurat trading session in 2027?', a: 'No exchange had announced a 2027 Muhurat date in the sources we checked. We will add it once an exchange publishes it.' },
    { q: 'Does the stock market open on Saturday?', a: 'Normally not. NSE and BSE are closed on Saturdays and Sundays.' },
  ];
}

// ---------- Calculator ----------
export const calcCopy = {
  en: {
    intro: 'Count the working days a bank is open between two dates, after Sundays, the 2nd and 4th Saturdays and the listed holidays are removed.',
    example: 'Take 25 January to 31 January 2027 for Goa. That is 7 days. Republic Day on Tuesday 26 January is a national holiday, and Sunday 31 January is a weekly closure. That leaves 5 working days.',
    method: 'Every day in the range is checked in order. A Sunday is closed. A 2nd or 4th Saturday is closed. A national holiday is closed. A regional date is counted as a closure only for the state where a source maps it, and for other states it is flagged for a branch check. The working days are the total minus the closures.',
    faqs: [
      { q: 'Does the calculator count the first and third Saturday?', a: 'Yes, they count as working days, because banks stay open on the first, third and fifth Saturdays.' },
      { q: 'Why does a regional date show a note?', a: 'Our source does not map regional holidays to states yet. The calculator counts them only as a branch check, and it will say so in the result.' },
      { q: 'Can I use it for 2026 December?', a: 'Yes. The list covers December 2026 and all of 2027. Dates outside that range use only the weekly rule.' },
    ] as FaqItem[],
  },
  hi: {
    intro: 'दो तारीखों के बीच बैंक कितने कार्य दिवस खुले रहते हैं, यह गिनें। रविवार, दूसरा और चौथा शनिवार और सूचीबद्ध छुट्टियां घटा दी जाती हैं।',
    example: 'गोवा के लिए 25 से 31 जनवरी 2027 लें। यह 7 दिन हैं। मंगलवार 26 जनवरी को गणतंत्र दिवस राष्ट्रीय छुट्टी है, और रविवार 31 जनवरी साप्ताहिक बंदी है। इसलिए 5 कार्य दिवस बचते हैं।',
    method: 'सीमा के हर दिन को क्रम से जांचा जाता है। रविवार बंद है। दूसरा या चौथा शनिवार बंद है। राष्ट्रीय छुट्टी बंद है। क्षेत्रीय तारीख को केवल उसी राज्य के लिए बंद गिना जाता है जहां स्रोत उसे जोड़ता है, बाकी राज्यों के लिए उसे शाखा से पुष्टि वाला माना जाता है। कुल दिनों में से बंद दिन घटाकर कार्य दिवस मिलते हैं।',
    faqs: [
      { q: 'क्या पहला और तीसरा शनिवार गिने जाते हैं?', a: 'हां, ये कार्य दिवस गिने जाते हैं, क्योंकि पहला, तीसरा और पांचवां शनिवार बैंक खुले रहते हैं।' },
      { q: 'क्षेत्रीय तारीख पर नोट क्यों दिखता है?', a: 'हमारा स्रोत क्षेत्रीय छुट्टियों को अभी राज्यों से नहीं जोड़ता। कैलकुलेटर उन्हें शाखा से पुष्टि वाली तारीख मानता है और नतीजे में यह बताता है।' },
      { q: 'क्या दिसंबर 2026 के लिए भी चल सकता है?', a: 'हां। सूची दिसंबर 2026 और पूरे 2027 की है। इसके बाहर की तारीखों पर सिर्फ साप्ताहिक नियम लागू होता है।' },
    ] as FaqItem[],
  },
};

export { WEEKLY_LABEL, isoOf };


// ---------- States with an official RBI list ----------
export const hasOfficialList = (slug: string) => rbiStates().some((r) => r.slug === slug);
const officialRows = (slug: string) => rbiStates().find((r) => r.slug === slug)!;
/** The next holidays (national or on the state's official list) after today, one per date. */
export function nextOfficial(slug: string, n = 3): { date: string; name: string; name_hi: string }[] {
  const m = model(); const seen = new Set<string>(); const out: { date: string; name: string; name_hi: string }[] = [];
  for (const h of m.holidays.slice().sort((a, b) => (a.date < b.date ? -1 : 1))) {
    if (h.date <= m.today || seen.has(h.date)) continue;
    if (!(h.kind === 'national' || h.states.includes(slug))) continue;
    seen.add(h.date); out.push({ date: h.date, name: h.name, name_hi: h.name_hi ?? h.name });
    if (out.length >= n) break;
  }
  return out;
}
export function officialStateProse(s: StateInfo, lang: Lang): string[] {
  const m = model(); const r = officialRows(s.slug); const meta = rbiMeta();
  const st = todayStatus(s.slug); const nx = nextOfficial(s.slug);
  const nm = lang === 'hi' ? s.name_hi : s.name;
  const list = nx.map((h) => `${lang === 'hi' ? h.name_hi : h.name} (${dayLabel(h.date, lang)})`);
  const regional = r.holidays.filter((h) => !m.national2027.some((x) => x.date === h.date));
  const onWeekend = r.holidays.filter((h) => { const d = weekdayOf(h.date); return d === 0; }).length;
  const short = (n: string) => { const f = n.replace(/\s*\/\s*/g, ' / '); return f.length > 70 ? f.slice(0, 67).trimEnd() + '…' : f; };
  const hiOf = (date: string, fb: string) => m.holidays.find((x) => x.date === date && x.states.includes(s.slug))?.name_hi ?? short(fb);
  const ex = regional.slice(0, 3).map((h) => `${lang === 'hi' ? hiOf(h.date, h.name) : short(h.name)} (${fmtDate(h.date, lang)})`);
  if (lang === 'hi') return [
    `${nm} के लिए नीचे की सूची भारतीय रिज़र्व बैंक (RBI) की आधिकारिक अवकाश तालिका से ली गई है। RBI ने इसे ${r.office} क्षेत्रीय कार्यालय के लिए प्रकाशित किया है। हमने इसे ${fmtDate(meta.checked_on, 'hi')} को RBI की साइट पर पढ़ा, और इसमें 2027 की ${r.holidays.length} बैंक छुट्टियां हैं।`,
    `आज (${fmtDate(m.today, 'hi')}) ${nm} में बैंक: ${statusWord(st, 'hi')}। ${statusReasonHi(st)}`,
    list.length ? `${nm} की अगली बैंक छुट्टियां: ${list.join('; ')}। इनमें रविवार और दूसरे-चौथे शनिवार शामिल नहीं हैं, वे हर राज्य में बंद रहते हैं।` : `सूची में अभी कोई अगली छुट्टी बाकी नहीं है।`,
    ex.length ? `राज्य की अपनी तारीख़ें राष्ट्रीय छुट्टियों से अलग हैं, जैसे ${ex.join(', ')}। RBI हर तारीख़ के लिए एक संयुक्त विवरण छापता है, इसलिए नाम में दूसरे राज्यों के त्योहार भी दिख सकते हैं।` : '',
    `इस सूची में सिर्फ़ वे दिन हैं जिन्हें RBI "परक्राम्य लिखत अधिनियम के तहत छुट्टी" मानता है। 1 अप्रैल को बैंकों का वार्षिक खाता बंद होता है, वह यहां शामिल नहीं है। शाखा के अपने नोटिस हमेशा सबसे ऊपर हैं।`,
  ].filter(Boolean);
  return [
    `The list below for ${nm} comes from the Reserve Bank of India's official holiday matrix, published for the ${r.office} regional office. We read it on the RBI site on ${fmtDate(meta.checked_on, 'en')}. It has ${r.holidays.length} bank holidays for 2027.`,
    `Today (${fmtDate(m.today, 'en')}) banks in ${nm}: ${statusWord(st, 'en').toLowerCase()}. ${statusReasonEn(st)}`,
    list.length ? `The next bank holidays in ${nm}: ${list.join('; ')}. Sundays and the 2nd and 4th Saturdays are not repeated here, because they close banks in every state.` : 'No further holiday is left on the list.',
    ex.length ? `The state's own dates differ from the national ones, for example ${ex.join(', ')}. RBI prints one combined description per date, so the name can include festivals of other states that share the description.` : '',
    `Only days that RBI treats as a holiday under the Negotiable Instruments Act are listed. The 1 April closing of annual accounts is left out. A branch notice always has the last word.`,
  ].filter(Boolean);
}
export function officialStateFaqs(s: StateInfo, lang: Lang): FaqItem[] {
  const m = model(); const st = todayStatus(s.slug); const nx = nextOfficial(s.slug, 1)[0]; const r = officialRows(s.slug);
  const nm = lang === 'hi' ? s.name_hi : s.name;
  if (lang === 'hi') return [
    { q: `${nm} में आज बैंक खुला है?`, a: `${statusWord(st, 'hi')}। ${statusReasonHi(st)}` },
    { q: `${nm} में अगली बैंक छुट्टी कब है?`, a: nx ? `${nx.name_hi}, ${dayLabel(nx.date, 'hi')}। यह RBI की ${nm} की आधिकारिक सूची के अनुसार है।` : 'सूची में अब कोई छुट्टी बाकी नहीं है।' },
    { q: `2027 में ${nm} में कितनी बैंक छुट्टियां हैं?`, a: `RBI की सूची में ${r.holidays.length} दिन हैं, रविवार और दूसरे-चौथे शनिवार के अलावा।` },
    { q: 'यह जानकारी कहां से है?', a: `RBI की साइट की अवकाश तालिका से, ${r.office} क्षेत्रीय कार्यालय की सूची। शाखा का नोटिस हमेशा सबसे ऊपर है।` },
  ];
  return [
    { q: `Is the bank open today in ${nm}?`, a: `${statusWord(st, 'en')}. ${statusReasonEn(st)}` },
    { q: `When is the next bank holiday in ${nm}?`, a: nx ? `${nx.name}, ${dayLabel(nx.date, 'en')}, per the RBI list for ${nm}.` : 'No further holiday is left on the list.' },
    { q: `How many bank holidays does ${nm} have in 2027?`, a: `The RBI list has ${r.holidays.length} days, on top of Sundays and the 2nd and 4th Saturdays.` },
    { q: 'Where does this list come from?', a: `The Reserve Bank of India's holiday matrix, the ${r.office} regional office list. A branch notice always has the last word.` },
  ];
}
