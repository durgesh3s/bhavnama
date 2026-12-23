/** Crop value calculator island. Prices are prefilled from today's mandi data and stay editable. */
import { useMemo, useState } from 'preact/hooks';
import { NumField, SelectField, Seg, Fields, Result, Row, Total, parseNum, fmtINR, fmtN } from '../../../calc/kit';
import { cropValue, type QtyUnit } from './crop-value.logic';

export interface CropOpt { s: string; n: string; h: string | null; a: [number, number, number] | null; st: Record<string, [number, number, number]> }
export interface StateOpt { s: string; n: string; h: string }
interface Props { lang: 'en' | 'hi'; crops: CropOpt[]; states: StateOpt[]; date: string }

const T = {
  en: { crop: 'Crop', state: 'State', allIndia: 'All India (average of today\'s mandis)', qty: 'Quantity', unit: 'Unit', min: 'Minimum price', modal: 'Modal price', max: 'Maximum price', hint: "₹ per quintal · today's rate, editable", kg: 'kg', qtl: 'quintal', tonne: 'tonne', total: 'Value at modal price', err: { qty: 'Enter a quantity above zero.', price: 'Enter a price above zero for all three rates.', huge: 'This quantity is too large to check. Enter a smaller amount.' }, none: 'No price for this crop yet.' },
  hi: { crop: 'फसल', state: 'राज्य', allIndia: 'पूरा भारत (आज की मंडियों का औसत)', qty: 'मात्रा', unit: 'इकाई', min: 'न्यूनतम भाव', modal: 'सबसे आम भाव', max: 'अधिकतम भाव', hint: '₹ प्रति क्विंटल · आज का भाव, बदल सकते हैं', kg: 'किलो', qtl: 'क्विंटल', tonne: 'टन', total: 'सबसे आम भाव पर कीमत', err: { qty: 'मात्रा शून्य से ज़्यादा डालें।', price: 'तीनों भाव शून्य से ज़्यादा डालें।', huge: 'मात्रा बहुत ज़्यादा है। छोटी मात्रा डालें।' }, none: 'इस फसल का भाव अभी नहीं है।' },
} as const;

export default function CropValue({ lang, crops, states, date }: Props) {
  const t = T[lang];
  const [crop, setCrop] = useState(crops[0]?.s ?? '');
  const [state, setState] = useState('');
  const [prices, setPrices] = useState<[string, string, string]>(['', '', '']);
  const [qty, setQty] = useState('10');
  const [unit, setUnit] = useState<QtyUnit>('qtl');
  const [prefilled, setPrefilled] = useState(true);
  const c = crops.find((x) => x.s === crop);
  const available = c ? states.filter((s) => c.st[s.s]) : [];
  const fill = (cr: CropOpt | undefined, st: string) => {
    const v = st ? cr?.st[st] : cr?.a;
    setPrices(v ? [String(v[0]), String(v[1]), String(v[2])] : ['', '', '']);
    setPrefilled(!!v);
  };
  const onCrop = (s: string) => { setCrop(s); setState(''); fill(crops.find((x) => x.s === s), ''); };
  const onState = (s: string) => { setState(s); fill(c, s); };
  const res = useMemo(() => cropValue({ qty: parseNum(qty), unit, min: parseNum(prices[0]), modal: parseNum(prices[1]), max: parseNum(prices[2]) }), [qty, unit, prices]);
  const name = (x: CropOpt) => (lang === 'hi' && x.h ? x.h : x.n);
  const stateOpts = [{ value: '', label: t.allIndia }, ...available.map((s) => ({ value: s.s, label: lang === 'hi' ? s.h : s.n }))];
  return (
    <div>
      <Fields>
        <SelectField label={t.crop} value={crop} options={crops.map((x) => ({ value: x.s, label: name(x) }))} onChange={onCrop} />
        <SelectField label={t.state} value={state} options={stateOpts} onChange={onState} />
      </Fields>
      {!c?.a ? <p class="muted small">{t.none}</p> : null}
      <Fields>
        <NumField label={t.qty} value={qty} onInput={setQty} suffix={t[unit === 'kg' ? 'kg' : unit === 'qtl' ? 'qtl' : 'tonne']} />
        <Seg label={t.unit} value={unit} options={[{ value: 'kg', label: t.kg }, { value: 'qtl', label: t.qtl }, { value: 'tonne', label: t.tonne }]} onChange={setUnit} />
      </Fields>
      <Fields>
        {[t.min, t.modal, t.max].map((lbl, i) => (
          <NumField key={i} label={lbl} value={prices[i]} onInput={(v) => { const n = [...prices] as [string, string, string]; n[i] = v; setPrices(n); setPrefilled(false); }} hint={t.hint} prefilled={prefilled ? (lang === 'hi' ? 'आज का भाव' : "Today's rate") : undefined} />
        ))}
      </Fields>
      <Result error={!res.ok ? t.err[res.error] : undefined}>
        {res.ok ? (
          <div>
            <Total label={t.total} value={fmtINR(res.modal)} />
            <Row k={t.min} v={fmtINR(res.min)} />
            <Row k={t.max} v={fmtINR(res.max)} />
            <Row k={lang === 'hi' ? 'कुल मात्रा (क्विंटल)' : 'Total quantity (quintal)'} v={fmtN(res.qtl, 2)} />
            <Row k={lang === 'hi' ? 'सबसे आम भाव प्रति किलो' : 'Modal price per kg'} v={fmtINR(res.modalPerKg, 2)} />
          </div>
        ) : null}
      </Result>
      <p class="muted small">{lang === 'hi' ? `भाव ${date} के हैं।` : `Prices are for ${date}.`}</p>
    </div>
  );
}
