import type { PageEntry, SectionModule, Lang } from '../../seo/types';
import { lp } from '../../lib/i18n';
import { fmtDate, addDays, MONTHS_EN, MONTHS_HI } from '../../lib/format';
import { allStates, stateInfo, holidaysCheckedOn, rbiStates } from './data';
import { model, todayStatus, statusWord, MONTH_SLUGS } from './model';

/**
 * The 36 state pages share one holiday list: RBI has not published the 2027 matrix, so no regional date can be mapped to a state
 * (see data/manual/bank-holidays-2027.json source_notes). Until it does, the pages differ only by name and capital, so they stay
 * noindex and out of the sitemap. Set to true once per-state data exists. Do not invent state differences.
 */
export const STATE_PAGES_INDEXABLE = false; // default for states without an official list
/** States with an official RBI regional-office list (data/manual/rbi-state-2027.json) are indexable: their content is real and different. */
const OFFICIAL = () => new Set(rbiStates().map((r) => r.slug));

/** Holidays section entries: hub, 12 month pages, 36 state pages, today, market, calculator (each in en and hi). */
export function getEntries(): PageEntry[] {
  const m = model();
  const lastmod = `${holidaysCheckedOn()}T09:15:00+05:30`;
  const out: PageEntry[] = [];
  const home = (lang: Lang) => ({ name: lang === 'hi' ? 'होम' : 'Home', url: lp(lang, '/') });
  const hubCrumb = (lang: Lang) => ({ name: lang === 'hi' ? 'बैंक छुट्टियां' : 'Bank holidays', url: lp(lang, '/bank-holidays/') });
  const dateEn = fmtDate(m.today, 'en');
  const dateHi = fmtDate(m.today, 'hi');

  for (const lang of ['en', 'hi'] as Lang[]) {
    const hi = lang === 'hi';
    const alt = (path: string) => (hi ? path : lp('hi', path));

    // Hub
    out.push({
      url: lp(lang, '/bank-holidays/'), lang, type: 'holidays-hub', section: 'holidays', group: 'holidays-hub',
      primary: hi ? 'बैंक छुट्टियां 2027' : 'bank holidays 2027',
      secondary: hi ? ['बैंक की छुट्टी सूची', 'भारत बैंक छुट्टियां'] : ['bank holiday list', 'bank holidays india 2027'],
      intent: hi ? 'बैंक छुट्टियों का पूरा हब' : 'bank holidays hub, all India',
      alternate: alt('/bank-holidays/'),
      title: hi ? 'बैंक छुट्टियां 2027: पूरी सूची, महीने और राज्य के हिसाब से' : 'Bank Holidays 2027 in India: Full List by Month and State',
      h1: hi ? 'बैंक छुट्टियां 2027 (पूरा भारत)' : 'Bank holidays 2027 in India',
      description: hi ? 'भारत की 2027 बैंक छुट्टियां: राष्ट्रीय तारीखें, दूसरे-चौथे शनिवार का नियम, राज्य पेज और लंबे सप्ताहांत। सूची अनंतिम है।' : 'All bank holidays in India for 2027: national dates, the 2nd and 4th Saturday rule, state links and long weekends. List is provisional.',
      indexable: true, lastmod, sitemap: 'holidays', crumbs: [home(lang), hubCrumb(lang)], props: {},
    });

    // Months
    MONTH_SLUGS.forEach((slug, i) => {
      const mo = i + 1;
      const name = hi ? MONTHS_HI[i] : MONTHS_EN[i];
      out.push({
        url: lp(lang, `/bank-holidays/${slug}/`), lang, type: 'holidays-month', section: 'holidays', group: 'holidays-month',
        primary: hi ? `${name} 2027 बैंक छुट्टियां` : `bank holidays ${slug} 2027`,
        secondary: hi ? [] : [`${slug} 2027 bank holiday list`],
        intent: hi ? `${name} 2027 की बैंक छुट्टियां` : `bank holidays in ${MONTHS_EN[i]} 2027`,
        alternate: alt(`/bank-holidays/${slug}/`),
        title: hi ? `${name} 2027 बैंक छुट्टियां: कब बंद रहेंगे बैंक` : `Bank Holidays ${MONTHS_EN[i]} 2027: Closed Dates and Rules`,
        h1: hi ? `${name} 2027 बैंक छुट्टियां` : `Bank holidays ${MONTHS_EN[i]} 2027`,
        description: hi ? `${name} 2027 में बैंक कब बंद रहेंगे: रविवार, दूसरा और चौथा शनिवार और राष्ट्रीय व क्षेत्रीय तारीखें।` : `Bank holidays in ${MONTHS_EN[i]} 2027: Sundays, 2nd and 4th Saturdays, national dates and regional dates that need a branch check.`,
        indexable: true, lastmod, sitemap: 'holidays', crumbs: [home(lang), hubCrumb(lang), { name, url: lp(lang, `/bank-holidays/${slug}/`) }],
        props: { month: mo },
      });
    });

    // States
    for (const s of allStates()) {
      const info = stateInfo(s.slug);
      const st = todayStatus(s.slug);
      const word = statusWord(st, lang);
      const name = hi ? info.name_hi : info.name;
      const official = OFFICIAL().has(s.slug);
      out.push({
        url: lp(lang, `/bank-holidays/${s.slug}/`), lang, type: 'holidays-state', section: 'holidays', group: 'holidays-state',
        primary: hi ? `${info.name_hi} बैंक छुट्टियां 2027` : `bank holidays 2027 ${info.name.toLowerCase()}`,
        secondary: hi ? [] : [`is bank open today in ${info.name.toLowerCase()}`, `${info.name.toLowerCase()} bank holiday list 2027`],
        intent: hi ? `${info.name_hi} की 2027 बैंक छुट्टियां और आज का हाल` : `state bank holidays 2027 and today answer, ${info.name}`,
        alternate: alt(`/bank-holidays/${s.slug}/`),
        title: hi ? `${info.name_hi} बैंक छुट्टियां 2027${info.name_hi.length > 30 ? '' : ': सूची और आज का हाल'}` : `Bank Holidays 2027 ${info.name}${info.name.length > 30 ? '' : ': List, Open Today?'}`,
        h1: hi ? `${info.name_hi} बैंक छुट्टियां 2027` : `Bank holidays 2027 ${info.name}`,
        description: official
          ? (hi ? `${info.name_hi} में आज बैंक: ${word}। RBI की आधिकारिक सूची से 2027 की बैंक छुट्टियां, अगली छुट्टी और कैलेंडर फ़ाइल।` : `${info.name}: banks today ${word.toLowerCase()}. 2027 bank holidays from the official RBI list, the next holiday and an ICS calendar file.`)
          : (hi ? `${info.name_hi} में आज बैंक: ${word}। 2027 की पूरी सूची, लंबे सप्ताहांत और कैलेंडर फ़ाइल।` : `Bank holidays 2027 in ${info.name}. Today: ${word}. Full year list, long weekends and an ICS calendar file.`),
        indexable: official || STATE_PAGES_INDEXABLE, lastmod, sitemap: 'holidays', crumbs: [home(lang), hubCrumb(lang), { name, url: lp(lang, `/bank-holidays/${s.slug}/`) }],
        props: { stateSlug: s.slug },
      });
    }

    // Today: answer-first title/description (GSC 29 Dec 2026: 11k impressions at position ~9 but 0.1% CTR, so the snippet must carry the answer)
    const nat = todayStatus(null);
    const natHi = nat.code === 'open' ? 'खुला है' : nat.code === 'check-branch' ? 'शाखा से पूछें' : 'बंद है';
    const natEn = nat.code === 'open' ? 'OPEN' : nat.code === 'check-branch' ? 'check your branch' : 'CLOSED';
    out.push({
      url: lp(lang, '/is-bank-open-today/'), lang, type: 'holidays-today', section: 'holidays', group: 'holidays-today',
      primary: hi ? 'आज बैंक खुला है या नहीं' : 'is bank open today',
      secondary: hi ? ['आज बैंक बंद है', 'बैंक खुला है'] : ['bank closed today', 'is bank closed today'],
      intent: hi ? 'आज बैंक खुला है या नहीं, राज्यवार' : 'is bank open today, state-wise answer',
      alternate: alt('/is-bank-open-today/'),
      title: hi ? `आज बैंक खुला है या नहीं? ${natHi}, ${dateHi}` : `Is Bank Open Today? ${natEn}, ${dateEn}`,
      h1: hi ? 'आज बैंक खुला है या नहीं' : 'Is bank open today?',
      description: hi ? `आज ${dateHi}: बैंक ${natHi}। UP, बिहार समेत हर राज्य, कल और अगले 7 दिन की स्थिति। Aaj bank khula hai ya band? रविवार, 2/4 शनिवार बंद।` : `${dateEn}: banks are ${natEn} (national rules). Pick your state, see tomorrow and the next 7 days. Sundays, 2nd/4th Saturdays closed.`,
      indexable: true, lastmod, sitemap: 'holidays', crumbs: [home(lang), { name: hi ? 'आज बैंक खुला है?' : 'Is bank open today?', url: lp(lang, '/is-bank-open-today/') }],
      props: {},
    });

    // Question pages around the today answer (GSC: 900+ Hinglish bank-open queries, plan in docs/RANK_PLAN.md phase 2)
    const tmr = addDays(m.today, 1);
    const stT = todayStatus(null, tmr);
    const wordT = stT.code === 'open' ? (hi ? 'खुला है' : 'OPEN') : stT.code === 'check-branch' ? (hi ? 'शाखा से पूछें' : 'check your branch') : (hi ? 'बंद है' : 'CLOSED');
    const dateT = fmtDate(tmr, lang);
    out.push({
      url: lp(lang, '/is-bank-open-tomorrow/'), lang, type: 'holidays-extra', section: 'holidays', group: 'holidays-tomorrow',
      primary: hi ? 'कल बैंक खुला है या नहीं' : 'is bank open tomorrow',
      secondary: hi ? ['कल बैंक बंद है', 'कल बैंक खुलेगा'] : ['bank open tomorrow', 'is bank closed tomorrow'],
      intent: hi ? 'कल बैंक खुला है या बंद' : 'is the bank open tomorrow',
      alternate: alt('/is-bank-open-tomorrow/'),
      title: hi ? `कल बैंक खुला है या नहीं? ${wordT}, ${dateT}` : `Is Bank Open Tomorrow? ${wordT}, ${dateT}`,
      h1: hi ? 'कल बैंक खुला है या नहीं' : 'Is bank open tomorrow?',
      description: hi ? `कल ${dateT}: बैंक ${wordT}। अगले 7 दिन की स्थिति, रविवार और दूसरे/चौथे शनिवार का नियम। Kal bank khula hai ya band?` : `Tomorrow ${dateT}: banks are ${wordT} (national rules). Next 7 days, plus the Sunday and 2nd/4th Saturday rule.`,
      indexable: true, lastmod, sitemap: 'holidays', crumbs: [home(lang), { name: hi ? 'आज बैंक खुला है?' : 'Is bank open today?', url: lp(lang, '/is-bank-open-today/') }, { name: hi ? 'कल बैंक' : 'Tomorrow', url: lp(lang, '/is-bank-open-tomorrow/') }],
      props: { kind: 'tomorrow' },
    });
    const stN = todayStatus(null);
    out.push({
      url: lp(lang, '/why-bank-closed-today/'), lang, type: 'holidays-extra', section: 'holidays', group: 'holidays-why',
      primary: hi ? 'आज बैंक बंद क्यों है' : 'why is bank closed today',
      secondary: hi ? ['आज बैंक की छुट्टी क्यों है', 'आज बैंक बंद होने का कारण'] : ['why are banks closed today', 'bank holiday today reason'],
      intent: hi ? 'आज बैंक बंद होने का कारण' : 'reason banks are closed today',
      alternate: alt('/why-bank-closed-today/'),
      title: hi ? 'आज बैंक बंद क्यों है? कारण और अगली छुट्टी' : 'Why Is Bank Closed Today? Reason and Next Holiday',
      h1: hi ? 'आज बैंक बंद क्यों है' : 'Why is bank closed today?',
      description: hi ? `आज ${dateHi} को बैंक ${stN.code === 'open' ? 'बंद नहीं हैं' : 'बंद हैं'}: कारण और अगले 30 दिन की बंदी की तारीखें। Aaj bank band kyun hai?` : `Today ${dateEn}: ${stN.code === 'open' ? 'banks are not closed' : 'banks are closed'}. The reason, and every closure in the next 30 days.`,
      indexable: true, lastmod, sitemap: 'holidays', crumbs: [home(lang), { name: hi ? 'आज बैंक खुला है?' : 'Is bank open today?', url: lp(lang, '/is-bank-open-today/') }, { name: hi ? 'बैंक बंद क्यों' : 'Why closed', url: lp(lang, '/why-bank-closed-today/') }],
      props: { kind: 'why' },
    });
    out.push({
      url: lp(lang, '/bank-holiday-26-january/'), lang, type: 'holidays-extra', section: 'holidays', group: 'holidays-republic',
      primary: hi ? '26 जनवरी को बैंक खुला है या बंद' : 'is bank open on 26 january',
      secondary: hi ? ['26 जनवरी बैंक छुट्टी', 'गणतंत्र दिवस बैंक छुट्टी'] : ['26 january bank holiday', 'republic day bank holiday 2027'],
      intent: hi ? '26 जनवरी 2027 को बैंक' : 'banks on 26 January 2027, Republic Day',
      alternate: alt('/bank-holiday-26-january/'),
      title: hi ? '26 जनवरी को बैंक खुला है या बंद? 2027 की छुट्टी' : 'Is Bank Open on 26 January 2027? Republic Day',
      h1: hi ? '26 जनवरी को बैंक खुला है या बंद (2027)' : 'Is bank open on 26 January 2027?',
      description: hi ? '26 जनवरी 2027 (मंगलवार) गणतंत्र दिवस पर बैंक बंद रहेंगे। 23 से 26 जनवरी के बीच कौन से दिन बैंक खुले हैं, पूरी सूची।' : 'Banks are closed on 26 January 2027 (Tuesday), Republic Day. Which days from 23 to 26 January banks are open, day by day.',
      indexable: true, lastmod, sitemap: 'holidays', crumbs: [home(lang), hubCrumb(lang), { name: hi ? '26 जनवरी' : '26 January', url: lp(lang, '/bank-holiday-26-january/') }],
      props: { kind: 'republic' },
    });

    // Market
    out.push({
      url: lp(lang, '/stock-market-holidays/'), lang, type: 'holidays-market', section: 'holidays', group: 'holidays-market',
      primary: hi ? 'शेयर बाजार छुट्टियां 2027' : 'stock market holidays 2027',
      secondary: hi ? ['NSE छुट्टियां 2027', 'BSE छुट्टियां 2027'] : ['nse holidays 2027', 'bse holidays 2027', 'share market holiday today'],
      intent: hi ? 'NSE और BSE की 2027 छुट्टियां' : 'NSE and BSE 2027 market holidays',
      alternate: alt('/stock-market-holidays/'),
      title: hi ? 'शेयर बाजार छुट्टियां 2027: NSE और BSE सूची' : 'Stock Market Holidays 2027: NSE and BSE List',
      h1: hi ? 'शेयर बाजार छुट्टियां 2027' : 'Stock market holidays 2027',
      description: hi ? 'NSE और BSE की 2027 ट्रेडिंग छुट्टियां, आज का जवाब और मुहूर्त ट्रेडिंग की स्थिति। सूची अनंतिम है।' : 'NSE and BSE trading holidays for 2027, today answer and the Muhurat trading status. List is provisional until exchange circulars.',
      indexable: true, lastmod, sitemap: 'holidays', crumbs: [home(lang), { name: hi ? 'शेयर बाजार छुट्टियां' : 'Stock market holidays', url: lp(lang, '/stock-market-holidays/') }],
      props: {},
    });

    // Calculator
    out.push({
      url: lp(lang, '/working-days-calculator/'), lang, type: 'calc-working-days', section: 'calc', sitemap: 'calculators', group: 'calc-working-days',
      primary: hi ? 'बैंक कार्य दिवस कैलकुलेटर' : 'bank working days calculator',
      secondary: hi ? ['कार्य दिवस गिनती'] : ['working days calculator bank', 'bank working days between dates'],
      intent: hi ? 'बैंक के कार्य दिवस गिनना' : 'count bank working days between two dates',
      alternate: alt('/working-days-calculator/'),
      title: hi ? 'बैंक कार्य दिवस कैलकुलेटर: राज्य के हिसाब से गिनती' : 'Bank Working Days Calculator: Count Days by State',
      h1: hi ? 'बैंक कार्य दिवस कैलकुलेटर' : 'Bank working days calculator',
      description: hi ? 'दो तारीखों के बीच बैंक के कार्य दिवस गिनें। रविवार, दूसरा/चौथा शनिवार और राज्य की छुट्टियां अपने-आप घटती हैं।' : 'Count bank working days between two dates. Sundays, 2nd and 4th Saturdays and listed holidays are removed for your state.',
      indexable: true, lastmod, sitemap: 'calculators', crumbs: [home(lang), { name: hi ? 'बैंक कार्य दिवस' : 'Bank working days', url: lp(lang, '/working-days-calculator/') }],
      props: {},
    });
  }
  return out;
}

export const section: SectionModule = { id: 'holidays' as any, getEntries };
