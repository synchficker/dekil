// Penjaga CI: memastikan setiap perubahan sesuai peran pelakunya.
//   node scripts/guard.mjs --base <sha> --head <sha> --aktor <loginGitHub>
// Aturan dibaca dari revisi BASE (bukan dari perubahan itu sendiri) agar tidak bisa menaikkan hak akses sendiri.
import { execFileSync } from 'node:child_process';
import { cekPerubahan } from './lib/izin.mjs';

const arg = (k) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : undefined; };
const base = arg('base'), head = arg('head'), aktor = arg('aktor');
if (!base || !head || !aktor) { console.error('Pemakaian: node scripts/guard.mjs --base SHA --head SHA --aktor LOGIN'); process.exit(2); }
const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const tampil = (rev, path) => { try { return git('show', `${rev}:${path}`); } catch (e) { return null; } };
const rusak = [];
const json = (rev, path) => { const t = tampil(rev, path); if (t == null) return null; try { return JSON.parse(t); } catch (e) { rusak.push(`${path}: JSON tidak valid`); return null; } };
const kosong = /^0+$/.test(base);

const dbBase = {
  pengguna: json(base, 'data/pengguna.json') || [], peran: json(base, 'data/peran.json') || []
};
if (kosong || !dbBase.pengguna.length) { console.log('Repositori baru / belum ada aturan: pemeriksaan dilewati.'); process.exit(0); }

const perubahan = git('diff', '--name-status', '--no-renames', base, head).trim().split('\n').filter(Boolean).map((l) => {
  const [st, path] = l.split('\t');
  const aksi = st === 'A' ? 'tambah' : st === 'D' ? 'hapus' : 'ubah', j = path.endsWith('.json');
  return { path, aksi, sebelum: j && aksi !== 'tambah' ? json(base, path) : null, sesudah: j && aksi !== 'hapus' ? json(head, path) : null };
});

const masalah = [...rusak, ...cekPerubahan(dbBase, aktor, perubahan)];
if (masalah.length) { console.error(`✗ ${masalah.length} pelanggaran hak akses oleh "${aktor}":\n - ` + masalah.join('\n - ')); process.exit(1); }
console.log(`✓ ${perubahan.length} perubahan oleh "${aktor}" sesuai hak akses.`);
