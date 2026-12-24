/* Tiny progressive-enhancement script: search, tabs, filters, copy link. No dependencies. */
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));

// Tabs (same URL, all panels in HTML)
$$('[data-tabs]').forEach((root) => {
  const tabs = $$<HTMLButtonElement>('[role=tab]', root);
  const panels = $$('[role=tabpanel]', root);
  const select = (i: number) => { tabs.forEach((t, j) => { t.setAttribute('aria-selected', String(i === j)); t.tabIndex = i === j ? 0 : -1; }); panels.forEach((p, j) => (p.hidden = i !== j)); };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(i));
    t.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { select((i + 1) % tabs.length); tabs[(i + 1) % tabs.length].focus(); } if (e.key === 'ArrowLeft') { select((i + tabs.length - 1) % tabs.length); tabs[(i + tabs.length - 1) % tabs.length].focus(); } });
  });
});

// Filter inputs: data-filter="#container" filters child tr/li by text
$$<HTMLInputElement>('[data-filter]').forEach((inp) => {
  inp.addEventListener('input', () => {
    const q = inp.value.trim().toLowerCase();
    const box = document.querySelector(inp.dataset.filter!);
    if (!box) return;
    $$('tbody tr, li', box).forEach((row) => { (row as HTMLElement).hidden = q !== '' && !(row.textContent ?? '').toLowerCase().includes(q); });
  });
});

// Copy link
$$<HTMLButtonElement>('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(b.dataset.copy!); const o = b.textContent; b.textContent = b.dataset.done ?? 'Copied'; setTimeout(() => (b.textContent = o), 1800); } catch { /* ignore */ }
}));

// Site search: a modal palette. The index is fetched on first open only.
const dlg = document.getElementById('search') as HTMLDialogElement | null;
const input = document.querySelector<HTMLInputElement>('[data-search-input]');
const list = document.querySelector<HTMLUListElement>('[data-search-results]');
const pop = document.querySelector<HTMLElement>('[data-search-popular]');
const empty = document.querySelector<HTMLElement>('[data-search-empty]');
type Item = [string, string, string, string]; // title, url, kind, lang
let index: Item[] | null = null;
const load = async () => { if (!index) { try { index = await (await fetch('/search-index.json')).json(); } catch { index = []; } } };
const KIND: Record<string, [string, string]> = { hub: ['Page', 'पेज'], calc: ['Calculator', 'कैलकुलेटर'], trust: ['About', 'जानकारी'], 'ipo-company': ['IPO', 'आईपीओ'], state: ['State', 'राज्य'], crop: ['Crop', 'फसल'], 'crop-state': ['Crop', 'फसल'], mandi: ['Mandi', 'मंडी'], 'fuel-city': ['Fuel price', 'ईंधन भाव'], other: ['Page', 'पेज'] };
const kindLabel = (k: string, lang?: string) => (KIND[k] ?? KIND.other)[lang === 'hi' ? 1 : 0];
const esc = (x: string) => x.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));
const openSearch = () => { if (!dlg || dlg.open) return; dlg.showModal(); input?.focus(); input?.select(); load(); };
$$('[data-search-open], [data-search-toggle-alt]').forEach((b) => b.addEventListener('click', openSearch));
dlg?.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
document.addEventListener('keydown', (e) => {
  const t = e.target as HTMLElement; const typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
  if ((e.key === '/' && !typing) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) { e.preventDefault(); openSearch(); }
});
const render = async () => {
  if (!input || !list || !pop || !empty) return;
  await load(); const q = input.value.trim().toLowerCase(); const lang = input.dataset.lang;
  if (q.length < 2) { list.hidden = true; empty.hidden = true; pop.hidden = false; return; }
  const terms = q.split(/\s+/);
  const hits = (index ?? []).filter((it) => it[3] === lang && terms.every((w) => it[0].toLowerCase().includes(w))).slice(0, 12);
  pop.hidden = true; list.hidden = hits.length === 0; empty.hidden = hits.length > 0;
  list.innerHTML = hits.map((h) => `<li><a href="${esc(h[1])}"><span class="st">${esc(h[0])}</span><span class="sk">${esc(kindLabel(h[2], lang))}</span></a></li>`).join('');
};
input?.addEventListener('input', render);
dlg?.addEventListener('close', () => { if (input) input.value = ''; if (list) list.hidden = true; if (empty) empty.hidden = true; if (pop) pop.hidden = false; });
dlg?.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { e.preventDefault(); dlg.close(); return; }
  const links = $$<HTMLAnchorElement>('a', dlg).filter((a) => a.offsetParent !== null); if (!links.length) return;
  const cur = links.indexOf(document.activeElement as HTMLAnchorElement);
  if (e.key === 'ArrowDown') { e.preventDefault(); links[Math.min(links.length - 1, cur + 1)].focus(); }
  if (e.key === 'ArrowUp') { e.preventDefault(); if (cur <= 0) input?.focus(); else links[cur - 1].focus(); }
  if (e.key === 'Enter' && document.activeElement === input) { const f = $$<HTMLAnchorElement>('[data-search-results] a, [data-search-popular] a')[0]; if (f && !list?.hidden) { e.preventDefault(); f.click(); } }
});

