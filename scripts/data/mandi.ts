import { log } from './log';
/**
 * Mandi adapter: data.gov.in "Current Daily Price of Various Commodities from Various Markets (Mandi)".
 * Writes src/data/mandi/latest.json (normalised) and a gzipped daily snapshot in data/history/mandi/.
 * Prices from the API are INR per quintal.
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { loadEnv } from '../env';
loadEnv();

const RESOURCE = '9ef84268-d588-465a-a308-a864a43d0070';
const KEY = process.env.DATA_GOV_IN_KEY;
const ROOT = process.cwd();
const states: { slug: string; name: string }[] = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/states.json'), 'utf8'));
const stateAlias: Record<string, string> = {
  'nct of delhi': 'delhi', 'delhi': 'delhi', 'chattisgarh': 'chhattisgarh', 'uttrakhand': 'uttarakhand', 'uttaranchal': 'uttarakhand',
  'orissa': 'odisha', 'pondicherry': 'puducherry', 'jammu and kashmir': 'jammu-and-kashmir', 'andaman and nicobar': 'andaman-and-nicobar-islands',
  'andaman and nicobar islands': 'andaman-and-nicobar-islands', 'keralam': 'kerala', 'dadra and nagar haveli': 'dadra-and-nagar-haveli-and-daman-and-diu',
  'daman and diu': 'dadra-and-nagar-haveli-and-daman-and-diu', 'the dadra and nagar haveli and daman and diu': 'dadra-and-nagar-haveli-and-daman-and-diu',
};
for (const s of states) stateAlias[s.name.toLowerCase()] = s.slug;

function toIso(d: string): string { const [dd, mm, yy] = d.split('/'); return `${yy}-${mm}-${dd}`; }
const clean = (s: unknown) => String(s ?? '').replace(/\s+/g, ' ').trim();

// The public sample key caps pages at 10 rows; a personal key returns up to 5,000.
const PAGE_LIMIT = Number(process.env.MANDI_PAGE_LIMIT) || 5000;

async function fetchPage(offset: number, attempt = 0): Promise<any> {
  const url = `https://api.data.gov.in/resource/${RESOURCE}?api-key=${KEY}&format=json&limit=${PAGE_LIMIT}&offset=${offset}`;
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(30000) });
    if (r.status === 429) { await new Promise((res) => setTimeout(res, 65000)); throw new Error('HTTP 429 (rate limited, backing off)'); }
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return await r.json();
  } catch (e) {
    if (attempt >= 40) throw e;
    await new Promise((res) => setTimeout(res, Math.min(15000, 1000 * 1.5 ** attempt)));
    return fetchPage(offset, attempt + 1);
  }
}

/**
 * The feed only lists markets that have reported so far today (436 markets at midday, 1,800 by night), so building pages from one
 * day's rows made whole market and crop pages vanish and 404. Keep the page set stable: add the most recent row for every
 * market+crop+variety+grade seen in the last MERGE_DAYS days that is missing today. Each row keeps its own date.
 */
const MERGE_DAYS = 7;
function mergeRecentHistory(out: (string | number)[][], latestDate: string): (string | number)[][] {
  const keyOf = (r: (string | number)[]) => r.slice(0, 6).join('|');
  const have = new Set(out.map(keyOf));
  const dir = path.join(ROOT, 'data/history/mandi');
  const cutoff = new Date(latestDate + 'T00:00:00Z').getTime() - MERGE_DAYS * 86400000;
  let files: string[] = [];
  try { files = fs.readdirSync(dir).filter((f) => f.endsWith('.json.gz')).sort().reverse(); } catch { return out; }
  const merged = [...out]; let added = 0;
  for (const f of files) {
    const day = f.slice(0, 10);
    if (day >= latestDate || new Date(day + 'T00:00:00Z').getTime() < cutoff) continue;
    const snap = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(dir, f))).toString('utf8'));
    for (const r of snap.records as (string | number)[][]) { const k = keyOf(r); if (have.has(k)) continue; have.add(k); merged.push(r); added++; }
  }
  console.log('merged', added, 'rows from the last', MERGE_DAYS, 'days of history');
  return merged;
}

