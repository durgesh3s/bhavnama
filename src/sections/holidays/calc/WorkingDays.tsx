import { useState } from 'preact/hooks';
import { calcWorkingDays } from './working-days.logic';
import type { Holiday } from '../logic';

interface Props { lang: 'en' | 'hi'; states: { slug: string; name: string; name_hi: string }[]; holidays: Holiday[]; from: string; to: string }

const T = {
  en: { from: 'Start date', to: 'End date', state: 'State', all: 'All India (national rules)', total: 'Days in range', working: 'Working days (bank open)', closed: 'Closed days', listed: 'Listed holidays inside range', err: { missing: 'Enter both dates.', 'bad-date': 'Use a valid date.', order: 'The end date is before the start date.', 'too-long': 'The range is longer than 10 years. Shorten it.' } as Record<string, string>, unmapped: 'A regional date falls inside this range and our source does not map it to your state. Check with your branch.', pre: 'Prefilled: today and 30 days later. Edit either date.' },
  hi: { from: 'शुरुआत की तारीख', to: 'आखिरी तारीख', state: 'राज्य', all: 'पूरा भारत (राष्ट्रीय नियम)', total: 'सीमा में कुल दिन', working: 'कार्य दिवस (बैंक खुला)', closed: 'बंद दिन', listed: 'सीमा में सूचीबद्ध छुट्टियां', err: { missing: 'दोनों तारीखें भरें।', 'bad-date': 'सही तारीख लिखें।', order: 'आखिरी तारीख शुरुआत से पहले है।', 'too-long': 'सीमा 10 साल से ज़्यादा है। इसे छोटा करें।' } as Record<string, string>, unmapped: 'इस सीमा में एक क्षेत्रीय तारीख है जिसे हमारा स्रोत आपके राज्य से नहीं जोड़ता। शाखा से पूछें।', pre: 'पहले से भरा है: आज और 30 दिन बाद। किसी भी तारीख को बदला जा सकता है।' },
};

export default function WorkingDays({ lang, states, holidays, from, to }: Props) {
  const t = T[lang];
  const [f, setF] = useState(from);
  const [e, setE] = useState(to);
  const [st, setSt] = useState('');
  const r = calcWorkingDays(holidays, f, e, st || null);
  return (
    <div class="calc-wd">
      <p class="muted small">{t.pre}</p>
      <div class="fields">
        <label>{t.from}<input type="date" inputMode="decimal" value={f} onInput={(ev) => setF((ev.target as HTMLInputElement).value)} /></label>
        <label>{t.to}<input type="date" value={e} onInput={(ev) => setE((ev.target as HTMLInputElement).value)} /></label>
        <label>{t.state}
          <select value={st} onChange={(ev) => setSt((ev.target as HTMLSelectElement).value)}>
            <option value="">{t.all}</option>
            {states.map((s) => <option value={s.slug}>{lang === 'hi' ? s.name_hi : s.name}</option>)}
          </select>
        </label>
      </div>
      <div class="result" aria-live="polite">
        {!r.ok && <p class="err" role="alert">{t.err[r.error]}</p>}
        {r.ok && (
          <div class="extra">
            <div><b class="num">{r.working}</b><span>{t.working}</span></div>
            <div><b class="num">{r.closed}</b><span>{t.closed}</span></div>
            <div><b class="num">{r.total}</b><span>{t.total}</span></div>
            <div><b class="num">{r.listed}</b><span>{t.listed}</span></div>
          </div>
        )}
        {r.ok && r.note === 'unmapped' && <p class="note">{t.unmapped}</p>}
      </div>
    </div>
  );
}
