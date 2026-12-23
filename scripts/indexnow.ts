/**
 * Submits changed URLs to IndexNow (Bing, Yandex and others). NOT run automatically.
 * Usage:
 *   npx tsx scripts/indexnow.ts <file-with-urls.txt>     dry run: prints the request, sends nothing
 *   npx tsx scripts/indexnow.ts <file-with-urls.txt> --submit   sends the request
 * The file has one absolute URL or path per line. Paths are made absolute with SITE_URL.
 * The key file is served at /<INDEXNOW_KEY>.txt, so the key must be deployed before submitting.
 */
import fs from 'node:fs';
import { SITE_URL, INDEXNOW_KEY } from '../src/config';

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith('--'));
const submit = args.includes('--submit');
if (!file) {
  console.error('usage: tsx scripts/indexnow.ts <urls.txt> [--submit]');
  process.exit(1);
}
const host = new URL(SITE_URL).host;
const urls = fs.readFileSync(file, 'utf8').split('\n').map((l) => l.trim()).filter(Boolean)
  .map((u) => (u.startsWith('http') ? u : SITE_URL + (u.startsWith('/') ? u : '/' + u)))
  .filter((u) => new URL(u).host === host);
const unique = [...new Set(urls)].slice(0, 10000);
const body = { host, key: INDEXNOW_KEY, keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`, urlList: unique };

if (!submit) {
  console.log(`dry run: ${unique.length} URLs for ${host}`);
  console.log(JSON.stringify(body, null, 2).slice(0, 2000));
  process.exit(0);
}
if (INDEXNOW_KEY.includes('placeholder')) {
  console.error('INDEXNOW_KEY is still the placeholder. Set a real key in the environment first.');
  process.exit(1);
}
const res = await fetch('https://api.indexnow.org/IndexNow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(body),
});
console.log(`IndexNow responded ${res.status} for ${unique.length} URLs`);
process.exit(res.ok ? 0 : 1);
