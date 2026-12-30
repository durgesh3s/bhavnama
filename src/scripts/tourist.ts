/* "Where to go this month": the hand-written list for the chosen month, with this week's live forecast from Open-Meteo. */
const root = document.getElementById('tr');
if (root) {
  const hi = root.dataset.lang === 'hi';
  const L = (en: string, h: string) => (hi ? h : en);
  const places: any[] = JSON.parse(document.getElementById('tr-data')!.textContent || '[]');
  const sel = document.getElementById('tr-month') as HTMLSelectElement; const list = document.getElementById('tr-list')!;
  const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const MONTHS_HI = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
  sel.innerHTML = (hi ? MONTHS_HI : MONTHS_EN).map((m, i) => `<option value="${i + 1}">${m}</option>`).join('');
  const nowM = new Date(Date.now() + 5.5 * 3600e3).getUTCMonth() + 1; sel.value = String(nowM);
  const wx = new Map<string, { max: number; min: number; rain: number }>();
  async function loadWx(ps: any[]) {
    const need = ps.filter((p) => !wx.has(p.slug)); if (!need.length) return;
    try {
      const u = `https://api.open-meteo.com/v1/forecast?latitude=${need.map((p) => p.lat).join(',')}&longitude=${need.map((p) => p.lng).join(',')}&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&forecast_days=7&timezone=Asia%2FKolkata`;
      const j = await (await fetch(u)).json(); const arr = Array.isArray(j) ? j : [j];
      arr.forEach((r, i) => { const d = r.daily; if (!d) return; const avg = (a: number[]) => Math.round(a.reduce((s, x) => s + x, 0) / a.length); wx.set(need[i].slug, { max: avg(d.temperature_2m_max), min: avg(d.temperature_2m_min), rain: Math.max(...d.precipitation_probability_max.filter((x: number | null) => x != null)) }); });
    } catch { /* forecast chips are optional */ }
  }
  async function render() {
    const m = parseInt(sel.value, 10); const ps = places.filter((p) => p.months.includes(m));
    list.innerHTML = ''; if (!ps.length) { list.textContent = L('No place in our list for this month.', 'इस महीने के लिए हमारी सूची में कोई जगह नहीं है।'); return; }
    const draw = () => { list.innerHTML = ''; for (const p of ps) {
      const li = document.createElement('li'); const w = wx.get(p.slug);
      const h = document.createElement('h3'); h.textContent = `${hi ? p.name_hi : p.name}, ${hi ? p.state_hi : p.state}`;
      const t = document.createElement('p'); t.textContent = hi ? p.hi : p.en; li.append(h, t);
      if (w && m === nowM) { const c = document.createElement('p'); c.className = 'small muted'; c.textContent = L(`This week there: ${w.min}–${w.max}°C on average, highest rain chance ${w.rain}%.`, `इस हफ़्ते वहां: औसतन ${w.min}–${w.max}°C, बारिश की सबसे ज़्यादा संभावना ${w.rain}%।`); li.append(c); }
      list.append(li); } };
    draw(); if (m === nowM) { await loadWx(ps); draw(); }
  }
  sel.addEventListener('change', render); render();
}
