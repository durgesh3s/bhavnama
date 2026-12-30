/* 7-day weather for a saved city from the free Open-Meteo API (no key). The city comes from /geo.json and is remembered in this browser. */
import { createAlert } from './alerts';
const root = document.getElementById('wx');
if (root) {
  const hi = root.dataset.lang === 'hi';
  const L = (en: string, h: string) => (hi ? h : en);
  const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
  type Row = [string, string, string, number, number, string, string, string];
  const WMO: Record<number, [string, string, string]> = {
    0: ['Clear sky', 'साफ़ आसमान', '☀️'], 1: ['Mostly clear', 'ज़्यादातर साफ़', '🌤️'], 2: ['Partly cloudy', 'आंशिक बादल', '⛅'], 3: ['Overcast', 'घने बादल', '☁️'],
    45: ['Fog', 'कोहरा', '🌫️'], 48: ['Freezing fog', 'जमने वाला कोहरा', '🌫️'], 51: ['Light drizzle', 'हल्की फुहार', '🌦️'], 53: ['Drizzle', 'फुहार', '🌦️'], 55: ['Heavy drizzle', 'तेज़ फुहार', '🌦️'],
    56: ['Freezing drizzle', 'जमने वाली फुहार', '🌦️'], 57: ['Freezing drizzle', 'जमने वाली फुहार', '🌦️'], 61: ['Light rain', 'हल्की बारिश', '🌧️'], 63: ['Rain', 'बारिश', '🌧️'], 65: ['Heavy rain', 'भारी बारिश', '🌧️'],
    66: ['Freezing rain', 'जमने वाली बारिश', '🌧️'], 67: ['Freezing rain', 'जमने वाली बारिश', '🌧️'], 71: ['Light snow', 'हल्की बर्फ़बारी', '🌨️'], 73: ['Snow', 'बर्फ़बारी', '🌨️'], 75: ['Heavy snow', 'भारी बर्फ़बारी', '❄️'], 77: ['Snow grains', 'बर्फ़ के दाने', '🌨️'],
    80: ['Light showers', 'हल्की बौछारें', '🌦️'], 81: ['Showers', 'बौछारें', '🌧️'], 82: ['Violent showers', 'तेज़ बौछारें', '⛈️'], 85: ['Snow showers', 'बर्फ़ की बौछारें', '🌨️'], 86: ['Heavy snow showers', 'भारी बर्फ़ की बौछारें', '🌨️'],
    95: ['Thunderstorm', 'आंधी-बारिश', '⛈️'], 96: ['Thunderstorm with hail', 'ओलों के साथ आंधी', '⛈️'], 99: ['Thunderstorm with hail', 'ओलों के साथ आंधी', '⛈️'],
  };
  const wmo = (c: number) => WMO[c] ?? ['—', '—', ''];
  const store = { get: (k: string) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* ignore */ } } };
  let rows: Row[] = []; let cur: Row | null = null;
  const dayName = (iso: string, i: number) => i === 0 ? L('Today', 'आज') : i === 1 ? L('Tomorrow', 'कल') : new Date(iso + 'T00:00:00').toLocaleDateString(hi ? 'hi-IN' : 'en-IN', { weekday: 'short', day: 'numeric', month: 'short' });

  async function show(r: Row) {
    cur = r; store.set('geo', r[0]); $('wx-city').textContent = `${hi ? r[2] : r[1]}, ${hi ? r[7] : r[6]}`;
    const box = $('wx-body'); box.textContent = L('Loading the forecast…', 'मौसम का पूर्वानुमान आ रहा है…');
    try {
      const u = `https://api.open-meteo.com/v1/forecast?latitude=${r[3]}&longitude=${r[4]}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum&timezone=Asia%2FKolkata&forecast_days=7`;
      const j = await (await fetch(u)).json();
      const c = j.current, d = j.daily; const w = wmo(c.weather_code);
      const rain0 = d.precipitation_probability_max[0], rain1 = d.precipitation_probability_max[1];
      const warn = Math.max(rain0 ?? 0, rain1 ?? 0) >= 60 ? `<p class="wx-warn">🌧 ${rain0 >= 60 ? L(`Rain chance today is ${rain0}%.`, `आज बारिश की संभावना ${rain0}% है।`) : L(`Rain chance tomorrow is ${rain1}%.`, `कल बारिश की संभावना ${rain1}% है।`)} ${L('Keep an umbrella.', 'छाता साथ रखें।')}</p>` : '';
      box.innerHTML = `<div class="wx-now"><span class="wx-ic" aria-hidden="true">${w[2]}</span><div><p class="wx-t num">${Math.round(c.temperature_2m)}°C</p><p>${hi ? w[1] : w[0]} · ${L('feels like', 'महसूस')} ${Math.round(c.apparent_temperature)}°C</p><p class="small muted">${L('Humidity', 'नमी')} ${c.relative_humidity_2m}% · ${L('Wind', 'हवा')} ${Math.round(c.wind_speed_10m)} km/h</p></div></div>${warn}
        <table class="tbl wx-tbl"><caption class="sr">${L('7-day forecast', '7 दिन का पूर्वानुमान')}</caption><thead><tr><th>${L('Day', 'दिन')}</th><th>${L('Weather', 'मौसम')}</th><th class="r">${L('Max / Min', 'अधिकतम / न्यूनतम')}</th><th class="r">${L('Rain chance', 'बारिश की संभावना')}</th></tr></thead><tbody>${d.time.map((t: string, i: number) => { const x = wmo(d.weather_code[i]); return `<tr><td>${dayName(t, i)}</td><td>${x[2]} ${hi ? x[1] : x[0]}</td><td class="r num">${Math.round(d.temperature_2m_max[i])}° / ${Math.round(d.temperature_2m_min[i])}°</td><td class="r num">${d.precipitation_probability_max[i] ?? '—'}%</td></tr>`; }).join('')}</tbody></table>
        <p class="small muted">${L('Forecast data: Open-Meteo.com (free weather API). Forecasts can change; check again before you travel.', 'पूर्वानुमान का डेटा: Open-Meteo.com (मुफ़्त मौसम API)। पूर्वानुमान बदल सकता है; सफ़र से पहले दोबारा देखें।')}</p>`;
    } catch { box.textContent = L('The forecast could not be loaded. Please try again in a minute.', 'मौसम का पूर्वानुमान नहीं आ पाया। एक मिनट बाद दोबारा कोशिश करें।'); }
  }

  (async () => {
    try { rows = (await (await fetch('/geo.json')).json()).rows; } catch { rows = []; }
    if (!rows.length) { $('wx-body').textContent = L('The city list could not be loaded.', 'शहरों की सूची नहीं आ पाई।'); return; }
    $('wx-list').innerHTML = rows.slice().sort((a, b) => a[1].localeCompare(b[1])).map((r) => `<option value="${(hi ? r[2] : r[1]).replace(/"/g, '')}, ${(hi ? r[7] : r[6]).replace(/"/g, '')}"></option>`).join('');
    const saved = store.get('geo'); show(rows.find((r) => r[0] === saved) ?? rows.find((r) => r[0] === 'delhi') ?? rows[0]);
  })();
  $<HTMLFormElement>('wx-form').addEventListener('submit', (e) => {
    e.preventDefault(); const v = $<HTMLInputElement>('wx-input').value.trim().toLowerCase(); if (!v) return;
    const key = (r: Row) => [r[1], r[2], `${r[1]}, ${r[6]}`, `${r[2]}, ${r[7]}`].map((x) => x.toLowerCase());
    const hit = rows.find((r) => key(r).includes(v)) ?? rows.find((r) => key(r).some((k) => k.startsWith(v)));
    if (!hit) { $('wx-msg').textContent = L('City not found. Pick one from the list that appears as you type.', 'शहर नहीं मिला। टाइप करते समय आने वाली सूची से चुनें।'); return; }
    $('wx-msg').textContent = ''; show(hit);
  });
  $<HTMLButtonElement>('wx-alert').addEventListener('click', () => {
    if (!cur) return;
    createAlert(root, { kind: 'rain', name: cur[1], lat: cur[3], lng: cur[4] }, $('wx-amsg'), hi, $<HTMLButtonElement>('wx-alert'));
  });
}
