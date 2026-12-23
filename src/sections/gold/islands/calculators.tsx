/** Gold and silver calculators (Preact islands). All maths lives in ../calc.ts; this file only renders and wires inputs. */
import { useState } from 'preact/hooks';
import { NumField, SelectField, Seg, Fields, Result, Row, Total, fmtINR, fmtN } from '../../../calc/kit';
import * as C from '../calc';
import type { Unit } from '../../../lib/gold';

type Lang = 'en' | 'hi';
const T = (lang: Lang, en: string, hi: string) => (lang === 'hi' ? hi : en);
const LIVE = (lang: Lang) => T(lang, "Today's rate, editable", 'आज का भाव, बदल सकते हैं');

const MSG: Record<string, { en: string; hi: string }> = {
  empty: { en: 'Enter the values to see the result.', hi: 'नतीजा देखने के लिए मान डालें।' },
  invalid: { en: 'Enter a valid number. Negative values are not accepted.', hi: 'सही संख्या डालें। ऋणात्मक मान स्वीकार नहीं हैं।' },
  zero: { en: 'Enter a value above 0.', hi: 'शून्य से ज़्यादा मान डालें।' },
  too_large: { en: 'That weight is too large. Check the unit.', hi: 'यह वज़न बहुत ज़्यादा है। इकाई जांचें।' },
  out_of_range: { en: 'A percentage or tenure is outside the allowed range.', hi: 'प्रतिशत या अवधि तय सीमा से बाहर है।' },
  no_tiers: { en: 'The RBI LTV table is not available right now.', hi: 'RBI की LTV तालिका अभी उपलब्ध नहीं है।' },
};
const err = (lang: Lang, reason: C.Reason) => MSG[reason]?.[lang] ?? MSG.invalid[lang];
const money = (n: number, d = 0) => fmtINR(n, d);

/* ---------- Gold jewellery ---------- */
export function GoldPriceCalc(props: { rate24: number; gst: number; lang: Lang }) {
  const { lang } = props;
  const [weight, setWeight] = useState('10');
  const [unit, setUnit] = useState<Unit>('g');
  const [karat, setKarat] = useState(22);
  const [rate, setRate] = useState(String(props.rate24));
  const [mode, setMode] = useState<C.MakingMode>('pct');
  const [making, setMaking] = useState('');
  const [wastage, setWastage] = useState('');
  const r = C.jewelleryCost({
    weight: C.parseNum(weight), unit, ratePerG24: C.parseNum(rate), karat, makingMode: mode,
    making: C.parseNum(making), wastage: C.parseNum(wastage), gstPct: props.gst,
  });
  return (
    <div>
      <Fields>
        <NumField label={T(lang, 'Weight', 'वज़न')} value={weight} onInput={setWeight} />
        <SelectField<Unit> label={T(lang, 'Unit', 'इकाई')} value={unit} onChange={setUnit} options={[{ value: 'g', label: T(lang, 'grams', 'ग्राम') }, { value: 'tola', label: T(lang, 'tola', 'तोला') }, { value: 'sovereign', label: T(lang, 'sovereign', 'सॉवरेन') }]} />
        <SelectField<number> label={T(lang, 'Karat', 'कैरेट')} value={karat} onChange={setKarat} options={[24, 22, 18, 14].map((k) => ({ value: k, label: `${k}K` }))} />
        <NumField label={T(lang, 'Rate per gram, 24K', '24K भाव प्रति ग्राम')} suffix="₹" value={rate} onInput={setRate} prefilled={LIVE(lang)} />
        <Seg<C.MakingMode> label={T(lang, 'Making charge type', 'मेकिंग चार्ज का तरीका')} value={mode} onChange={setMode} options={[{ value: 'pct', label: T(lang, '% of metal', 'धातु का %') }, { value: 'per_g', label: T(lang, '₹ per gram', '₹ प्रति ग्राम') }]} />
        <NumField label={T(lang, 'Making charge', 'मेकिंग चार्ज')} value={making} onInput={setMaking} hint={T(lang, 'Blank means none', 'खाली हो तो शून्य')} suffix={mode === 'pct' ? '%' : '₹/g'} />
        <NumField label={T(lang, 'Wastage (optional)', 'वेस्टेज (वैकल्पिक)')} suffix="%" value={wastage} onInput={setWastage} hint={T(lang, 'Blank means none', 'खाली हो तो शून्य')} />
      </Fields>
      <Result error={r.ok ? undefined : err(lang, r.reason)}>
        {r.ok && (
          <>
            <Row k={T(lang, 'Metal value', 'धातु का मूल्य')} v={money(r.value.metal)} />
            <Row k={T(lang, 'Wastage', 'वेस्टेज')} v={money(r.value.wastage)} />
            <Row k={T(lang, 'Making charge', 'मेकिंग चार्ज')} v={money(r.value.making)} />
            <Row k={T(lang, 'Subtotal before GST', 'GST से पहले')} v={money(r.value.subtotal)} />
            <Row k={T(lang, `GST at ${props.gst}%`, `${props.gst}% GST`)} v={money(r.value.gst)} />
            <Total label={T(lang, 'Total with GST', 'GST समेत कुल')} value={money(r.value.total)} />
          </>
        )}
      </Result>
    </div>
  );
}

