const { test, expect, muatRepo, masukSebagai } = require('./helpers-admin');
test.beforeEach(({}, info) => test.skip(info.project.name !== 'desktop', 'alur panel diuji di desktop'));

const menu = (page) => page.evaluate(() => [...document.querySelectorAll('.samping a.menu')].map((a) => a.textContent));

test('akun tak terdaftar / nonaktif / token salah ditolak', async ({ page }) => {
  const repo = muatRepo();
  await masukSebagai(page, repo, 'asing');
  await expect(page.locator('#err')).toContainText('belum terdaftar');
  await page.fill('#fToken', 'tok-lama'); await page.click('#fMasuk button[type=submit]');
  await expect(page.locator('#err')).toContainText('belum terdaftar');
  await page.fill('#fToken', 'salah'); await page.click('#fMasuk button[type=submit]');
  await expect(page.locator('#err')).toContainText('Token ditolak');
});

test('token tidak disimpan permanen kecuali diminta', async ({ page }) => {
  await masukSebagai(muatRepo && page, muatRepo(), 'adm');
  await expect(page.locator('#peranSaya')).toHaveText('Administrator');
  const [ls, ss] = await page.evaluate(() => [localStorage.getItem('dekil_admin_token_v1'), sessionStorage.getItem('dekil_admin_token_v1')]);
  expect(ls).toBeNull(); expect(ss).toBe('tok-adm');
});

test('menu dibatasi sesuai peran', async ({ page }) => {
  const adm = await (async () => { await masukSebagai(page, muatRepo(), 'adm'); await page.waitForSelector('#peranSaya'); return menu(page); })();
  expect(adm).toEqual(['Dasbor', 'Artikel', 'Kiriman Pembaca', 'Kanal', 'Penulis', 'Pengguna & Peran', 'Pengaturan', 'Riwayat']);
  await page.click('#bKeluar');
  await masukSebagai(page, muatRepo(), 'rani'); await page.waitForSelector('#peranSaya');
  expect(await menu(page)).toEqual(['Dasbor', 'Artikel']);
  await page.click('#bKeluar');
  await masukSebagai(page, muatRepo(), 'mod'); await page.waitForSelector('#peranSaya');
  expect(await menu(page)).toEqual(['Dasbor', 'Artikel', 'Kiriman Pembaca']);
  await expect(page.locator('#aBaru')).toHaveCount(0);
});

test('administrator menerbitkan langsung ke cabang utama', async ({ page }) => {
  const repo = muatRepo();
  await masukSebagai(page, repo, 'adm'); await page.waitForSelector('#peranSaya');
  await page.goto('/admin/#/artikel/baru');
  await page.fill('#eJudul', 'Pemerintah Umumkan Program Baru untuk Pelajar'); await page.fill('#eRingkasan', 'Ringkasan singkat program.');
  await page.selectOption('#eStatus', 'terbit'); await page.fill('#eTag', 'pendidikan, program');
  await page.fill('#eIsi', 'Paragraf pertama berita.\n\n## Subjudul\n\nParagraf kedua berita.');
  await page.click('#bSimpanArtikel');
  await expect(page.locator('.toast')).toContainText('Artikel tersimpan');
  const f = repo.branches.main.get('data/artikel/pemerintah-umumkan-program-baru-untuk-pelajar.json');
  expect(f).toBeTruthy();
  const o = JSON.parse(f.text);
  expect(o.status).toBe('terbit'); expect(o.isi.map((b) => b.t)).toEqual(['p', 'h2', 'p']); expect(o.id).toBe(48);
  expect(repo.commits.at(-1).pesan).toContain('(oleh @adm)'); expect(repo.prs).toHaveLength(0);
});

test('reporter: hanya draf/ditinjau, disimpan di cabang sendiri + pull request, tidak menyentuh main', async ({ page }) => {
  const repo = muatRepo();
  await masukSebagai(page, repo, 'rani'); await page.waitForSelector('#peranSaya');
  await page.goto('/admin/#/artikel/baru');
  expect(await page.$$eval('#eStatus option', (o) => o.map((x) => x.value))).toEqual(['draf', 'ditinjau']);
  expect(await page.$$eval('#eJenis option', (o) => o.map((x) => x.value))).toEqual(['berita', 'video', 'foto']);
  await expect(page.locator('#ePenulis')).toHaveAttribute('readonly', '');
  await page.fill('#eJudul', 'Laporan Lapangan dari Pasar Induk Pagi Ini'); await page.fill('#eRingkasan', 'Kondisi pasar.');
  await page.selectOption('#eStatus', 'ditinjau'); await page.fill('#eIsi', 'Isi laporan reporter.');
  await page.click('#bSimpanArtikel');
  await expect(page.locator('.toast')).toContainText('pull request');
  const path = 'data/artikel/laporan-lapangan-dari-pasar-induk-pagi-ini.json';
  expect(repo.branches.main.get(path)).toBeUndefined();
  expect(JSON.parse(repo.branches['kontribusi/rani'].get(path).text).penulis).toBe('Rani Reporter');
  expect(repo.prs).toEqual([expect.objectContaining({ head: 'kontribusi/rani', login: 'rani' })]);
  // daftar hanya menampilkan naskah miliknya
  await page.goto('/admin/#/artikel');
  await expect(page.locator('tbody tr')).toHaveCount(1);
});

