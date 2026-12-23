import { describe, it, expect } from 'vitest';
import { workingDays } from '../../src/sections/holidays/logic';

const hs: any[] = [
  { date: '2027-01-09', name: 'Regional A', name_hi: null, kind: 'regional', states: ['bihar'] },
  { date: '2027-01-10', name: 'Regional B', name_hi: null, kind: 'regional', states: ['bihar'] },
  { date: '2027-01-14', name: 'Kerala only', name_hi: null, kind: 'regional', states: ['kerala'] },
  { date: '2027-01-26', name: 'Republic Day', name_hi: null, kind: 'national', states: ['all'] },
];
describe('workingDays regression', () => {
  it('counts distinct dates, never negative', () => {
    const r = workingDays(hs, '2027-01-09', '2027-01-10', 'bihar');
    expect(r.closed).toBe(2);
    expect(r.working).toBe(0);
  });
  it('all-India view ignores regional-only holidays', () => {
    const r = workingDays(hs, '2027-01-14', '2027-01-14', null);
    expect(r.closed).toBe(0);
    expect(r.working).toBe(1);
  });
  it('national holiday closes every state once', () => {
    expect(workingDays(hs, '2027-01-26', '2027-01-26', 'kerala').closed).toBe(1);
  });
});
