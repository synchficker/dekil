const { test, expect } = require('./helpers');
const { muatRepo, pasang } = require('./fake-github');

/* Masuk ke Panel Admin dengan GitHub palsu sebagai pengguna tertentu. */
async function masukSebagai(page, repo, login, { ingat = false, token } = {}) {
  await pasang(page, repo);
  await page.goto('/admin/');
  await page.fill('#fPemilik', 'o'); await page.fill('#fRepo', 'r'); await page.fill('#fCabang', 'main'); await page.fill('#fToken', token || 'tok-' + login);
  if (ingat) await page.check('#fIngat');
  await page.click('#fMasuk button[type=submit]');
}
module.exports = { test, expect, muatRepo, masukSebagai };
