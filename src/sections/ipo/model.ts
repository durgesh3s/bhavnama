/**
 * IPO section data model. Reads data/manual/ipo.json through the section's own zod schema
 * (the shared IpoSchema rejects records with unknown open/close dates, which the manual file
 * legitimately has). Produces small serialisable view models for pages and calculators.
 */
import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { registrars, marketHolidays } from '../../lib/data';
import { statusOf, tabOf, t3Expected, timeline, lotValue, categoryRows, type Status, type Tab, type CategoryRow, isIso } from './logic';
import { slugify } from '../../lib/format';

const iso = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const nIso = iso.nullish();
const nnum = z.number().nullish();
export const IpoRecord = z.object({
  slug: z.string(), name: z.string(), name_hi: z.string().nullish(),
  segment: z.enum(['mainboard', 'sme']), exchange: z.string().nullish(), symbol: z.string().nullish(),
  open: nIso, close: nIso, allotment: nIso, refund: nIso, demat_credit: nIso, listing: nIso,
  price_low: nnum, price_high: nnum, lot_size: nnum, issue_size_cr: nnum, issue_type: z.string().nullish(),
  registrar: z.string().nullish(),
  sub_times: z.object({ retail: nnum, nii: nnum, qib: nnum, total: nnum }).nullish(),
  listing_price: nnum, face_value: nnum, rhp_url: z.string().nullish(), source_url: z.string(), note: z.string().nullish(),
}).passthrough();
export const IpoFile = z.object({ checked_on: iso, ipos: z.array(IpoRecord) }).passthrough();
export type IpoRec = z.infer<typeof IpoRecord>;

const ROOT = process.cwd();
const memo = <T>(fn: () => T) => { let v: T | undefined; return () => (v ??= fn()); };

export const ipoFile = memo(() => IpoFile.parse(JSON.parse(fs.readFileSync(path.join(ROOT, 'data/manual/ipo.json'), 'utf8'))));
/** Today in IST for the build (BUILD_DATE pins it for reproducible builds). */
export const today = (): string => process.env.BUILD_DATE || new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);

/** NSE holidays from the 2027 file plus 25 Dec 2026 (Christmas, an exchange holiday, inferred from sourced listing dates). */
export const holidaySet = memo(() => {
  const s = new Set<string>(['2026-12-25']);
  try { for (const h of marketHolidays().exchanges.NSE?.holidays ?? []) s.add(h.date); } catch { /* file missing: weekends only */ }
  return s;
});

export const shortName = (name: string) => name.replace(/\s+(Limited|Ltd\.?|Private Limited)$/i, '').trim();
export const ipoSlug = (r: IpoRec) => r.slug || slugify(r.name);

export interface IpoView {
  slug: string; name: string; short: string; nameHi: string; shortHi: string; segment: 'mainboard' | 'sme'; segmentLabel: { en: string; hi: string };
  exchange: string | null; symbol: string | null; open: string | null; close: string | null; allotment: string | null; refund: string | null;
  demat: string | null; listing: string | null; priceLow: number | null; priceHigh: number | null; lot: number | null;
  issueCr: number | null; issueType: string | null; registrar: string | null; sub: { retail: number | null; nii: number | null; qib: number | null; total: number | null } | null;
  listingPrice: number | null; faceValue: number | null; rhp: string | null; source: string; note: string | null;
  status: Status; tab: Tab; cut: number | null; lotAmount: number | null; rows: CategoryRow[]; expected: { allotment: string; listing: string } | null;
  indexable: boolean;
}

/** Reads only this section's constant files (lib/data.constants() fails on any file with unit null, which is not ours). */
const constVal = (key: string): unknown => {
  const f = path.join(ROOT, 'src/data/constants', key + '.json');
  if (!fs.existsSync(f)) return null;
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  return j.value ?? null;
};
const cnum = (key: string): number | null => { const v = constVal(key); return typeof v === 'number' && Number.isFinite(v) ? v : null; };
export const caps = memo(() => {
  const r = cnum('sebi_retail_max_inr'), a = cnum('sebi_shni_min_inr'), b = cnum('sebi_shni_max_inr'), c = cnum('sebi_bhni_min_inr');
  return r == null || a == null || b == null || c == null ? null : { retailMax: r, shniMin: a, shniMax: b, bhniMin: c };
});
export const listingDays = (): number => cnum('ipo_listing_days') ?? 3;
export const capRates = memo(() => {
  const stcg = cnum('stcg_equity_pct'), ltcg = cnum('ltcg_equity_pct'), ex = cnum('ltcg_equity_exemption_inr'), days = cnum('stcg_holding_days');
  return stcg == null || ltcg == null || ex == null || days == null ? null : { stcgPct: stcg, ltcgPct: ltcg, exemption: ex, holdingDays: days };
});
/** Constant record (value + source) for a page's source line. */
export const constRecord = (key: string): { value: unknown; source_url: string; source_name?: string; checked_on: string; note?: string; label: string } | null => {
  const f = path.join(ROOT, 'src/data/constants', key + '.json');
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null;
};

export function ipoViews(): IpoView[] {
  const td = today();
  const hol = holidaySet();
  return ipoFile().ipos.map((r) => {
    const status = statusOf({ open: r.open, close: r.close, listing: r.listing, listing_price: r.listing_price }, td);
    const cut = r.price_high ?? null;
    const lv = cut != null && r.lot_size ? lotValue(r.lot_size, cut) : null;
    const c = caps();
    const rows = c ? categoryRows(lv, c) : categoryRows(null, { retailMax: 0, shniMin: 0, shniMax: 0, bhniMin: 0 });
    const expected = isIso(r.close) && !isIso(r.listing) ? t3Expected(r.close, hol, listingDays()) : null;
    const seg = r.segment;
    return {
      slug: ipoSlug(r), name: r.name, short: shortName(r.name), nameHi: r.name_hi || r.name, shortHi: r.name_hi ? shortName(r.name_hi) : shortName(r.name),
      segment: seg, segmentLabel: seg === 'sme' ? { en: 'SME', hi: 'SME' } : { en: 'Mainboard', hi: 'मेनबोर्ड' },
      exchange: r.exchange ?? null, symbol: r.symbol ?? null,
      open: isIso(r.open) ? r.open : null, close: isIso(r.close) ? r.close : null, allotment: isIso(r.allotment) ? r.allotment : null,
      refund: isIso(r.refund) ? r.refund : null, demat: isIso(r.demat_credit) ? r.demat_credit : null, listing: isIso(r.listing) ? r.listing : null,
      priceLow: r.price_low ?? null, priceHigh: r.price_high ?? null, lot: r.lot_size ?? null, issueCr: r.issue_size_cr ?? null,
      issueType: r.issue_type ?? null, registrar: r.registrar ?? null,
      sub: r.sub_times ? { retail: r.sub_times.retail ?? null, nii: r.sub_times.nii ?? null, qib: r.sub_times.qib ?? null, total: r.sub_times.total ?? null } : null,
      listingPrice: r.listing_price ?? null, faceValue: r.face_value ?? null, rhp: r.rhp_url ?? null, source: r.source_url, note: r.note ?? null,
      status, tab: tabOf(status), cut, lotAmount: lv, rows, expected,
      indexable: !!(r.name && (isIso(r.open) || isIso(r.listing) || r.listing_price != null)),
    };
  });
}

export function registrarList() {
  return registrars().map((g) => ({ slug: g.slug, name: g.name, url: g.allotment_url ?? null, checked: g.checked_on ?? null }));
}
export { isIso };
