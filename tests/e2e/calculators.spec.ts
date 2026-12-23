import { test, expect } from '@playwright/test';
import fs from 'node:fs';

const rows: { url: string; type: string; lang: string }[] = JSON.parse(fs.readFileSync('docs/page-index.json', 'utf8'));
const calcs = rows.filter((r) => r.type.startsWith('calc-') && r.lang === 'en');

for (const c of calcs) {
  test(`calculator ${c.url} survives odd input`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(c.url);
    await page.locator('.calc').scrollIntoViewIfNeeded();
    const inputs = page.locator('.calc input[inputmode="decimal"]');
    const n = await inputs.count();
    for (const val of ['10', '0', '', '99999999999999', '-5', 'abc']) {
      for (let i = 0; i < n; i++) await inputs.nth(i).fill(val);
      const text = await page.locator('.calc').innerText();
      expect(text, `value "${val}"`).not.toMatch(/NaN|Infinity|undefined/);
    }
    expect(errors).toEqual([]);
  });
}
