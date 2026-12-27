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
  <span class="geo-a"><button type="button" class="geo-go" data-geo-allow>${L('Allow location', 'लोकेशन की अनुमति दें')}</button><button type="button" data-geo-later>${L('Not now', 'अभी नहीं')}</button></span>
  <p class="geo-n">${L('Your location is used only in your browser and is never sent or saved on our server.', 'आपकी लोकेशन सिर्फ आपके ब्राउज़र में इस्तेमाल होती है, हमारे सर्वर पर नहीं भेजी या रखी जाती।')}</p></div>`);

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
  else if (t.closest('[data-geo-change]')) { store.del('geo'); locate(); }
});

(async () => {
  if (!bar) return;
  const saved = store.get('geo');
  if (saved) { renderCity(saved); return; }
  const later = Number(store.get('geo-later') ?? 0);
  if (later && Date.now() - later < 7 * 864e5) return;
  let state: string = 'prompt';
  try { state = (await navigator.permissions?.query({ name: 'geolocation' as PermissionName }))?.state ?? 'prompt'; } catch { /* Safari: ask */ }
  if (state === 'denied') return;
  if (state === 'granted') locate(); else ask();
})();
