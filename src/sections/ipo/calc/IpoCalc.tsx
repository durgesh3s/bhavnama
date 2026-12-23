/** IPO-section calculators (one island, four modes). Pure maths lives in ../logic.ts and is unit-tested. */
import { useState } from 'preact/hooks';
import { NumField, SelectField, Fields, Result, Row, Total, fmtINR, fmtN, parseNum } from '../../../calc/kit';
import { lotValue, categoryRows, listingGain, allotmentChance, capitalGains, inrPlain, type CategoryCaps, type CgtRates } from '../logic';

export interface IpoOpt { slug: string; name: string; nameHi: string; lot: number; low: number; high: number }
export interface Props { kind: 'lot' | 'listing' | 'allot' | 'cgt'; lang: 'en' | 'hi'; ipos: IpoOpt[]; caps: CategoryCaps | null; rates: CgtRates | null }

const L = (lang: 'en' | 'hi', en: string, hi: string) => (lang === 'hi' ? hi : en);
const inr = (n: number | null | undefined, dec = 0) => (n == null || !isFinite(n) ? '—' : fmtINR(n, dec));

export default function IpoCalc(p: Props) {
  if (p.kind === 'lot') return <LotCalc {...p} />;
  if (p.kind === 'listing') return <ListingCalc lang={p.lang} />;
  if (p.kind === 'allot') return <AllotCalc lang={p.lang} />;
  return <CgtCalc lang={p.lang} rates={p.rates} />;
}

function LotCalc({ lang, ipos, caps }: Props) {
  const [pick, setPick] = useState<string>(ipos[0]?.slug ?? 'manual');
  const cur = ipos.find((x) => x.slug === pick);
  const [lot, setLot] = useState<string>(cur ? String(cur.lot) : '');
  const [price, setPrice] = useState<string>(cur ? String(cur.high) : '');
  const choose = (slug: string) => {
    setPick(slug);
    const c = ipos.find((x) => x.slug === slug);
    if (c) { setLot(String(c.lot)); setPrice(String(c.high)); }
  };
  const lv = lotValue(parseNum(lot), parseNum(price));
  const rows = caps ? categoryRows(lv, caps) : [];
  const labels = [L(lang, 'Retail', 'रिटेल'), L(lang, 'Small NII (sNII)', 'छोटे NII (sNII)'), L(lang, 'Big NII (bNII)', 'बड़े NII (bNII)')];
  const opts = [...ipos.map((x) => ({ value: x.slug, label: lang === 'hi' ? x.nameHi : x.name })), { value: 'manual', label: L(lang, 'Enter by hand', 'हाथ से डालें') }];
  return (
    <div>
      <Fields>
        <SelectField label={L(lang, 'IPO', 'IPO')} value={pick} options={opts} onChange={choose} hint={L(lang, 'Picking an IPO fills the values below, which you can edit.', 'IPO चुनने पर नीचे की वैल्यू भरती हैं, जिन्हें आप बदल सकते हैं।')} />
        <NumField label={L(lang, 'Lot size', 'लॉट साइज़')} suffix={L(lang, 'shares', 'शेयर')} value={lot} onInput={setLot} prefilled={cur ? L(lang, "today's data, editable", 'डेटा से, बदल सकते हैं') : undefined} />
        <NumField label={L(lang, 'Price per share (cut-off)', 'प्रति शेयर भाव (कट-ऑफ)')} suffix="₹" value={price} onInput={setPrice} hint={L(lang, 'Usually the top of the price band', 'आम तौर पर प्राइस बैंड की ऊपरी सीमा')} />
      </Fields>
      <Result>
        {!caps ? <p class="err">{L(lang, 'Limits not available.', 'सीमाएं उपलब्ध नहीं हैं।')}</p> : !lv ? <p class="muted">{L(lang, 'Enter a lot size and a price above zero.', 'लॉट साइज़ और भाव शून्य से ज़्यादा डालें।')}</p> : (
          <>
            <Total label={L(lang, 'Amount for one lot', 'एक लॉट की रकम')} value={inr(lv)} />
            <div style="margin-top:12px" role="group" aria-label={L(lang, 'Lots and amounts by category', 'श्रेणी के अनुसार लॉट और रकम')}>
              {rows.map((r, i) => (
                <Row k={labels[i]} v={!r.possible ? L(lang, 'not possible at this price', 'इस भाव पर संभव नहीं') : r.key === 'bnii' ? `${r.minLots} ${L(lang, 'lots or more', 'लॉट या ज़्यादा')} · ${inr(r.minAmount)} ${L(lang, 'or more', 'या ज़्यादा')}` : `${r.minLots}–${r.maxLots} ${L(lang, 'lots', 'लॉट')} · ${inr(r.minAmount)}–${inr(r.maxAmount)}`} />
              ))}
            </div>
            {rows[0]?.overCap && <p class="muted small">{L(lang, 'One lot is above the ₹2 lakh retail limit, so a retail bid is one lot.', 'एक लॉट ही ₹2 लाख की रिटेल सीमा से ऊपर है, इसलिए रिटेल बोली एक लॉट की होगी।')}</p>}
          </>
        )}
      </Result>
    </div>
  );
}

