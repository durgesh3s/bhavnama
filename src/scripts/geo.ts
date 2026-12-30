/* Language default + prompt, and the "near you" bar. No dependencies, no data leaves the browser:
 * the visitor's coordinates are matched against /geo.json here and never sent to a server. */
const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s);
const store = {
  get: (k: string) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* ignore */ } },
  del: (k: string) => { try { localStorage.removeItem(k); } catch { /* ignore */ } },
};
const esc = (x: string) => x.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));
const meta = $('#geolang');
const lang = meta?.dataset.lang === 'hi' ? 'hi' : 'en';
const hi = lang === 'hi';
const L = (en: string, h: string) => (hi ? h : en);

/* ---------- language: remember an explicit choice from the header switch ---------- */
document.querySelectorAll<HTMLAnchorElement>('.lang a, .dlang a').forEach((a) =>
  a.addEventListener('click', () => store.set('lang', a.getAttribute('lang') === 'en' ? 'en' : 'hi')));

/* ---------- language prompt: 3 seconds after the page opens, until the visitor has chosen ---------- */
const prompt = $('#lang-prompt');
if (prompt && meta && !store.get('lang')) {
  setTimeout(() => {
    if (store.get('lang')) return;
    const enHref = meta.dataset.en ?? ''; const hiHref = meta.dataset.hi ?? '';
    prompt.innerHTML = `<p><b>${hi ? 'भाषा बदलना चाहते हैं?' : 'Change language?'}</b> <span lang="${hi ? 'en' : 'hi'}">${hi ? 'Want English instead?' : 'हिन्दी में पढ़ना चाहते हैं?'}</span></p>
      <div class="lp-btns"><button type="button" data-pick="hi"${hi ? ' aria-current="true"' : ''} lang="hi">हिन्दी</button><button type="button" data-pick="en"${hi ? '' : ' aria-current="true"'} lang="en">English</button></div>
      <button type="button" class="lp-x" data-pick="keep" aria-label="${hi ? 'बंद करें' : 'Close'}">×</button>`;
    prompt.hidden = false;
    prompt.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('[data-pick]'); if (!b) return;
      const pick = b.dataset.pick === 'keep' ? lang : b.dataset.pick as 'hi' | 'en';
      store.set('lang', pick); prompt.hidden = true;
      const to = pick === 'en' ? enHref : hiHref;
      if (pick !== lang && to) location.assign(to + location.search + location.hash);
    });
  }, 3000);
}

