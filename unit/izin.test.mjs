import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cekPerubahan, profil, bolehEditArtikel } from '../scripts/lib/izin.mjs';

const j = (p) => JSON.parse(readFileSync(p, 'utf8'));
const peran = j('data/peran.json');
const db = {
  peran,
  pengguna: [
    { id: 'u-a', nama: 'Admin', github: 'adm', peran: 'administrator', kanal: [], aktif: true },
    { id: 'u-m', nama: 'Moni', github: 'mod', peran: 'moderator', kanal: [], aktif: true },
    { id: 'u-r', nama: 'Rani Reporter', github: 'rani', peran: 'reporter', kanal: [], aktif: true },
    { id: 'u-d', nama: 'Dedi Redaktur', github: 'dedi', peran: 'redaktur', kanal: ['dekilFinance'], aktif: true },
    { id: 'u-k', nama: 'Kiki Kolumnis', github: 'kiki', peran: 'kontributor', kanal: [], aktif: true },
    { id: 'u-x', nama: 'Nonaktif', github: 'lama', peran: 'reporter', kanal: [], aktif: false }
  ]
};
const art = (o = {}) => ({ id: 99, slug: 'x', judul: 'Judul Contoh', kanal: 'dekilNews', jenis: 'berita', status: 'draf', penulis: 'Rani Reporter', tag: [], ringkasan: '', tayang: '2026-01-01T00:00:00Z', seed: 1, ...o });
const P = (path, aksi, sebelum, sesudah) => ({ path, aksi, sebelum, sesudah });
const ok = (aktor, ch) => assert.deepEqual(cekPerubahan(db, aktor, ch), []);
const gagal = (aktor, ch, kata) => { const r = cekPerubahan(db, aktor, ch); assert.ok(r.length, 'seharusnya ditolak'); if (kata) assert.match(r.join('|'), kata); };

