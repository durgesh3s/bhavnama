import { test, expect } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';

/** File tools (all in-browser), weather, scheme checker, best mandi, IPO reminder, tourist. External APIs are mocked. */
async function makeImage(page: any, w: number, h: number, type: string): Promise<{ name: string; mimeType: string; buffer: Buffer }> {
  const b64: string = await page.evaluate(([w, h, type]: [number, number, string]) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d')!;
    for (let i = 0; i < 400; i++) { x.fillStyle = `hsl(${(i * 37) % 360},70%,50%)`; x.fillRect((i * 13) % w, (i * 29) % h, 40, 40); }
    return c.toDataURL(type, 0.95).split(',')[1];
  }, [w, h, type] as [number, number, string]);
  return { name: `t.${type === 'image/png' ? 'png' : 'jpg'}`, mimeType: type, buffer: Buffer.from(b64, 'base64') };
}
async function makePdf(pages: number): Promise<Buffer> {
  const d = await PDFDocument.create(); for (let i = 0; i < pages; i++) d.addPage([300, 300]);
  return Buffer.from(await d.save());
}
async function download(page: any, sel: string) {
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click(sel)]);
  const path = await dl.path(); return { name: dl.suggestedFilename(), buf: (await import('node:fs')).readFileSync(path!) };
}

