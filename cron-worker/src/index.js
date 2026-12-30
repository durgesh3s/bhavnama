// bhavnama-cron: (1) starts the daily-data workflow at 06:30 IST, (2) price alerts for the site's "My gold" page.
//
// Alerts flow: the page POSTs a pending alert (/api/alert) with a random code, then opens t.me/bhavnama_bot?start=<code>.
// Telegram calls /tg (webhook) with "/start <code>", we bind the alert to that chat. After every data refresh the daily-data workflow calls POST /api/check, which reads
// https://bhavnama.in/rates.json and messages the chat when a price crosses its limit. Each alert fires once, then is removed.
// Alert kinds (a.kind, missing = 'price'): price (gold/silver level), rain (city forecast), ipo (reminder on an IPO date).
// KV keys: p:<code> = pending alert (1 h), c:<chatId> = { alerts: [...] }.

const SITE = 'https://bhavnama.in';
const ORIGINS = new Set(['https://bhavnama.in', 'https://www.bhavnama.in', 'http://localhost:4321']);
const METALS = {
  gold24: { hi: 'सोना 24K', per: 10, unit: '10 ग्राम', key: 'gold24', factor: 1 },
  gold22: { hi: 'सोना 22K', per: 10, unit: '10 ग्राम', key: 'gold24', factor: 0.916 },
  silver: { hi: 'चांदी', per: 1000, unit: 'किलो', key: 'silver', factor: 1 },
};
const MAX_ALERTS = 8;
const istToday = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
const EVENT_HI = { open: 'खुलने', close: 'बंद होने', allotment: 'अलॉटमेंट', listing: 'लिस्टिंग' };
const inr = (n, dp = 0) => Number(n).toLocaleString('en-IN', { minimumFractionDigits: dp, maximumFractionDigits: dp });

