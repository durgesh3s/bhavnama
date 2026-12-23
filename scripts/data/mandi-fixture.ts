/**
 * Synthetic mandi fixture (fixture:true) for preview builds and tests. Never shipped: production mode drops fixture pages.
 * Writes src/data/mandi/latest.json ONLY when no real file exists, unless --force is passed.
 * Run: npx tsx scripts/data/mandi-fixture.ts [--force]
 */
import fs from 'node:fs';
import path from 'node:path';
import { CROPS } from './mandi-crops';

const ROOT = process.cwd();
const out = path.join(ROOT, 'src/data/mandi/latest.json');
if (fs.existsSync(out) && !process.argv.includes('--force')) { console.log('real or fixture file exists, not overwritten'); process.exit(0); }

let seed = 7;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
const states = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/states.json'), 'utf8')) as { slug: string; name: string }[];
const pick = ['uttar-pradesh', 'madhya-pradesh', 'punjab', 'haryana', 'rajasthan', 'bihar', 'gujarat', 'maharashtra', 'karnataka', 'kerala'].filter((s) => states.some((x) => x.slug === s));
const date = process.env.FIXTURE_DATE ?? new Date().toISOString().slice(0, 10);
const records: any[] = [];
for (const st of pick) {
  for (let m = 1; m <= 9; m++) {
    const market = `${st.split('-')[0]} mandi ${m}`;
    const district = `${st.split('-')[0]} district ${1 + (m % 4)}`;
    for (const c of CROPS) {
      if (rnd() < 0.85) continue; // each market quotes a random subset of crops
      const base = 1000 + Math.floor(rnd() * 5000);
      const variety = rnd() < 0.3 ? `Local ${m}` : '';
      const min = base - 100, max = base + 180, modal = base + Math.floor(rnd() * 100);
      records.push([st, district, market, c.name, variety, 'FAQ', min, max, modal, date]);
    }
  }
}
// Hand-made near-duplicate names to exercise normalisation.
records.push([pick[0], 'Fixture district 9', 'Fixture APMC', 'Paddy(Fine/Superfine/Grade A)', 'Paddy', 'FAQ', 2100, 2300, 2250, date]);
records.push([pick[0], 'Fixture district 9', 'Fixture', 'Paddy(Common)', '', 'FAQ', 2000, 2200, 2150, date]);
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify({ source: 'SYNTHETIC FIXTURE', source_url: 'about:fixture', unit: 'INR per quintal', fixture: true, date, updated_at: new Date().toISOString(), columns: ['state', 'district', 'market', 'commodity', 'variety', 'grade', 'min', 'max', 'modal', 'date'], records }));
console.log('fixture rows', records.length);
