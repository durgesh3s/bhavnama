/**
 * Generates PNG assets with sharp:
 *  - public/icons/icon-192.png and icon-512.png from public/icons/icon.svg
 *  - public/og/*.png (1200x630) for the home page, the calculators hub, the main hubs and calculator pages.
 * Run by hand: npx tsx scripts/og.ts. Outputs are committed.
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { SITE_NAME, SITE_URL } from '../src/config';
import { todayIST, fmtDate } from '../src/lib/format';
import { getAllEntries } from '../src/seo/registry';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const PUB = path.join(ROOT, 'public');
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

async function icons() {
  const svg = fs.readFileSync(path.join(PUB, 'icons/icon.svg'));
  for (const size of [192, 512]) {
    await sharp(svg, { density: 384 }).resize(size, size).png({ compressionLevel: 9 }).toFile(path.join(PUB, `icons/icon-${size}.png`));
  }
}

function card(title: string, sub: string, footer: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#14342b"/><stop offset="1" stop-color="#1f5a49"/></linearGradient></defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  <g transform="translate(64 60) scale(1.25)"><rect width="64" height="64" rx="15" fill="#0b2b22"/><g fill="none" stroke="#f2b632" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 16h26"/><path d="M19 26h26"/><path d="M21 16h8.5a9.5 9.5 0 0 1 0 19H21"/><path d="M21 35l17 16"/></g><circle cx="48" cy="48" r="4.2" fill="#ff7a2f"/></g>
  <text x="160" y="112" font-family="Arial, Helvetica, sans-serif" font-size="38" font-weight="800" fill="#ffffff">${esc(SITE_NAME)}</text>
  <text x="64" y="330" font-family="Arial, Helvetica, sans-serif" font-size="78" font-weight="800" fill="#ffffff">${esc(title).slice(0, 60)}</text>
  <text x="64" y="410" font-family="Arial, Helvetica, sans-serif" font-size="32" fill="#dff0e8">${esc(sub).slice(0, 90)}</text>
  <text x="64" y="566" font-family="Arial, Helvetica, sans-serif" font-size="26" fill="#bfe0d2">${esc(footer)}</text>
</svg>`;
}

async function ogImages() {
  const today = fmtDate(todayIST(), 'en', false);
  const dir = path.join(PUB, 'og');
  fs.mkdirSync(dir, { recursive: true });
  const jobs: [string, string, string][] = [
    ['default', SITE_NAME, 'Daily prices and dates for India'],
    ['home', `${SITE_NAME}: today's prices`, 'Petrol, gold, IPO, mandi and bank holidays'],
    ['calculators', 'Bhav Calculators', 'Gold, fuel, IPO, mandi and bank working days'],
    ['petrol-price', 'Petrol Price Today', 'Price by city, revision dates, fuel cost'],
    ['diesel-price', 'Diesel Price Today', 'Price by city, revision dates, fuel cost'],
    ['cng-price', 'CNG Price Today', 'Price by city, per kg where available'],
    ['lpg-price', 'LPG Cylinder Price', 'Domestic and commercial cylinder prices'],
    ['gold-rate', 'Gold Rate Today', 'Indicative 24K, 22K and 18K rates'],
    ['silver-rate', 'Silver Rate Today', 'Indicative rate per gram and per kg'],
    ['ipo', 'IPO Calendar', 'Open, upcoming and listed issues, with dates'],
    ['mandi-bhav', 'Mandi Bhav Today', 'Wholesale crop prices from mandis'],
    ['msp', 'MSP List', 'Minimum support prices for the current season'],
    ['bank-holidays', 'Bank Holidays', 'All-India and state lists with the Saturday rule'],
    ['stock-market-holidays', 'Stock Market Holidays', 'NSE and BSE trading holidays'],
  ];
  // Calculator pages from the registry (none until the section builders add them).
  for (const e of getAllEntries()) if (e.type.startsWith('calc-') && e.lang === 'en' && e.indexable) jobs.push([e.url.replace(/^\/|\/$/g, ''), e.h1, 'Free calculator with method and sources']);
  for (const [name, title, sub] of jobs) {
    const svg = card(title, sub, `${SITE_URL.replace(/^https?:\/\//, '')} · ${today}`);
    await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(path.join(dir, `${name}.png`));
  }
  return jobs.length;
}

(async () => {
  await icons();
  const n = await ogImages();
  console.log(`icons: 2, og images: ${n}`);
})();
