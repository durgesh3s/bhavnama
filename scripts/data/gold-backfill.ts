/**
 * One-time history backfill for the gold and silver charts.
 * The daily adapter (gold.ts) records real spot snapshots from today on. Before that there is no free keyless spot history,
 * so earlier days are approximated: COMEX futures daily closes (GC=F, SI=F), scaled so that the last close matches today's spot,
 * converted at each day's ECB USDINR rate, with today's import duty. Every backfilled file carries approx:true and the charts say so.
 * Replace with a licensed spot history before launch.
 */
import fs from 'node:fs';
import path from 'node:path';
const ROOT = process.cwd(); const TROY = 31.1035;
const hdir = path.join(ROOT, 'data/history/gold');
const latest = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/gold/latest.json'), 'utf8'));
const get = async (u: string) => (await fetch(u, { redirect: 'follow', headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(30000) })).json();
const ist = (ts: number) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date(ts * 1000));
async function fut(sym: string): Promise<Map<string, number>> {
  const d: any = await get(`https://query2.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?range=3mo&interval=1d`);
  const r = d.chart.result[0]; const m = new Map<string, number>();
  r.timestamp.forEach((t: number, i: number) => { const c = r.indicators.quote[0].close[i]; if (c) m.set(ist(t), c); });
  return m;
}
async function main() {
  const [g, s] = await Promise.all([fut('GC=F'), fut('SI=F')]);
  const dates = [...g.keys()].filter((d) => s.has(d) && d < latest.date).sort();
  const first = dates[0];
  const fx: any = await get(`https://api.frankfurter.app/${first}..${latest.date}?from=USD&to=INR`);
  const rates = Object.entries(fx.rates).map(([d, v]: any) => [d, v.INR] as [string, number]).sort();
  const rateOn = (d: string) => { let r = latest.usd_inr; for (const [rd, v] of rates) { if (rd <= d) r = v; } return r; };
  const lastD = dates[dates.length - 1];
  const kg = latest.xau_usd / g.get(lastD)!, ks = latest.xag_usd / s.get(lastD)!;
  fs.mkdirSync(hdir, { recursive: true }); let n = 0;
  for (const d of dates) {
    const f = path.join(hdir, `${d}.json`); if (fs.existsSync(f)) continue;
    const xau = +(g.get(d)! * kg).toFixed(2), xag = +(s.get(d)! * ks).toFixed(3), inr = rateOn(d);
    const snap = { date: d, gold24_per_g: +(((xau * inr) / TROY) * (1 + latest.duty_gold_pct / 100)).toFixed(2), silver_per_g: +(((xag * inr) / TROY) * (1 + latest.duty_silver_pct / 100)).toFixed(2), xau_usd: xau, xag_usd: xag, usd_inr: inr, approx: true };
    fs.writeFileSync(f, JSON.stringify(snap)); n++;
  }
  console.log('backfilled', n, 'days from', first, 'to', lastD, 'scale', kg.toFixed(4), ks.toFixed(4));
}
main().catch((e) => { console.error(e); process.exit(1); });
