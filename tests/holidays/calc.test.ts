import { describe, it, expect } from 'vitest';
import { calcWorkingDays, MAX_SPAN_DAYS } from '../../src/sections/holidays/calc/working-days.logic';
import { bankData } from '../../src/sections/holidays/data';

const H = bankData().holidays;

describe('working days calculator', () => {
  it('worked example: 25-31 Jan 2027 in Goa gives 5 working days', () => {
    const r = calcWorkingDays(H, '2027-01-25', '2027-01-31', 'goa');
    expect(r).toMatchObject({ ok: true, total: 7, working: 5, closed: 2 });
  });
  it('single day: a Sunday is zero working days', () => {
    expect(calcWorkingDays(H, '2027-01-03', '2027-01-03', null)).toMatchObject({ ok: true, total: 1, working: 0 });
  });
  it('empty inputs are an error, not zero', () => {
    expect(calcWorkingDays(H, '', '2027-01-03', null)).toEqual({ ok: false, error: 'missing' });
  });
  it('reversed range is an error (wrong order)', () => {
    expect(calcWorkingDays(H, '2027-02-10', '2027-02-01', null)).toEqual({ ok: false, error: 'order' });
  });
  it('very large range is refused', () => {
    expect(calcWorkingDays(H, '2000-01-01', '2099-12-31', null)).toEqual({ ok: false, error: 'too-long' });
    expect(MAX_SPAN_DAYS).toBeGreaterThan(3650);
  });
  it('bad date text is an error', () => {
    expect(calcWorkingDays(H, '27-01-2027', '2027-01-31', null)).toEqual({ ok: false, error: 'bad-date' });
    expect(calcWorkingDays(H, '2027-02-30', '2027-03-01', null)).toEqual({ ok: false, error: 'bad-date' });
  });
  it('flags an unmapped regional date for a chosen state', () => {
    const r = calcWorkingDays(H, '2027-03-19', '2027-03-26', 'goa');
    expect(r).toMatchObject({ ok: true, note: 'unmapped' });
  });
  it('all-India view has no unmapped note', () => {
    const r = calcWorkingDays(H, '2027-03-19', '2027-03-26', null);
    expect(r).toMatchObject({ ok: true, note: 'none' });
  });
});