/* ---------- Gold loan ---------- */
export function GoldLoanCalc(props: { rate24: number; tiers: C.LtvTier[]; lang: Lang }) {
  const { lang } = props;
  const [weight, setWeight] = useState('50');
  const [unit, setUnit] = useState<Unit>('g');
  const [karat, setKarat] = useState(22);
  const [rate, setRate] = useState(String(props.rate24));
  const [annual, setAnnual] = useState('10');
  const [tenure, setTenure] = useState('12');
  const [rep, setRep] = useState<C.Repayment>('emi');
  const [req, setReq] = useState('');
  const r = C.goldLoan({
    weight: C.parseNum(weight), unit, ratePerG24: C.parseNum(rate), karat, tiers: props.tiers,
    annualRatePct: C.parseNum(annual), tenureMonths: C.parseNum(tenure), repayment: rep, requested: C.parseNum(req),
  });
  return (
    <div>
      <Fields>
        <NumField label={T(lang, 'Gold weight', 'सोने का वज़न')} value={weight} onInput={setWeight} />
        <SelectField<Unit> label={T(lang, 'Unit', 'इकाई')} value={unit} onChange={setUnit} options={[{ value: 'g', label: T(lang, 'grams', 'ग्राम') }, { value: 'tola', label: T(lang, 'tola', 'तोला') }, { value: 'sovereign', label: T(lang, 'sovereign', 'सॉवरेन') }]} />
        <SelectField<number> label={T(lang, 'Karat', 'कैरेट')} value={karat} onChange={setKarat} options={[24, 22, 18, 14].map((k) => ({ value: k, label: `${k}K` }))} />
        <NumField label={T(lang, 'Rate per gram, 24K', '24K भाव प्रति ग्राम')} suffix="₹" value={rate} onInput={setRate} prefilled={LIVE(lang)} />
        <NumField label={T(lang, 'Interest rate a year', 'सालाना ब्याज दर')} suffix="%" value={annual} onInput={setAnnual} />
        <NumField label={T(lang, 'Tenure', 'अवधि')} suffix={T(lang, 'months', 'महीने')} value={tenure} onInput={setTenure} />
        <Seg<C.Repayment> label={T(lang, 'Repayment', 'भुगतान का तरीका')} value={rep} onChange={setRep} options={[{ value: 'emi', label: 'EMI' }, { value: 'bullet', label: T(lang, 'Bullet', 'बुलेट') }, { value: 'interest', label: T(lang, 'Interest only', 'केवल ब्याज') }]} />
        <NumField label={T(lang, 'Loan wanted (optional)', 'चाहिए वाला लोन (वैकल्पिक)')} suffix="₹" value={req} onInput={setReq} hint={T(lang, 'Blank means the full eligible amount', 'खाली हो तो पूरी पात्र रकम')} />
      </Fields>
      <Result error={r.ok ? undefined : err(lang, r.reason)}>
        {r.ok && (
          <>
            <Row k={T(lang, 'Value of your gold', 'आपके सोने का मूल्य')} v={money(r.value.collateral)} />
            <Row k={T(lang, `Eligible loan (LTV ${r.value.ltvPct}%)`, `पात्र लोन (LTV ${r.value.ltvPct}%)`)} v={money(r.value.eligible)} />
            {r.value.capped && <p class="err small">{T(lang, 'The loan wanted is above the eligible amount, so the eligible amount is used.', 'चाहिए वाली रकम पात्र रकम से ज़्यादा है, इसलिए पात्र रकम ली गई है।')}</p>}
            <Row k={T(lang, 'Loan modelled', 'जोड़ी गई लोन रकम')} v={money(r.value.principal)} />
            {r.value.emi !== null && <Row k={T(lang, 'Monthly EMI', 'मासिक EMI')} v={money(r.value.emi, 0)} strong />}
            {r.value.monthlyInterest !== null && <Row k={T(lang, 'Monthly interest', 'मासिक ब्याज')} v={money(r.value.monthlyInterest, 0)} strong />}
            <Row k={T(lang, 'Total interest', 'कुल ब्याज')} v={money(r.value.totalInterest)} />
            <Total label={T(lang, 'Total payable', 'कुल चुकाना')} value={money(r.value.totalPayable)} />
          </>
        )}
      </Result>
    </div>
  );
}

