/** Typed, validated data loaders. A schema error fails the build. Pages read data only through this module. */
import fs from 'node:fs';
import path from 'node:path';
import { StateSchema, PlaceSchema, FuelSchema, GoldSchema, GoldHistorySchema, MandiSchema, IpoFileSchema, RegistrarSchema, BankHolidaySchema, RbiStateSchema, MarketHolidaySchema, ConstantSchema, type Place, type State, type Constant } from './schemas';
import { z } from 'zod';

const ROOT = process.cwd();
const readJson = (rel: string, optional = false): any => {
  const f = path.join(ROOT, rel);
  if (!fs.existsSync(f)) { if (optional) return null; throw new Error('Missing data file: ' + rel); }
  return JSON.parse(fs.readFileSync(f, 'utf8'));
};
const cache = new Map<string, any>();
const memo = <T>(k: string, fn: () => T): T => { if (!cache.has(k)) cache.set(k, fn()); return cache.get(k); };

export const states = (): State[] => memo('states', () => z.array(StateSchema).parse(readJson('src/data/states.json')));
export const places = (): Place[] => memo('places', () => z.array(PlaceSchema).parse(readJson('src/data/places.json')));
export const stateBySlug = (s: string) => states().find((x) => x.slug === s);
export const placeBySlug = (s: string) => places().find((x) => x.slug === s);

export const fuel = () => memo('fuel', () => FuelSchema.parse(readJson('data/manual/fuel.json')));
export const gold = () => memo('gold', () => { const j = readJson('src/data/gold/latest.json', true); return j ? GoldSchema.parse(j) : null; });
export const goldHistory = () => memo('goldh', () => { const j = readJson('src/data/gold/history.json', true); return j ? GoldHistorySchema.parse(j) : []; });
export const mandi = () => memo('mandi', () => { const j = readJson('src/data/mandi/latest.json', true); return j ? MandiSchema.parse(j) : null; });
export const ipoFile = () => memo('ipo', () => IpoFileSchema.parse(readJson('data/manual/ipo.json')));
export const registrars = () => memo('reg', () => RegistrarSchema.parse(readJson('data/manual/registrars.json')));
export const bankHolidays = () => memo('bh', () => BankHolidaySchema.parse(readJson('data/manual/bank-holidays-2027.json')));
export const rbiStateHolidays = () => memo('rbis', () => RbiStateSchema.parse(readJson('data/manual/rbi-state-2027.json')));
export const marketHolidays = () => memo('mh', () => MarketHolidaySchema.parse(readJson('data/manual/market-holidays-2027.json')));

export const constants = (): Record<string, Constant> => memo('constants', () => {
  const dir = path.join(ROOT, 'src/data/constants');
  const out: Record<string, Constant> = {};
  if (!fs.existsSync(dir)) return out;
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json'))) out[f.replace('.json', '')] = ConstantSchema.parse(readJson('src/data/constants/' + f));
  return out;
});
/** Constant value (null when not verified). */
export const C = (key: string): Constant | undefined => constants()[key];
export const cv = <T = number>(key: string): T | null => (constants()[key]?.value ?? null) as T | null;
