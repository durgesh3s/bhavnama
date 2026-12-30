/* Scheme eligibility checker. Rules come from data/manual/schemes.json (official pages) embedded in the page. Nothing is sent anywhere. */
const root = document.getElementById('sc');
if (root) {
  const hi = root.dataset.lang === 'hi';
  const L = (en: string, h: string) => (hi ? h : en);
  const schemes: any[] = JSON.parse(document.getElementById('sc-data')!.textContent || '[]');
  const form = document.getElementById('sc-form') as HTMLFormElement; const out = document.getElementById('sc-out')!;
  const g = (id: string) => (document.getElementById(id) as HTMLInputElement | HTMLSelectElement).value;
  type V = { s: 'yes' | 'no' | 'maybe'; why: string };
  function judge(s: any, a: { age: number; gender: string; job: string; bank: string; taxpayer: string; govt: string; lpg: string }): V {
    const e = s.eligibility ?? {};
    if (e.min_age != null && a.age < e.min_age) return { s: 'no', why: L(`The minimum age is ${e.min_age}.`, `न्यूनतम आयु ${e.min_age} वर्ष है।`) };
    if (e.max_age != null && a.age > e.max_age) return { s: 'no', why: L(`The maximum age is ${e.max_age}.`, `अधिकतम आयु ${e.max_age} वर्ष है।`) };
    if (e.gender && e.gender !== 'any' && a.gender !== e.gender) return { s: 'no', why: e.gender === 'female' ? L('This scheme is for women.', 'यह योजना महिलाओं के लिए है।') : L('This scheme is for men.', 'यह योजना पुरुषों के लिए है।') };
    if (s.slug === 'pm-kisan') { if (a.job !== 'farmer') return { s: 'no', why: L('It is for land-holding farmer families.', 'यह भूमिधारक किसान परिवारों के लिए है।') }; return { s: 'maybe', why: L('You must hold farm land and not fall under the exclusion list. Check the official exclusion page.', 'आपके नाम खेती की ज़मीन होनी चाहिए और आप बहिष्करण सूची में नहीं आने चाहिए। आधिकारिक बहिष्करण पेज देखें।') }; }
    if (s.slug === 'pm-vishwakarma') {
      if (a.govt === 'yes') return { s: 'no', why: L('Persons in government service and their families are not eligible.', 'सरकारी सेवा में कार्यरत व्यक्ति और उनके परिवार पात्र नहीं हैं।') };
      if (a.job !== 'artisan') return { s: 'no', why: L('It is for artisans in the 18 listed traditional trades.', 'यह 18 सूचीबद्ध पारंपरिक व्यवसायों के कारीगरों के लिए है।') };
      return { s: 'maybe', why: L('Your trade must be one of the 18 listed on the portal, and no one else in your family may have taken the benefit.', 'आपका व्यवसाय पोर्टल की 18 सूची में होना चाहिए, और परिवार में किसी और ने लाभ न लिया हो।') };
    }
    if (s.slug === 'atal-pension-yojana') {
      if (a.taxpayer === 'yes') return { s: 'no', why: L('Income-tax payers (current or past) cannot join since 1 October 2022.', 'आयकर दाता (अभी या पहले के) 1 अक्टूबर 2022 से इसमें शामिल नहीं हो सकते।') };
      if (a.bank === 'no') return { s: 'maybe', why: L('You need a savings bank or post office account first.', 'पहले बैंक या डाकघर का बचत खाता चाहिए।') };
      return { s: 'yes', why: L('You meet the age, account and tax conditions.', 'आप आयु, खाते और कर की शर्तें पूरी करते हैं।') };
    }
    if (s.slug === 'pm-ujjwala-yojana') {
      if (a.lpg === 'yes') return { s: 'no', why: L('Your household already has an LPG connection.', 'आपके घर में पहले से एलपीजी कनेक्शन है।') };
      return { s: 'maybe', why: L('The household must be poor, shown by the deprivation declaration, and the applicant an adult woman.', 'परिवार गरीब हो, जो वंचना घोषणा-पत्र से दिखे, और आवेदक वयस्क महिला हो।') };
    }
    if (s.slug === 'pm-mudra-yojana') {
      if (a.job === 'farmer') return { s: 'no', why: L('It is for non-farm enterprises.', 'यह गैर-कृषि उद्यमों के लिए है।') };
      if (a.job === 'business' || a.job === 'artisan') return { s: 'yes', why: L('You run a non-farm micro or small business. The bank decides the loan.', 'आप गैर-कृषि सूक्ष्म या छोटा कारोबार चलाते हैं। ऋण बैंक तय करता है।') };
      return { s: 'maybe', why: L('Only if you run or plan a small non-farm business.', 'सिर्फ़ तब जब आप गैर-कृषि छोटा कारोबार चलाते हैं या शुरू करना चाहते हैं।') };
    }
    return { s: 'maybe', why: L('Read the official rules.', 'आधिकारिक नियम पढ़ें।') };
  }
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const age = parseInt(g('sc-age'), 10); if (!(age > 0 && age < 120)) { out.textContent = L('Enter a valid age.', 'सही आयु लिखें।'); return; }
    const a = { age, gender: g('sc-gender'), job: g('sc-job'), bank: g('sc-bank'), taxpayer: g('sc-tax'), govt: g('sc-govt'), lpg: g('sc-lpg') };
    const label = { yes: L('Likely eligible', 'पात्र होने की संभावना'), maybe: L('Check the details', 'ब्योरा जांचें'), no: L('Not eligible', 'पात्र नहीं') };
    const order = { yes: 0, maybe: 1, no: 2 } as const;
    const res = schemes.map((s) => ({ s, v: judge(s, a) })).sort((x, y) => order[x.v.s] - order[y.v.s]);
    out.innerHTML = '';
    for (const { s, v } of res) {
      const li = document.createElement('li'); li.className = 'sc-' + v.s;
      const h = document.createElement('p'); h.className = 'sc-h';
      const b = document.createElement('b'); b.textContent = hi ? s.name_hi : s.name; const tag = document.createElement('span'); tag.className = 'sc-tag'; tag.textContent = label[v.s];
      h.append(b, ' ', tag);
      const p = document.createElement('p'); p.className = 'small'; p.textContent = v.why + ' ';
      const l = document.createElement('a'); l.href = `${hi ? '/hi' : ''}/government-schemes/${s.slug}/`; l.textContent = L('Scheme details', 'योजना का ब्योरा'); p.append(l);
      li.append(h, p); out.append(li);
    }
  });
}
