/** Petrol vs CNG vs EV island (P2). City prices prefilled; mileage and tariff are user inputs with example values. */
import { useEffect, useState } from 'preact/hooks';
import { NumField, SelectField, Fields, Result, Row, Total, parseNum, fmtINR, fmtN } from '../../../calc/kit';
import { compareVehicles } from './fuel.logic';
import { labels, type Lang } from './labels';
import type { CityPrice } from './FuelCost';

interface Props { lang: Lang; cities: CityPrice[]; defaultCity: string }
const str = (n: number | null) => (n == null ? '' : String(n));

export default function PetrolVsCngEv({ lang, cities, defaultCity }: Props) {
  const t = labels(lang);
  const start = cities.find((c) => c.slug === defaultCity);
  const [city, setCity] = useState(defaultCity);
  const [petrol, setPetrol] = useState(str(start?.petrol ?? null));
  const [cng, setCng] = useState(str(start?.cng ?? null));
  const [km, setKm] = useState('1000');
  const [pMil, setPMil] = useState('15');
  const [cMil, setCMil] = useState('20');
  const [evMil, setEvMil] = useState('6');
  const [tariff, setTariff] = useState('8');
  const [cngExtra, setCngExtra] = useState('60000');
  const [evExtra, setEvExtra] = useState('500000');

  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get('city');
    if (c && c !== city && cities.some((x) => x.slug === c)) pickCity(c);
  }, []);
  const pickCity = (slug: string) => {
    const row = cities.find((x) => x.slug === slug);
    setCity(slug); setPetrol(str(row?.petrol ?? null)); setCng(str(row?.cng ?? null));
  };
  const cityRow = cities.find((x) => x.slug === city);

  const r = compareVehicles({
    monthlyKm: parseNum(km), petrolKmPerL: parseNum(pMil), petrolPrice: parseNum(petrol),
    cngKmPerKg: parseNum(cMil), cngPrice: parseNum(cng), evKmPerKwh: parseNum(evMil), tariff: parseNum(tariff),
    cngExtra: parseNum(cngExtra), evExtra: parseNum(evExtra),
  });
  const errText = !r.ok ? (r.error === 'empty' ? t.err.empty : t.err.range) : null;
  const pb = (m: number | null) => (m == null ? t.noPayback : `${fmtN(m, 1)} ${t.months}`);

  return (
    <div class="fuel-calc">
      <Fields>
        <SelectField label={t.city} value={city} onChange={pickCity} options={cities.map((c) => ({ value: c.slug, label: c.city }))} />
        <NumField label={t.monthlyKm} suffix="km" value={km} onInput={setKm} />
        <NumField label={t.petrolMileage} suffix="km/l" value={pMil} onInput={setPMil} hint={t.exampleHint} />
        <NumField label={t.petrolPrice} suffix="₹/L" value={petrol} onInput={setPetrol} prefilled={cityRow?.petrol != null ? (lang === 'en' ? "today's rate, editable" : 'आज का भाव, बदल सकते हैं') : undefined} hint={cityRow?.petrol == null ? t.noPrice : undefined} />
        <NumField label={t.cngMileage} suffix="km/kg" value={cMil} onInput={setCMil} hint={t.exampleHint} />
        <NumField label={t.cngPrice} suffix="₹/kg" value={cng} onInput={setCng} prefilled={cityRow?.cng != null ? (lang === 'en' ? "today's rate, editable" : 'आज का भाव, बदल सकते हैं') : undefined} hint={cityRow?.cng == null ? t.noPrice : undefined} />
        <NumField label={t.evMileage} suffix="km/kWh" value={evMil} onInput={setEvMil} hint={t.exampleHint} />
        <NumField label={t.tariff} suffix="₹/kWh" value={tariff} onInput={setTariff} hint={t.exampleHint} />
        <NumField label={t.cngExtra} suffix="₹" value={cngExtra} onInput={setCngExtra} />
        <NumField label={t.evExtra} suffix="₹" value={evExtra} onInput={setEvExtra} />
      </Fields>
      <Result error={errText ?? undefined}>
        {r.ok && (
          <>
            <div class="fields">
              <Total label={t.petrolMonthly} value={fmtINR(r.value.petrolMonthly)} />
              <Total label={t.cngMonthly} value={fmtINR(r.value.cngMonthly)} />
              <Total label={t.evMonthly} value={fmtINR(r.value.evMonthly)} />
            </div>
            <div style="margin-top:12px">
              <Row k={t.cheapest} v={t.cheapestName[r.value.cheapest]} strong />
              <Row k={t.cngPayback} v={pb(r.value.cngPaybackMonths)} />
              <Row k={t.evPayback} v={pb(r.value.evPaybackMonths)} />
            </div>
          </>
        )}
      </Result>
    </div>
  );
}
