/** Fuel trip cost calculator island (P1). Prices prefilled from the city list, all values editable. */
import { useEffect, useState } from 'preact/hooks';
import { NumField, SelectField, Seg, Fields, Result, Row, Total, parseNum, fmtINR, fmtN } from '../../../calc/kit';
import { fuelTripCost, type Trip } from './fuel.logic';
import { labels, type Lang } from './labels';

export interface CityPrice { slug: string; city: string; petrol: number | null; diesel: number | null; cng: number | null }
type FuelT = 'petrol' | 'diesel' | 'cng';
interface Props { lang: Lang; cities: CityPrice[]; defaultCity: string; defaultFuel?: FuelT }

const priceOf = (c: CityPrice | undefined, f: FuelT) => (c ? c[f] : null);
const str = (n: number | null) => (n == null ? '' : String(n));

export default function FuelCost({ lang, cities, defaultCity, defaultFuel = 'petrol' }: Props) {
  const t = labels(lang);
  const [city, setCity] = useState(defaultCity);
  const [fuel, setFuel] = useState<FuelT>(defaultFuel);
  const [price, setPrice] = useState(str(priceOf(cities.find((c) => c.slug === defaultCity), defaultFuel)));
  const [distance, setDistance] = useState('100');
  const [trip, setTrip] = useState<Trip>('one-way');
  const [mileage, setMileage] = useState('15');
  const [people, setPeople] = useState('1');
  const [ready, setReady] = useState(false);

  // Deep link from a city page: ?city=slug&fuel=petrol. Runs only in the browser.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const c = q.get('city'); const f = q.get('fuel') as FuelT | null;
    const nextCity = c && cities.some((x) => x.slug === c) ? c : defaultCity;
    const nextFuel = f === 'petrol' || f === 'diesel' || f === 'cng' ? f : defaultFuel;
    setCity(nextCity); setFuel(nextFuel);
    setPrice(str(priceOf(cities.find((x) => x.slug === nextCity), nextFuel)));
    setReady(true);
  }, []);

  const pickCity = (slug: string) => { setCity(slug); setPrice(str(priceOf(cities.find((x) => x.slug === slug), fuel))); };
  const pickFuel = (f: FuelT) => { setFuel(f); setPrice(str(priceOf(cities.find((x) => x.slug === city), f))); };
  const cityRow = cities.find((c) => c.slug === city);
  const cityPrice = priceOf(cityRow, fuel);
  const unitWord = fuel === 'cng' ? t.unitKg : t.unitL;
  const mileageLabel = fuel === 'cng' ? 'km/kg' : 'km/l';

  const r = fuelTripCost({
    distanceKm: parseNum(distance), trip, mileage: parseNum(mileage), price: parseNum(price), people: parseNum(people),
  });
  const errText = !r.ok ? (r.error === 'empty' ? t.err.empty : t.err.range) : null;
  const fuelName = t[fuel];

  return (
    <div class="fuel-calc" data-ready={ready ? 'true' : 'false'}>
      <Fields>
        <SelectField label={t.city} value={city} onChange={pickCity}
          options={cities.map((c) => ({ value: c.slug, label: c.city }))} />
        <Seg label={t.fuel} value={fuel} onChange={pickFuel}
          options={[{ value: 'petrol', label: t.petrol }, { value: 'diesel', label: t.diesel }, { value: 'cng', label: t.cng }]} />
        <NumField label={`${t.price} (₹/${unitWord === t.unitKg ? 'kg' : 'L'})`} value={price} onInput={setPrice}
          prefilled={cityPrice != null ? t.priceHint : undefined} hint={cityPrice == null ? t.noPrice : undefined} />
        <NumField label={t.distance} suffix={t.distanceUnit} value={distance} onInput={setDistance} />
        <SelectField label={t.trip} value={trip} onChange={setTrip}
          options={[{ value: 'one-way', label: t.oneWay }, { value: 'return', label: t.ret }]} />
        <NumField label={`${t.mileage} (${mileageLabel})`} value={mileage} onInput={setMileage} hint={t.exampleHint} />
        <NumField label={t.people} suffix={t.peopleUnit} value={people} onInput={setPeople} />
      </Fields>
      <Result error={errText ?? undefined}>
        {r.ok && (
          <>
            <div class="fields">
              <Total label={t.cost} value={fmtINR(r.value.cost, 2)} />
              <Total label={t.perPerson} value={fmtINR(r.value.perPerson, 2)} />
            </div>
            <div style="margin-top:12px">
              <Row k={t.totalKm} v={`${fmtN(r.value.totalKm, 1)} km`} />
              <Row k={t.fuelNeed} v={`${fmtN(r.value.fuelUnits, 2)} ${unitWord}`} />
              <Row k={`${fuelName} ${t.price.toLowerCase()}`} v={`${fmtINR(parseNum(price), 2)} / ${unitWord === t.unitKg ? 'kg' : 'L'}`} />
            </div>
          </>
        )}
      </Result>
    </div>
  );
}
