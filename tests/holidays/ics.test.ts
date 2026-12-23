import { describe, it, expect } from 'vitest';
import { bankIcs } from '../../src/sections/holidays/ics';
import { bankData } from '../../src/sections/holidays/data';

describe('bank ICS', () => {
  const b = bankData();
  const ics = bankIcs(b.holidays, 'goa', 'Goa');
  it('is a valid calendar envelope with CRLF', () => {
    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
    expect(ics.trimEnd().endsWith('END:VCALENDAR')).toBe(true);
    expect(ics.includes('\r\n')).toBe(true);
  });
  it('has all-day events with exclusive DTEND', () => {
    expect(ics).toContain('DTSTART;VALUE=DATE:20270126');
    expect(ics).toContain('DTEND;VALUE=DATE:20270127');
  });
  it('contains weekly closures and Christmas 2026', () => {
    expect(ics).toContain('SUMMARY:Bank closed: 2nd Saturday');
    expect(ics).toContain('SUMMARY:Bank holiday (national): Christmas');
  });
  it('unmapped regional holidays are flagged, not called open or closed', () => {
    expect(ics).toContain('SUMMARY:Regional holiday\\, check with your branch: Holi');
    expect(ics).not.toContain('SUMMARY:Bank holiday (state): Holi');
  });
  it('event count is in a sensible range for one state', () => {
    const n = (ics.match(/BEGIN:VEVENT/g) ?? []).length;
    expect(n).toBeGreaterThan(80);
    expect(n).toBeLessThan(200);
  });
  it('UIDs are unique within the file', () => {
    const uids = (ics.match(/^UID:.*$/gm) ?? []);
    expect(new Set(uids).size).toBe(uids.length);
  });
});