function ListingCalc({ lang }: { lang: 'en' | 'hi' }) {
  const [issue, setIssue] = useState('100');
  const [sell, setSell] = useState('130');
  const [lots, setLots] = useState('1');
  const [lot, setLot] = useState('50');
  const [charges, setCharges] = useState('0');
  const g = listingGain(parseNum(issue), parseNum(sell), parseNum(lots), parseNum(lot), parseNum(charges) || 0);
  return (
    <div>
      <Fields>
        <NumField label={L(lang, 'Issue price', 'इश्यू भाव')} suffix="₹" value={issue} onInput={setIssue} />
        <NumField label={L(lang, 'Listing price', 'लिस्टिंग भाव')} suffix="₹" value={sell} onInput={setSell} hint={L(lang, 'Price on listing day, or your estimate', 'लिस्टिंग के दिन का भाव, या आपका अनुमान')} />
        <NumField label={L(lang, 'Lots held', 'कितने लॉट')} value={lots} onInput={setLots} />
        <NumField label={L(lang, 'Lot size', 'लॉट साइज़')} suffix={L(lang, 'shares', 'शेयर')} value={lot} onInput={setLot} />
        <NumField label={L(lang, 'Charges (optional)', 'शुल्क (वैकल्पिक)')} suffix="₹" value={charges} onInput={setCharges} hint={L(lang, 'Brokerage, GST and other charges, typed by you', 'ब्रोकरेज, GST और दूसरे शुल्क, आप खुद डालें')} />
      </Fields>
      <Result>
        {!g ? <p class="muted">{L(lang, 'Enter a positive issue price, lots and lot size.', 'इश्यू भाव, लॉट और लॉट साइज़ सकारात्मक डालें।')}</p> : (
          <>
            <Total label={L(lang, 'Gain or loss', 'लाभ या हानि')} value={`${g.gain < 0 ? '−' : '+'}${inr(Math.abs(g.gain))}`} />
            <Row k={L(lang, 'Percentage', 'प्रतिशत')} v={`${g.pct >= 0 ? '+' : '−'}${fmtN(Math.abs(g.pct), 2)}%`} />
            <Row k={L(lang, 'Invested', 'निवेश')} v={inr(g.invested)} />
            <Row k={L(lang, 'Value after listing', 'लिस्टिंग के बाद मूल्य')} v={inr(g.value)} />
          </>
        )}
      </Result>
    </div>
  );
}

function AllotCalc({ lang }: { lang: 'en' | 'hi' }) {
  const [sub, setSub] = useState('10');
  const [apps, setApps] = useState('1');
  const r = allotmentChance(parseNum(sub), parseNum(apps));
  const pct = (x: number) => `${fmtN(x * 100, 1)}%`;
  return (
    <div>
      <Fields>
        <NumField label={L(lang, 'Retail subscription', 'रिटेल सब्सक्रिप्शन')} suffix={L(lang, 'times', 'गुना')} value={sub} onInput={setSub} hint={L(lang, 'From the IPO page or the registrar', 'IPO पेज या रजिस्ट्रार से')} />
        <NumField label={L(lang, 'Applications (valid PANs)', 'आवेदन (वैध PAN)')} value={apps} onInput={setApps} hint={L(lang, 'Each valid PAN counts once', 'हर वैध PAN एक बार गिना जाता है')} />
      </Fields>
      <Result>
        {!r ? <p class="muted">{L(lang, 'Enter subscription above zero and a whole number of applications.', 'सब्सक्रिप्शन शून्य से ज़्यादा और आवेदन पूरी संख्या में डालें।')}</p> : (
          <>
            <Total label={L(lang, 'Estimated chance of at least one share', 'कम से कम एक शेयर मिलने का अनुमान')} value={pct(r.atLeastOne)} />
            <Row k={L(lang, 'Chance per application', 'हर आवेदन का मौका')} v={pct(r.perApplication)} />
            <p class="muted small">{L(lang, 'An estimate only. Real allotment is by the registrar result.', 'यह केवल अनुमान है। असली अलॉटमेंट रजिस्ट्रार के नतीजे से होता है।')}</p>
          </>
        )}
      </Result>
    </div>
  );
}

