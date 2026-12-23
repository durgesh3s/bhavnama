import { describe, it, expect } from 'vitest';
import { normalizeQuery } from '../../src/seo/normalize';

describe('normalizeQuery', () => {
  it('unifies rate/price/bhav/daam and drops today words', () => {
    expect(normalizeQuery('Gold Rate Today')).toBe(normalizeQuery('gold price'));
    expect(normalizeQuery('sone ka bhav aaj')).toBe(normalizeQuery('gold rate'));
    expect(normalizeQuery('chandi ka daam')).toBe(normalizeQuery('silver price today'));
  });
  it('ignores word order and filler words', () => {
    expect(normalizeQuery('petrol price in Lucknow')).toBe(normalizeQuery('lucknow petrol rate'));
  });
  it('keeps different intents apart', () => {
    expect(normalizeQuery('petrol price in lucknow')).not.toBe(normalizeQuery('diesel price in lucknow'));
    expect(normalizeQuery('gold rate')).not.toBe(normalizeQuery('silver rate'));
    expect(normalizeQuery('tola to gram')).not.toBe(normalizeQuery('gold rate'));
  });
  it('handles Hindi forms', () => {
    expect(normalizeQuery('आज सोने का भाव')).toBe(normalizeQuery('gold rate'));
    expect(normalizeQuery('चांदी का भाव')).toBe(normalizeQuery('silver price'));
  });
  it('returns empty for pure stop words', () => { expect(normalizeQuery('today live')).toBe(''); });
});
