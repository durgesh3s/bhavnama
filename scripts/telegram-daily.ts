/**
 * Builds the daily "Aaj ka bhav" post for the Telegram channel from the data files in this repo and sends it.
 * Usage:
 *   npx tsx scripts/telegram-daily.ts            dry run: prints the message, sends nothing
 *   npx tsx scripts/telegram-daily.ts --send     posts to the channel (needs TG_BOT_TOKEN, TG_CHANNEL; the bot must be a channel admin)
 * Only values that exist in the data are written; a missing section is left out, never guessed.
 */
import fs from 'node:fs';
import zlib from 'node:zlib';

const SITE = 'https://bhavnama.in';
const rd = (p: string) => JSON.parse(fs.readFileSync(p, 'utf8'));
const ist = (d = new Date()) => new Date(d.getTime() + 5.5 * 3600e3).toISOString().slice(0, 10); // YYYY-MM-DD in IST
const today = ist();
const addDays = (iso: string, n: number) => new Date(new Date(iso + 'T00:00:00Z').getTime() + n * 86400e3).toISOString().slice(0, 10);
const MONTHS = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
const DAYS = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];
const dHi = (iso: string) => `${Number(iso.slice(8))} ${MONTHS[Number(iso.slice(5, 7)) - 1]}`;
const inr = (n: number, dp = 0) => n.toLocaleString('en-IN', { minimumFractionDigits: dp, maximumFractionDigits: dp });
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const arrow = (now: number, prev?: number) => (prev == null || Math.abs(now - prev) < 0.005 ? '' : now > prev ? ` ▲ ₹${inr(now - prev, now - prev < 10 ? 2 : 0)}` : ` ▼ ₹${inr(prev - now, prev - now < 10 ? 2 : 0)}`);

const lines: string[] = [];
const wd = new Date(today + 'T00:00:00Z').getUTCDay();
lines.push(`<b>📅 आज का भाव · ${dHi(today)} ${today.slice(0, 4)}, ${DAYS[wd]}</b>`);

// Gold and silver
try {
  const g = rd('src/data/gold/latest.json');
  const gp = g.previous ?? {};
  lines.push('', `🥇 <b>सोना 24K</b>: ₹${inr(g.gold24_per_g)} प्रति ग्राम (₹${inr(g.gold24_per_g * 10)} प्रति 10 ग्राम)${arrow(g.gold24_per_g, gp.gold24_per_g)}`);
  lines.push(`🥈 <b>चांदी</b>: ₹${inr(g.silver_per_g, 2)} प्रति ग्राम (₹${inr(g.silver_per_g * 1000)} प्रति किलो)${arrow(g.silver_per_g, gp.silver_per_g)}`);
  lines.push(`<i>संकेतात्मक भाव, दुकान के भाव से अलग हो सकता है</i> · <a href="${SITE}/hi/gold-rate/">शहर और कैलकुलेटर</a>`);
} catch { /* section skipped */ }

// Petrol and diesel (average of the cities we list)
try {
  const f = rd('data/manual/fuel.json');
  const pet = f.cities.map((c: any) => c.petrol).filter((x: unknown) => typeof x === 'number');
  const die = f.cities.map((c: any) => c.diesel).filter((x: unknown) => typeof x === 'number');
  const avg = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length;
  if (pet.length && die.length) lines.push('', `⛽ <b>पेट्रोल</b> ₹${inr(avg(pet), 2)} · <b>डीज़ल</b> ₹${inr(avg(die), 2)} प्रति लीटर (${pet.length} शहरों का औसत, ${dHi(f.checked_on)} तक) · <a href="${SITE}/hi/petrol-price/">अपने शहर का भाव</a>`);
} catch { /* skipped */ }

// IPOs with an event in the next 3 days
try {
  const ev: string[] = [];
  for (const i of rd('data/manual/ipo.json').ipos) {
    const nm = esc(String(i.name).replace(/ (Limited|Ltd\.?)$/i, ''));
    for (const [k, label] of [['open', 'खुलेगा'], ['close', 'बंद होगा'], ['allotment', 'अलॉटमेंट'], ['listing', 'लिस्टिंग']] as const) {
      const d = i[k]; if (typeof d === 'string' && d >= today && d <= addDays(today, 3)) ev.push(`${d}|${nm}: ${label} ${d === today ? 'आज' : dHi(d)}`);
    }
  }
  ev.sort(); if (ev.length) lines.push('', `📈 <b>आईपीओ</b> (अगले 3 दिन)`, ...ev.slice(0, 6).map((e) => '• ' + e.split('|')[1]), `<a href="${SITE}/hi/ipo/">पूरा कैलेंडर</a>`);
} catch { /* skipped */ }

// Mandi: average modal price of a few staple crops on the latest reporting day
try {
  const m = rd('src/data/mandi/latest.json'); const day = m.date;
  const want: [string, string][] = [['Wheat', 'गेहूं'], ['Tomato', 'टमाटर'], ['Onion', 'प्याज़']];
  const out: string[] = [];
  for (const [en, hi] of want) {
    const v = m.records.filter((r: any[]) => r[3] === en && r[9] === day).map((r: any[]) => r[8] as number);
    if (v.length >= 10) out.push(`${hi} ₹${inr(v.reduce((s, x) => s + x, 0) / v.length)}`);
  }
  if (out.length) lines.push('', `🌾 <b>मंडी भाव</b> (औसत, प्रति क्विंटल, ${dHi(day)}): ${out.join(' · ')} · <a href="${SITE}/hi/mandi-bhav/">अपनी मंडी देखें</a>`);
} catch { /* skipped */ }

// Banks tomorrow: Sunday, 2nd or 4th Saturday, or a national holiday on our list
try {
  const t = addDays(today, 1); const dt = new Date(t + 'T00:00:00Z'); const dow = dt.getUTCDay(); const nth = Math.ceil(dt.getUTCDate() / 7);
  const hol = rd('data/manual/bank-holidays-2027.json').holidays.find((h: any) => h.date === t && h.type === 'national');
  const why = dow === 0 ? 'रविवार' : dow === 6 && (nth === 2 || nth === 4) ? (nth === 2 ? 'दूसरा शनिवार' : 'चौथा शनिवार') : hol ? hol.name_hi : '';
  if (why) lines.push('', `🏦 कल (${dHi(t)}) बैंक बंद रहेंगे: ${esc(why)} · <a href="${SITE}/hi/bank-holidays/">छुट्टियों की सूची</a>`);
} catch { /* skipped */ }

lines.push('', `🌐 <a href="${SITE}/hi/">bhavnama.in</a>`);
const text = lines.join('\n');

if (!process.argv.includes('--send')) { console.log(text); console.log(`\n(dry run, ${text.length} chars)`); process.exit(0); }
const token = process.env.TG_BOT_TOKEN, chat = process.env.TG_CHANNEL;
if (!token || !chat) { console.error('TG_BOT_TOKEN and TG_CHANNEL are required for --send'); process.exit(1); }
const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
  method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ chat_id: chat, text, parse_mode: 'HTML', disable_web_page_preview: true }),
});
const body: any = await res.json().catch(() => ({}));
if (!res.ok || !body.ok) { console.error('Telegram error', res.status, body.description ?? ''); process.exit(1); }
console.log('posted, message id', body.result?.message_id);
