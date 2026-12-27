const { test, expect, PAGES, SLUG, overflow } = require('./helpers');

for (const url of PAGES) {
  test(`halaman ${url.split('?')[0]} tanpa error & tanpa geser samping`, async ({ page }) => {
    await page.goto('/' + url);
    await page.waitForTimeout(700);
    expect(await page.title()).toContain('dekil.io');
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    expect(page.errors).toEqual([]);
    expect(page.bad).toEqual([]);
  });
}

test('judul berita sama dengan halaman artikel yang dibuka', async ({ page }) => {
  await page.goto('/index.html');
  const links = page.locator('h3 a[href^="artikel.html"]');
  const n = Math.min(5, await links.count());
  for (let i = 0; i < n; i++) {
    const a = links.nth(i);
    const title = (await a.innerText()).replace(/\s+/g, ' ').trim();
    const href = await a.getAttribute('href');
    await page.goto('/' + href);
    await expect(page.locator('#articleTitle')).toHaveText(title);
    await page.goto('/index.html');
  }
});

test('alamat artikel tak dikenal mengarah ke 404', async ({ page }) => {
  await page.goto('/artikel.html?s=tidak-ada-di-mana-mana');
  await expect(page).toHaveURL(/404\.html/);
});

test('alamat lama ?id= dialihkan ke ?s=', async ({ page }) => {
  await page.goto('/artikel.html?id=3');
  await expect(page).toHaveURL(/artikel\.html\?s=review-tablet/);
});

test('SEO artikel: canonical, Open Graph, JSON-LD', async ({ page }) => {
  await page.goto('/artikel.html?s=' + SLUG);
  expect(await page.locator('link[rel=canonical]').getAttribute('href')).toBe('https://dekil.io/artikel.html?s=' + SLUG);
  expect(await page.locator('meta[property="og:title"]').getAttribute('content')).toContain('Destinasi Dingin');
  const ld = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
  expect(ld['@type']).toBe('NewsArticle');
});

test('simpan artikel → muncul di Tersimpan & riwayat tercatat', async ({ page }) => {
  await page.goto('/artikel.html?s=' + SLUG);
  await page.click('#bmBtn');
  await expect(page.locator('#bmBtn')).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/tersimpan.html');
  await expect(page.locator('.sv-item')).toHaveCount(1);
  await page.click('#tab-riwayat');
  await expect(page.locator('.sv-item')).toHaveCount(1);
  await page.click('#tab-artikel');
  await page.click('.sv-del');
  await expect(page.locator('.sv-item')).toHaveCount(0);
  await page.click('#toastAction');               // urungkan
  await expect(page.locator('.sv-item')).toHaveCount(1);
});

test('tampilan baca tersimpan setelah muat ulang', async ({ page }) => {
  await page.goto('/artikel.html?s=' + SLUG);
  await page.click('#rdToggle');
  await page.click('[data-k="sepia"][data-v="true"]');
  await expect(page.locator('body')).toHaveClass(/rd-sepia/);
  await page.reload();
  await expect(page.locator('body')).toHaveClass(/rd-sepia/);
});

test('kartu kutipan bisa diunduh', async ({ page }) => {
  await page.goto('/artikel.html?s=' + SLUG);
  await page.locator('.article-body p').first().hover();
  await page.locator('.qc-btn').first().click({ force: true });
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#qcSave')]);
  expect(dl.suggestedFilename()).toMatch(/^kartu-.*\.png$/);
});

test('menu samping mengunci fokus dan menutup dengan Esc', async ({ page }) => {
  await page.goto('/index.html');
  await page.click('#burgerBtn');
  expect(await page.evaluate(() => document.querySelector('main').inert)).toBe(true);
  await page.keyboard.press('Escape');
  expect(await page.evaluate(() => document.querySelector('main').inert)).toBe(false);
});
