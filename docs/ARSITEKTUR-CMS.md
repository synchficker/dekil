# Arsitektur CMS dekil.io

Situs tetap **statis** (cepat, murah, aman di GitHub Pages). Yang berubah: datanya kini berupa **database JSON di Git**, dikelola lewat **Panel Admin** di `/admin/`, dan setiap perubahan diperiksa berdasarkan **peran** pelakunya.

```
 Pembaca ── kirim.html ──► berkas kiriman .json ─┐
                                                 ▼
 Moderator ── Panel Admin ──► data/kiriman/*.json ─► Redaktur ──► data/artikel/*.json
                                      │ (komit lewat GitHub API)            │
                                      ▼                                      ▼
                         GitHub Actions: guard (hak akses) + validasi + tes ─► build ─► GitHub Pages
```

## 1. Database JSON (`data/`)

| Berkas | Isi |
|---|---|
| `artikel/<slug>.json` | satu berkas per artikel/video/foto/opini/kolom/gagasan (diff kecil, minim konflik) |
| `kiriman/<id>.json` | kiriman pembaca (status `masuk` → `disetujui`/`ditolak`) |
| `kanal.json`, `penulis.json` | struktur redaksi |
| `peran.json`, `izin.json` | definisi peran dan daftar hak akses |
| `pengguna.json` | akun panel: username GitHub → peran (**tanpa kata sandi**) |
| `pengaturan.json` | pengaturan situs, repositori, aturan kiriman |
| `skema/skema.json` | skema validasi semua berkas di atas |

- `npm run validasi` memeriksa skema + aturan silang (kanal/peran ada, slug unik, tautan "Baca juga" valid, minimal satu administrator).
- `node build.mjs` memvalidasi lalu menghasilkan `js/data-store.js` (data publik yang dibaca situs), `sitemap.xml`, `feed.xml`, `robots.txt`. **Build gagal bila data tidak valid**, jadi data rusak tidak pernah terbit.
- Hanya status `terbit` (atau `dijadwalkan` yang waktunya tiba) yang masuk ke situs. Deploy berjalan tiap jam agar artikel terjadwal tayang.

## 2. Peran dan hak akses

| Peran | Bisa | Tidak bisa |
|---|---|---|
| **Administrator** | semuanya: akun, peran, pengaturan, kanal, penulis, artikel | menghapus/menonaktifkan administrator terakhir |
| **Pemimpin Redaksi** | menerbitkan semua kanal, kelola kanal/penulis, moderasi, lihat riwayat | kelola akun & pengaturan |
| **Redaktur Kanal** | menyunting & menerbitkan **di kanal yang ditugaskan**, moderasi kiriman | kanal lain, struktur, akun |
| **Moderator** | menyetujui/menolak kiriman pembaca & komentar; melihat artikel (baca saja) | membuat/mengubah artikel, mengubah isi kiriman |
| **Reporter** | membuat/mengedit naskah **sendiri**, status `draf`/`ditinjau` | menerbitkan, mengubah naskah orang lain atau yang sudah terbit |
| **Kontributor** | idem, hanya jenis `opini`/`kolom`/`gagasan` | berita, menerbitkan |
| **Pembaca** | mengirim tulisan lewat **Kirim Tulisan** | masuk panel |

Matriks lengkap ada di Panel (*Pengguna & Peran*) dan di `data/peran.json`. Menambah peran/izin: ubah `izin.json` + `peran.json`, tambahkan aturannya di `scripts/lib/izin.mjs`, lalu tambah uji di `unit/izin.test.mjs`.

## 3. Alur kerja

1. **Pembaca** mengirim tulisan → berkas `k-…json` (unduh / surel / GitHub Issue, atau `endpoint` bila dipasang).
2. **Moderator** mengimpor ke panel → *Setujui* atau *Tolak* (alasan wajib).
3. **Redaktur/Pemred** → *Jadikan draf artikel* → menyunting → status `terbit`.
4. **Reporter/Kontributor** menyimpan naskah ke cabang `kontribusi/<username>` dan panel membuka **pull request**; redaktur/pemred meninjau lalu menggabungkan.

## 4. Model keamanan (penting)

Panel berjalan di browser, jadi **pembatasan menu/tombol hanyalah kenyamanan, bukan keamanan.** Penegakan sesungguhnya ada di tiga lapis:

