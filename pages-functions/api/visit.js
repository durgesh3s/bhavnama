// POST /api/visit: one beacon per visitor per day (the page script dedupes in the browser).
// Sends the owner a Telegram alert. No IP address is read, stored or forwarded. Always answers 204.
// Secrets (Pages project): TG_BOT_TOKEN, TG_CHAT_ID. Without them the function does nothing.
const BOT_UA = /bot|crawl|spider|slurp|scrap|archiver|facebookexternalhit|embedly|preview|whatsapp|telegram|discord|slack|headless|phantom|lighthouse|pagespeed|gtmetrix|pingdom|uptime|monitor|python|curl|wget|httpclient|okhttp|java\/|go-http|node-fetch|axios|undici|postman|playwright|puppeteer|selenium|google|mediapartners|adsbot/i;
// Cloud and hosting networks: crawlers that run JavaScript come from here, people almost never do.
const DC_ASNS = new Set([15169, 19527, 396982, 16509, 14618, 8987, 8075, 14061, 16276, 24940, 213230, 63949, 45102, 37963, 132203, 45090, 31898, 51167, 20473, 12876, 9009, 212238, 47583, 8560, 36352]);
const NETWORKS = { 55836: 'Reliance Jio', 9498: 'Bharti Airtel', 24560: 'Bharti Airtel', 45609: 'Airtel Mobile', 38266: 'Vodafone Idea', 55410: 'Vodafone Idea', 45271: 'Vodafone Idea', 9829: 'BSNL', 17488: 'Hathway', 18209: 'ACT Fibernet', 133982: 'Excitel', 13335: 'Cloudflare WARP' };

const done = () => new Response(null, { status: 204 });
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const clip = (s, n) => (typeof s === 'string' ? s.trim().slice(0, n) : '');

function device(ua) {
  const os = /android/i.test(ua) ? 'Android' : /iphone|ipad|ios/i.test(ua) ? 'iOS' : /windows/i.test(ua) ? 'Windows' : /mac os/i.test(ua) ? 'Mac' : /linux/i.test(ua) ? 'Linux' : 'Other';
  const br = /edg\//i.test(ua) ? 'Edge' : /opr\/|opera/i.test(ua) ? 'Opera' : /samsungbrowser/i.test(ua) ? 'Samsung' : /chrome|crios/i.test(ua) ? 'Chrome' : /firefox|fxios/i.test(ua) ? 'Firefox' : /safari/i.test(ua) ? 'Safari' : 'Browser';
  return `${os} · ${br}${/mobile|android|iphone/i.test(ua) ? ' · mobile' : ''}`;
}

export async function onRequestPost({ request, env }) {
  try {
    if (!env.TG_BOT_TOKEN || !env.TG_CHAT_ID) return done();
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
    let ref = clip(b.referrer, 300);
    try { const u = new URL(ref); ref = u.hostname === 'bhavnama.in' ? '' : u.hostname + (u.pathname.length > 1 ? u.pathname.slice(0, 40) : ''); } catch { ref = ''; }
    const place = [cf.city, cf.region, cf.country].filter(Boolean).join(', ') || 'unknown';
    const net = NETWORKS[Number(cf.asn)] || (cf.asn ? `AS${cf.asn}` : '-');
    const lang = clip(b.lang, 20);
    const ist = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(11, 16);
    const text = [
      '🟢 <b>[Bhavnama] new visitor</b>',
      `Page: ${esc(path)}`,
      `From: ${esc(ref || 'direct')}`,
      `Where: ${esc(place)} · ${esc(net)}`,
      `Device: ${esc(device(ua))}${b.screen ? ' · ' + esc(clip(b.screen, 11)) : ''}${lang ? ' · ' + esc(lang) : ''}`,
      `Time: ${ist} IST`,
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
