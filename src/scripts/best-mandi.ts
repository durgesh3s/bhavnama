/* Best mandi prices: today's top-paying mandis for a crop, nationally or in one state. Data: /mandi-best.json (built from the latest mandi file). */
const root = document.getElementById('bm');
if (root) {
  const hi = root.dataset.lang === 'hi';
  const L = (en: string, h: string) => (hi ? h : en);
  const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
  const inr = (n: number) => '₹' + n.toLocaleString('en-IN');
  const store = { get: (k: string) => { try { return localStorage.getItem(k); } catch { return null; } } };
  (async () => {
    let d: any; try { d = await (await fetch('/mandi-best.json')).json(); } catch { d = null; }
    if (!d || !d.ok) { $('bm-out').textContent = L('Mandi data is not available right now.', 'मंडी का डेटा अभी उपलब्ध नहीं है।'); return; }
    const cs = $<HTMLSelectElement>('bm-crop'), ss = $<HTMLSelectElement>('bm-state'), out = $('bm-out');
    cs.innerHTML = d.crops.map((c: any, i: number) => `<option value="${i}">${hi && c.h ? c.h : c.n}</option>`).join('');
    const wheat = d.crops.findIndex((c: any) => c.s === 'wheat'); if (wheat >= 0) cs.value = String(wheat);
    let myState = ''; const geo = store.get('geo');
    if (geo) { try { const r = (await (await fetch('/geo.json')).json()).rows.find((x: any[]) => x[0] === geo); if (r) myState = r[5]; } catch { /* ignore */ } }
    const fillStates = () => {
      const c = d.crops[+cs.value]; const keys = Object.keys(c.st).sort((a, b) => d.states[a][0].localeCompare(d.states[b][0]));
      ss.innerHTML = `<option value="">${L('All India', 'पूरा भारत')}</option>` + keys.map((k) => `<option value="${k}">${d.states[k][hi ? 1 : 0]}</option>`).join('');
      ss.value = myState && c.st[myState] ? myState : '';
    };
    const draw = () => {
      const c = d.crops[+cs.value]; const st = ss.value;
      const rows: string[] = st ? c.st[st].map((r: any[], i: number) => `<tr><td>${i + 1}</td><td>${r[0]}</td><td>${r[1]}</td><td class="r num">${inr(r[2])}</td></tr>`)
        : c.all.map((r: any[], i: number) => `<tr><td>${i + 1}</td><td>${r[1]}, ${d.states[r[0]]?.[hi ? 1 : 0] ?? r[0]}</td><td>${r[2]}</td><td class="r num">${inr(r[3])}</td></tr>`);
      out.innerHTML = `<table class="tbl"><caption class="sr">${L('Best mandi prices', 'सबसे अच्छे मंडी भाव')}</caption><thead><tr><th>#</th><th>${L('Mandi', 'मंडी')}</th><th>${L('District', 'ज़िला')}</th><th class="r">${L('Modal price per quintal', 'मॉडल भाव प्रति क्विंटल')}</th></tr></thead><tbody>${rows.join('')}</tbody></table>
        <p class="small muted">${L('Prices are for', 'भाव की तारीख')} ${d.date}. ${L('One row per mandi: the highest modal price reported there that day.', 'हर मंडी की एक पंक्ति: उस दिन वहां दर्ज सबसे ऊंचा मॉडल भाव।')}</p>`;
    };
    cs.addEventListener('change', () => { fillStates(); draw(); }); ss.addEventListener('change', draw);
    fillStates(); draw();
  })();
}
