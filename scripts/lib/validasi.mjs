// Validator JSON Schema sederhana (subset) tanpa dependensi + pemeriksaan silang antar-berkas.
import { readFileSync } from 'node:fs';

export const muatSkema = (root = '.') => JSON.parse(readFileSync(`${root}/data/skema/skema.json`, 'utf8'));
import { cek } from './skema.mjs';
export { cek };

export function validasiDB(db, skema) {
  const e = [], tambah = (m) => e.push(m);
  const semua = (nama, arr, label) => arr.forEach((o, i) => cek(o, skema[nama]).forEach((m) => tambah(`${label(o, i)} ${m}`)));
  semua('kanal', db.kanal, (o, i) => `kanal[${i}]`); semua('penulis', db.penulis, (o, i) => `penulis[${i}]`);
  semua('peran', db.peran, (o, i) => `peran[${i}]`); semua('pengguna', db.pengguna, (o, i) => `pengguna[${i}]`);
  semua('artikel', db.artikel, (o) => `artikel/${o._file}`); semua('kiriman', db.kiriman, (o) => `kiriman/${o._file}`);
  (db.izin || []).forEach((o, i) => cek(o, skema.izin).forEach((m) => tambah(`izin[${i}] ${m}`)));
  const unik = (arr, k, label) => { const s = new Set(); arr.forEach((o) => { if (s.has(o[k])) tambah(`${label}: ${k} kembar "${o[k]}"`); s.add(o[k]); }); };
  unik(db.artikel, 'id', 'artikel'); unik(db.artikel, 'slug', 'artikel'); unik(db.kanal, 'id', 'kanal'); unik(db.pengguna, 'github', 'pengguna'); unik(db.pengguna, 'id', 'pengguna');
  const kanal = new Set(db.kanal.map((k) => k.id)), peran = new Map(db.peran.map((p) => [p.id, p])), izin = new Set((db.izin || []).map((i) => i.id));
  db.artikel.forEach((a) => {
    if (a._file !== `${a.slug}.json`) tambah(`artikel/${a._file}: nama berkas harus ${a.slug}.json`);
    if (!kanal.has(a.kanal)) tambah(`artikel/${a._file}: kanal "${a.kanal}" tidak ada`);
    const k = db.kanal.find((x) => x.id === a.kanal);
    if (k && a.subkanal && !k.subkanal.includes(a.subkanal)) tambah(`artikel/${a._file}: subkanal "${a.subkanal}" tidak ada di ${a.kanal}`);
    (a.isi || []).forEach((b, i) => {
      const w = `artikel/${a._file}: isi[${i}]`;
      if (['p', 'h2', 'quote'].includes(b.t) && typeof b.v !== 'string') tambah(`${w} (${b.t}) wajib punya teks "v"`);
      if (b.t === 'quote' && typeof b.cite !== 'string') tambah(`${w} (quote) wajib punya "cite"`);
      if (b.t === 'baca' && !db.artikel.some((x) => x.id === b.id)) tambah(`${w} (baca) merujuk id ${b.id} yang tidak ada`);
      if (b.t === 'img' && (typeof b.seed !== 'number' || typeof b.cap !== 'string')) tambah(`${w} (img) wajib punya "seed" dan "cap"`);
    });
    if (a.status === 'terbit' && !Number.isFinite(Date.parse(a.tayang))) tambah(`artikel/${a._file}: tanggal tayang tidak valid`);
  });
  db.peran.forEach((p) => p.izin.forEach((x) => { if (!izin.has(x)) tambah(`peran ${p.id}: izin "${x}" tidak dikenal`); }));
  db.pengguna.forEach((u) => {
    if (!peran.has(u.peran)) tambah(`pengguna ${u.id}: peran "${u.peran}" tidak ada`);
    u.kanal.forEach((c) => { if (!kanal.has(c)) tambah(`pengguna ${u.id}: kanal "${c}" tidak ada`); });
    const p = peran.get(u.peran);
    if (p && p.lingkup_kanal === 'ditugaskan' && u.aktif && !u.kanal.length) tambah(`pengguna ${u.id}: peran ${p.id} wajib punya kanal yang ditugaskan`);
  });
  if (!db.pengguna.some((u) => u.peran === 'administrator')) tambah('pengguna: wajib ada minimal satu akun administrator');
  return e;
}