test.describe('file tools', () => {
  test('image compressor shrinks a photo', async ({ page }) => {
    await page.goto('/image-compressor/');
    const img = await makeImage(page, 1200, 900, 'image/jpeg'); // high-quality JPEG source, so a lower quality must be smaller
    await page.setInputFiles('#t-file', img);
    await expect(page.locator('#t-list li')).toHaveCount(1);
    await page.fill('#t-q', '40'); await page.locator('#t-q').dispatchEvent('input');
    await page.click('#t-go');
    await expect(page.locator('#t-out a')).toHaveCount(1);
    const d = await download(page, '#t-out a');
    expect(d.name).toMatch(/compressed\.jpg$/); expect(d.buf.length).toBeLessThan(img.buffer.length);
    expect(d.buf[0]).toBe(0xff); expect(d.buf[1]).toBe(0xd8);
  });

  test('image resizer gives exact pixels', async ({ page }) => {
    await page.goto('/image-resizer/');
    await page.setInputFiles('#t-file', await makeImage(page, 800, 600, 'image/jpeg'));
    await page.uncheck('#t-lock'); await page.fill('#t-w', '200'); await page.fill('#t-h', '230');
    await page.click('#t-go');
    const d = await download(page, '#t-out a');
    const dims = await page.evaluate(async (b64: string) => { const i = await createImageBitmap(await (await fetch('data:image/jpeg;base64,' + b64)).blob()); return [i.width, i.height]; }, d.buf.toString('base64'));
    expect(dims).toEqual([200, 230]);
  });

  test('image converter makes a PNG from a JPG', async ({ page }) => {
    await page.goto('/image-converter/');
    await page.setInputFiles('#t-file', await makeImage(page, 300, 200, 'image/jpeg'));
    await page.selectOption('#t-fmt', 'png'); await page.click('#t-go');
    const d = await download(page, '#t-out a');
    expect(d.name).toMatch(/\.png$/); expect(d.buf.subarray(1, 4).toString()).toBe('PNG');
  });

  test('merge, split and photos-to-PDF', async ({ page }) => {
    await page.goto('/merge-pdf/');
    await page.setInputFiles('#t-file', [{ name: 'a.pdf', mimeType: 'application/pdf', buffer: await makePdf(2) }, { name: 'b.pdf', mimeType: 'application/pdf', buffer: await makePdf(3) }]);
    await page.click('#t-go');
    const m = await download(page, '#t-out a');
    expect((await PDFDocument.load(m.buf)).getPageCount()).toBe(5);

    await page.goto('/split-pdf/');
    await page.setInputFiles('#t-file', { name: 'x.pdf', mimeType: 'application/pdf', buffer: m.buf });
    await expect(page.locator('#t-pages')).toContainText('5');
    await page.selectOption('#t-mode', 'range'); await page.fill('#t-range', '2-4');
    await page.click('#t-go');
    const s = await download(page, '#t-out a');
    expect((await PDFDocument.load(s.buf)).getPageCount()).toBe(3);

    await page.goto('/jpg-to-pdf/');
    await page.setInputFiles('#t-file', [await makeImage(page, 300, 200, 'image/jpeg'), await makeImage(page, 200, 300, 'image/png')]);
    await page.click('#t-go');
    const p = await download(page, '#t-out a');
    expect((await PDFDocument.load(p.buf)).getPageCount()).toBe(2);
  });

  test('CSV to Excel and back keeps the values, including Hindi', async ({ page }) => {
    await page.goto('/csv-to-excel/');
    const csv = 'नाम;शहर;रकम\nराम;"लखनऊ, UP";1200\nश्याम;Delhi;007\n';
    await page.setInputFiles('#t-file', { name: 'a.csv', mimeType: 'text/csv', buffer: Buffer.from(csv, 'utf8') });
    await expect(page.locator('#t-prev table')).toBeVisible();
    await page.click('#t-go');
    const x = await download(page, '#t-out a');
    expect(x.name).toMatch(/\.xlsx$/); expect(x.buf.subarray(0, 2).toString()).toBe('PK');

    await page.goto('/excel-to-csv/');
    await page.setInputFiles('#t-file', { name: 'a.xlsx', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', buffer: x.buf });
    await expect(page.locator('#t-prev table')).toBeVisible();
    await page.selectOption('#t-sep', 'comma'); await page.click('#t-go');
    const c = await download(page, '#t-out a');
    const text = c.buf.toString('utf8').replace(/^\uFEFF/, '');
    expect(text).toContain('नाम,शहर,रकम'); expect(text).toContain('"लखनऊ, UP"'); expect(text).toContain('007');
  });
});

test.describe('weather, schemes, mandi, ipo, tourist', () => {
  test('weather shows a 7-day forecast and sets a rain alert', async ({ page }) => {
    await page.route('https://api.open-meteo.com/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
      current: { temperature_2m: 18, apparent_temperature: 17, weather_code: 3, relative_humidity_2m: 60, wind_speed_10m: 5 },
      daily: { time: ['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03', '2027-01-04', '2027-01-05'], weather_code: [3, 61, 61, 0, 0, 1, 2], temperature_2m_max: [20, 19, 18, 21, 22, 22, 21], temperature_2m_min: [8, 9, 9, 8, 7, 7, 8], precipitation_probability_max: [10, 80, 70, 5, 0, 0, 10] } }) }));
    let posted: any = null;
    await page.route('**/api/alert', async (r) => { posted = JSON.parse(r.request().postData() || '{}'); await r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{"ok":true,"code":"abc123"}' }); });
    await page.goto('/weather/');
    await page.fill('#wx-input', 'Lucknow'); await page.locator('#wx-form button[type=submit]').click();
    await expect(page.locator('#wx-city')).toContainText('Lucknow');
    await expect(page.locator('.wx-tbl tbody tr')).toHaveCount(7);
    await page.evaluate(() => { window.open = () => null; });
    await page.click('#wx-alert');
    await expect.poll(() => posted?.kind).toBe('rain');
    expect(posted.lat).toBeGreaterThan(20);
  });

  test('scheme checker explains yes and no', async ({ page }) => {
    await page.goto('/scheme-eligibility-checker/');
    await page.fill('#sc-age', '30'); await page.selectOption('#sc-gender', 'male'); await page.selectOption('#sc-job', 'business'); await page.selectOption('#sc-tax', 'no');
    await page.click('#sc-form button[type=submit]');
    await expect(page.locator('#sc-out')).toContainText('Mudra');
    await expect(page.locator('#sc-out')).toContainText('Ujjwala');
    await page.fill('#sc-age', '50'); await page.selectOption('#sc-job', 'salaried'); await page.click('#sc-form button[type=submit]');
    await expect(page.locator('#sc-out')).toContainText('maximum age');
  });

  test('best mandi table follows crop choice', async ({ page }) => {
    await page.goto('/best-mandi-price/');
    await expect(page.locator('#bm-out table tbody tr').first()).toBeVisible();
    const before = await page.locator('#bm-out table tbody tr').first().innerText();
    await page.selectOption('#bm-crop', { index: 3 });
    await expect(page.locator('#bm-out table tbody tr').first()).not.toHaveText(before);
  });

  test('IPO reminder posts an ipo alert and offers a calendar file', async ({ page }) => {
    let posted: any = null;
    await page.route('**/api/alert', async (r) => { posted = JSON.parse(r.request().postData() || '{}'); await r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{"ok":true,"code":"abc123"}' }); });
    await page.goto('/ipo-reminder/');
    const li = page.locator('#ir-list li').first();
    if (await li.count() === 0) test.skip(true, 'no upcoming IPO dates in the data');
    await expect(li.locator('a[download]')).toHaveCount(1);
    await page.evaluate(() => { window.open = () => null; });
    await li.locator('button').click();
    await expect.poll(() => posted?.kind).toBe('ipo');
  });

  test('tourist list filters by month', async ({ page }) => {
    await page.goto('/places-to-visit-this-month/');
    await page.route('https://api.open-meteo.com/**', (r) => r.abort());
    await page.selectOption('#tr-month', '7');
    await expect(page.locator('#tr-list li').first()).toBeVisible();
  });
});
