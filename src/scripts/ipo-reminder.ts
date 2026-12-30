/* IPO date reminders: a Telegram reminder on the morning of the date, or a calendar file. Dates only. */
import { createAlert } from './alerts';
const root = document.getElementById('ir');
if (root) {
  const hi = root.dataset.lang === 'hi';
  const L = (en: string, h: string) => (hi ? h : en);
  const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
  const today = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
  const EV: [string, string, string][] = [['open', 'Opens', 'खुलता है'], ['close', 'Closes', 'बंद होता है'], ['allotment', 'Allotment', 'अलॉटमेंट'], ['listing', 'Listing', 'लिस्टिंग']];
  const fmt = (iso: string) => new Date(iso + 'T00:00:00').toLocaleDateString(hi ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const ics = (name: string, label: string, date: string) => {
    const d = date.replace(/-/g, ''); const n = new Date(new Date(date + 'T00:00:00Z').getTime() + 86400e3).toISOString().slice(0, 10).replace(/-/g, '');
    return new Blob([['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//bhavnama.in//IPO//EN', 'BEGIN:VEVENT', `UID:${d}-${name.replace(/\W+/g, '')}-${label}@bhavnama.in`, `DTSTAMP:${today.replace(/-/g, '')}T000000Z`, `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${n}`, `SUMMARY:${name} IPO: ${label}`, 'BEGIN:VALARM', 'TRIGGER:PT-15H', 'ACTION:DISPLAY', `DESCRIPTION:${name} IPO ${label} today`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')], { type: 'text/calendar' });
  };
  (async () => {
    let d: any; try { d = await (await fetch('/ipo-dates.json')).json(); } catch { d = null; }
    const box = $('ir-list');
    if (!d || !d.ok) { box.textContent = L('IPO dates are not available right now.', 'आईपीओ की तारीखें अभी उपलब्ध नहीं हैं।'); return; }
    const items: { name: string; ev: string; en: string; hiL: string; date: string }[] = [];
    for (const i of d.ipos) for (const [k, en, h] of EV) { const dt = i[k]; if (typeof dt === 'string' && dt >= today) items.push({ name: i.name, ev: k, en, hiL: h, date: dt }); }
    items.sort((a, b) => a.date.localeCompare(b.date) || a.name.localeCompare(b.name));
    if (!items.length) { box.textContent = L('No upcoming IPO dates are listed right now.', 'अभी कोई आने वाली आईपीओ तारीख दर्ज नहीं है।'); return; }
    box.innerHTML = '';
    for (const it of items.slice(0, 40)) {
      const li = document.createElement('li');
      const t = document.createElement('span'); t.className = 'ir-t'; t.innerHTML = `<b></b> <span class="muted"></span>`; (t.querySelector('b') as HTMLElement).textContent = it.name; (t.querySelector('.muted') as HTMLElement).textContent = `${hi ? it.hiL : it.en} · ${fmt(it.date)}`;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm'; b.textContent = L('Telegram reminder', 'Telegram रिमाइंडर');
      b.addEventListener('click', () => createAlert(root, { kind: 'ipo', name: it.name, event: it.ev, date: it.date }, $('ir-msg'), hi, b));
      const a = document.createElement('a'); a.className = 'btn sec sm'; a.textContent = L('Calendar', 'कैलेंडर'); a.download = `${it.name.replace(/\W+/g, '-')}-${it.ev}.ics`; a.href = URL.createObjectURL(ics(it.name, it.en, it.date));
      li.append(t, b, a); box.append(li);
    }
  })();
}