/* ---------- near-you bar ---------- */
type Row = [string, string, string, number, number, string, string, string, number | null, number | null, number | null, string, number];
const bar = $('#geo-bar');
let rows: Row[] | null = null;
const load = async () => { if (!rows) { try { rows = (await (await fetch('/geo.json')).json()).rows; } catch { rows = []; } } return rows!; };
const km = (a: number, b: number, c: number, d: number) => {
  const r = Math.PI / 180, dl = (c - a) * r, dn = (d - b) * r;
  const h = Math.sin(dl / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(dn / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
};
const money = (n: number | null) => (n == null ? null : '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
const lp = (p: string) => (hi ? '/hi' + p : p);

const show = (html: string) => { if (bar) { bar.innerHTML = html; bar.hidden = false; } };
const hide = () => { if (bar) bar.hidden = true; };

const renderCity = async (slug: string) => {
  const r = (await load()).find((x) => x[0] === slug); if (!r || !bar) return hide();
  const [, name, nameHi, , , stSlug, stName, stNameHi, pet, dsl, cng, cngUnit, fl] = r;
  const city = hi ? nameHi : name, st = hi ? stNameHi : stName;
  const fuels = [[L('Petrol', 'पेट्रोल'), pet, 'L'], [L('Diesel', 'डीज़ल'), dsl, 'L'], [L('CNG', 'सीएनजी'), cng, cngUnit]]
    .filter((f) => f[1] != null).map((f) => `<li><span>${f[0]}</span> <b class="num">${money(f[1] as number)}</b>/${f[2]}</li>`).join('');
  const links = [
    fl & 1 ? `<a href="${lp(`/petrol-price/${slug}/`)}">${L('Full fuel rates', 'पूरे ईंधन भाव')}</a>` : '',
    fl & 2 ? `<a href="${lp(`/mandi-bhav/${stSlug}/`)}">${L('Mandi bhav', 'मंडी भाव')}, ${esc(st)}</a>` : '',
    fl & 4 ? `<a href="${lp(`/bank-holidays/${stSlug}/`)}">${L('Bank holidays', 'बैंक छुट्टियां')}, ${esc(st)}</a>` : '',
  ].filter(Boolean).join('');
  show(`<div class="wrap geo-in"><p class="geo-t"><span aria-hidden="true">📍</span> ${L('Near you', 'आपके पास')}: <b>${esc(city)}</b>, ${esc(st)}</p>
    <ul class="geo-f">${fuels}</ul><p class="geo-l">${links}</p>
    <span class="geo-a"><button type="button" data-geo-change>${L('Change', 'बदलें')}</button><button type="button" data-geo-close aria-label="${L('Hide', 'छुपाएं')}">×</button></span></div>`);
};

const ask = () => show(`<div class="wrap geo-in"><p class="geo-t"><span aria-hidden="true">📍</span> ${L('Show fuel rates, mandi bhav and bank holidays for your city?', 'अपने शहर का पेट्रोल-डीज़ल भाव, मंडी भाव और बैंक छुट्टियां देखें?')}</p>
  <span class="geo-a"><button type="button" class="geo-go" data-geo-allow>${L('Allow location', 'लोकेशन की अनुमति दें')}</button><button type="button" data-geo-pick>${L('Choose my city', 'शहर खुद चुनें')}</button><button type="button" data-geo-later>${L('Not now', 'अभी नहीं')}</button></span>
  <p class="geo-n">${L('Your location is used only in your browser and is never sent or saved on our server.', 'आपकी लोकेशन सिर्फ आपके ब्राउज़र में इस्तेमाल होती है, हमारे सर्वर पर नहीं भेजी या रखी जाती।')}</p></div>`);

const pick = async () => {
  const data = await load();
  const opts = data.slice().sort((a, b) => a[1].localeCompare(b[1])).map((r) => `<option value="${esc(hi ? r[2] : r[1])}, ${esc(hi ? r[7] : r[6])}"></option>`).join('');
  show(`<div class="wrap geo-in"><p class="geo-t"><span aria-hidden="true">📍</span> ${L('Your city', 'आपका शहर')}:</p>
    <form class="geo-pick" data-geo-form><input list="geo-cities" data-geo-input type="text" autocomplete="off" placeholder="${L('Type a city, e.g. Lucknow', 'शहर लिखें, जैसे लखनऊ')}" aria-label="${L('City', 'शहर')}" required><datalist id="geo-cities">${opts}</datalist>
    <button type="submit" class="geo-go">${L('Save', 'सेव करें')}</button></form>
    <span class="geo-a"><button type="button" data-geo-allow>${L('Use my location', 'मेरी लोकेशन से')}</button><button type="button" data-geo-close aria-label="${L('Hide', 'छुपाएं')}">×</button></span>
    <p class="geo-n">${L('Your city is saved only in this browser, so the next visit opens your rates directly.', 'आपका शहर सिर्फ इसी ब्राउज़र में सेव होता है, ताकि अगली बार आपका भाव सीधे खुले।')}</p></div>`);
  $<HTMLInputElement>('[data-geo-input]')?.focus();
};

const locate = () => {
  if (!navigator.geolocation) return hide();
  show(`<div class="wrap geo-in"><p class="geo-t">${L('Finding your city…', 'आपका शहर ढूंढ रहे हैं…')}</p></div>`);
  navigator.geolocation.getCurrentPosition(async (pos) => {
    const data = await load(); let best: Row | null = null, bd = Infinity;
    for (const r of data) { const d = km(pos.coords.latitude, pos.coords.longitude, r[3], r[4]); if (d < bd) { bd = d; best = r; } }
    if (!best || bd > 600) { show(`<div class="wrap geo-in"><p class="geo-t">${L('We could not match your location to an Indian city.', 'आपकी लोकेशन किसी भारतीय शहर से नहीं मिली।')}</p><span class="geo-a"><button type="button" data-geo-close>×</button></span></div>`); return; }
    store.set('geo', best[0]); store.del('geo-later'); renderCity(best[0]);
  }, (err) => {
    store.set('geo-later', String(Date.now()));
    show(`<div class="wrap geo-in"><p class="geo-t">${err.code === 1 ? L('Location is blocked in your browser. You can allow it from the address bar and try again.', 'आपके ब्राउज़र में लोकेशन बंद है। एड्रेस बार से अनुमति देकर दोबारा कोशिश करें।') : L('Could not get your location. Try again later.', 'लोकेशन नहीं मिल पाई। थोड़ी देर बाद कोशिश करें।')}</p><span class="geo-a"><button type="button" data-geo-close>×</button></span></div>`);
  }, { timeout: 12000, maximumAge: 600000 });
};

bar?.addEventListener('click', (e) => {
  const t = e.target as HTMLElement;
  if (t.closest('[data-geo-allow]')) locate();
  else if (t.closest('[data-geo-later]') || t.closest('[data-geo-close]')) { store.set('geo-later', String(Date.now())); hide(); }
  else if (t.closest('[data-geo-pick]') || t.closest('[data-geo-change]')) pick();
});
bar?.addEventListener('submit', async (e) => {
  const f = (e.target as HTMLElement).closest('[data-geo-form]'); if (!f) return;
  e.preventDefault();
  const val = ($<HTMLInputElement>('[data-geo-input]')?.value ?? '').trim().toLowerCase(); if (!val) return;
  const data = await load();
  const key = (r: Row) => [r[1], r[2], `${r[1]}, ${r[6]}`, `${r[2]}, ${r[7]}`].map((x) => x.toLowerCase());
  const hit = data.find((r) => key(r).includes(val)) ?? data.find((r) => key(r).some((k) => k.startsWith(val)));
  if (!hit) { const n = bar!.querySelector('.geo-n'); if (n) n.textContent = L('City not found. Pick one from the list that appears as you type.', 'शहर नहीं मिला। टाइप करते समय आने वाली सूची से चुनें।'); return; }
  store.set('geo', hit[0]); store.del('geo-later'); renderCity(hit[0]);
});

/* Returning visitors who saved a city skip the fuel hub and land on their city page (not bots; not when coming from our own pages or with ?all). */
const hubRedirect = async (saved: string) => {
  const path = location.pathname.replace(/^\/hi\//, '/');
  if (path !== '/petrol-price/' || /[?&]all=/.test(location.search)) return false;
  try { if (document.referrer && new URL(document.referrer).origin === location.origin) return false; } catch { /* ignore */ }
  if (navigator.webdriver || /bot|crawl|spider|slurp|lighthouse|pagespeed|headless|preview/i.test(navigator.userAgent)) return false;
  const r = (await load()).find((x) => x[0] === saved); if (!r || !(r[12] & 1)) return false;
  location.replace(lp(`/petrol-price/${saved}/`)); return true;
};

(async () => {
  if (!bar) return;
  const saved = store.get('geo');
  if (saved && await hubRedirect(saved)) return;
  if (saved) { renderCity(saved); return; }
  const later = Number(store.get('geo-later') ?? 0);
  if (later && Date.now() - later < 7 * 864e5) return;
  let state: string = 'prompt';
  try { state = (await navigator.permissions?.query({ name: 'geolocation' as PermissionName }))?.state ?? 'prompt'; } catch { /* Safari: ask */ }
  if (state === 'denied') return;
  if (state === 'granted') locate(); else ask();
})();
