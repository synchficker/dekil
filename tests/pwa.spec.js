const { test: base, expect } = require('@playwright/test');
const test = base.extend({});
test.use({ serviceWorkers: 'allow' });

test('service worker aktif & halaman tetap terbuka saat luring', async ({ page, context, browserName }, info) => {
  test.skip(info.project.name !== 'desktop', 'cukup satu viewport');
  await page.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());
  await page.goto('/artikel.html?s=7-destinasi-dingin-di-indonesia-untuk-liburan-akhir-tahun');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  expect(await page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  await page.goto('/artikel.html?s=klasemen-sementara-liga-inggris-persaingan-empat-besar-makin-ketat');
  await expect(page.locator('#articleTitle')).toContainText('Klasemen');
  await page.goto('/halaman-yang-belum-pernah-dibuka.html');
  await expect(page).toHaveTitle(/luring/i);
  await context.setOffline(false);
});

test('manifest memuat ikon dan pintasan', async ({ request }) => {
  const m = await (await request.get('/manifest.webmanifest')).json();
  expect(m.icons.length).toBeGreaterThanOrEqual(3);
  for (const i of m.icons) expect((await request.get('/' + i.src)).status()).toBe(200);
  expect(m.shortcuts.map((s) => s.name)).toContain('Tersimpan');
});
