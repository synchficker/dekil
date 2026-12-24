# dekil.io

Portal berita statis (HTML + CSS + JavaScript murni, tanpa backend). Semua data pembaca (simpanan, riwayat baca, Ikuti, notifikasi) disimpan di browser masing-masing pengunjung.

## Isi folder

| Bagian | Fungsi |
|---|---|
| `*.html` | Halaman: beranda, kanal, artikel, cari, terpopuler, video, foto, topik, penulis, tersimpan, masuk, 404, offline |
| `js/berita.js` | **Satu-satunya sumber artikel lengkap** (judul, isi, penulis, kanal) |
| `js/data.js` | Dataset daftar berita untuk kanal, pencarian, dan peringkat |
| `js/simpan.js`, `js/tersimpan.js` | Bookmark, riwayat baca, halaman Tersimpan |
| `js/ikuti.js`, `js/notif.js`, `js/untukkamu.js` | Ikuti kanal/penulis/topik, lonceng notifikasi, beranda "Untuk Kamu" |
| `js/baca.js` | Tampilan baca, bacakan artikel, kartu kutipan |
| `js/aksesibel.js`, `css/aksesibel.css` | Aksesibilitas (skip-link, fokus, label, kontras) |
| `js/pwa.js`, `sw.js`, `manifest.webmanifest`, `offline.html`, `icons/` | PWA dan mode luring |
| `build.mjs` | Membuat `sitemap.xml`, `feed.xml`, `robots.txt` |
| `tests/`, `playwright.config.js` | Tes otomatis |
| `netlify.toml`, `_headers`, `.github/workflows/` | Konfigurasi deploy dan CI |

## Menjalankan di komputer

Butuh Node.js 18+ (atau Python).

```bash
npm start                  # http://localhost:8080
# atau tanpa Node:
python -m http.server 8080
```

Service worker (mode luring, pembaruan versi, pasang aplikasi) hanya aktif lewat `http://localhost` atau `https://`, **tidak** saat `index.html` dibuka dengan klik dua kali.

## Menambah atau mengubah berita

1. Edit daftar `ARTICLES` di `js/berita.js` (berita lengkap) dan/atau `js/data.js` (daftar di kanal dan pencarian).
2. Jalankan `node build.mjs` agar sitemap dan RSS ikut diperbarui.
3. Jika alamat situs bukan `https://dekil.io`, ubah `SITE` di `js/berita.js`.

Judul di daftar yang belum punya naskah lengkap akan membuka halaman contoh bertanda `noindex`.

## Menjalankan tes

```bash
npm install
npx playwright install chromium
npm test                   # 3 ukuran layar: desktop, tablet, HP
npm run test:a11y          # hanya aksesibilitas (axe)
```

Tes memeriksa: tidak ada error JavaScript, tidak ada halaman yang bergeser ke samping, kesesuaian judul dan link berita, SEO artikel, simpan/riwayat, tampilan baca, kartu kutipan, kunci fokus menu, Ikuti dan notifikasi, "Untuk Kamu", aksesibilitas semua halaman, serta PWA dan mode luring.

Jika browser bawaan Playwright tidak bisa diunduh, arahkan ke Chrome/Chromium yang sudah ada:
`CHROMIUM_PATH=/jalur/ke/chrome npm test`

## Deploy

**GitHub Pages (disarankan, sudah disiapkan)**
1. Buat repositori, lalu unggah seluruh isi folder ini.
2. Di *Settings → Pages*, pilih **Source: GitHub Actions**.
3. Setiap `push` ke cabang `main` menjalankan `.github/workflows/pages.yml` (membuat sitemap, lalu menerbitkan situs). `ci.yml` menjalankan seluruh tes pada setiap push dan pull request.
4. Untuk domain sendiri: *Settings → Pages → Custom domain*, lalu arahkan DNS. Sitemap, canonical, dan Open Graph sudah memakai `https://dekil.io`.

**Netlify**: hubungkan repositori; `netlify.toml` sudah berisi perintah build dan header.

### Soal token GitHub
Alur di atas **tidak memerlukan token** karena memakai izin bawaan GitHub Actions. Jika tetap memakai token (mis. untuk `git push` dari komputer):
- buat *fine-grained token* yang hanya berlaku untuk repositori ini, dengan izin *Contents: Read and write* (tambahkan *Pages* hanya bila diperlukan);
- beri masa berlaku singkat;
- simpan lewat `gh auth login` atau credential manager, **jangan** ditulis di kode, file `.env` yang ikut ter-commit, atau dibagikan di chat;
- bila token pernah terbagikan, cabut dan buat ulang.

## Catatan
- Data pembaca tidak dikirim ke server mana pun. Memakai penyimpanan browser, jadi tidak berpindah antarperangkat.
- Gambar berasal dari picsum.photos (placeholder) dan font dari Google Fonts; keduanya dimuat dari internet.
- Notifikasi dan "Untuk Kamu" dihitung dari dataset yang ada di `js/data.js`; berita baru muncul setelah dataset diperbarui.