1. **Izin repositori GitHub** — hanya kolaborator yang bisa menulis. Token tiap orang sebaiknya *fine-grained* untuk repositori ini saja.
2. **`scripts/guard.mjs` di CI** (`guard.yml`, dan sebelum deploy di `pages.yml`) — membaca aturan dari revisi **dasar** (bukan dari perubahan itu), lalu menolak komit/PR yang melanggar peran: kanal di luar penugasan, status terlarang, mengedit naskah orang lain, menaikkan peran sendiri, menyentuh berkas sistem, dll. Aturan yang sama dipakai panel (`scripts/lib/izin.mjs`) dan diuji di `unit/izin.test.mjs`.
3. **Branch protection / Ruleset** (setel manual di GitHub, **belum bisa saya uji dari sini**):
   - *Require a pull request* dan *Require status checks*: `guard`, `tes`;
   - beri **bypass** hanya kepada peran yang memang boleh komit langsung (administrator, pemred, redaktur, moderator) — panel menyimpan komitnya langsung ke `main` untuk mereka;
   - reporter/kontributor tidak perlu bypass: panel memakai cabang + PR.

Catatan lain:
- Token disimpan di `sessionStorage` (hilang saat tab ditutup); "ingat" memakai `localStorage` — jangan dipakai di komputer bersama. Panel memakai CSP yang hanya mengizinkan `api.github.com`.
- Tidak ada kata sandi di repo. Identitas = akun GitHub (aktifkan 2FA).
- **Repo publik berarti draf, daftar pengguna (username GitHub), dan kiriman terlihat di GitHub** walau tidak di situs. Workflow deploy membuang draf dan `data/kiriman/` dari situs, tetapi bukan dari repo. Untuk naskah sensitif gunakan repo privat (GitHub Pages dari repo privat membutuhkan paket berbayar) atau jangan simpan data pribadi pengirim di repo — pakai `endpoint` (lihat bawah).

## 5. Pemasangan pertama

```bash
npm run atur-pengguna -- u-admin USERNAME-GITHUB-ANDA "Nama Anda"      # menghubungkan akun administrator
npm run atur-pengguna -- u-moderator USERNAME-MODERATOR "Nama Moderator"
npm run validasi && npm run test:unit
git add -A && git commit -m "Aktifkan akun administrator" && git push
```
Lalu: *Settings → Pages → Source: GitHub Actions*, buat Ruleset (lihat atas), isi `repo.pemilik`/`repo.nama` di `data/pengaturan.json`, dan buka `https://<situs>/admin/`.
Mencoba tanpa GitHub: halaman `/admin/` → **Mode Uji** (akun contoh per peran; tidak mengubah situs).

## 6. Kiriman pembaca tanpa server

Situs statis tidak bisa menerima tulisan langsung, jadi `kirim.html` menyediakan: unduh berkas `.json`, buka surel (`kiriman.surel`), atau buka GitHub Issue berisi isi kiriman. Moderator **mengimpor** berkasnya di panel. Untuk pengiriman otomatis, isi `kiriman.endpoint` di `pengaturan.json` dengan URL layanan (mis. Cloudflare Worker / Supabase Function / Formspree) yang menerima `POST` JSON dengan bentuk yang sama; sisi server sebaiknya menambahkan CAPTCHA/pembatasan laju dan menyimpannya ke `data/kiriman/`.

## 7. Batasan yang perlu diketahui

- Komentar pembaca masih lokal di browser; moderasi komentar (`komentar.moderasi`) baru siap sebagai hak akses, belum ada penyimpanannya — butuh backend.
- Panel belum mengunggah gambar (situs memakai gambar placeholder); unggah media = tahap berikutnya.
- Dua orang menyunting naskah yang sama bersamaan: komit kedua ditolak GitHub (sha tidak cocok) — muat ulang panel lalu ulangi.
- Kanal, penulis, dan pengaturan situs dikelola melalui formulir visual (tambah, edit, hapus) di Panel Admin; validasi skema tetap berjalan sebelum perubahan dikomit. Matriks peran dan hak akses ditampilkan di panel, sedangkan perubahan definisi peran/izin tetap dilakukan melalui berkas konfigurasi dan pemeriksaan CI.
- Tahap lanjut yang disarankan bila organisasi membesar: backend (mis. Supabase) untuk akun, komentar, dan kiriman; panel yang sama dapat dipertahankan dengan mengganti `admin/api.js`.
