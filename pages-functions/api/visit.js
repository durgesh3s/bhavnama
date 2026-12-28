// POST /api/visit: one beacon per visitor per day (the page script dedupes in the browser).
// Sends the owner a Telegram alert. No IP address is read, stored or forwarded. Always answers 204.
// Secrets (Pages project): TG_BOT_TOKEN, TG_CHAT_ID. Without them the function does nothing.
const BOT_UA = /bot|crawl|spider|slurp|scrap|archiver|facebookexternalhit|embedly|preview|whatsapp|telegram|discord|slack|headless|phantom|lighthouse|pagespeed|gtmetrix|pingdom|uptime|monitor|python|curl|wget|httpclient|okhttp|java\/|go-http|node-fetch|axios|undici|postman|playwright|puppeteer|selenium|google|mediapartners|adsbot/i;
// Cloud and hosting networks: crawlers that run JavaScript come from here, people almost never do.
const DC_ASNS = new Set([15169, 19527, 396982, 16509, 14618, 8987, 8075, 14061, 16276, 24940, 213230, 63949, 45102, 37963, 132203, 45090, 31898, 51167, 20473, 12876, 9009, 212238, 47583, 8560, 36352]);
const NETWORKS = { 55836: 'Reliance Jio', 9498: 'Bharti Airtel', 24560: 'Bharti Airtel', 45609: 'Airtel Mobile', 38266: 'Vodafone Idea', 55410: 'Vodafone Idea', 45271: 'Vodafone Idea', 9829: 'BSNL', 17488: 'Hathway', 18209: 'ACT Fibernet', 133982: 'Excitel', 13335: 'Cloudflare WARP' };


const SOURCES = [[/google\./, 'Google'], [/bing\.com/, 'Bing'], [/duckduckgo/, 'DuckDuckGo'], [/yahoo\./, 'Yahoo'], [/(^|\.)t\.me$|telegram/, 'Telegram'], [/whatsapp/, 'WhatsApp'], [/facebook|fb\.com|l\.facebook/, 'Facebook'], [/instagram/, 'Instagram'], [/youtube|youtu\.be/, 'YouTube'], [/(^|\.)x\.com$|twitter|t\.co$/, 'X / Twitter'], [/reddit/, 'Reddit'], [/chatgpt|openai|perplexity|claude\.ai|gemini/, 'AI assistant'], [/linkedin|lnkd/, 'LinkedIn']];
function source(ref, utm) {
  let host = '';
  try { host = new URL(ref).hostname.replace(/^www\./, ''); } catch {}
  if (host === 'bhavnama.in') host = '';
  const hit = SOURCES.find(([re]) => re.test(host));
  const kind = hit ? hit[1] : host;
  const kindFull = hit && /Google|Bing|DuckDuckGo|Yahoo/.test(kind) ? kind + ' search' : kind;
  const tag = utm ? ` · utm: ${utm}` : '';
  return (kindFull || 'Direct (no referrer)') + tag;
}

const done = () => new Response(null, { status: 204 });
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const clip = (s, n) => (typeof s === 'string' ? s.trim().slice(0, n) : '');

function device(ua) {
  const os = /android/i.test(ua) ? 'Android' : /iphone|ipad|ios/i.test(ua) ? 'iOS' : /windows/i.test(ua) ? 'Windows' : /mac os/i.test(ua) ? 'Mac' : /linux/i.test(ua) ? 'Linux' : 'Other';
  const br = /edg\//i.test(ua) ? 'Edge' : /opr\/|opera/i.test(ua) ? 'Opera' : /samsungbrowser/i.test(ua) ? 'Samsung' : /chrome|crios/i.test(ua) ? 'Chrome' : /firefox|fxios/i.test(ua) ? 'Firefox' : /safari/i.test(ua) ? 'Safari' : 'Browser';
  return `${os} · ${br}${/mobile|android|iphone/i.test(ua) ? ' · mobile' : ''}`;
}

