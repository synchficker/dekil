// Alur lengkap dari pembaca sampai terbit: kirim → moderator → redaktur → administrator → build situs.
const fs = require('fs');
const { test, expect, muatRepo, masukSebagai } = require('./helpers-admin');
test.beforeEach(({}, info) => test.skip(info.project.name !== 'desktop', 'alur panel diuji di desktop'));

test('pembaca mengirim tulisan → moderator → redaktur → administrator → muncul di data situs', async ({ browser, page }) => {
  const { cek } = await import('../scripts/lib/skema.mjs');
  const { kompilasi } = await import('../scripts/lib/db.mjs');
  const skema = JSON.parse(fs.readFileSync('data/skema/skema.json', 'utf8'));

  // 1. Pembaca mengisi formulir
  await page.goto('/kirim.html');
  await page.click('#kKirim');
  await expect(page.locator('#kErr')).toContainText('Judul harus');
  await page.check('[name=jenis][value=kolom]');
  await page.fill('#kJudul', 'Mengapa Literasi Keuangan Perlu Diajarkan Sejak Sekolah');
  await page.selectOption('#kKanal', 'dekilFinance');
  await page.fill('#kIsi', ('Literasi keuangan bukan sekadar pelajaran menabung. Ia membentuk cara anak muda memandang risiko, utang, dan masa depan. ').repeat(4) + '\n\nParagraf penutup yang mengajak pembaca berdiskusi.');
  await page.fill('#kTag', 'literasi keuangan, pendidikan');
  await page.fill('#kNama', 'Sinta Pembaca'); await page.fill('#kSurel', 'sinta@example.com');
  await page.fill('#kHp', 'bot');                      // jebakan bot: kiriman diabaikan
  await page.check('#kSetuju'); await page.click('#kKirim');
  await expect(page.locator('#kHasil')).toBeHidden();
  await page.fill('#kHp', '');
  await page.click('#kKirim');
  await expect(page.locator('#kHasil h2')).toContainText('siap dikirim');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#kHasil button:has-text("Unduh")')]);
  const berkas = JSON.parse(fs.readFileSync(await dl.path(), 'utf8'));
  expect(cek(berkas, skema.kiriman)).toEqual([]);
  expect(berkas).toMatchObject({ jenis: 'kolom', status: 'masuk', nama: 'Sinta Pembaca', kanal: 'dekilFinance' });

  const repo = muatRepo();
  // 2. Moderator mengimpor lalu menyetujui
  const ctx2 = await browser.newContext({ viewport: { width: 1366, height: 800 } }); const p2 = await ctx2.newPage();
  await p2.route(/^https?:\/\/(?!localhost)(?!api\.github\.com)/, (r) => r.abort());
  await masukSebagai(p2, repo, 'mod'); await p2.waitForSelector('#peranSaya');
  await p2.goto('/admin/#/kiriman');
  await p2.click('#bImpor'); await p2.fill('#iJson', JSON.stringify(berkas)); await p2.click('dialog button:has-text("Impor")');
  await expect(p2.locator('.toast')).toContainText('diimpor');
  await p2.click('button:has-text("Tinjau")'); await p2.click('dialog button:has-text("Setujui")');
  await expect(p2.locator('.toast')).toContainText('diperbarui');
  const kPath = `data/kiriman/${berkas.id}.json`;
  expect(JSON.parse(repo.branches.main.get(kPath).text)).toMatchObject({ status: 'disetujui', ditinjau_oleh: 'mod' });
  await p2.click('button:has-text("Tinjau")');
  await expect(p2.locator('dialog button:has-text("Jadikan draf")')).toHaveCount(0);   // moderator tidak berhak membuat artikel
  await p2.keyboard.press('Escape');

  // 3. Redaktur kanal menjadikannya draf artikel
  await ctx2.clearCookies(); const p3 = await (await browser.newContext({ viewport: { width: 1366, height: 800 } })).newPage();
  await p3.route(/^https?:\/\/(?!localhost)(?!api\.github\.com)/, (r) => r.abort());
  await masukSebagai(p3, repo, 'dedi'); await p3.waitForSelector('#peranSaya');
  await p3.goto('/admin/#/kiriman'); await p3.click('button:has-text("Tinjau")'); await p3.click('dialog button:has-text("Jadikan draf")');
  await expect(p3.locator('#eJudul')).toHaveValue('Mengapa Literasi Keuangan Perlu Diajarkan Sejak Sekolah');
  const slug = 'mengapa-literasi-keuangan-perlu-diajarkan-sejak-sekolah';
  const draf = JSON.parse(repo.branches.main.get(`data/artikel/${slug}.json`).text);
  expect(draf).toMatchObject({ status: 'draf', jenis: 'kolom', penulis: 'Sinta Pembaca', sumber_kiriman: berkas.id });
  expect(JSON.parse(repo.branches.main.get(kPath).text).artikel_id).toBe(draf.id);
  expect(repo.prs).toHaveLength(0);      // redaktur berhak menerbitkan: komit langsung

  // 4. Administrator menerbitkan
  const p4 = await (await browser.newContext({ viewport: { width: 1366, height: 800 } })).newPage();
  await p4.route(/^https?:\/\/(?!localhost)(?!api\.github\.com)/, (r) => r.abort());
  await masukSebagai(p4, repo, 'adm'); await p4.waitForSelector('#peranSaya');
  await p4.goto('/admin/#/artikel/edit:' + slug);
  await p4.selectOption('#eStatus', 'terbit'); await p4.click('#bSimpanArtikel');
  await expect(p4.locator('.toast')).toContainText('Artikel tersimpan');

  // 5. Hasil akhir: data lolos skema dan masuk ke data publik situs
  const baca = (p) => JSON.parse(repo.branches.main.get(p).text);
  const artikel = [...repo.branches.main].filter(([p]) => p.startsWith('data/artikel/')).map(([p, v]) => ({ ...JSON.parse(v.text), _file: p.split('/').pop() }));
  const db = { kanal: baca('data/kanal.json'), artikel };
  const { A } = kompilasi(db, Date.now() + 60000);
  const item = A.find((a) => a.t === draf.judul);
  expect(item).toMatchObject({ c: 'dekilFinance', a: 'Sinta Pembaca', b: 'Kolom' });
});
