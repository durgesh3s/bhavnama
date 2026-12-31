/** Build-time loaders for the holidays section. Pages read data only through lib/data (zod-validated). */
import { bankHolidays, rbiStateHolidays, marketHolidays, states, stateBySlug } from '../../lib/data';
import type { Holiday } from './logic';
import { COVERAGE } from './logic';

export interface StateInfo { slug: string; name: string; name_hi: string; type: 'state' | 'ut'; capital: string }

export function allStates(): StateInfo[] {
  return states().map((s) => ({ slug: s.slug, name: s.name, name_hi: s.name_hi, type: s.type, capital: s.capital_slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) }));
}

export function stateInfo(slug: string): StateInfo {
  const s = stateBySlug(slug);
  if (!s) throw new Error('Unknown state slug ' + slug);
  return { slug: s.slug, name: s.name, name_hi: s.name_hi, type: s.type, capital: s.capital_slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) };
}

export function bankData() {
  const b = bankHolidays();
  const holidays: Holiday[] = b.holidays.map((h) => ({
    date: h.date, name: h.name, name_hi: h.name_hi ?? null,
    kind: h.type === 'national' ? 'national' : 'regional',
    states: h.states,
  }));
  // Official per-state lists (RBI regional office matrix). States with a list never get the generic "check your branch" regional entries.
  const rbi = rbiStateHolidays();
  const covered = Object.keys(rbi.states);
  for (const h of holidays) if (h.kind === 'regional' && h.states.length === 0) h.exceptStates = covered;
  for (const [slug, v] of Object.entries(rbi.states)) {
    for (const h of v.holidays) holidays.push({ date: h.date, name: h.name.replace(/\s*\/\s*/g, ' / '), name_hi: hiName(h.name), kind: 'regional', states: [slug] });
  }
  return { checked_on: b.checked_on, provisional: b.provisional, source_url: b.source_url ?? 'https://rbi.org.in/Scripts/HolidayMatrixDisplay.aspx', holidays: holidays.filter((h) => h.date >= COVERAGE.from && h.date <= COVERAGE.to) };
}

/** States with an official per-state list, with the RBI office it was read from. */
export function rbiStates(): { slug: string; office: string; holidays: { date: string; name: string }[] }[] {
  return Object.entries(rbiStateHolidays().states).map(([slug, v]) => ({ slug, office: v.office, holidays: v.holidays }));
}
export function rbiMeta() { const r = rbiStateHolidays(); return { checked_on: r.checked_on, source_url: r.source_url }; }

/** Hindi for the first (main) festival in RBI's combined description; null when it is not one we can name with certainty. */
const HI_NAMES: [RegExp, string][] = [
  [/^Republic Day/i, 'गणतंत्र दिवस'], [/^Independence Day/i, 'स्वतंत्रता दिवस'], [/^Mahatma Gandhi Jayanti/i, 'महात्मा गांधी जयंती'], [/^Christmas/i, 'क्रिसमस'],
  [/^Good Friday/i, 'गुड फ्राइडे'], [/^Holi/i, 'होली'], [/^Ramjan-Eid|^Id-ul-Fitr|^Eid-ul-Fitr/i, 'ईद-उल-फितर'], [/^Id-ul-Zuha|^Bakri/i, 'बकरीद (ईद-उल-अज़हा)'],
  [/^Dr\.? Babasaheb Ambedkar Jayanti|^Dr\. Baba Saheb/i, 'डॉ. बाबासाहेब आंबेडकर जयंती'], [/^Shree Ram Navami|^Ram Navami/i, 'रामनवमी'], [/^Mahavir/i, 'महावीर जयंती'],
  [/^Buddha Purnima/i, 'बुद्ध पूर्णिमा'], [/^Muharram/i, 'मुहर्रम'], [/^Janmashtami/i, 'जन्माष्टमी'], [/^Diwali/i, 'दीपावली'], [/^Maha Shivratri/i, 'महाशिवरात्रि'],
  [/^Makar Sankranti/i, 'मकर संक्रांति'], [/^Raksha Bandhan/i, 'रक्षाबंधन'], [/^Guru Nanak/i, 'गुरु नानक जयंती'], [/^Chath Puja/i, 'छठ पूजा'],
  [/^Maha Ashtami|^Durga Ashtami|^Dussehra|^Vijaya Dashami/i, 'दशहरा / दुर्गा पूजा'], [/^Bhai Dooj/i, 'भाई दूज'], [/^Govardhan/i, 'गोवर्धन पूजा'],
];
function hiName(name: string): string | null {
  for (const [re, hi] of HI_NAMES) if (re.test(name)) return hi;
  return null;
}

export function marketData() {
  const m = marketHolidays();
  return {
    checked_on: m.checked_on, provisional: m.provisional,
    exchanges: Object.entries(m.exchanges).map(([name, ex]) => ({
      name, source_url: ex.source_url ?? '', muhurat: ex.muhurat ?? null,
      holidays: ex.holidays.map((h) => ({ date: h.date, name: h.name, name_hi: h.name_hi ?? h.name })),
    })),
  };
}

/** Latest checked date from the two files, used for 'last updated'. */
export function holidaysCheckedOn(): string {
  return bankData().checked_on;
}
