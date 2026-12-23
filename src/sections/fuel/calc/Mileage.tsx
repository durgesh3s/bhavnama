/** Mileage island: km per litre (or per kg) and cost per km from one fill-up. */
import { useState } from 'preact/hooks';
import { NumField, SelectField, Seg, Fields, Result, Row, Total, parseNum, fmtINR, fmtN } from '../../../calc/kit';
import { mileage } from './fuel.logic';
import { labels, type Lang } from './labels';
import type { CityPrice } from './FuelCost';

type FuelT = 'petrol' | 'diesel' | 'cng';
interface Props { lang: Lang; cities: CityPrice[]; defaultCity: string }
const str = (n: number | null) => (n == null ? '' : String(n));

export default function Mileage({ lang, cities, defaultCity }: Props) {
  const t = labels(lang);
  const [city, setCity] = useState(defaultCity);
  const [fuel, setFuel] = useState<FuelT>('petrol');
  const [km, setKm] = useState('400');
  const [qty, setQty] = useState('25');
  const [price, setPrice] = useState(str(cities.find((c) => c.slug === defaultCity)?.petrol ?? null));
  const row = cities.find((c) => c.slug === city);
  const pick = (slug: string, f: FuelT) => { const r = cities.find((c) => c.slug === slug); setPrice(str(r ? r[f] : null)); };
  const unit = fuel === 'cng' ? t.unitKg : t.unitL;

  const r = mileage({ km: parseNum(km), fuelQty: parseNum(qty), price: parseNum(price) });
  const errText = !r.ok ? (r.error === 'empty' ? t.err.empty : t.err.range) : null;

  return (
    <div class="fuel-calc">
      <Fields>
        <NumField label={t.km} suffix="km" value={km} onInput={setKm} />
        <NumField label={t.fuelQty} suffix={unit} value={qty} onInput={setQty} />
        <SelectField label={t.city} value={city} onChange={(s) => { setCity(s); pick(s, fuel); }} options={cities.map((c) => ({ value: c.slug, label: c.city }))} />
        <Seg label={t.fuel} value={fuel} onChange={(f) => { setFuel(f); pick(city, f); }}
          options={[{ value: 'petrol', label: t.petrol }, { value: 'diesel', label: t.diesel }, { value: 'cng', label: t.cng }]} />
        <NumField label={`${t.priceNow} (₹/${fuel === 'cng' ? 'kg' : 'L'})`} value={price} onInput={setPrice}
          prefilled={row && row[fuel] != null ? (lang === 'en' ? "today's rate, editable" : 'आज का भाव, बदल सकते हैं') : undefined}
          hint={row && row[fuel] == null ? t.noPrice : undefined} />
      </Fields>
      <Result error={errText ?? undefined}>
        {r.ok && (
          <>
            <div class="fields">
              <Total label={fuel === 'cng' ? t.kmPerKg : t.kmPerUnit} value={`${fmtN(r.value.perUnit, 2)}`} />
              <Total label={t.costPerKm} value={fmtINR(r.value.costPerKm, 2)} />
            </div>
            <div style="margin-top:12px">
              <Row k={t.tankCost} v={fmtINR(r.value.cost, 2)} />
            </div>
          </>
        )}
      </Result>
    </div>
  );
}
