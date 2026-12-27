// Migrasi SEKALI JALAN: memecah js/data.js + js/berita.js lama menjadi data/*.json (satu berkas per artikel).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { kompilasi, slugify, muatDB } from './lib/db.mjs';

const sumber = process.argv[2] || 'js-lama';
const w = {}; new Function('window', readFileSync(`${sumber}/berita.js`, 'utf8'))(w);
const full = w.DEKIL.ARTICLES;
const src = readFileSync(`${sumber}/data.js`, 'utf8');
const grab = (nama) => { const m = new RegExp(`const ${nama} = ([\\s\\S]*?);\\n\\n`).exec(src); return new Function(`return (${m[1]})`)(); };
const CH = grab('CH'), META = grab('META'), A = grab('A');
const now = Date.now();
const wr = (p, o) => writeFileSync(p, JSON.stringify(o, null, 2) + '\n');
const iso = (m) => new Date(now - m * 60000).toISOString();

wr('data/kanal.json', Object.keys(CH).map((id, i) => ({ id, nama: id, warna: CH[id], deskripsi: META[id].d, subkanal: META[id].s, urutan: i + 1 })));
const jenisDari = (k) => ({ b: 'berita', v: 'video', f: 'foto' }[k]);
const pen = new Map();
A.forEach((a) => pen.set(a.a, a.k === 'b' ? 'Reporter' : 'Tim'));
full.forEach((f) => { pen.set(f.author, 'Reporter'); if (f.editor) pen.set(f.editor, 'Redaktur'); });
wr('data/penulis.json', [...pen].map(([nama, peran]) => ({ id: slugify(nama), nama, peran, bio: '' })));
const pakai = new Set();
A.forEach((a) => {
  const f = full.find((x) => x.title === a.t);
  const s = slugify(a.t); if (pakai.has(s)) throw new Error('slug kembar: ' + s); pakai.add(s);
  const o = { id: a.i, slug: s, judul: a.t, kanal: a.c, subkanal: a.u, jenis: jenisDari(a.k), status: 'terbit', penulis: a.a, tag: a.g, ringkasan: a.e, tayang: iso(a.m), seed: a.s };
  if (a.w != null || a.n != null) o.statistik = { dilihat: a.w, komentar: a.n };
  if (a.b) o.lencana = a.b;
  if (f) Object.assign(o, { editor: f.editor, menit_baca: f.read, tag_halaman: f.tags, lead: f.lead, keterangan_foto: f.caption, kredit_foto: f.credit, isi: f.body });
  wr(`data/artikel/${s}.json`, JSON.parse(JSON.stringify(o)));
});
// Bukti: hasil kompilasi dari JSON harus identik dengan data lama.
const hasil = kompilasi(muatDB('.'), now);
const buang = (arr, ...k) => arr.map((o) => { const c = { ...o }; k.forEach((x) => delete c[x]); return c; });
const ok = {
  CH: isDeepStrictEqual(hasil.CH, CH), META: isDeepStrictEqual(hasil.META, META),
  A: isDeepStrictEqual(buang(hasil.A, 'tp'), JSON.parse(JSON.stringify(A))),
  ARTICLES: isDeepStrictEqual(buang(hasil.ARTICLES, 'tp'), JSON.parse(JSON.stringify(full.map(({ slug, ...r }) => r))))
};
console.log('Migrasi:', A.length, 'item,', full.length, 'artikel lengkap ->', JSON.stringify(ok));
if (!Object.values(ok).every(Boolean)) { process.exitCode = 1; for (const k in ok) if (!ok[k]) console.log('BEDA:', k); }