/* ---------------- GitHub dispatch (daily-data at 06:30 IST) ---------------- */
async function dispatch(env) {
  const r = await fetch(`https://api.github.com/repos/${env.REPO}/actions/workflows/${env.WORKFLOW}/dispatches`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.GITHUB_TOKEN}`, Accept: 'application/vnd.github+json', 'User-Agent': 'bhavnama-cron', 'X-GitHub-Api-Version': '2022-11-28' },
    body: JSON.stringify({ ref: env.REF }),
  });
  if (r.status !== 204) throw new Error(`dispatch failed: ${r.status} ${await r.text()}`);
}

/* ---------------- Telegram helpers ---------------- */
async function tg(env, method, body) {
  const r = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  return { status: r.status, body: await r.json().catch(() => ({})) };
}
const say = (env, chat, text, extra = {}) => tg(env, 'sendMessage', { chat_id: chat, text, parse_mode: 'HTML', disable_web_page_preview: true, ...extra });
const describe = (a) => {
  if (a.kind === 'rain') return `🌧 ${a.name} में बारिश की संभावना 60% या ज़्यादा`;
  if (a.kind === 'ipo') return `📈 ${a.name}: ${EVENT_HI[a.event] || a.event} की तारीख (${a.date})`;
  const m = METALS[a.metal];
  return `${m.hi} ${a.dir === 'above' ? '≥' : '≤'} ₹${inr(a.price * m.per)} प्रति ${m.unit}`;
};
async function currentRates() {
  const r = await fetch(`${SITE}/rates.json?t=${Date.now()}`, { headers: { 'User-Agent': 'bhavnama-cron' } });
  const j = await r.json();
  if (!j.ok) throw new Error('rates.json not ok');
  return j;
}
const valueOf = (rates, metal) => rates[METALS[metal].key] * METALS[metal].factor;

/* ---------------- webhook ---------------- */
async function onUpdate(env, update) {
  const msg = update.message; if (!msg || !msg.text || !msg.chat || msg.chat.type !== 'private') return;
  const chat = String(msg.chat.id); const text = msg.text.trim();
  const rec = JSON.parse((await env.ALERTS.get(`c:${chat}`)) || '{"alerts":[]}');

  if (text.startsWith('/start')) {
    const code = text.split(/\s+/)[1];
    if (!code) return say(env, chat, `नमस्ते! मैं <b>भावनामा</b> का अलर्ट बॉट हूं। सोना-चांदी का अलर्ट लगाने के लिए <a href="${SITE}/hi/my-gold/?utm_source=telegram_bot">bhavnama.in/hi/my-gold</a> पर जाएं।\n\nकमांड: /list (आपके अलर्ट), /stop (सब बंद)`);
    const pend = await env.ALERTS.get(`p:${code}`, 'json');
    if (!pend) return say(env, chat, 'यह अलर्ट लिंक पुराना हो गया है। कृपया साइट पर दोबारा अलर्ट सेट करें: ' + `${SITE}/hi/my-gold/`);
    if (rec.alerts.length >= MAX_ALERTS) return say(env, chat, `आपके ${MAX_ALERTS} अलर्ट पहले से लगे हैं। /stop से पुराने हटाकर दोबारा कोशिश करें।`);
    rec.alerts.push({ ...pend, created: istToday() });
    await env.ALERTS.put(`c:${chat}`, JSON.stringify(rec));
    await env.ALERTS.delete(`p:${code}`);
    let now = '';
    if (!pend.kind || pend.kind === 'price') { try { const r = await currentRates(); now = `\nअभी का भाव: ₹${inr(valueOf(r, pend.metal) * METALS[pend.metal].per)} प्रति ${METALS[pend.metal].unit}`; } catch { /* ignore */ } }
    const when = pend.kind === 'rain' ? 'बारिश की संभावना 60% या ज़्यादा होने पर मैं यहीं बताऊंगा (दिन में एक बार से ज़्यादा नहीं)।' : pend.kind === 'ipo' ? 'उस तारीख की सुबह मैं यहीं याद दिलाऊंगा।' : 'भाव इस सीमा को छूते ही मैं यहीं बताऊंगा (डेटा अपडेट के बाद, दिन में कई बार जांच होती है)।';
    return say(env, chat, `✅ अलर्ट लग गया: <b>${describe(pend)}</b>${now}\n\n${when}`);
  }
  if (text.startsWith('/list')) {
    return say(env, chat, rec.alerts.length ? '<b>आपके अलर्ट</b>\n' + rec.alerts.map((a, i) => `${i + 1}. ${describe(a)}`).join('\n') : 'आपका कोई अलर्ट नहीं लगा है।');
  }
  if (text.startsWith('/stop')) {
    await env.ALERTS.delete(`c:${chat}`);
    return say(env, chat, 'आपके सभी अलर्ट बंद कर दिए गए हैं।');
  }
  return say(env, chat, `अलर्ट लगाने के लिए <a href="${SITE}/hi/my-gold/">bhavnama.in/hi/my-gold</a> पर जाएं। कमांड: /list, /stop`);
}

/* ---------------- alert check (called after every data refresh) ---------------- */
async function rainChance(lat, lng) {
  const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&daily=precipitation_probability_max&forecast_days=2&timezone=Asia%2FKolkata`);
  const j = await r.json();
  const v = j && j.daily && j.daily.precipitation_probability_max;
  return Array.isArray(v) ? { today: v[0], tomorrow: v[1] } : null;
}
async function checkAlerts(env) {
  let rates = null; try { rates = await currentRates(); } catch { /* price alerts wait for the next run */ }
  const today = istToday();
  let cursor, fired = 0;
  do {
    const page = await env.ALERTS.list({ prefix: 'c:', cursor });
    for (const k of page.keys) {
      const chat = k.name.slice(2);
      const rec = await env.ALERTS.get(k.name, 'json'); if (!rec || !rec.alerts) continue;
      const keep = []; let blocked = false, changed = false;
      for (const a of rec.alerts) {
        let text = null, keepIt = true;
        if (a.kind === 'rain') {
          keepIt = true;
          if (a.lastFired !== today) {
            const c = await rainChance(a.lat, a.lng).catch(() => null);
            if (c && (c.today >= 60 || c.tomorrow >= 60)) {
              const day = c.today >= 60 ? 'आज' : 'कल'; const pct = c.today >= 60 ? c.today : c.tomorrow;
              text = `🌧 <b>${a.name}</b>: ${day} बारिश की संभावना ${pct}% है। छाता साथ रखें।\n\n<a href="${SITE}/hi/weather/?utm_source=telegram_alert">7 दिन का मौसम देखें</a>\n/stop भेजकर अलर्ट बंद करें।`;
              a.lastFired = today; changed = true;
            }
          }
        } else if (a.kind === 'ipo') {
          if (a.date < today) { changed = true; keepIt = false; }
          else if (a.date === today) {
            text = `📈 <b>आईपीओ रिमाइंडर</b>: ${a.name} का ${EVENT_HI[a.event] || a.event} आज है।\n\n<a href="${SITE}/hi/ipo/?utm_source=telegram_alert">आईपीओ कैलेंडर</a>`;
            keepIt = false;
          }
        } else {
          const m = METALS[a.metal];
          if (m && rates) {
            const v = valueOf(rates, a.metal);
            if (a.dir === 'above' ? v >= a.price : v <= a.price) {
              text = `🔔 <b>${m.hi}</b> ${a.dir === 'above' ? 'ऊपर गया' : 'नीचे आया'}: <b>₹${inr(v * m.per)}</b> प्रति ${m.unit}\nआपकी सीमा: ${describe(a)} (${rates.date})\n\n<a href="${SITE}/hi/my-gold/?utm_source=telegram_alert">अपना सोना देखें · नया अलर्ट लगाएं</a>`;
              keepIt = false;
            }
          } else if (!m) keepIt = false;
        }
        if (text) {
          const r = await say(env, chat, text);
          if (r.status === 403) { blocked = true; break; }
          if (r.status >= 500 || r.status === 429) { if (a.kind === 'rain') { a.lastFired = undefined; } keepIt = true; }
          else fired++;
        }
        if (keepIt) keep.push(a); else changed = true;
      }
      if (blocked || keep.length === 0) await env.ALERTS.delete(k.name);
      else if (changed) await env.ALERTS.put(k.name, JSON.stringify({ alerts: keep }));
    }
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  return fired;
}

/* ---------------- HTTP ---------------- */
const cors = (req) => {
  const o = req.headers.get('Origin');
  return ORIGINS.has(o) ? { 'Access-Control-Allow-Origin': o, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', Vary: 'Origin' } : {};
};
const json = (req, obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json', ...cors(req) } });

export default {
  // The only cron: 06:30 IST dispatch of daily-data (the free plan allows 5 cron triggers per account, so alerts are not on a cron).
  async scheduled(_event, env, ctx) {
    ctx.waitUntil((async () => {
      for (let i = 0; i < 3; i++) {
        try { await dispatch(env); return; } catch (e) { if (i === 2) throw e; await new Promise((res) => setTimeout(res, 30000)); }
      }
    })());
  },

  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });

    if (url.pathname === '/api/alert' && req.method === 'POST') {
      if (!ORIGINS.has(req.headers.get('Origin'))) return json(req, { ok: false, error: 'origin' }, 403);
      const raw = await req.text(); if (raw.length > 600) return json(req, { ok: false, error: 'size' }, 413);
      let b; try { b = JSON.parse(raw); } catch { return json(req, { ok: false, error: 'json' }, 400); }
      if (!/^[a-z0-9]{16,32}$/.test(b.code || '')) return json(req, { ok: false, error: 'invalid' }, 400);
      let rec;
      const kind = b.kind || 'price';
      if (kind === 'price') {
        const price = Number(b.price);
        if (!METALS[b.metal] || !['above', 'below'].includes(b.dir) || !(price > 0 && price < 1e7)) return json(req, { ok: false, error: 'invalid' }, 400);
        rec = { kind: 'price', metal: b.metal, dir: b.dir, price };
      } else if (kind === 'rain') {
        const lat = Number(b.lat), lng = Number(b.lng), name = String(b.name || '').slice(0, 40);
        if (!(lat > 6 && lat < 38 && lng > 67 && lng < 98) || !name) return json(req, { ok: false, error: 'invalid' }, 400);
        rec = { kind: 'rain', name: name.replace(/[<>&]/g, ''), lat: Math.round(lat * 100) / 100, lng: Math.round(lng * 100) / 100 };
      } else if (kind === 'ipo') {
        const name = String(b.name || '').slice(0, 60);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(b.date || '') || !EVENT_HI[b.event] || !name || b.date < istToday()) return json(req, { ok: false, error: 'invalid' }, 400);
        rec = { kind: 'ipo', name: name.replace(/[<>&]/g, ''), event: b.event, date: b.date };
      } else return json(req, { ok: false, error: 'invalid' }, 400);
      await env.ALERTS.put(`p:${b.code}`, JSON.stringify(rec), { expirationTtl: 3600 });
      return json(req, { ok: true });
    }

    if (url.pathname === '/tg' && req.method === 'POST') {
      if (req.headers.get('X-Telegram-Bot-Api-Secret-Token') !== env.TG_SECRET) return new Response('forbidden', { status: 403 });
      const update = await req.json().catch(() => null);
      if (update) { try { await onUpdate(env, update); } catch (e) { console.log('onUpdate error', String(e)); } }
      return new Response('ok'); // always 200 so Telegram does not retry
    }

    // Called by the daily-data workflow after every deploy, so alerts are checked right after new prices go live.
    if (url.pathname === '/api/check' && req.method === 'POST') {
      if (!env.CHECK_SECRET || req.headers.get('X-Check-Secret') !== env.CHECK_SECRET) return new Response('forbidden', { status: 403 });
      try { return json(req, { ok: true, fired: await checkAlerts(env) }); } catch (e) { return json(req, { ok: false, error: String(e) }, 502); }
    }

    if (url.pathname === '/api/health') return json(req, { ok: true });
    return new Response('not found', { status: 404 });
  },
};
