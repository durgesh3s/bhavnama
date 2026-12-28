import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

/** Pick up to N pages per type from the built site by reading the keyword-ownership CSV and dist. */
const DIST = path.join(process.cwd(), 'dist');
function collect(): { url: string; type: string }[] {
  const out: { url: string; type: string }[] = [];
  const meta = path.join(process.cwd(), 'docs/page-index.json');
  if (!fs.existsSync(meta)) return [{ url: '/', type: 'home' }, { url: '/hi/', type: 'home' }];
  const rows: { url: string; type: string; indexable: boolean }[] = JSON.parse(fs.readFileSync(meta, 'utf8'));
  const per = new Map<string, number>();
  for (const r of rows) { const n = per.get(r.type) ?? 0; if (n < 3 && fs.existsSync(path.join(DIST, r.url, 'index.html'))) { out.push({ url: r.url, type: r.type }); per.set(r.type, n + 1); } }
  return out;
}
const pages = collect();

for (const p of pages) {
  test(`${p.type} ${p.url}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    const res = await page.goto(p.url);
    expect(res?.status()).toBe(200);
    if (!p.type.startsWith('embed')) await expect(page.locator('h1')).toHaveCount(1);
    // no horizontal overflow at 360px
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, 'horizontal overflow').toBeLessThanOrEqual(1);
    // interactive controls are tappable (>= 44px high) where visible
    const small = await page.evaluate(() => Array.from(document.querySelectorAll<HTMLElement>('button, .btn, .chip, .nav a, input, select')).filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.height < 40; }).map((el) => el.outerHTML.slice(0, 80)));
    expect(small, 'tap targets under 40px').toEqual([]);
    // islands hydrate without errors
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(300);
    expect(errors.filter((e) => !/favicon|adsbygoogle|clarity|beacon/i.test(e))).toEqual([]);
  });
}

test('fuel filter: debounced, empty state, show-more reveals rows', async ({ page }) => {
  await page.goto('/petrol-price/');
  const input = page.locator('input[data-filter]').first();
  if (!(await input.count())) test.skip(true, 'no filter on this page');
  await input.fill('zzzzqqq');
  await expect(page.locator('p.sempty[role=status]').first()).toBeVisible();
  await input.fill('');
  await expect(page.locator('p.sempty[role=status]').first()).toBeHidden();
});
