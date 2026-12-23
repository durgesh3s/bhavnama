/**
 * Browser-side status for IPO pages. Recomputes each IPO's status from embedded ISO dates on load,
 * so labels stay right without a rebuild. Also drives the hub's tabs and mainboard/SME filter.
 * Vanilla TS, no dependencies. Rows are rendered for every tab at build time; this script only hides them.
 */
type Tab = 'open' | 'upcoming' | 'awaiting' | 'listed';
const istToday = (): string => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());

function statusOf(d: { open?: string; close?: string; listing?: string; listedPrice?: boolean }, today: string): string {
  if (d.listing && d.listing === today) return 'listing-today';
  if (d.listedPrice) return 'listed';
  if (d.listing && d.listing < today) return 'listed';
  if (d.open && d.open > today) return 'upcoming';
  if (d.open && d.close && d.open <= today && today <= d.close) return 'open';
  if (d.close && d.close < today) return 'closed';
  return 'unknown';
}
const tabOf = (s: string): Tab => (s === 'open' ? 'open' : s === 'upcoming' || s === 'unknown' ? 'upcoming' : s === 'listed' ? 'listed' : 'awaiting');
const readLabels = (el: HTMLElement): Record<string, string> => { try { return JSON.parse(el.dataset.labels || '{}'); } catch { return {}; } };

const today = istToday();
document.querySelectorAll<HTMLElement>('[data-today]').forEach((el) => { el.dataset.iso = today; });

// Company pages: one status element with its own dates
document.querySelectorAll<HTMLElement>('[data-ipo-status]').forEach((el) => {
  const d = el.dataset;
  const s = statusOf({ open: d.open, close: d.close, listing: d.listing, listedPrice: d.listedPrice === '1' }, today);
  el.dataset.status = s;
  const label = readLabels(el)[s];
  if (label) el.textContent = label;
});

// Hub: one table, tab buttons and a segment filter
const hub = document.querySelector<HTMLElement>('[data-ipo-hub]');
if (hub) {
  const rows = Array.from(hub.querySelectorAll<HTMLElement>('[data-ipo-row]'));
  const tabBtns = Array.from(hub.querySelectorAll<HTMLButtonElement>('[data-tab-btn]'));
  const segBtns = Array.from(hub.querySelectorAll<HTMLButtonElement>('[data-seg-btn]'));
  const labels = readLabels(hub);
  let tab: Tab = (hub.dataset.initialTab as Tab) || 'open';
  let seg = 'all';
  const apply = () => {
    const c: Record<Tab, number> = { open: 0, upcoming: 0, awaiting: 0, listed: 0 };
    for (const r of rows) {
      const s = statusOf({ open: r.dataset.open, close: r.dataset.close, listing: r.dataset.listing, listedPrice: r.dataset.listedPrice === '1' }, today);
      const t = tabOf(s);
      c[t]++;
      r.dataset.tab = t;
      const st = r.querySelector<HTMLElement>('[data-status]');
      if (st) { st.textContent = labels[s] ?? s; st.dataset.status = s; }
      r.hidden = t !== tab || (seg !== 'all' && r.dataset.seg !== seg);
    }
    tabBtns.forEach((b) => {
      const on = b.dataset.tabBtn === tab;
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
      const n = b.querySelector('[data-n]');
      if (n) n.textContent = String(c[b.dataset.tabBtn as Tab]);
    });
    segBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.segBtn === seg)));
    const empty = hub.querySelector<HTMLElement>('[data-empty]');
    if (empty) empty.hidden = rows.some((r) => !r.hidden);
  };
  tabBtns.forEach((b, i) => {
    b.addEventListener('click', () => { tab = b.dataset.tabBtn as Tab; apply(); });
    b.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const j = (i + (e.key === 'ArrowRight' ? 1 : tabBtns.length - 1)) % tabBtns.length;
      tabBtns[j].focus();
      tab = tabBtns[j].dataset.tabBtn as Tab;
      apply();
    });
  });
  segBtns.forEach((b) => b.addEventListener('click', () => { seg = b.dataset.segBtn!; apply(); }));
  apply();
}
