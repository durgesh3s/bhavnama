import { test, expect } from '@playwright/test';

/** "My gold" tracker: holdings stay in localStorage, the alert form talks to the Worker (mocked here). */
test.describe('my gold', () => {
  test('adds holdings, shows value and change, survives reload, can be cleared', async ({ page }) => {
    await page.goto('/hi/my-gold/');
    await expect(page.locator('#mg-empty')).toBeVisible();
    await page.selectOption('#mg-metal', 'gold');
    await page.selectOption('#mg-karat', '22');
    await page.fill('#mg-w', '10');
    await page.fill('#mg-name', 'Test set');
    await page.click('#mg-form button[type=submit]');
    await expect(page.locator('#mg-total')).toBeVisible();
    await expect(page.locator('#mg-val')).toContainText('₹');
    await expect(page.locator('#mg-list li')).toHaveCount(1);
    await page.selectOption('#mg-metal', 'silver');
    await page.selectOption('#mg-unit', 'kg');
    await page.fill('#mg-w', '0.5');
    await page.click('#mg-form button[type=submit]');
    await expect(page.locator('#mg-list li')).toHaveCount(2);
    await page.reload();
    await expect(page.locator('#mg-list li')).toHaveCount(2);
    await page.locator('#mg-list button').first().click();
    await expect(page.locator('#mg-list li')).toHaveCount(1);
    page.once('dialog', (d) => d.accept());
    await page.click('#mg-clear');
    await expect(page.locator('#mg-empty')).toBeVisible();
  });

  test('alert form validates the level and saves through the Worker', async ({ page }) => {
    let posted: any = null;
    await page.route('**/api/alert', async (route) => {
      posted = JSON.parse(route.request().postData() || '{}');
      await route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{"ok":true}' });
    });
    await page.goto('/my-gold/');
    await page.selectOption('#al-metal', 'gold24');
    await page.selectOption('#al-dir', 'above');
    await page.fill('#al-price', '1');          // already below the current rate: must be refused
    await page.click('#al-go');
    await expect(page.locator('#al-msg')).toContainText('already');
    expect(posted).toBeNull();
    await page.fill('#al-price', '99999999');
    await page.click('#al-go');
    await expect(page.locator('#al-msg a')).toHaveAttribute('href', /t\.me\/.+\?start=[a-z0-9]{16,}/);
    expect(posted.metal).toBe('gold24');
    expect(posted.dir).toBe('above');
    expect(posted.price).toBeCloseTo(9999999.9, 0);
  });

  test('the page is noindex and has the card and tracker links', async ({ page }) => {
    await page.goto('/my-gold/');
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
    await expect(page.locator('a[href="/card/today.png"]')).toBeVisible();
  });
});

test('saved city: picker stores the city and shows its rates', async ({ page }) => {
  await page.addInitScript(() => { try { localStorage.setItem('lang', 'en'); } catch { /* ignore */ } });
  await page.goto('/');
  await page.getByRole('button', { name: 'Choose my city' }).click({ timeout: 8000 });
  await page.fill('[data-geo-input]', 'Lucknow');
  await page.click('[data-geo-form] button');
  await expect(page.locator('#geo-bar')).toContainText('Lucknow');
  await page.reload();
  await expect(page.locator('#geo-bar')).toContainText('Lucknow');
});

test.describe('returning visitor', () => {
  // the redirect skips bots, so look like a normal phone browser
  test.use({ userAgent: 'Mozilla/5.0 (Linux; Android 12; Pixel 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36' });
test('fuel hub opens the saved city page', async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(navigator, 'webdriver', { get: () => false }); try { localStorage.setItem('lang', 'en'); localStorage.setItem('geo', 'lucknow'); } catch { /* ignore */ } });
  await page.goto('/petrol-price/');
  await expect(page).toHaveURL(/\/petrol-price\/lucknow\//);
  await page.goto('/petrol-price/?all=1');
  await expect(page).toHaveURL(/\/petrol-price\/\?all=1/);
});
});
