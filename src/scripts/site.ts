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

// Site search: index is fetched on first focus only
const btn = document.querySelector<HTMLButtonElement>('[data-search-toggle]');
const box = document.getElementById('search');
const input = document.querySelector<HTMLInputElement>('[data-search-input]');
const list = document.querySelector<HTMLUListElement>('[data-search-results]');
type Item = [string, string, string, string]; // title, url, kind, lang
let index: Item[] | null = null;
const load = async () => { if (!index) { try { index = await (await fetch('/search-index.json')).json(); } catch { index = []; } } };
btn?.addEventListener('click', () => { const open = box!.hidden; box!.hidden = !open; btn.setAttribute('aria-expanded', String(open)); if (open) { input!.focus(); load(); } });
input?.addEventListener('focus', load);
input?.addEventListener('input', async () => {
  await load();
  const q = input.value.trim().toLowerCase(); const lang = input.dataset.lang;
  if (!list) return;
  if (q.length < 2) { list.hidden = true; return; }
  const terms = q.split(/\s+/);
  const hits = (index ?? []).filter((it) => it[3] === lang && terms.every((t) => it[0].toLowerCase().includes(t))).slice(0, 12);
  list.innerHTML = hits.map((h) => `<li><a href="${h[1]}">${h[0]} <small>· ${h[2]}</small></a></li>`).join('') || '<li><a href="#" tabindex="-1">—</a></li>';
  list.hidden = false;
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && box && !box.hidden) { box.hidden = true; btn?.setAttribute('aria-expanded', 'false'); btn?.focus(); } });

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

// Hero search field opens the header search
document.querySelector('[data-search-toggle-alt]')?.addEventListener('click', () => { window.scrollTo({ top: 0 }); if (box?.hidden) btn?.click(); else input?.focus(); });
