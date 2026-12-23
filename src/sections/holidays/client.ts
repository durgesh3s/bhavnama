/**
 * Browser recompute for date-dependent holiday answers. Vanilla, no framework.
 * Reads the embedded JSON (#hol-data) and updates every [data-hol-box] and [data-hol-row].
 * The build already rendered the same answer for crawlers; this only refreshes it on load.
 */
import { statusOn, nextHoliday, weekdayOf, parseIso, type Holiday, type Status } from './logic';

interface Msgs {
  values: Record<string, string>;
  reasons: Record<string, string>;
  next: string;
  none: string;
  months: string[];
  weekdays: string[];
  date: string;
}
interface Payload { lang: 'en' | 'hi'; today: string; holidays: Holiday[]; msgs: Msgs }

function fill(s: string, vars: Record<string, string>): string {
  return s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
}

function label(iso: string, p: Payload): string {
  const { y, m, d } = parseIso(iso);
  return fill(p.msgs.date, { d: String(d), month: p.msgs.months[m - 1], y: String(y), weekday: p.msgs.weekdays[weekdayOf(iso)] });
}

function nameOf(st: Status, lang: 'en' | 'hi'): string {
  return (lang === 'hi' ? st.name_hi : st.name) ?? '';
}

function answer(p: Payload, slug: string | null, name: string | null) {
  const st = statusOn(p.holidays, p.today, slug);
  const value = p.msgs.values[st.code] ?? '';
  const reason = fill(p.msgs.reasons[st.code] ?? '', { name: nameOf(st, p.lang) });
  const nx = nextHoliday(p.holidays, p.today, slug);
  const next = nx ? fill(p.msgs.next, { name: p.lang === 'hi' ? nx.name_hi ?? nx.name : nx.name, date: label(nx.date, p) }) : p.msgs.none;
  return { st, value, reason, next, name };
}

function run(): void {
  const el = document.getElementById('hol-data');
  if (!el || !el.textContent) return;
  const p = JSON.parse(el.textContent) as Payload;
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  p.today = today;

  const boxes = Array.from(document.querySelectorAll<HTMLElement>('[data-hol-box]'));
  const paint = (box: HTMLElement, slug: string | null) => {
    const a = answer(p, slug, box.dataset.name ?? null);
    const set = (f: string, v: string) => { const n = box.querySelector(`[data-f="${f}"]`); if (n) n.textContent = v; };
    set('value', a.value);
    set('reason', a.reason);
    set('next', a.next);
    set('date', label(today, p));
    box.dataset.status = a.st.code;
  };
  boxes.forEach((box) => {
    const picker = document.getElementById('hol-pick') as HTMLSelectElement | null;
    const slug = box.dataset.state || null;
    paint(box, slug);
    if (picker && box.dataset.pick === '1') {
      picker.addEventListener('change', () => {
        box.dataset.state = picker.value;
        box.dataset.name = picker.options[picker.selectedIndex].text;
        paint(box, picker.value || null);
      });
    }
  });

  document.querySelectorAll<HTMLElement>('[data-hol-row]').forEach((row) => {
    const slug = row.dataset.state || null;
    const st = statusOn(p.holidays, today, slug);
    const cell = row.querySelector('[data-hol-status]');
    if (cell) cell.textContent = p.msgs.values[st.code] ?? '';
    const r = row.querySelector('[data-hol-reason]');
    if (r) r.textContent = fill(p.msgs.reasons[st.code] ?? '', { name: nameOf(st, p.lang) });
  });
}

run();
