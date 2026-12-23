import { describe, it, expect } from 'vitest';
import { analyse, parseCsv } from '../../scripts/gsc-cannibalization';
import { normalizeQuery } from '../../src/seo/normalize';

describe('gsc cannibalization', () => {
  it('parses quoted csv', () => { expect(parseCsv('a,b\n"x,y",2\n')).toEqual([['a', 'b'], ['x,y', '2']]); });
  it('flags a query with two pages and names the owner', () => {
    const csv = 'Query,Page,Clicks,Impressions\ngold rate today,https://x.test/gold-rate/,5,100\ngold rate today,https://x.test/silver-rate/,0,40\nsilver rate,https://x.test/silver-rate/,2,30\n';
    const owners = new Map([[`en|${normalizeQuery('gold rate')}`, '/gold-rate/']]);
    const r = analyse(csv, 'https://x.test', owners);
    expect(r).toHaveLength(1);
    expect(r[0].owner).toBe('/gold-rate/');
    expect(r[0].fix).toContain('/silver-rate/');
  });
});