/* ---------- Old gold ---------- */
export function OldGoldCalc(props: { rate24: number; lang: Lang }) {
  const { lang } = props;
  const [weight, setWeight] = useState('20');
  const [unit, setUnit] = useState<Unit>('g');
  const [karat, setKarat] = useState(18);
  const [rate, setRate] = useState(String(props.rate24));
  const [ded, setDed] = useState('');
  const r = C.oldGoldValue({ weight: C.parseNum(weight), unit, ratePerG24: C.parseNum(rate), karat, deductionPct: C.parseNum(ded) });
  return (
    <div>
      <Fields>
        <NumField label={T(lang, 'Weight', 'वज़न')} value={weight} onInput={setWeight} />
        <SelectField<Unit> label={T(lang, 'Unit', 'इकाई')} value={unit} onChange={setUnit} options={[{ value: 'g', label: T(lang, 'grams', 'ग्राम') }, { value: 'tola', label: T(lang, 'tola', 'तोला') }, { value: 'sovereign', label: T(lang, 'sovereign', 'सॉवरेन') }]} />
        <SelectField<number> label={T(lang, 'Karat (hallmark)', 'कैरेट (हॉलमार्क)')} value={karat} onChange={setKarat} options={[{ value: 24, label: '24K (999)' }, { value: 22, label: '22K (916)' }, { value: 18, label: '18K (750)' }, { value: 14, label: '14K (585)' }]} />
        <NumField label={T(lang, 'Rate per gram, 24K', '24K भाव प्रति ग्राम')} suffix="₹" value={rate} onInput={setRate} prefilled={LIVE(lang)} />
        <NumField label={T(lang, 'Deduction', 'कटौती')} suffix="%" value={ded} onInput={setDed} hint={T(lang, 'Stones, solder, wear. Blank means none', 'पत्थर, सोल्डर, घिसावट। खाली हो तो शून्य')} />
      </Fields>
      <Result error={r.ok ? undefined : err(lang, r.reason)}>
        {r.ok && (
          <>
            <Row k={T(lang, 'Pure gold in the piece', 'गहने में शुद्ध सोना')} v={`${fmtN(r.value.pureGrams, 3)} g`} />
            <Total label={T(lang, 'Estimated value', 'अनुमानित मूल्य')} value={money(r.value.value)} />
          </>
        )}
      </Result>
    </div>
  );
}