// Cheap per-isolate rate limit: at most LIMIT beacons per WINDOW_MS per visitor. The key is a salted SHA-256 of the
// connecting IP, kept in memory only (never logged, stored or forwarded). The real, shared limit is the free
// Cloudflare rate-limiting rule in docs/CLOUDFLARE_FREE_RULES.md.
const LIMIT = 5, WINDOW_MS = 60_000, MAX_KEYS = 5000;
const hits = new Map();
export async function limited(request, now = Date.now()) {
  const ip = request.headers.get('cf-connecting-ip') || 'unknown';
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('bhavnama-visit:' + ip));
  const key = Array.from(new Uint8Array(buf).slice(0, 8), (b) => b.toString(16).padStart(2, '0')).join('');
  if (hits.size > MAX_KEYS) for (const [k, v] of hits) if (now - v.t > WINDOW_MS) hits.delete(k);
  if (hits.size > MAX_KEYS) hits.clear();
  const e = hits.get(key);
  if (!e || now - e.t > WINDOW_MS) { hits.set(key, { t: now, n: 1 }); return false; }
  e.n += 1;
  return e.n > LIMIT;
}
export function _resetLimiter() { hits.clear(); }

export async function onRequestPost({ request, env }) {
  try {
    if (!env.TG_BOT_TOKEN || !env.TG_CHAT_ID) return done();
    if (await limited(request)) return new Response(null, { status: 429, headers: { 'Retry-After': '60' } });
    const site = request.headers.get('sec-fetch-site');
    if (site && site !== 'same-origin') return done();
    const ua = request.headers.get('user-agent') || '';
    if (ua.length < 20 || BOT_UA.test(ua)) return done();
    const cf = request.cf || {};
    if (DC_ASNS.has(Number(cf.asn))) return done();
    let b;
    try { b = JSON.parse((await request.text()).slice(0, 2000)); } catch { return done(); }
    const path = clip(b.path, 200);
    if (!path.startsWith('/')) return done();
    const src = source(clip(b.referrer, 300), clip(b.utm, 80));
    const cc = String(cf.country || '');
    const flag = /^[A-Z]{2}$/.test(cc) ? String.fromCodePoint(...[...cc].map((c) => 127397 + c.charCodeAt(0))) + ' ' : '';
    const place = [cf.city, cf.region].filter(Boolean).join(', ') || cc || 'unknown location';
    const net = NETWORKS[Number(cf.asn)] || (cf.asn ? `AS${cf.asn}` : '');
    const hi = path === '/hi' || path.startsWith('/hi/');
    const page = path.replace(/^\/hi(\/|$)/, '/') ;
    const label = page === '/' ? 'Home' : page.replace(/^\/|\/$/g, '').replace(/[-/]+/g, ' ');
    const lang = clip(b.lang, 20);
    const now = new Date(Date.now() + 5.5 * 3600e3);
    const when = `${now.getUTCDate()} ${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][now.getUTCMonth()]}, ${now.toISOString().slice(11, 16)} IST`;
    const text = [
      '🟢 <b>Bhavnama · new visitor</b>',
      '',
      `📄 <a href="https://bhavnama.in${esc(path)}">${esc(label)}</a>${hi ? '  🇮🇳 <i>Hindi</i>' : ''}`,
      `🔗 ${esc(src)}`,
      `📍 ${esc(place)} ${flag}${net ? '· ' + esc(net) : ''}`,
      `📱 ${esc(device(ua))}${b.screen ? ' · ' + esc(clip(b.screen, 11)) : ''}${lang ? ' · ' + esc(lang) : ''}`,
      `🕐 ${when}`,
    ].join('\n');
    await fetch(`https://api.telegram.org/bot${env.TG_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: env.TG_CHAT_ID, text, parse_mode: 'HTML', disable_web_page_preview: true }),
      signal: AbortSignal.timeout(4000),
    });
  } catch { /* alerts never break the site */ }
  return done();
}
export const onRequest = () => done();