test('reporter tidak bisa membuka artikel terbit milik redaksi lewat alamat langsung', async ({ page }) => {
  await masukSebagai(page, muatRepo(), 'rani'); await page.waitForSelector('#peranSaya');
  await page.goto('/admin/#/artikel/edit:libur-nataru-di-depan-mata-panduan-lengkap-perjalanan-aman');
  await expect(page.locator('main')).toContainText('tidak ditemukan');
});

test('guard UI: pelanggaran hak akses ditolak sebelum ke GitHub (redaktur di luar kanal)', async ({ page }) => {
  const repo = muatRepo();
  await masukSebagai(page, repo, 'dedi'); await page.waitForSelector('#peranSaya');
  await page.goto('/admin/#/artikel/baru');
  expect(await page.$$eval('#eKanal option', (o) => o.map((x) => x.value))).toEqual(['dekilFinance']);
  await page.goto('/admin/#/artikel');
  await expect(page.locator('tbody tr').first()).toBeVisible();
  const kanal = await page.$$eval('tbody tr td:nth-child(3)', (c) => [...new Set(c.map((x) => x.textContent))]);
  expect(kanal).toEqual(['dekilFinance']);
});

test('pengguna: tambah akun, dan administrator terakhir tidak bisa dinonaktifkan', async ({ page }) => {
  const repo = muatRepo();
  await masukSebagai(page, repo, 'adm'); await page.waitForSelector('#peranSaya');
  await page.goto('/admin/#/pengguna');
  await page.click('#bTambahUser');
  await page.fill('#uNama', 'Budi Baru'); await page.fill('#uGh', 'budi-baru'); await page.selectOption('#uPeran', 'reporter');
  await page.click('dialog button:has-text("Simpan")');
  await expect(page.locator('.toast')).toContainText('Pengguna disimpan');
  expect(JSON.parse(repo.branches.main.get('data/pengguna.json').text).map((u) => u.github)).toContain('budi-baru');
  // coba nonaktifkan satu-satunya administrator
  await page.click('tr:has-text("@adm") button:has-text("Edit")');
  await page.uncheck('#uAktif'); await page.click('dialog button:has-text("Simpan")');
  await expect(page.locator('dialog [role=alert]')).toContainText('administrator terakhir');
  expect(JSON.parse(repo.branches.main.get('data/pengguna.json').text).find((u) => u.github === 'adm').aktif).toBe(true);
});

test('matriks peran terlihat dan lengkap', async ({ page }) => {
  await masukSebagai(page, muatRepo(), 'adm'); await page.waitForSelector('#peranSaya');
  await page.goto('/admin/#/pengguna');
  await expect(page.locator('table.matriks thead th')).toHaveCount(8);
});

test('mode uji tidak memanggil GitHub dan tidak mengubah situs', async ({ page }) => {
  const adaGH = []; page.on('request', (r) => { if (r.url().includes('api.github.com')) adaGH.push(r.url()); });
  await page.goto('/admin/');
  await page.selectOption('#fPeranUji', 'pemred'); await page.click('#bUji');
  await expect(page.locator('.mode-uji')).toBeVisible();
  await page.goto('/admin/#/artikel/baru');
  await page.fill('#eJudul', 'Uji Coba Mode Uji Panel Admin'); await page.fill('#eRingkasan', 'ringkas');
  await page.click('#bSimpanArtikel');
  await expect(page.locator('.toast')).toContainText('tersimpan');
  expect(adaGH).toEqual([]);
  const r = await page.request.get('/data/artikel/uji-coba-mode-uji-panel-admin.json');
  expect(r.status()).toBe(404);
});

const AxeBuilder = require('@axe-core/playwright').default;
for (const rute of ['', '#/dasbor', '#/artikel', '#/artikel/baru', '#/kiriman', '#/pengguna', '#/kanal']) {
  test(`aksesibilitas panel ${rute || 'masuk'}`, async ({ page }) => {
    await page.goto('/admin/');
    if (rute) { await page.selectOption('#fPeranUji', 'administrator'); await page.click('#bUji'); await page.waitForSelector('#peranSaya'); await page.goto('/admin/' + rute); await page.waitForTimeout(500); }
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
    expect(r.violations.map((v) => `${v.id}: ${v.nodes[0].target.join(' ')}`)).toEqual([]);
  });
}
