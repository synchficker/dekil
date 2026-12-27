// Pustaka basis data JSON dekil.io: memuat data/*.json dan mengompilasi data publik untuk situs.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

import { slugify, JENIS_K } from './umum.mjs';
export { slugify, JENIS_K };

const baca = (p, def) => (existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : def);
const folder = (dir) => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => ({ file: f, ...{ data: JSON.parse(readFileSync(join(dir, f), 'utf8')) } })) : []);

export function muatDB(root = '.') {
  const d = join(root, 'data');
  return {
    kanal: baca(join(d, 'kanal.json'), []),
    penulis: baca(join(d, 'penulis.json'), []),
    izin: baca(join(d, 'izin.json'), []),
    peran: baca(join(d, 'peran.json'), []),
    pengguna: baca(join(d, 'pengguna.json'), []),
    pengaturan: baca(join(d, 'pengaturan.json'), {}),
    artikel: folder(join(d, 'artikel')).map((x) => ({ ...x.data, _file: x.file })),
    kiriman: folder(join(d, 'kiriman')).map((x) => ({ ...x.data, _file: x.file }))
  };
}

/* Tayang bila status terbit, atau dijadwalkan yang waktunya sudah tiba (build berkala menayangkannya). */
export const terbit = (a, now = Date.now()) => (a.status === 'terbit' || a.status === 'dijadwalkan') && Date.parse(a.tayang) <= now;

/* Bentuk data yang dipakai kode situs (CH, META, A, ARTICLES) dari JSON. */
export function kompilasi(db, now = Date.now()) {
  const CH = {}, META = {};
  [...db.kanal].sort((a, b) => a.urutan - b.urutan).forEach((k) => { CH[k.id] = k.warna; META[k.id] = { d: k.deskripsi, s: k.subkanal }; });
  const pub = db.artikel.filter((a) => terbit(a, now)).sort((a, b) => a.id - b.id);
  const mnt = (a) => Math.max(1, Math.round((now - Date.parse(a.tayang)) / 60000));
  const A = pub.map((a) => {
    const o = { i: a.id, t: a.judul, c: a.kanal, k: JENIS_K[a.jenis] || 'b', m: mnt(a), s: a.seed, u: a.subkanal, a: a.penulis, g: a.tag, e: a.ringkasan };
    if (a.statistik) { if (a.statistik.dilihat != null) o.w = a.statistik.dilihat; if (a.statistik.komentar != null) o.n = a.statistik.komentar; }
    if (a.lencana) o.b = a.lencana; else if (['opini', 'kolom', 'gagasan'].includes(a.jenis)) o.b = a.jenis[0].toUpperCase() + a.jenis.slice(1);
    o.tp = Date.parse(a.tayang);
    return o;
  });
  const ARTICLES = pub.filter((a) => Array.isArray(a.isi) && a.isi.length).map((a) => ({
    id: a.id, slug: a.slug, channel: a.kanal, title: a.judul, author: a.penulis, editor: a.editor, ago: mnt(a), read: a.menit_baca, seed: a.seed,
    lead: a.lead, caption: a.keterangan_foto, credit: a.kredit_foto, tags: a.tag_halaman || a.tag, body: a.isi, tp: Date.parse(a.tayang)
  }));
  return { CH, META, A, ARTICLES };
}

export const pengaturanPublik = (db) => ({ situs: db.pengaturan.situs, repo: db.pengaturan.repo, kiriman: db.pengaturan.kiriman });

export function tulisDataStore(db, now = Date.now()) {
  const { CH, META, A, ARTICLES } = kompilasi(db, now);
  return `/* DIHASILKAN oleh build.mjs dari folder data/ — jangan diedit manual (edit JSON di data/ atau lewat Panel Admin). */
window.DEKIL_DB = (function () {
  const CH = ${JSON.stringify(CH)};
  const META = ${JSON.stringify(META)};
  const A = ${JSON.stringify(A)};
  const ARTICLES = ${JSON.stringify(ARTICLES)};
  const now = Date.now(), menit = (tp) => Math.max(1, Math.round((now - tp) / 60000));
  A.forEach((a) => { a.m = menit(a.tp); });
  ARTICLES.forEach((a) => { a.ago = menit(a.tp); });
  return { CH, META, A, ARTICLES, PENGATURAN: ${JSON.stringify(pengaturanPublik(db))}, dibuat: ${JSON.stringify(new Date(now).toISOString())} };
})();
`;
}