test('administrator boleh semuanya', () => {
  ok('adm', [P('data/artikel/x.json', 'tambah', null, art({ status: 'terbit' })), P('data/pengaturan.json', 'ubah', {}, { a: 1 }), P('js/lain.js', 'ubah', null, null)]);
});
test('login tidak peka huruf besar/kecil, akun nonaktif & asing ditolak', () => {
  assert.ok(profil(db, 'ADM')); assert.equal(profil(db, 'lama'), null); assert.equal(profil(db, 'asing'), null);
  gagal('lama', [P('data/artikel/x.json', 'tambah', null, art())], /tidak terdaftar/);
});
test('reporter: boleh buat draf sendiri, tidak boleh terbitkan atau pakai nama orang lain', () => {
  ok('rani', [P('data/artikel/x.json', 'tambah', null, art())]);
  ok('rani', [P('data/artikel/x.json', 'tambah', null, art({ status: 'ditinjau' }))]);
  gagal('rani', [P('data/artikel/x.json', 'tambah', null, art({ status: 'terbit' }))], /tidak diizinkan|menerbitkan/);
  gagal('rani', [P('data/artikel/x.json', 'tambah', null, art({ penulis: 'Orang Lain' }))], /nama sendiri/);
  gagal('rani', [P('data/artikel/x.json', 'tambah', null, art({ jenis: 'opini' }))], /jenis/);
});
test('reporter: tidak boleh mengubah artikel orang lain atau yang sudah terbit', () => {
  gagal('rani', [P('data/artikel/x.json', 'ubah', art({ penulis: 'Lain' }), art({ penulis: 'Lain', judul: 'Diubah' }))], /tidak berhak mengedit/);
  gagal('rani', [P('data/artikel/x.json', 'ubah', art({ status: 'terbit' }), art({ status: 'terbit', judul: 'Diubah' }))], /sudah terbit/);
  gagal('rani', [P('data/artikel/x.json', 'hapus', art(), null)], /menghapus/);
});
test('reporter tidak bisa menaikkan hak akses sendiri', () => {
  const baru = db.pengguna.map((u) => (u.github === 'rani' ? { ...u, peran: 'administrator' } : u));
  gagal('rani', [P('data/pengguna.json', 'ubah', db.pengguna, baru)], /mengelola pengguna/);
  gagal('rani', [P('data/peran.json', 'ubah', peran, peran)], /hanya administrator/);
});
test('redaktur: terbit hanya di kanal penugasan', () => {
  ok('dedi', [P('data/artikel/x.json', 'ubah', art({ kanal: 'dekilFinance', penulis: 'Lain' }), art({ kanal: 'dekilFinance', penulis: 'Lain', status: 'terbit' }))]);
  gagal('dedi', [P('data/artikel/x.json', 'ubah', art({ kanal: 'dekilNews' }), art({ kanal: 'dekilNews', status: 'terbit' }))], /di luar penugasan/);
  gagal('dedi', [P('data/artikel/x.json', 'ubah', art({ kanal: 'dekilFinance' }), art({ kanal: 'dekilNews' }))], /di luar penugasan/);
  gagal('dedi', [P('data/artikel/x.json', 'hapus', art({ kanal: 'dekilFinance' }), null)], /menghapus/);
});
test('kontributor: hanya opini/kolom/gagasan, tidak boleh terbit', () => {
  ok('kiki', [P('data/artikel/x.json', 'tambah', null, art({ jenis: 'kolom', penulis: 'Kiki Kolumnis', status: 'ditinjau' }))]);
  gagal('kiki', [P('data/artikel/x.json', 'tambah', null, art({ jenis: 'berita', penulis: 'Kiki Kolumnis' }))], /jenis/);
});
test('moderator: moderasi kiriman saja', () => {
  const k = { id: 'k-1', jenis: 'opini', judul: 'Judul opini', isi: 'x'.repeat(60), nama: 'Pembaca', status: 'masuk', dikirim: '2026-01-01' };
  ok('mod', [P('data/kiriman/k-1.json', 'ubah', k, { ...k, status: 'disetujui', ditinjau_oleh: 'mod', artikel_id: 5 })]);
  ok('mod', [P('data/kiriman/k-1.json', 'ubah', k, { ...k, status: 'ditolak', alasan: 'Tidak sesuai' })]);
  gagal('mod', [P('data/kiriman/k-1.json', 'ubah', k, { ...k, isi: 'diubah moderator'.repeat(5) })], /isi kiriman/);
  gagal('mod', [P('data/artikel/x.json', 'tambah', null, art({ penulis: 'Moni' }))], /membuat artikel/);
  gagal('mod', [P('data/kanal.json', 'ubah', [], [])], /kanal/);
});
test('administrator terakhir tidak bisa dihapus/dinonaktifkan', () => {
  const tanpa = db.pengguna.map((u) => (u.peran === 'administrator' ? { ...u, aktif: false } : u));
  gagal('adm', [P('data/pengguna.json', 'ubah', db.pengguna, tanpa)], /administrator terakhir/);
});
test('bot build hanya boleh menyentuh berkas hasil build', () => {
  ok('github-actions[bot]', [P('js/data-store.js', 'ubah', null, null), P('sitemap.xml', 'ubah', null, null)]);
  gagal('github-actions[bot]', [P('data/artikel/x.json', 'tambah', null, art())], /hasil build/);
});
test('antarmuka: bolehEditArtikel konsisten dengan aturan', () => {
  assert.equal(bolehEditArtikel(profil(db, 'rani'), art()), true);
  assert.equal(bolehEditArtikel(profil(db, 'rani'), art({ status: 'terbit' })), false);
  assert.equal(bolehEditArtikel(profil(db, 'mod'), art()), false);
  assert.equal(bolehEditArtikel(profil(db, 'dedi'), art({ kanal: 'dekilNews' })), false);
});

import { kompilasi } from '../scripts/lib/db.mjs';
test('penayangan: terbit & dijadwalkan yang waktunya tiba tayang; draf dan jadwal mendatang tidak', () => {
  const k = [{ id: 'dekilNews', warna: '#000000', deskripsi: '', subkanal: ['Nasional'], urutan: 1 }];
  const dasar = { id: 1, judul: 'Judul Contoh Panjang', kanal: 'dekilNews', subkanal: 'Nasional', jenis: 'berita', penulis: 'X', tag: [], ringkasan: '', seed: 1 };
  const now = Date.parse('2026-06-01T12:00:00Z');
  const artikel = [
    { ...dasar, id: 1, slug: 'a', status: 'terbit', tayang: '2026-06-01T10:00:00Z' }, { ...dasar, id: 2, slug: 'b', status: 'draf', tayang: '2026-06-01T10:00:00Z' },
    { ...dasar, id: 3, slug: 'c', status: 'dijadwalkan', tayang: '2026-06-01T11:00:00Z' }, { ...dasar, id: 4, slug: 'd', status: 'dijadwalkan', tayang: '2026-06-02T11:00:00Z' },
    { ...dasar, id: 5, slug: 'e', status: 'terbit', tayang: '2026-06-03T00:00:00Z' }
  ];
  assert.deepEqual(kompilasi({ kanal: k, artikel }, now).A.map((a) => a.i), [1, 3]);
});