// Colour theme: explicit choice is stored; with no choice the system setting applies
const root = document.documentElement;
const effective = () => root.dataset.theme ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
$$('[data-theme-toggle]').forEach((b) => b.addEventListener('click', () => {
  const next = effective() === 'dark' ? 'light' : 'dark'; root.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch { /* ignore */ }
}));

// Mobile menu drawer
const menuBtn = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
const drawer = document.getElementById('drawer');
menuBtn?.addEventListener('click', () => { const open = drawer!.hidden; drawer!.hidden = !open; menuBtn.setAttribute('aria-expanded', String(open)); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawer && !drawer.hidden) { drawer.hidden = true; menuBtn?.setAttribute('aria-expanded', 'false'); menuBtn?.focus(); } });

// YouTube facade: no third-party iframe loads until the visitor presses play.
$$<HTMLButtonElement>('[data-yt]').forEach((b) => b.addEventListener('click', () => {
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&rel=0`;
  f.title = b.dataset.title ?? 'Video';
  f.allow = 'accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen';
  f.allowFullscreen = true; f.className = 'vframe';
  const box = document.createElement('div'); box.className = 'vthumb vlive'; box.append(f);
  b.replaceWith(box); f.focus();
}));


// Line charts: hover or touch shows the nearest day
$$<HTMLElement>('[data-chart]').forEach((fig) => {
  const pts: [string, number, number][] = JSON.parse(fig.dataset.pts ?? '[]');
  const svg = fig.querySelector('svg')!; const tip = fig.querySelector<HTMLElement>('.chart-tip')!;
  const cur = fig.querySelector<SVGLineElement>('.cursor')!; const hd = fig.querySelector<SVGCircleElement>('.hdot')!;
  const vb = svg.viewBox.baseVal; const L = 62, R = 14, T = 14, B = 30;
  const dec = Number(fig.dataset.dec ?? 0); const hi = fig.dataset.lang === 'hi';
  const vals = pts.map((p) => p[1]); const pad = ((Math.max(...vals) - Math.min(...vals)) || 1) * 0.12; const lo = Math.min(...vals) - pad, up = Math.max(...vals) + pad;
  const nf = new Intl.NumberFormat('en-IN', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  const fd = (iso: string) => new Date(iso + 'T00:00:00').toLocaleDateString(hi ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const show = (clientX: number) => {
    const r = svg.getBoundingClientRect(); const px = ((clientX - r.left) / r.width) * vb.width;
    const i = Math.max(0, Math.min(pts.length - 1, Math.round(((px - L) / (vb.width - L - R)) * (pts.length - 1))));
    const cx = L + (i * (vb.width - L - R)) / Math.max(1, pts.length - 1); const cy = T + (1 - (pts[i][1] - lo) / (up - lo)) * (vb.height - T - B);
    cur.setAttribute('x1', String(cx)); cur.setAttribute('x2', String(cx)); cur.removeAttribute('hidden');
    hd.setAttribute('cx', String(cx)); hd.setAttribute('cy', String(cy)); hd.removeAttribute('hidden');
    tip.textContent = `${fd(pts[i][0])}: ₹${nf.format(pts[i][1])}${fig.dataset.unit ?? ''}${pts[i][2] ? (hi ? ' (अनुमानित)' : ' (approx.)') : ''}`;
    tip.hidden = false; const w = r.width; const left = Math.max(70, Math.min(w - 70, (cx / vb.width) * w)); tip.style.left = left + 'px';
  };
  const hide = () => { tip.hidden = true; cur.setAttribute('hidden', ''); hd.setAttribute('hidden', ''); };
  svg.addEventListener('pointermove', (e) => show(e.clientX)); svg.addEventListener('pointerdown', (e) => show(e.clientX));
  svg.addEventListener('pointerleave', hide);
});
