/**
 * Generates src/data/mandi/commodity-aliases.json and src/data/mandi/crop-hi.json from scripts/data/mandi-crops.ts.
 * With the real latest.json present it also prints the most reported commodity names that no alias covers, for review.
 * Run: npx tsx scripts/data/mandi-aliases.ts
 */
import fs from 'node:fs';
import path from 'node:path';
import { CROPS } from './mandi-crops';
import { cropKey, NON_FOOD } from '../../src/sections/mandi/normalise';

const ROOT = process.cwd();
const aliases: Record<string, { slug: string; name: string }> = {};
const hi: Record<string, string> = {};
for (const c of CROPS) {
  hi[c.slug] = c.hi;
  for (const k of [c.name, ...c.keys]) aliases[cropKey(k)] = { slug: c.slug, name: c.name };
}
const dir = path.join(ROOT, 'src/data/mandi');
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'commodity-aliases.json'), JSON.stringify(Object.fromEntries(Object.entries(aliases).sort()), null, 1) + '\n');
fs.writeFileSync(path.join(dir, 'crop-hi.json'), JSON.stringify(hi, null, 1) + '\n');
console.log('aliases', Object.keys(aliases).length, 'crops', CROPS.length);

const latest = path.join(dir, 'latest.json');
if (fs.existsSync(latest)) {
  const j = JSON.parse(fs.readFileSync(latest, 'utf8'));
  const counts = new Map<string, number>();
  for (const r of j.records as any[]) {
    const k = cropKey(r[3]);
    if (!aliases[k] && !NON_FOOD.has(k)) counts.set(String(r[3]), (counts.get(String(r[3])) ?? 0) + 1);
  }
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 60);
  console.log('unmapped commodity names (top 60 by rows, fall back to own slug):');
  for (const [n, c] of top) console.log(c, n);
}
