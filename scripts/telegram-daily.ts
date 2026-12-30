/**
 * Builds the daily "Aaj ka bhav" post for the Telegram channel from the data files in this repo and sends it.
 * The post is a short summary with the daily video (or card picture) and buttons to the site, so the full detail
 * (city prices, chart, "my gold", price alerts) is one tap away on bhavnama.in.
 * Usage:
 *   npx tsx scripts/telegram-daily.ts            dry run: prints the caption, sends nothing
 *   npx tsx scripts/telegram-daily.ts --send     posts to the channel (needs TG_BOT_TOKEN, TG_CHANNEL; the bot must be a channel admin)
 * Only values that exist in the data are written; a missing section is left out, never guessed.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildDigest, dHi, inr, arrowText } from './lib/digest';

const SITE = 'https://bhavnama.in';
const UTM = 'utm_source=telegram&utm_medium=channel&utm_campaign=daily';
const link = (p: string) => `${SITE}${p}?${UTM}`;
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const d = buildDigest();
const lines: string[] = [`<b>📅 आज का भाव · ${dHi(d.date)} ${d.date.slice(0, 4)}, ${d.weekdayHi}</b>`, ''];
if (d.gold24) lines.push(`🥇 <b>सोना 24K</b>: ₹${inr(d.gold24.now)}/ग्राम · ₹${inr(d.gold24.now * 10)}/10 ग्राम ${arrowText(d.gold24)}`.trimEnd());
if (d.silver) lines.push(`🥈 <b>चांदी</b>: ₹${inr(d.silver.now, 2)}/ग्राम · ₹${inr(d.silver.now * 1000)}/किलो ${arrowText(d.silver)}`.trimEnd());
if (d.petrolAvg != null && d.dieselAvg != null) lines.push(`⛽ पेट्रोल ₹${inr(d.petrolAvg, 2)} · डीज़ल ₹${inr(d.dieselAvg, 2)} प्रति लीटर (${d.fuelCities} शहरों का औसत)`);
const todayIpos = d.ipoEvents.filter((e) => e.date === d.date).length;
if (d.ipoEvents.length) lines.push(`📈 अगले 3 दिन में ${d.ipoEvents.length} आईपीओ तारीखें${todayIpos ? ` (आज ${todayIpos})` : ''} · <a href="${link('/hi/ipo/')}">कैलेंडर</a>`);
if (d.bankTomorrow) lines.push(`🏦 ${esc(d.bankTomorrow)} · <a href="${link('/hi/bank-holidays/')}">छुट्टियों की सूची</a>`);
lines.push('', `👇 <b>अपने शहर का भाव, चार्ट, अपने सोने की कीमत और भाव का अलर्ट</b>`, `<i>संकेतात्मक भाव, दुकान के भाव से अलग हो सकता है</i>`);
const caption = lines.join('\n');
const buttons = { inline_keyboard: [
  [{ text: '🪙 मेरा सोना + अलर्ट', url: link('/hi/my-gold/') }, { text: '📍 अपने शहर का भाव', url: link('/hi/petrol-price/') }],
  [{ text: '🏦 आज बैंक खुला है?', url: link('/hi/is-bank-open-today/') }, { text: '🌐 bhavnama.in', url: link('/hi/') }],
] };

if (!process.argv.includes('--send')) { console.log(caption); console.log(`\n(dry run, ${caption.length} chars; Telegram caption limit is 1024)`); process.exit(0); }
const token = process.env.TG_BOT_TOKEN, chat = process.env.TG_CHANNEL;
if (!token || !chat) { console.error('TG_BOT_TOKEN and TG_CHANNEL are required for --send'); process.exit(1); }
const api = (m: string) => `https://api.telegram.org/bot${token}/${m}`;

async function sendMedia(kind: 'video' | 'photo', file: string): Promise<number | null> {
  const form = new FormData();
  form.set('chat_id', chat!); form.set('caption', caption); form.set('parse_mode', 'HTML'); form.set('reply_markup', JSON.stringify(buttons));
  const buf = fs.readFileSync(file);
  if (kind === 'video') { form.set('supports_streaming', 'true'); form.set('width', '1080'); form.set('height', '1920'); }
  form.set(kind, new Blob([buf], { type: kind === 'video' ? 'video/mp4' : 'image/png' }), path.basename(file));
  const res = await fetch(api(kind === 'video' ? 'sendVideo' : 'sendPhoto'), { method: 'POST', body: form });
  const body: any = await res.json().catch(() => ({}));
  if (!res.ok || !body.ok) { console.error(`${kind} failed:`, res.status, body.description ?? ''); return null; }
  return body.result?.message_id ?? null;
}

let id: number | null = null;
if (caption.length <= 1024) {
  try {
    const { renderAll } = await import('./card');
    const out = await renderAll(fs.mkdtempSync(path.join(os.tmpdir(), 'bhav-post-')));
    if (out.video) id = await sendMedia('video', out.video);
    if (id == null) id = await sendMedia('photo', out.card);
  } catch (e) { console.error('media step failed, falling back to text:', String(e)); }
}
if (id == null) {
  const res = await fetch(api('sendMessage'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chat, text: caption, parse_mode: 'HTML', disable_web_page_preview: true, reply_markup: buttons }) });
  const body: any = await res.json().catch(() => ({}));
  if (!res.ok || !body.ok) { console.error('Telegram error', res.status, body.description ?? ''); process.exit(1); }
  id = body.result?.message_id ?? null;
}
console.log('posted, message id', id);
