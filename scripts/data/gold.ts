import { log } from './log';
/** Gold and silver adapter. Spot (USD/oz) from gold-api.com + USDINR from Frankfurter (ECB). Indicative INR/g with import duty from constants. */
import fs from 'node:fs';
import path from 'node:path';
import { loadEnv } from '../env';
loadEnv();
const ROOT = process.cwd();
const TROY = 31.1035;
const j = async (u: string) => { for (let a = 0; a < 5; a++) { try { const r = await fetch(u, { redirect: 'follow', signal: AbortSignal.timeout(20000) }); if (r.ok) return r.json(); } catch {} await new Promise((r) => setTimeout(r, 1500 * (a + 1))); } throw new Error('fetch failed ' + u); };
const cst = (k: string) => JSON.parse(fs.readFileSync(path.join(ROOT, `src/data/constants/${k}.json`), 'utf8'));
const istDate = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(d);

async function main() {
  const [xau, xag, fx] = await Promise.all([j('https://api.gold-api.com/price/XAU'), j('https://api.gold-api.com/price/XAG'), j('https://api.frankfurter.app/latest?from=USD&to=INR')]);
  const dutyG = cst('gold_import_duty_pct'), dutyS = cst('silver_import_duty_pct'), gst = cst('gst_gold_pct');
  if (dutyG.value == null || dutyS.value == null) throw new Error('import duty constants missing');
  const usdInr = fx.rates.INR as number;
  const now = new Date();
  const date = istDate(now);
  const g24 = (xau.price * usdInr) / TROY * (1 + dutyG.value / 100);
  const s = (xag.price * usdInr) / TROY * (1 + dutyS.value / 100);
  const hdir = path.join(ROOT, 'data/history/gold'); fs.mkdirSync(hdir, { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'src/data/gold'), { recursive: true });
  // daily snapshot (last write of the day wins)
  const snap = { date, gold24_per_g: +g24.toFixed(2), silver_per_g: +s.toFixed(2), xau_usd: xau.price, xag_usd: xag.price, usd_inr: usdInr };
  fs.writeFileSync(path.join(hdir, `${date}.json`), JSON.stringify(snap));
  const files = fs.readdirSync(hdir).filter((f) => f.endsWith('.json')).sort();
  const history = files.map((f) => JSON.parse(fs.readFileSync(path.join(hdir, f), 'utf8'))).slice(-400);
  const prev = history.filter((h) => !h.approx && h.date < date).pop();
  const latest = {
    updated_at: now.toISOString().replace('Z', '+00:00'), date, source: 'gold-api.com (spot) and Frankfurter / ECB (USDINR)',
    xau_usd: xau.price, xag_usd: xag.price, usd_inr: usdInr, usd_inr_date: fx.date,
    duty_gold_pct: dutyG.value, duty_silver_pct: dutyS.value, gst_pct: gst.value ?? 3, duty_source_url: dutyG.source_url,
    gold24_per_g: +g24.toFixed(2), silver_per_g: +s.toFixed(2),
    previous: prev ? { date: prev.date, gold24_per_g: prev.gold24_per_g, silver_per_g: prev.silver_per_g } : null,
  };
  fs.writeFileSync(path.join(ROOT, 'src/data/gold/latest.json'), JSON.stringify(latest, null, 1));
  fs.writeFileSync(path.join(ROOT, 'src/data/gold/history.json'), JSON.stringify(history));
  log('info', 'gold', 'written', { date, xau: xau.price, usdInr, gold24_per_g: latest.gold24_per_g, silver_per_g: latest.silver_per_g, historyDays: history.length });
}
main().catch((e) => { log('error', 'gold', String(e?.message ?? e)); process.exit(1); });
