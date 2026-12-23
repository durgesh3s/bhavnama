/** ICS (RFC 5545) builder for one state's bank closures. Pure: no Astro imports. */
import { closuresBetween, addDays, type Holiday } from './logic';

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
const compact = (iso: string) => iso.replace(/-/g, '');

/** Covers Dec 2026 (rest of the year, for "today" questions) and all of 2027. DTSTAMP is pinned so the file is reproducible. */
export function bankIcs(holidays: Holiday[], stateSlug: string | null, stateName: string, from = '2026-12-01', to = '2027-12-31'): string {
  const cal = stateSlug === null ? 'Bank holidays India' : `Bank holidays ${stateName}`;
  const lines: string[] = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Aaj ka Bhav//Bank holidays//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    `X-WR-CALNAME:${esc(cal + ' 2026-2027')}`, `X-WR-TIMEZONE:Asia/Kolkata`,
  ];
  for (const c of closuresBetween(holidays, from, to, stateSlug)) {
    const summary = c.kind === 'weekly'
      ? `Bank closed: ${c.name}`
      : c.kind === 'national'
        ? `Bank holiday (national): ${c.name}`
        : c.unmapped
          ? `Regional holiday, check with your branch: ${c.name}`
          : `Bank holiday (state): ${c.name}`;
    const slugPart = stateSlug ?? 'india';
    lines.push(
      'BEGIN:VEVENT',
      `UID:${c.date}-${c.kind}-${slugPart}-${(c.weekly ?? c.name).replace(/[^a-z0-9]+/gi, '').toLowerCase()}@aajkabhav`,
      'DTSTAMP:20261224T000000Z',
      `DTSTART;VALUE=DATE:${compact(c.date)}`,
      `DTEND;VALUE=DATE:${compact(addDays(c.date, 1))}`,
      'TRANSP:TRANSPARENT',
      `SUMMARY:${esc(summary)}`,
      `DESCRIPTION:${esc(c.kind === 'weekly' ? 'Banks are closed on this day under the weekly rule.' : c.unmapped ? 'This regional holiday is not mapped to a state in our source. Confirm with your branch.' : 'Listed in the RBI holiday calendar for banks.')}`,
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n') + '\r\n';
}
