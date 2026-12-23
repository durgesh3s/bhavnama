/** Writes docs/page-index.json (url, type, section, indexable, lang) for tests and reports. */
import fs from 'node:fs';
import { loadEnv } from './env'; loadEnv();
import { getAllEntries } from '../src/seo/registry';
const rows = getAllEntries().map((e) => ({ url: e.url, type: e.type, section: e.section, lang: e.lang, indexable: e.indexable }));
fs.writeFileSync('docs/page-index.json', JSON.stringify(rows));
const counts: Record<string, number> = {}; for (const r of rows) { const k = `${r.section}/${r.type}/${r.lang}`; counts[k] = (counts[k] ?? 0) + 1; }
console.log(JSON.stringify(counts, null, 1));
