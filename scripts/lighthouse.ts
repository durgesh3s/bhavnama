/** Lighthouse (mobile, simulated slow 4G) on 3 pages of every page type. Needs `npm run build` and a preview server on :4321 (it starts one). */
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { launch } from 'chrome-launcher';
import lighthouse from 'lighthouse';
import { loadEnv } from './env'; loadEnv();

const ROOT = process.cwd();
const rows: { url: string; type: string; lang: string; indexable: boolean }[] = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/page-index.json'), 'utf8'));
const per = Number(process.env.LH_PER_TYPE ?? 3);
const only = process.env.LH_TYPES?.split(',');
const picks: typeof rows = []; const n = new Map<string, number>();
for (const r of rows) { if (r.lang !== 'en' && !only) continue; if (only && !only.includes(r.type)) continue; const k = r.type; if ((n.get(k) ?? 0) < per) { picks.push(r); n.set(k, (n.get(k) ?? 0) + 1); } }

async function main() {
  const server = spawn('npx', ['astro', 'preview', '--host', '127.0.0.1', '--port', '4322'], { stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 4000));
  const chrome = await launch({ chromeFlags: ['--headless=new', '--no-sandbox'] });
  const out: string[] = ['| Type | URL | Perf | A11y | BP | SEO | LCP s | CLS | TBT ms |', '|---|---|---|---|---|---|---|---|---|'];
  const fails: string[] = [];
  for (const p of picks) {
    const res = await lighthouse(`http://127.0.0.1:4322${p.url}`, { port: chrome.port, output: 'json', logLevel: 'error', onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'] });
    const lhr = res!.lhr; const c = (k: string) => Math.round((lhr.categories[k].score ?? 0) * 100);
    const a = lhr.audits;
    const lcp = (a['largest-contentful-paint'].numericValue ?? 0) / 1000, cls = a['cumulative-layout-shift'].numericValue ?? 0, tbt = a['total-blocking-time'].numericValue ?? 0;
    out.push(`| ${p.type} | ${p.url} | ${c('performance')} | ${c('accessibility')} | ${c('best-practices')} | ${c('seo')} | ${lcp.toFixed(2)} | ${cls.toFixed(3)} | ${Math.round(tbt)} |`);
    if (c('performance') < 95 || c('accessibility') < 100 || c('best-practices') < 100 || (p.indexable && c('seo') < 100) || lcp > 2 || cls > 0.05 || tbt > 150) fails.push(p.url);
    console.log(out[out.length - 1]);
  }
  await chrome.kill(); server.kill();
  fs.writeFileSync(path.join(ROOT, 'docs/lighthouse-table.md'), out.join('\n') + '\n\nBelow target: ' + (fails.join(', ') || 'none') + '\n');
}
main().catch((e) => { console.error(e); process.exit(1); });