/* ---------- Silver ---------- */
export function SilverPriceCalc(props: { rateSilver: number; gst: number; lang: Lang }) {
  const { lang } = props;
  const [weight, setWeight] = useState('500');
  const [unit, setUnit] = useState<Unit>('g');
  const [rate, setRate] = useState(String(props.rateSilver));
  const [mode, setMode] = useState<C.MakingMode>('per_g');
  const [making, setMaking] = useState('');
  const r = C.silverCost({ weight: C.parseNum(weight), unit, ratePerG: C.parseNum(rate), makingMode: mode, making: C.parseNum(making), gstPct: props.gst });
  return (
    <div>
      <Fields>
        <NumField label={T(lang, 'Weight', 'वज़न')} value={weight} onInput={setWeight} />
        <SelectField<Unit> label={T(lang, 'Unit', 'इकाई')} value={unit} onChange={setUnit} options={[{ value: 'g', label: T(lang, 'grams', 'ग्राम') }, { value: 'kg', label: T(lang, 'kilograms', 'किलो') }, { value: 'tola', label: T(lang, 'tola', 'तोला') }]} />
        <NumField label={T(lang, 'Silver rate per gram', 'चांदी का प्रति ग्राम भाव')} suffix="₹" value={rate} onInput={setRate} prefilled={LIVE(lang)} />
        <Seg<C.MakingMode> label={T(lang, 'Making charge type', 'मेकिंग चार्ज का तरीका')} value={mode} onChange={setMode} options={[{ value: 'pct', label: T(lang, '% of metal', 'धातु का %') }, { value: 'per_g', label: T(lang, '₹ per gram', '₹ प्रति ग्राम') }]} />
        <NumField label={T(lang, 'Making charge or premium', 'मेकिंग चार्ज या प्रीमियम')} value={making} onInput={setMaking} hint={T(lang, 'Blank means none', 'खाली हो तो शून्य')} suffix={mode === 'pct' ? '%' : '₹/g'} />
      </Fields>
      <Result error={r.ok ? undefined : err(lang, r.reason)}>
        {r.ok && (
          <>
            <Row k={T(lang, 'Metal value', 'धातु का मूल्य')} v={money(r.value.metal)} />
            <Row k={T(lang, 'Making charge or premium', 'मेकिंग चार्ज या प्रीमियम')} v={money(r.value.making)} />
            <Row k={T(lang, 'Subtotal before GST', 'GST से पहले')} v={money(r.value.subtotal)} />
            <Row k={T(lang, `GST at ${props.gst}%`, `${props.gst}% GST`)} v={money(r.value.gst)} />
            <Total label={T(lang, 'Total with GST', 'GST समेत कुल')} value={money(r.value.total)} />
          </>
        )}
      </Result>
    </div>
  );
}

/* ---------- Tola converter ---------- */
export function TolaConverter(props: { lang: Lang }) {
  const { lang } = props;
  const [value, setValue] = useState('10');
  const [unit, setUnit] = useState<C.ConvertUnit>('tola');
  const r = C.convertWeight(C.parseNum(value), unit);
  const opts: { value: C.ConvertUnit; label: string }[] = [
    { value: 'tola', label: T(lang, 'tola', 'तोला') }, { value: 'g', label: T(lang, 'gram', 'ग्राम') }, { value: 'sovereign', label: T(lang, 'sovereign', 'सॉवरेन') },
    { value: 'oz', label: T(lang, 'troy ounce', 'ट्रॉय औंस') }, { value: 'kg', label: T(lang, 'kilogram', 'किलो') },
  ];
  return (
    <div>
      <Fields>
        <NumField label={T(lang, 'Value', 'मान')} value={value} onInput={setValue} />
        <SelectField<C.ConvertUnit> label={T(lang, 'Convert from', 'इस इकाई से बदलें')} value={unit} onChange={setUnit} options={opts} />
      </Fields>
      <Result error={r.ok ? undefined : err(lang, r.reason)}>
        {r.ok && (
          <>
            <Row k={T(lang, 'Grams', 'ग्राम')} v={`${fmtN(r.value.g, 4)} g`} />
            <Row k={T(lang, 'Tola', 'तोला')} v={`${fmtN(r.value.tola, 4)}`} />
            <Row k={T(lang, 'Sovereign', 'सॉवरेन')} v={`${fmtN(r.value.sovereign, 4)}`} />
            <Row k={T(lang, 'Troy ounce', 'ट्रॉय औंस')} v={`${fmtN(r.value.oz, 4)}`} />
            <Row k={T(lang, 'Kilogram', 'किलो')} v={`${fmtN(r.value.kg, 4)}`} />
          </>
        )}
      </Result>
    </div>
  );
}
