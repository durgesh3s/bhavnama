import { describe, it, expect } from 'vitest';
import { weeklyKind, saturdayRank, statusOn, nextHoliday, longWeekends, closuresBetween, workingDays, countWeekly, weekdayOf, addDays, daysBetween, type Holiday } from '../../src/sections/holidays/logic';
import { bankData, rbiStates } from '../../src/sections/holidays/data';

const H: Holiday[] = [
  { date: '2027-01-26', name: 'Republic Day', name_hi: 'गणतंत्र दिवस', kind: 'national', states: ['all'] },
  { date: '2027-03-22', name: 'Holi', name_hi: 'होली', kind: 'regional', states: [] },
  { date: '2027-04-14', name: 'Mapped test', name_hi: null, kind: 'regional', states: ['goa'] },
  { date: '2027-10-02', name: 'Gandhi Jayanti', name_hi: 'गांधी जयंती', kind: 'national', states: ['all'] },
];

describe('weekly closures', () => {
  it('Sundays are closed', () => { expect(weeklyKind('2027-01-03')).toBe('sunday'); });
  it('2nd and 4th Saturdays: Jan 2027 has Saturdays 9 and 23', () => {
    expect(weeklyKind('2027-01-09')).toBe('sat2');
    expect(weeklyKind('2027-01-23')).toBe('sat4');
  });
  it('1st, 3rd and 5th Saturdays are open', () => {
    expect(weeklyKind('2027-01-02')).toBeNull();
    expect(weeklyKind('2027-01-16')).toBeNull();
    expect(weeklyKind('2027-01-30')).toBeNull();
    expect(saturdayRank('2027-01-30')).toBe(5);
  });
  it('2027 has 52 Sundays and 2 closed Saturdays per month (24 total)', () => {
    const c = countWeekly(2027);
    expect(c.sundays).toBe(52);
    expect(c.sat2).toBe(12);
    expect(c.sat4).toBe(12);
  });
  it('Republic Day 2027 is a Tuesday', () => { expect(weekdayOf('2027-01-26')).toBe(2); });
});

describe('status', () => {
  it('open on a normal Monday', () => { expect(statusOn(H, '2027-01-04', 'goa').code).toBe('open'); });
  it('national holiday closes every state', () => { expect(statusOn(H, '2027-01-26', 'bihar').code).toBe('closed-national'); });
  it('weekly closure reported', () => { expect(statusOn(H, '2027-01-03', 'bihar').code).toBe('closed-weekly'); });
  it('unmapped regional holiday is check-with-branch, never open', () => { expect(statusOn(H, '2027-03-22', 'bihar').code).toBe('check-branch'); });
  it('mapped regional holiday closes only that state', () => {
    expect(statusOn(H, '2027-04-14', 'goa').code).toBe('closed-state');
    expect(statusOn(H, '2027-04-14', 'bihar').code).toBe('open');
  });
  it('generic (no state) ignores unmapped regional', () => { expect(statusOn(H, '2027-03-22', null).code).toBe('open'); });
  it('outside coverage: unknown on a weekday', () => { expect(statusOn(H, '2029-01-02', 'goa').code).toBe('unknown'); });
});

describe('next holiday and long weekends', () => {
  it('next holiday after a date, state-aware', () => {
    expect(nextHoliday(H, '2027-01-27', 'goa')?.name).toBe('Holi');
    expect(nextHoliday(H, '2027-03-23', 'goa')?.name).toBe('Mapped test');
    expect(nextHoliday(H, '2027-01-27', 'bihar')?.name).toBe('Holi');
  });
  it('no next holiday at the end of the list', () => { expect(nextHoliday(H, '2027-12-01', null)).toBeNull(); });
  it('long weekend detected: Republic Day Tue gives Sat-Sun-Mon? no: Mon 25 Jan is open, so Tue alone is not a run', () => {
    expect(longWeekends(H, '2027-01-01', '2027-01-31').length).toBe(0);
  });
  it('Friday holiday plus weekend gives a 3-day run', () => {
    const f: Holiday[] = [{ date: '2027-02-12', name: 'Test Fri', name_hi: null, kind: 'national', states: ['all'] }];
    const lw = longWeekends(f, '2027-02-10', '2027-02-16');
    expect(lw.length).toBe(1);
    expect(lw[0].start).toBe('2027-02-12');
    expect(lw[0].days).toBe(3);
  });
});

describe('closures and working days', () => {
  it('state view shows unmapped regional with the check flag', () => {
    const cl = closuresBetween(H, '2027-03-22', '2027-03-22', 'bihar');
    expect(cl[0].unmapped).toBe(true);
  });
  it('all-India view includes every listed holiday', () => {
    expect(closuresBetween(H, '2027-04-14', '2027-04-14', null).length).toBe(1);
  });
  it('working days: a week with a national holiday and Sunday', () => {
    // Mon 25 Jan 2027 .. Sun 31 Jan 2027: Tue 26 closed, Sun 31 closed -> 5 working days
    const r = workingDays(H, '2027-01-25', '2027-01-31', 'bihar');
    expect(r.total).toBe(7);
    expect(r.working).toBe(5);
  });
  it('zero and reversed ranges', () => {
    expect(workingDays(H, '2027-02-10', '2027-02-09', null).total).toBe(0);
    expect(workingDays(H, '2027-02-10', '2027-02-10', null).total).toBe(1);
  });
  it('date helpers stay correct across a leap year', () => {
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(daysBetween('2027-01-01', '2027-12-31')).toBe(364);
  });
});

describe('sourced data', () => {
  it('includes Christmas 2026 as national and provisional flag is true', () => {
    const b = bankData();
    expect(b.holidays.some((h) => h.date === '2026-12-25' && h.kind === 'national')).toBe(true);
    expect(b.provisional).toBe(true);
  });
  it('a regional entry is mapped to a state only when the official RBI file lists that state', () => {
    const b = bankData();
    const official = new Set(rbiStates().map((r) => r.slug));
    const mapped = b.holidays.filter((h) => h.kind === 'regional' && h.states.length > 0);
    expect(mapped.length).toBeGreaterThan(0);
    expect(mapped.every((h) => h.states.length === 1 && official.has(h.states[0]))).toBe(true);
  });
  it('states with an official list never say "check your branch", other states still do', () => {
    const b = bankData();
    const date = '2027-03-10'; // Eid: unmapped in the generic list, official for UP
    const up = statusOn(b.holidays, date, 'uttar-pradesh');
    expect(up.code).toBe('closed-state');
    expect(statusOn(b.holidays, date, 'kerala').code).toBe('check-branch');
  });
});
