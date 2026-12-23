/** Crop profit per acre island. Price is prefilled from today's mandi data; yield and costs are the farmer's own inputs (no defaults). */
import { useMemo, useState } from 'preact/hooks';
import { NumField, SelectField, Fields, Result, Row, Total, parseNum, fmtINR } from '../../../calc/kit';
import { cropProfit } from './crop-profit.logic';
import type { CropOpt, StateOpt } from './CropValue';

interface Props { lang: 'en' | 'hi'; crops: CropOpt[]; states: StateOpt[]; date: string }
const T = {
  en: { crop: 'Crop', state: 'State', allIndia: 'All India (average)', acres: 'Area (acres)', yield: 'Expected yield (quintal per acre)', price: 'Price per quintal', hint: "today's rate, editable", costs: ['Seed', 'Fertiliser and manure', 'Pesticide', 'Labour', 'Irrigation and power', 'Other costs'], perAcre: '₹ per acre', revenue: 'Revenue per acre', profit: 'Profit per acre', pct: 'Profit on cost', total: 'Total profit for the area', err: { acres: 'Enter the area in acres (above zero).', yield: 'Enter the expected yield per acre.', price: 'Enter the price per quintal.', cost: 'Costs cannot be negative.', huge: 'The total is too large to check.' }, none: 'No price for this crop yet. Type the price.' },
  hi: { crop: 'फसल', state: 'राज्य', allIndia: 'पूरा भारत (औसत)', acres: 'रकबा (एकड़)', yield: 'अनुमानित उपज (क्विंटल प्रति एकड़)', price: 'भाव प्रति क्विंटल', hint: 'आज का भाव, बदल सकते हैं', costs: ['बीज', 'खाद और गोबर', 'कीटनाशक', 'मज़दूरी', 'सिंचाई और बिजली', 'अन्य खर्च'], perAcre: '₹ प्रति एकड़', revenue: 'प्रति एकड़ आमदनी', profit: 'प्रति एकड़ मुनाफा', pct: 'खर्च पर मुनाफा', total: 'पूरे रकबे का मुनाफा', err: { acres: 'रकबा एकड़ में डालें (शून्य से ज़्यादा)।', yield: 'प्रति एकड़ अनुमानित उपज डालें।', price: 'प्रति क्विंटल भाव डालें।', cost: 'खर्च ऋणात्मक नहीं हो सकता।', huge: 'कुल रकम बहुत ज़्यादा है।' }, none: 'इस फसल का भाव अभी नहीं है। भाव खुद डालें।' },
} as const;

export default function CropProfit({ lang, crops, states, date }: Props) {
  const t = T[lang];
  const [crop, setCrop] = useState(crops[0]?.s ?? '');
  const [state, setState] = useState('');
  const [acres, setAcres] = useState('1');
  const [yieldQ, setYieldQ] = useState('');
  const [price, setPrice] = useState('');
  const [prefilled, setPrefilled] = useState(false);
  const [costs, setCosts] = useState<string[]>(t.costs.map(() => ''));
  const c = crops.find((x) => x.s === crop);
  const available = c ? states.filter((s) => c.st[s.s]) : [];
  const fill = (cr: CropOpt | undefined, st: string) => { const v = st ? cr?.st[st] : cr?.a; setPrice(v ? String(v[1]) : ''); setPrefilled(!!v); };
  const onCrop = (s: string) => { setCrop(s); setState(''); fill(crops.find((x) => x.s === s), ''); };
  const onState = (s: string) => { setState(s); fill(c, s); };
  const res = useMemo(() => cropProfit({ acres: parseNum(acres), yieldQtlPerAcre: parseNum(yieldQ), priceQtl: parseNum(price), costsPerAcre: costs.map((x) => (x.trim() === '' ? 0 : parseNum(x))) }), [acres, yieldQ, price, costs]);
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
        <NumField label={t.acres} value={acres} onInput={setAcres} />
        <NumField label={t.yield} value={yieldQ} onInput={setYieldQ} />
        <NumField label={t.price} value={price} onInput={(v) => { setPrice(v); setPrefilled(false); }} prefilled={prefilled ? t.hint : undefined} />
      </Fields>
      <Fields>
        {t.costs.map((lbl, i) => (
          <NumField key={lbl} label={`${lbl} (${t.perAcre})`} value={costs[i]} onInput={(v) => { const n = [...costs]; n[i] = v; setCosts(n); }} />
        ))}
      </Fields>
      <Result error={!res.ok ? t.err[res.error] : undefined}>
        {res.ok ? (
          <div>
            <Total label={t.profit} value={fmtINR(res.profitPerAcre)} />
            <Row k={t.revenue} v={fmtINR(res.revenuePerAcre)} />
            <Row k={lang === 'hi' ? 'प्रति एकड़ खर्च' : 'Cost per acre'} v={fmtINR(res.costPerAcre)} />
            <Row k={t.pct} v={res.profitPct == null ? '—' : `${res.profitPct.toFixed(1)}%`} />
            <Row k={t.total} v={fmtINR(res.totalProfit)} strong />
          </div>
        ) : null}
      </Result>
      <p class="muted small">{lang === 'hi' ? `भाव ${date} के हैं। उपज और खर्च आपके अपने अनुमान हैं।` : `Prices are for ${date}. Yield and costs are your own estimates.`}</p>
    </div>
  );
}
