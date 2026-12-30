/* "My gold" tracker + Telegram price alerts. Holdings live only in localStorage; nothing about them is sent anywhere.
 * An alert sends just {code, metal, dir, price} to the alerts Worker, then opens Telegram so the user can confirm with Start. */
const root = document.getElementById('mg');
if (root) {
  const hi = root.dataset.lang === 'hi';
  const L = (en: string, h: string) => (hi ? h : en);
  const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
  type Hist = [string, number, number, number];
  interface Rates { date: string; gold24: number; silver: number; prev: { date: string; gold24: number; silver: number } | null; hist: Hist[] }
  interface Holding { id: string; metal: 'gold' | 'silver'; karat: number; grams: number; name: string }
  const KEY = 'mygold.v1';
  const PURITY: Record<number, number> = { 24: 1, 22: 0.916, 18: 0.75, 14: 0.585 };
  const UNIT_G = { g: 1, tola: 11.6638, kg: 1000 } as const;
  const inr = (n: number, dp = 0) => '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: dp, maximumFractionDigits: dp });
  const store = {
    get: (): Holding[] => { try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v.filter((h) => h && h.grams > 0 && (h.metal === 'gold' || h.metal === 'silver')) : []; } catch { return []; } },
    set: (v: Holding[]) => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* private mode: ignore */ } },
  };
  let rates: Rates = JSON.parse($('mg-data').textContent || '{}');

  const price = (h: { metal: string; karat: number }, r: { gold24: number; silver: number }) => (h.metal === 'gold' ? r.gold24 * (PURITY[h.karat] ?? 1) : r.silver);
  const value = (hs: Holding[], r: { gold24: number; silver: number }) => hs.reduce((s, h) => s + h.grams * price(h, r), 0);
  const fmtW = (g: number) => (g >= 1000 ? `${(g / 1000).toLocaleString('en-IN', { maximumFractionDigits: 3 })} ${L('kg', 'किलो')}` : `${g.toLocaleString('en-IN', { maximumFractionDigits: 2 })} ${L('g', 'ग्राम')}`);

  function chart(hs: Holding[]): string {
    const pts = rates.hist.map((h) => ({ d: h[0], v: value(hs, { gold24: h[1], silver: h[2] }), approx: !!h[3] }));
    if (pts.length < 2) return '';
    const W = 640, H = 140, P = 8, lo = Math.min(...pts.map((p) => p.v)), hiV = Math.max(...pts.map((p) => p.v)), span = hiV - lo || 1;
    const xy = (p: { v: number }, i: number) => `${(P + (i / (pts.length - 1)) * (W - 2 * P)).toFixed(1)},${(H - P - ((p.v - lo) / span) * (H - 2 * P)).toFixed(1)}`;
    const firstReal = pts.findIndex((p) => !p.approx);
    const seg = (a: number, b: number, dash: boolean) => b - a < 1 ? '' : `<polyline fill="none" stroke="var(--brand)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"${dash ? ' stroke-dasharray="5 5" opacity=".6"' : ''} points="${pts.slice(a, b + 1).map((p, i) => xy(p, a + i)).join(' ')}"/>`;
    const body = firstReal <= 0 ? seg(0, pts.length - 1, false) : seg(0, firstReal, true) + seg(firstReal, pts.length - 1, false);
    const last = xy(pts[pts.length - 1], pts.length - 1).split(',');
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" role="img" aria-label="${L('Value over 60 days', '60 दिन की कीमत')}">${body}<circle cx="${last[0]}" cy="${last[1]}" r="4.5" fill="var(--brand)"/></svg>
      <p class="small muted mg-range"><span>${inr(lo)}</span><span>${L('Low', 'सबसे कम')} / ${L('High', 'सबसे ज़्यादा')}</span><span>${inr(hiV)}</span></p>`;
  }

  function render() {
    const hs = store.get();
    const list = $('mg-list'); list.innerHTML = '';
    $('mg-empty').hidden = hs.length > 0; $('mg-total').hidden = hs.length === 0;
    if (!hs.length) return;
    const now = value(hs, rates), prev = rates.prev ? value(hs, rates.prev) : null;
    $('mg-val').textContent = inr(now);
    const chg = $('mg-chg');
    if (prev != null && Math.abs(now - prev) >= 0.5) {
      const d = now - prev, p = (d / prev) * 100;
      chg.className = 'mg-chg ' + (d > 0 ? 'up' : 'down');
      chg.textContent = `${d > 0 ? '▲' : '▼'} ${inr(Math.abs(d))} (${Math.abs(p).toFixed(2)}%) ${L('since', 'से')} ${rates.prev!.date}`;
    } else { chg.className = 'mg-chg'; chg.textContent = prev == null ? L('No earlier day to compare with yet.', 'तुलना के लिए पिछला दिन अभी नहीं है।') : L('No change from the last reading.', 'पिछले भाव से कोई बदलाव नहीं।'); }
    $('mg-chart').innerHTML = chart(hs);
    const approx = rates.hist.some((h) => h[3]);
    $('mg-chart-note').textContent = L(`Rates as of ${rates.date}.`, `भाव की तारीख: ${rates.date}।`) + (approx ? ' ' + L('The dashed part of the chart is an approximation.', 'चार्ट का बिंदीदार हिस्सा अनुमान है।') : '');
    for (const h of hs) {
      const li = document.createElement('li');
      const label = h.name || (h.metal === 'gold' ? `${L('Gold', 'सोना')} ${h.karat}K` : L('Silver', 'चांदी'));
      const t = document.createElement('span'); t.className = 'mg-it';
      const b = document.createElement('b'); b.textContent = label; t.append(b, document.createTextNode(` · ${fmtW(h.grams)}${h.name ? ` · ${h.metal === 'gold' ? h.karat + 'K' : L('Silver', 'चांदी')}` : ''}`));
      const v = document.createElement('span'); v.className = 'num'; v.textContent = inr(h.grams * price(h, rates));
      const rm = document.createElement('button'); rm.type = 'button'; rm.className = 'linkish'; rm.textContent = L('Remove', 'हटाएं'); rm.setAttribute('aria-label', `${L('Remove', 'हटाएं')} ${label}`);
      rm.addEventListener('click', () => { store.set(store.get().filter((x) => x.id !== h.id)); render(); });
      li.append(t, v, rm); list.append(li);
    }
  }

  /* ---- add holding ---- */
  const metalSel = $<HTMLSelectElement>('mg-metal');
  const syncKarat = () => { $('mg-karat-l').hidden = metalSel.value !== 'gold'; };
  metalSel.addEventListener('change', syncKarat); syncKarat();
  $<HTMLFormElement>('mg-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const w = Number($<HTMLInputElement>('mg-w').value); if (!(w > 0) || w > 1e6) return;
    const unit = $<HTMLSelectElement>('mg-unit').value as keyof typeof UNIT_G;
    const hs = store.get(); if (hs.length >= 30) return;
    hs.push({ id: Math.random().toString(36).slice(2, 10), metal: metalSel.value as 'gold' | 'silver', karat: Number($<HTMLSelectElement>('mg-karat').value), grams: w * UNIT_G[unit], name: $<HTMLInputElement>('mg-name').value.trim().slice(0, 30) });
    store.set(hs); $<HTMLInputElement>('mg-w').value = ''; $<HTMLInputElement>('mg-name').value = ''; render();
  });
  $('mg-clear').addEventListener('click', () => { if (confirm(L('Delete all saved holdings from this browser?', 'इस ब्राउज़र से सारा सेव किया सोना-चांदी मिटाएं?'))) { try { localStorage.removeItem(KEY); } catch { /* ignore */ } render(); } });

  /* ---- alerts ---- */
  const alMetal = $<HTMLSelectElement>('al-metal'), alPrice = $<HTMLInputElement>('al-price');
  const per = (m: string) => (m === 'silver' ? 1000 : 10);
  const cur = (m: string) => (m === 'gold24' ? rates.gold24 : m === 'gold22' ? rates.gold24 * 0.916 : rates.silver) * per(m);
  const showNow = () => { $('al-now').textContent = `${L('Now', 'अभी')}: ${inr(cur(alMetal.value))} ${L('per', 'प्रति')} ${alMetal.value === 'silver' ? L('kg', 'किलो') : L('10 g', '10 ग्राम')}`; };
  alMetal.addEventListener('change', () => { showNow(); alPrice.value = ''; }); showNow();
  const API = root.dataset.api || '', BOT = root.dataset.bot || '';
  $<HTMLFormElement>('al-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = $('al-msg'), btn = $<HTMLButtonElement>('al-go');
    const target = Number(alPrice.value), metal = alMetal.value, dir = $<HTMLSelectElement>('al-dir').value;
    if (!(target > 0)) return;
    const nowV = cur(metal);
    if ((dir === 'above' && target <= nowV) || (dir === 'below' && target >= nowV)) { msg.textContent = L('That level is already reached. Pick a price ' + (dir === 'above' ? 'above' : 'below') + ' today\'s rate.', 'यह सीमा तो अभी ही छू चुकी है। आज के भाव से ' + (dir === 'above' ? 'ऊपर' : 'नीचे') + ' की कीमत चुनें।'); return; }
    const arr = new Uint8Array(12); crypto.getRandomValues(arr);
    const code = Array.from(arr, (b) => b.toString(36).padStart(2, '0')).join('').slice(0, 20);
    btn.disabled = true; msg.textContent = L('Saving…', 'सेव हो रहा है…');
    try {
      const r = await fetch(`${API}/api/alert`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, metal, dir, price: target / per(metal) }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) throw new Error('save failed');
      const link = `https://t.me/${BOT}?start=${code}`;
      msg.innerHTML = '';
      const a = document.createElement('a'); a.href = link; a.target = '_blank'; a.rel = 'noopener'; a.className = 'btn sm'; a.textContent = L('Open Telegram and press Start', 'Telegram खोलें और Start दबाएं');
      msg.append(document.createTextNode(L('Almost done. ', 'बस एक कदम बाकी। ')), a);
      window.open(link, '_blank', 'noopener');
    } catch { msg.textContent = L('Could not save the alert. Please try again in a minute.', 'अलर्ट सेव नहीं हो पाया। एक मिनट बाद दोबारा कोशिश करें।'); }
    finally { btn.disabled = false; }
  });

  render();
  /* refresh rates in the background (the page itself may be cached) */
  fetch('/rates.json', { cache: 'no-cache' }).then((r) => r.json()).then((j) => { if (j && j.ok && j.date >= rates.date) { rates = j; render(); showNow(); } }).catch(() => { /* keep embedded rates */ });
}
