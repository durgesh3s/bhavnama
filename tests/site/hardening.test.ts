import { describe, it, expect, beforeEach } from 'vitest';
import fs from 'node:fs';
// @ts-expect-error plain JS Pages Function
import { limited, _resetLimiter, onRequestPost } from '../../pages-functions/api/visit.js';

const req = (ip: string) => new Request('https://bhavnama.in/api/visit', { method: 'POST', headers: { 'cf-connecting-ip': ip } });

describe('/api/visit rate limit', () => {
  beforeEach(() => _resetLimiter());
  it('allows 5 per minute per visitor, then limits', async () => {
    const r = [];
    for (let i = 0; i < 7; i++) r.push(await limited(req('1.2.3.4'), 1000));
    expect(r).toEqual([false, false, false, false, false, true, true]);
  });
  it('keeps visitors separate and resets after the window', async () => {
    for (let i = 0; i < 6; i++) await limited(req('1.1.1.1'), 1000);
    expect(await limited(req('2.2.2.2'), 1000)).toBe(false);
    expect(await limited(req('1.1.1.1'), 1000 + 61_000)).toBe(false);
  });
  it('answers 429 once limited, and 204 when secrets are missing', async () => {
    expect((await onRequestPost({ request: req('9.9.9.9'), env: {} })).status).toBe(204);
    const env = { TG_BOT_TOKEN: 'x', TG_CHAT_ID: 'y' };
    let last = 0;
    for (let i = 0; i < 7; i++) last = (await onRequestPost({ request: req('8.8.8.8'), env })).status;
    expect(last).toBe(429);
  });
});

describe('static headers', () => {
  const h = fs.readFileSync('public/_headers', 'utf8');
  it('sets COOP, Permissions-Policy and caching rules', () => {
    expect(h).toMatch(/Cross-Origin-Opener-Policy:/);
    expect(h).toMatch(/Permissions-Policy:/);
    expect(h).toMatch(/\/_astro\/\*\n\s+Cache-Control: public, max-age=31536000, immutable/);
  });
});

describe('client script', () => {
  const s = fs.readFileSync('src/scripts/site.ts', 'utf8');
  it('debounces filters and shows a no-results state', () => {
    expect(s).toMatch(/debounce\(apply, 150\)/);
    expect(s).toMatch(/No results/);
  });
});
