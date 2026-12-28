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

// Long tables: only the first PAGE rows show at first, a button reveals the rest. Rows stay in the HTML (SEO, no-JS).
const PAGE = 50;
const isHi = document.documentElement.lang === 'hi';
const expanders = new Map<Element, () => void>();
$$<HTMLTableElement>('table').forEach((tbl) => {
  const rows = $$<HTMLElement>('tbody > tr', tbl);
  if (rows.length <= PAGE + 10) return;
  const extra = rows.slice(PAGE); extra.forEach((r) => r.classList.add('row-more'));
  const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'btn-more';
  btn.textContent = isHi ? `और ${extra.length} पंक्तियां दिखाएं` : `Show ${extra.length} more rows`;
  const expand = () => { extra.forEach((r) => r.classList.remove('row-more')); btn.hidden = true; };
  btn.addEventListener('click', expand);
  (tbl.closest('.tbl-wrap') ?? tbl).after(btn); expanders.set(tbl, expand);
});

// Filter inputs: data-filter="#container" filters child tr/li by text (debounced, with a "no results" state)
const debounce = (fn: () => void, ms: number) => { let t: ReturnType<typeof setTimeout>; return () => { clearTimeout(t); t = setTimeout(fn, ms); }; };
$$<HTMLInputElement>('[data-filter]').forEach((inp) => {
  const box = document.querySelector<HTMLElement>(inp.dataset.filter!);
  if (!box) return;
  const none = document.createElement('p'); none.className = 'sempty'; none.setAttribute('role', 'status'); none.hidden = true;
  none.textContent = isHi ? 'कोई नतीजा नहीं मिला। दूसरा शब्द आज़माएं।' : 'No results. Try a different word.';
  (box.closest('.tbl-wrap') ?? box).after(none);
  const apply = () => {
    const q = inp.value.trim().toLowerCase();
    if (q) expanders.get(box)?.();
    let shown = 0;
    $$('tbody tr, li', box).forEach((row) => { const hit = q === '' || (row.textContent ?? '').toLowerCase().includes(q); (row as HTMLElement).hidden = !hit; if (hit) shown++; });
    none.hidden = shown > 0;
  };
  inp.addEventListener('input', debounce(apply, 150));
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
const KIND: Record<string, [string, string, string]> = {
  hub: ['Pages', 'पेज', 'M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM4 10h16'],
  calc: ['Calculators', 'कैलकुलेटर', 'M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM8 7h8M8 12h2M12 12h2M8 16h2M12 16h2'],
  trust: ['About the site', 'साइट के बारे में', 'M12 8v5M12 16.5h.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z'],
  'ipo-company': ['IPO', 'आईपीओ', 'M4 19V9M10 19V5M16 19v-7M22 19H2M4 6l6-3 6 5 4-3'],
  state: ['Holidays by state', 'राज्य की छुट्टियां', 'M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM4 10h16M9 3v4M15 3v4'],
  crop: ['Crops', 'फसलें', 'M12 21V9M12 13c-3 0-5-2-5-5 3 0 5 2 5 5zM12 15c3 0 5-2 5-5-3 0-5 2-5 5zM12 9c-2-1-2-4 0-6 2 2 2 5 0 6z'],
  'crop-state': ['Crops', 'फसलें', 'M12 21V9M12 13c-3 0-5-2-5-5 3 0 5 2 5 5zM12 15c3 0 5-2 5-5-3 0-5 2-5 5zM12 9c-2-1-2-4 0-6 2 2 2 5 0 6z'],
  mandi: ['Mandi', 'मंडी', 'M12 21V9M12 13c-3 0-5-2-5-5 3 0 5 2 5 5zM12 15c3 0 5-2 5-5-3 0-5 2-5 5zM12 9c-2-1-2-4 0-6 2 2 2 5 0 6z'],
  'fuel-city': ['Fuel prices', 'ईंधन भाव', 'M5 20V6a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v14M4 20h11M14 9h2.5a1.5 1.5 0 0 1 1.5 1.5V16a1.5 1.5 0 0 0 3 0V8l-2.5-2.5M7 8h5'],
};
KIND.other = KIND.hub;
const kindOf = (k: string, lang?: string) => { const e = KIND[k] ?? KIND.other; return { label: e[lang === 'hi' ? 1 : 0], icon: e[2] }; };
const esc = (x: string) => x.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));
const openSearch = () => { if (!dlg || dlg.open) return; dlg.showModal(); input?.focus(); input?.select(); load(); };
$$('[data-search-open], [data-search-toggle-alt]').forEach((b) => b.addEventListener('click', openSearch));
dlg?.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
document.addEventListener('keydown', (e) => {
  const t = e.target as HTMLElement; const typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
  if ((e.key === '/' && !typing) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) { e.preventDefault(); openSearch(); }
});
// The input keeps focus; arrow keys move a highlighted row and Enter opens it.
let active = -1;
const rows = () => $$<HTMLAnchorElement>('[data-search-results] a, [data-search-popular] a', dlg ?? document).filter((a) => a.offsetParent !== null);
const setActive = (i: number) => {
  const r = rows(); r.forEach((a) => a.removeAttribute('aria-selected')); if (!r.length) { active = -1; return; }
  active = (i + r.length) % r.length; r[active].setAttribute('aria-selected', 'true'); r[active].scrollIntoView({ block: 'nearest' });
};
const render = async () => {
  if (!input || !list || !pop || !empty) return;
  await load(); const q = input.value.trim().toLowerCase(); const lang = input.dataset.lang;
  if (q.length < 2) { list.hidden = true; empty.hidden = true; pop.hidden = false; setActive(-1); return; }
  const terms = q.split(/\s+/);
  const hits = (index ?? []).filter((it) => it[3] === lang && terms.every((w) => it[0].toLowerCase().includes(w))).slice(0, 14);
  pop.hidden = true; list.hidden = hits.length === 0; empty.hidden = hits.length > 0;
  const groups = new Map<string, Item[]>(); hits.forEach((h) => { const k = kindOf(h[2], lang).label; groups.set(k, [...(groups.get(k) ?? []), h]); });
  list.innerHTML = [...groups.entries()].map(([label, items]) => `<li class="sg"><p class="sh">${esc(label)}</p><ul>${items.map((h) => {
    const [main, ...rest] = h[0].split(/:\s+/); const sub = rest.join(': ') || h[1];
    return `<li><a href="${esc(h[1])}"><span class="ic"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${kindOf(h[2], lang).icon}"/></svg></span><span class="tx"><b>${esc(main)}</b><small>${esc(sub)}</small></span><span class="go" aria-hidden="true">↵</span></a></li>`;
  }).join('')}</ul></li>`).join('');
  setActive(hits.length ? 0 : -1);
};
input?.addEventListener('input', debounce(render, 150));
dlg?.addEventListener('mouseover', (e) => { const a = (e.target as HTMLElement).closest('a'); if (!a) return; const i = rows().indexOf(a as HTMLAnchorElement); if (i >= 0) setActive(i); });
dlg?.addEventListener('close', () => { if (input) input.value = ''; if (list) list.hidden = true; if (empty) empty.hidden = true; if (pop) pop.hidden = false; active = -1; rows().forEach((a) => a.removeAttribute('aria-selected')); });
dlg?.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { e.preventDefault(); dlg.close(); return; }
  if (e.key === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
  if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
  if (e.key === 'Enter') { const r = rows(); const t = r[active] ?? r[0]; if (t) { e.preventDefault(); t.click(); } }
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