async function main() {
  if (process.env.MANDI_MERGE_ONLY) { // re-apply the history merge to the existing latest.json without calling the API
    const f = path.join(ROOT, 'src/data/mandi/latest.json'); const cur = JSON.parse(fs.readFileSync(f, 'utf8'));
    const today = cur.records.filter((r: (string | number)[]) => r[9] === cur.date);
    cur.records = mergeRecentHistory(today, cur.date); fs.writeFileSync(f, JSON.stringify(cur)); console.log('merge only: now', cur.records.length, 'records'); return;
  }
  if (!KEY) { log('error', 'mandi', 'DATA_GOV_IN_KEY missing'); process.exit(1); }
  const first = await fetchPage(0);
  const total: number = Number(first.total);
  console.log('total records', total);
  const pageSize = Number(first.count) || 10;
  const offsets: number[] = [];
  for (let o = 0; o < total; o += pageSize) offsets.push(o);
  const CP = path.join(ROOT, 'data/raw/mandi-checkpoint.json');
  fs.mkdirSync(path.dirname(CP), { recursive: true });
  let cp: Record<number, any[]> = {};
  try { if (Date.now() - fs.statSync(CP).mtimeMs < 6 * 3600e3) cp = JSON.parse(fs.readFileSync(CP, 'utf8')); } catch {}
  const rows: any[] = new Array(offsets.length);
  let done = 0, idx = 0;
  const workers = Array.from({ length: 1 }, async () => {
    while (true) {
      const i = idx++;
      if (i >= offsets.length) return;
      if (cp[i]) { rows[i] = cp[i]; done++; continue; }
      const d = i === 0 ? first : await fetchPage(offsets[i]);
      rows[i] = d.records; cp[i] = d.records;
      if (pageSize <= 10) await new Promise((res) => setTimeout(res, 900));
      if (i % 100 === 0) fs.writeFileSync(CP, JSON.stringify(cp));
      if (++done % 200 === 0) console.log(done, '/', offsets.length);
    }
  });
  await Promise.all(workers);
  const unmapped = new Map<string, number>();
  const out: (string | number)[][] = [];
  const dates = new Map<string, number>();
  for (const page of rows) for (const r of page ?? []) {
    const slug = stateAlias[clean(r.state).toLowerCase()];
    if (!slug) { unmapped.set(clean(r.state), (unmapped.get(clean(r.state)) ?? 0) + 1); continue; }
    const mn = Number(r.min_price), mx = Number(r.max_price), md = Number(r.modal_price);
    if (!(md > 0)) continue; // never keep a record without a modal price
    const iso = toIso(clean(r.arrival_date));
    dates.set(iso, (dates.get(iso) ?? 0) + 1);
    out.push([slug, clean(r.district), clean(r.market), clean(r.commodity), clean(r.variety), clean(r.grade), mn > 0 ? mn : 0, mx > 0 ? mx : 0, md, iso]);
  }
  console.log('kept', out.length, 'unmapped states', Object.fromEntries(unmapped), 'dates', Object.fromEntries(dates));
  const latestDate = [...dates.keys()].sort().pop()!;
  const todayPayloadRecords = out;
  const payload = {
    source: 'data.gov.in / Agmarknet (Ministry of Agriculture and Farmers Welfare)',
    source_url: 'https://data.gov.in/resource/current-daily-price-various-commodities-various-markets-mandi',
    unit: 'INR per quintal',
    fixture: false,
    date: latestDate,
    updated_at: new Date().toISOString().replace('Z', '+00:00'),
    columns: ['state', 'district', 'market', 'commodity', 'variety', 'grade', 'min', 'max', 'modal', 'date'],
    records: mergeRecentHistory(out, latestDate),
  };
  fs.mkdirSync(path.join(ROOT, 'src/data/mandi'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'src/data/mandi/latest.json'), JSON.stringify(payload));
  fs.mkdirSync(path.join(ROOT, 'data/history/mandi'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, `data/history/mandi/${latestDate}.json.gz`), zlib.gzipSync(JSON.stringify({ ...payload, records: todayPayloadRecords })));
  log('info', 'mandi', 'written', { date: latestDate, kept: out.length });
}
main().catch((e) => { log('error', 'mandi', String(e?.message ?? e)); process.exit(1); });
