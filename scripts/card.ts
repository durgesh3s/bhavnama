/**
 * Daily share card + short video, built from today's data (scripts/lib/digest.ts).
 *   npx tsx scripts/card.ts [outDir]     default outDir = dist/card
 * Writes: today.png (1080x1350, WhatsApp/Instagram feed), today-1..3.png (1080x1920 slides) and today.mp4 (about 15 s, 1080x1920, no audio).
 * Hindi text needs a Devanagari font; the Mukta files in assets/fonts are loaded through a temporary fontconfig file.
 * The video needs ffmpeg on PATH (GitHub's ubuntu runners have it); without ffmpeg only the PNG files are written.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { buildDigest, inr, dHi, arrowText, type Digest, type Delta } from './lib/digest';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const FONTS = path.join(ROOT, 'assets/fonts');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bhav-fc-'));
const conf = path.join(tmp, 'fonts.conf');
fs.writeFileSync(conf, `<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig><dir>${FONTS}</dir><cachedir>${tmp}/cache</cachedir></fontconfig>`);
process.env.FONTCONFIG_FILE = conf; // must be set before sharp (libvips) starts
const { default: sharp } = await import('sharp');

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const F = 'Mukta';
const GREEN = '#0F574E', DARK = '#08382f', GOLD = '#f5c451', SILVER = '#dfe7ea', UP = '#7be0a3', DOWN = '#ff9b8a';

function tri(x: number, y: number, size: number, up: boolean, color: string) {
  const h = size, w = size * 1.1;
  return up ? `<path d="M${x} ${y + h} L${x + w / 2} ${y} L${x + w} ${y + h} Z" fill="${color}"/>` : `<path d="M${x} ${y} L${x + w} ${y} L${x + w / 2} ${y + h} Z" fill="${color}"/>`;
}
const txt = (x: number, y: number, s: string, size: number, fill: string, weight: 'Regular' | 'Bold' | 'ExtraBold' = 'Bold', anchor = 'start') =>
  `<text x="${x}" y="${y}" font-family="${F}" font-weight="${weight === 'Regular' ? 400 : weight === 'Bold' ? 700 : 800}" font-size="${size}" fill="${fill}" text-anchor="${anchor}">${esc(s)}</text>`;

function change(d: Delta | null, x: number, y: number, size: number): string {
  if (!d || d.diff == null || Math.abs(d.diff) < 0.005) return '';
  const up = d.diff > 0, a = Math.abs(d.diff), col = up ? UP : DOWN;
  return tri(x, y - size * 0.8, size * 0.7, up, col) + txt(x + size * 1.0, y, `₹${inr(a, a < 10 ? 2 : 0)} (${Math.abs(d.pct ?? 0).toFixed(1)}%)`, size, col, 'Bold');
}

function spark(h: Digest['history'], key: 'gold24' | 'silver', x: number, y: number, w: number, hgt: number, color: string): string {
  if (h.length < 3) return '';
  const v = h.map((p) => p[key]); const lo = Math.min(...v), hi = Math.max(...v), span = hi - lo || 1;
  const pts = v.map((n, i) => `${(x + (i / (v.length - 1)) * w).toFixed(1)},${(y + hgt - ((n - lo) / span) * hgt).toFixed(1)}`);
  return `<polyline points="${pts.join(' ')}" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>` +
    `<circle cx="${pts[pts.length - 1].split(',')[0]}" cy="${pts[pts.length - 1].split(',')[1]}" r="9" fill="${color}"/>`;
}

const bg = (w: number, h: number) => `<defs><linearGradient id="g" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="${GREEN}"/><stop offset="1" stop-color="${DARK}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#g)"/>`;
const brand = (w: number, dateLine: string) => txt(60, 96, 'भावनामा', 52, '#ffffff', 'ExtraBold') + txt(w - 60, 96, dateLine, 34, '#bfe0d2', 'Regular', 'end') + `<rect x="60" y="120" width="${w - 120}" height="3" fill="#ffffff" opacity="0.25"/>`;
const footer = (w: number, h: number, note: string) => txt(w / 2, h - 96, note, 28, '#bfe0d2', 'Regular', 'middle') + txt(w / 2, h - 44, 'bhavnama.in', 44, '#ffffff', 'ExtraBold', 'middle');

function metalBlock(y: number, label: string, d: Delta | null, dp: number, unitTxt: string, tenTxt: string | null, color: string, sparkSvg: string, w: number) {
  if (!d) return '';
  return `<rect x="50" y="${y}" width="${w - 100}" height="300" rx="28" fill="#ffffff" opacity="0.08"/>` +
    txt(90, y + 70, label, 44, color, 'ExtraBold') + txt(w - 90, y + 70, unitTxt, 30, '#bfe0d2', 'Regular', 'end') +
    txt(90, y + 190, `₹${inr(d.now, dp)}`, 110, '#ffffff', 'ExtraBold') +
    change(d, 90, y + 255, 38) + (tenTxt ? txt(w - 90, y + 255, tenTxt, 34, '#e8f4ee', 'Bold', 'end') : '') + sparkSvg;
}

export function cardSvg(d: Digest): string {
  const W = 1080, H = 1350;
  let y = 170;
  const body: string[] = [];
  body.push(metalBlock(y, 'सोना 24K', d.gold24, 0, 'प्रति ग्राम', d.gold24 ? `₹${inr(d.gold24.now * 10)} /10 ग्राम` : null, GOLD, spark(d.history, 'gold24', 600, y + 95, 380, 60, GOLD), W)); y += 330;
  body.push(metalBlock(y, 'चांदी', d.silver, 2, 'प्रति ग्राम', d.silver ? `₹${inr(d.silver.now * 1000)} /किलो` : null, SILVER, spark(d.history, 'silver', 600, y + 95, 380, 60, SILVER), W)); y += 330;
  if (d.petrolAvg != null && d.dieselAvg != null) {
    body.push(`<rect x="50" y="${y}" width="${W - 100}" height="190" rx="28" fill="#ffffff" opacity="0.08"/>` +
      txt(90, y + 60, 'पेट्रोल / डीज़ल (प्रति लीटर)', 34, '#bfe0d2', 'Regular') +
      txt(90, y + 150, `पेट्रोल ₹${inr(d.petrolAvg, 2)}`, 56, '#ffffff', 'ExtraBold') + txt(W - 90, y + 150, `डीज़ल ₹${inr(d.dieselAvg, 2)}`, 56, '#ffffff', 'ExtraBold', 'end'));
    y += 220;
  }
  if (d.mandi.length) {
    body.push(txt(90, y + 50, `मंडी (प्रति क्विंटल): ${d.mandi.map((m) => `${m.name} ₹${inr(m.price)}`).join(' · ')}`, 32, '#e8f4ee', 'Bold'));
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${bg(W, H)}${brand(W, `${dHi(d.date)} ${d.date.slice(0, 4)}, ${d.weekdayHi}`)}${body.join('')}${footer(W, H, 'संकेतात्मक भाव, दुकान के भाव से अलग हो सकता है')}</svg>`;
}

/** Vertical video slides (1080x1920). */
export function slideSvgs(d: Digest): string[] {
  const W = 1080, H = 1920;
  const date = `${dHi(d.date)} ${d.date.slice(0, 4)}`;
  const head = (t: string) => bg(W, H) + brand(W, date) + txt(W / 2, 250, t, 64, '#ffffff', 'ExtraBold', 'middle');
  const out: string[] = [];
  // 1: gold and silver
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${head('आज का सोना-चांदी भाव')}
    ${metalBlock(330, 'सोना 24K', d.gold24, 0, 'प्रति ग्राम', d.gold24 ? `₹${inr(d.gold24.now * 10)} /10 ग्राम` : null, GOLD, spark(d.history, 'gold24', 600, 425, 380, 60, GOLD), W)}
    ${metalBlock(700, 'चांदी', d.silver, 2, 'प्रति ग्राम', d.silver ? `₹${inr(d.silver.now * 1000)} /किलो` : null, SILVER, spark(d.history, 'silver', 600, 795, 380, 60, SILVER), W)}
    ${txt(W / 2, 1150, 'पिछले 30 दिन का ट्रेंड', 34, '#bfe0d2', 'Regular', 'middle')}
    ${footer(W, H, 'संकेतात्मक भाव, दुकान के भाव से अलग हो सकता है')}</svg>`);
  // 2: fuel and mandi
  const rows: string[] = []; let y = 360;
  if (d.petrolAvg != null && d.dieselAvg != null) {
    rows.push(`<rect x="50" y="${y}" width="${W - 100}" height="360" rx="28" fill="#ffffff" opacity="0.08"/>` + txt(90, y + 80, 'पेट्रोल', 46, '#bfe0d2', 'Bold') + txt(W - 90, y + 80, `${d.fuelCities} शहरों का औसत`, 30, '#bfe0d2', 'Regular', 'end') +
      txt(90, y + 190, `₹${inr(d.petrolAvg, 2)}`, 96, '#ffffff', 'ExtraBold') + txt(90, y + 270, 'डीज़ल', 46, '#bfe0d2', 'Bold') + txt(90, y + 340, `₹${inr(d.dieselAvg, 2)}`, 70, '#ffffff', 'ExtraBold')); y += 400;
  }
  if (d.mandi.length) {
    rows.push(`<rect x="50" y="${y}" width="${W - 100}" height="${120 + d.mandi.length * 90}" rx="28" fill="#ffffff" opacity="0.08"/>` + txt(90, y + 80, 'मंडी भाव (प्रति क्विंटल)', 44, '#bfe0d2', 'Bold') +
      d.mandi.map((m, i) => txt(90, y + 170 + i * 90, m.name, 52, '#ffffff', 'Bold') + txt(W - 90, y + 170 + i * 90, `₹${inr(m.price)}`, 52, GOLD, 'ExtraBold', 'end')).join(''));
  }
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${head('पेट्रोल-डीज़ल और मंडी')}${rows.join('')}${footer(W, H, 'अपने शहर का भाव bhavnama.in पर')}</svg>`);
  // 3: IPO / bank / call to action
  const lines: string[] = [];
  d.ipoEvents.slice(0, 4).forEach((e) => lines.push('• ' + e.text));
  if (d.bankTomorrow) lines.push('🏦'.length ? d.bankTomorrow : d.bankTomorrow);
  const cta = [txt(W / 2, 1000, 'अपना सोना ट्रैक करें', 62, GOLD, 'ExtraBold', 'middle'), txt(W / 2, 1090, 'भाव का अलर्ट पाएं, मुफ़्त', 46, '#ffffff', 'Bold', 'middle'), txt(W / 2, 1180, 'bhavnama.in/hi/my-gold/', 44, '#bfe0d2', 'Regular', 'middle')];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${head('आईपीओ और बैंक')}
    ${lines.length ? lines.map((l, i) => txt(90, 400 + i * 90, l.slice(0, 40), 46, '#ffffff', 'Bold')).join('') : txt(W / 2, 450, 'आज कोई आईपीओ तारीख़ नहीं', 46, '#e8f4ee', 'Bold', 'middle')}
    ${cta.join('')}${footer(W, H, 'रोज़ का भाव, Telegram: t.me/bhavnama')}</svg>`);
  return out;
}

async function png(svg: string, file: string) { await sharp(Buffer.from(svg), { density: 72 }).png({ compressionLevel: 9 }).toFile(file); }

export async function renderAll(outDir: string): Promise<{ card: string; slides: string[]; video: string | null }> {
  fs.mkdirSync(outDir, { recursive: true });
  const d = buildDigest();
  if (!d.gold24 && !d.silver) throw new Error('no gold/silver data, refusing to draw an empty card');
  const card = path.join(outDir, 'today.png'); await png(cardSvg(d), card);
  const slides: string[] = [];
  for (const [i, s] of slideSvgs(d).entries()) { const f = path.join(outDir, `today-${i + 1}.png`); await png(s, f); slides.push(f); }
  let video: string | null = null;
  if (spawnSync('ffmpeg', ['-version']).status === 0) {
    const out = path.join(outDir, 'today.mp4');
    const SEC = 5.5, FADE = 0.6;
    const args = ['-y', ...slides.flatMap((s) => ['-loop', '1', '-t', String(SEC), '-i', s])];
    const fc = `[0][1]xfade=transition=fade:duration=${FADE}:offset=${SEC - FADE}[a];[a][2]xfade=transition=fade:duration=${FADE}:offset=${2 * (SEC - FADE)}[v]`;
    const r = spawnSync('ffmpeg', [...args, '-filter_complex', fc, '-map', '[v]', '-r', '30', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '23', '-movflags', '+faststart', out], { encoding: 'utf8' });
    if (r.status === 0) video = out; else console.error('ffmpeg failed:', (r.stderr || '').split('\n').slice(-6).join('\n'));
  } else console.error('ffmpeg not found: video skipped');
  return { card, slides, video };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const out = path.resolve(process.argv[2] ?? 'dist/card');
  const r = await renderAll(out);
  console.log('card:', r.card, '\nslides:', r.slides.length, '\nvideo:', r.video ?? 'none');
}