function CgtCalc({ lang, rates }: { lang: 'en' | 'hi'; rates: CgtRates | null }) {
  const [buy, setBuy] = useState('100000');
  const [sell, setSell] = useState('260000');
  const [bd, setBd] = useState('2026-01-10');
  const [sd, setSd] = useState('2026-03-10');
  const [exp, setExp] = useState('0');
  const [used, setUsed] = useState('0');
  const r = rates ? capitalGains(parseNum(buy), parseNum(sell), bd, sd, rates, parseNum(exp) || 0, parseNum(used) || 0) : null;
  return (
    <div>
      <Fields>
        <NumField label={L(lang, 'Buy amount', 'खरीद की रकम')} suffix="₹" value={buy} onInput={setBuy} />
        <NumField label={L(lang, 'Sell amount', 'बिक्री की रकम')} suffix="₹" value={sell} onInput={setSell} />
        <div class="field"><label for="cgt-bd">{L(lang, 'Buy date', 'खरीद की तारीख़')}</label><input id="cgt-bd" type="date" value={bd} onInput={(e) => setBd((e.target as HTMLInputElement).value)} /></div>
        <div class="field"><label for="cgt-sd">{L(lang, 'Sell date', 'बिक्री की तारीख़')}</label><input id="cgt-sd" type="date" value={sd} onInput={(e) => setSd((e.target as HTMLInputElement).value)} /></div>
        <NumField label={L(lang, 'Expenses (optional)', 'खर्च (वैकल्पिक)')} suffix="₹" value={exp} onInput={setExp} />
        <NumField label={L(lang, 'Exemption already used this year (optional)', 'इस साल पहले इस्तेमाल हुई छूट (वैकल्पिक)')} suffix="₹" value={used} onInput={setUsed} hint={L(lang, 'The long-term exemption is one limit per financial year across all sales', 'लंबी अवधि की छूट पूरे वित्त वर्ष की सभी बिक्री के लिए एक ही सीमा है')} />
      </Fields>
      <Result>
        {!r ? <p class="muted">{L(lang, 'Check the amounts (above zero) and that the sell date is not before the buy date.', 'रकम (शून्य से ज़्यादा) और तारीख़ें जांचें। बिक्री की तारीख़ खरीद से पहले नहीं हो सकती।')}</p> : (
          <>
            <Total label={L(lang, 'Estimated tax', 'अनुमानित टैक्स')} value={inr(r.tax)} />
            <Row k={L(lang, 'Gain or loss', 'लाभ या हानि')} v={`${r.gain < 0 ? '−' : ''}${inr(Math.abs(r.gain))}`} />
            <Row k={L(lang, 'Holding', 'होल्डिंग')} v={`${r.days} ${L(lang, 'days', 'दिन')} · ${r.term === 'long' ? L(lang, 'long term', 'लॉन्ग-टर्म') : L(lang, 'short term', 'शॉर्ट-टर्म')}`} />
            <Row k={L(lang, 'Rate applied', 'लागू दर')} v={`${r.rate}%`} />
            {r.term === 'long' && <Row k={L(lang, 'Exemption used', 'इस्तेमाल हुई छूट')} v={inr(r.exemptionUsed)} />}
            {r.loss && <p class="muted small">{L(lang, 'A loss gives zero tax here.', 'घाटे पर यहां टैक्स शून्य दिखता है।')}</p>}
          </>
        )}
      </Result>
    </div>
  );
}
export { inrPlain };
