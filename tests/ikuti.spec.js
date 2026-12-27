const { test, expect, SLUG } = require('./helpers');

test('ikuti kanal → lonceng berbadge → buka notifikasi → baca', async ({ page }) => {
  await page.goto('/kanal.html?ch=dekilNews');
  await page.click('#chFollow');
  await expect(page.locator('.nt-badge')).toBeVisible();
  await page.click('#notifBtn');
  await expect(page.locator('#notifPanel')).toBeVisible();
  const n = await page.locator('.nt-item').count();
  expect(n).toBeGreaterThan(0);
  await page.locator('.nt-item').first().click();
  await expect(page).toHaveURL(/artikel\.html/);
  await page.goto('/index.html');
  const label = await page.locator('#notifBtn').getAttribute('aria-label');
  expect(label).toContain(`${n - 1} belum dibaca`);
});

test('notifikasi: Esc menutup & fokus kembali, hapus semua bisa diurungkan', async ({ page }) => {
  await page.goto('/kanal.html?ch=dekilNews');
  await page.click('#chFollow');
  await page.click('#notifBtn');
  await page.keyboard.press('Escape');
  await expect(page.locator('#notifPanel')).toBeHidden();
  expect(await page.evaluate(() => document.activeElement.id)).toBe('notifBtn');
  await page.click('#notifBtn');
  const n = await page.locator('.nt-item').count();
  await page.click('#ntClear');
  await expect(page.locator('.nt-item')).toHaveCount(0);
  await page.click('#toastAction');
  await expect(page.locator('.nt-item')).toHaveCount(n);
});

test('tombol Ikuti di artikel tersimpan & sinkron', async ({ page }) => {
  await page.goto('/artikel.html?s=' + SLUG);
  await page.click('#followBtn');
  await expect(page.locator('#followBtn')).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => window.DEKIL_FOLLOW.all().penulis.length)).toBe(1);
  await page.reload();
  await expect(page.locator('#followBtn')).toHaveAttribute('aria-pressed', 'true');
  await page.click('#followChannel');
  expect(await page.evaluate(() => window.DEKIL_FOLLOW.all().kanal)).toEqual(['dekilTravel']);
});

test('beranda "Untuk Kamu": ajakan awal, lalu rekomendasi beralasan', async ({ page }) => {
  await page.goto('/index.html');
  await expect(page.locator('.uk-hint')).toBeVisible();
  await page.evaluate(() => localStorage.setItem('clone_follow_dekilFinance', '1'));
  await page.reload();
  await expect(page.locator('.uk-card').first()).toBeVisible();
  await expect(page.locator('.uk-why').first()).toContainText('mengikuti dekilFinance');
  const href = await page.locator('.uk-card').first().getAttribute('href');
  const title = (await page.locator('.uk-card .lm-t').first().innerText()).trim();
  await page.goto('/' + href);
  await expect(page.locator('#articleTitle')).toHaveText(title);
});

test('berhenti mengikuti membersihkan rekomendasi dari kanal itu', async ({ page }) => {
  await page.goto('/index.html');
  await page.evaluate(() => localStorage.setItem('clone_follow_dekilFinance', '1'));
  await page.reload();
  await expect(page.locator('.uk-card').first()).toBeVisible();
  await page.evaluate(() => localStorage.removeItem('clone_follow_dekilFinance'));
  await expect(page.locator('.uk-hint')).toBeVisible();
});
