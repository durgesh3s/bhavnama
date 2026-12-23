/** MSP rows from the constants (msp_table, msp_season), matched to crop slugs. */
import fs from 'node:fs';
import path from 'node:path';
import { cropFor, type CropAlias } from './normalise';

export interface MspRow { crop: string; cropHi: string; slug: string | null; msp: number; prev: number | null; diff: number | null }

/** Reads one constant file directly (lib/data validates all constants at once; a bad file elsewhere must not break this section). */
function constValue(key: string): any {
  const f = path.join(process.cwd(), 'src/data/constants', key + '.json');
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')).value : null;
}

export function MSP_SEASON(): string {
  const v = constValue('msp_season');
  return typeof v === 'string' ? v : '';
}
/** "2027-28 Rabi" -> "2027-28". Empty when the season is unknown. */
export function mspSeasonYears(): string {
  return MSP_SEASON().match(/\d{4}-\d{2}/)?.[0] ?? '';
}

let aliasCache: Record<string, CropAlias> | null = null;
function aliases(): Record<string, CropAlias> {
  if (aliasCache) return aliasCache;
  const f = path.join(process.cwd(), 'src/data/mandi/commodity-aliases.json');
  aliasCache = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {};
  return aliasCache!;
}

export function mspRows(): MspRow[] {
  const v = constValue('msp_table');
  if (!Array.isArray(v)) return [];
  return v.map((r: any) => {
    const slug = cropFor(String(r.crop), aliases()).slug;
    const prev = typeof r.previous_msp_per_quintal === 'number' ? r.previous_msp_per_quintal : null;
    return { crop: String(r.crop), cropHi: String(r.crop_hi ?? ''), slug, msp: Number(r.msp_per_quintal), prev, diff: prev == null ? null : Number(r.msp_per_quintal) - prev };
  });
}
/** MSP for a crop slug, or null. */
export function mspFor(slug: string): { value: number; diff: number } | null {
  const r = mspRows().find((x) => x.slug === slug);
  return r && r.diff != null ? { value: r.msp, diff: r.msp - (r.prev ?? r.msp) } : r ? { value: r.msp, diff: 0 } : null;
}
