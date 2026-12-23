/**
 * After launch: find queries where more than one of our pages got impressions.
 * Usage: npx tsx scripts/gsc-cannibalization.ts path/to/gsc-export.csv
 * Export from Search Console > Performance > add a Query + Page dimension (Queries tab, filter by page, or the API-style export).
 * Columns are detected by header name: a query column, a page column, an impressions column (clicks optional).
 */
import fs from 'node:fs';
import { loadEnv } from './env'; loadEnv();
import { normalizeQuery } from '../src/seo/normalize';
import { keywordMap } from '../src/seo/registry';
import { SITE_URL } from '../src/config';

export function parseCsv(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = [], cur = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
    else if (c === '"') q = true; else if (c === ',') { row.push(cur); cur = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cur); cur = ''; if (row.length > 1 || row[0] !== '') rows.push(row); row = []; }
    else cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows;
}
export interface Finding { query: string; owner: string | null; pages: { url: string; impressions: number; clicks: number }[]; fix: string }
export function analyse(csv: string, siteUrl = SITE_URL, owners?: Map<string, string>): Finding[] {
  const rows = parseCsv(csv); const head = rows[0].map((h) => h.toLowerCase());
  const iq = head.findIndex((h) => /quer/.test(h)), ip = head.findIndex((h) => /page|url/.test(h)), ii = head.findIndex((h) => /impr/.test(h)), ic = head.findIndex((h) => /click/.test(h));
  if (iq < 0 || ip < 0 || ii < 0) throw new Error('CSV needs query, page and impressions columns');
  if (!owners) { owners = new Map(); for (const k of keywordMap()) if (k.indexable) for (const q of [k.primary, ...k.secondary]) owners.set(`${k.lang}|${normalizeQuery(q)}`, k.url); }
  const byQ = new Map<string, Map<string, { i: number; c: number }>>();
  for (const r of rows.slice(1)) {
    const query = r[iq]?.trim(); if (!query) continue;
    const page = r[ip].replace(siteUrl, '').split('#')[0].split('?')[0];
    const m = byQ.get(query) ?? new Map(); const p = m.get(page) ?? { i: 0, c: 0 };
    p.i += Number(r[ii]) || 0; p.c += ic >= 0 ? Number(r[ic]) || 0 : 0; m.set(page, p); byQ.set(query, m);
  }
  const out: Finding[] = [];
  for (const [query, m] of byQ) {
    if (m.size < 2) continue;
    const n = normalizeQuery(query); const lang = /[\u0900-\u097F]/.test(query) ? 'hi' : 'en';
    const owner = owners.get(`${lang}|${n}`) ?? null;
    const pages = [...m].map(([url, v]) => ({ url, impressions: v.i, clicks: v.c })).sort((a, b) => b.impressions - a.impressions);
    const fix = owner ? `Owner is ${owner}. Remove or reword the competing text on ${pages.filter((p) => p.url !== owner).map((p) => p.url).join(', ')}; make sure any exact-match anchors point to ${owner}.`
      : `No page owns this query yet. Add it to the secondary list of the page that fits the intent (top page today: ${pages[0].url}) and re-run the lint.`;
    out.push({ query, owner, pages, fix });
  }
  return out.sort((a, b) => b.pages.reduce((s, p) => s + p.impressions, 0) - a.pages.reduce((s, p) => s + p.impressions, 0));
}
if (process.argv[1]?.endsWith('gsc-cannibalization.ts')) {
  const f = process.argv[2]; if (!f) { console.error('usage: gsc-cannibalization.ts export.csv'); process.exit(1); }
  const res = analyse(fs.readFileSync(f, 'utf8'));
  console.log(`${res.length} queries with more than one page`);
  for (const r of res) console.log(`\n"${r.query}"\n  ` + r.pages.map((p) => `${p.url} (${p.impressions} impr)`).join('\n  ') + `\n  FIX: ${r.fix}`);
}
