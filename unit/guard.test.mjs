// Uji penjaga CI pada repositori Git sementara (penegakan hak akses sungguhan).
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, cpSync, writeFileSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const asal = resolve('.');
const dir = mkdtempSync(join(tmpdir(), 'guard-'));
const git = (...a) => execFileSync('git', a, { cwd: dir, encoding: 'utf8' }).trim();
cpSync(join(asal, 'data'), join(dir, 'data'), { recursive: true }); cpSync(join(asal, 'scripts'), join(dir, 'scripts'), { recursive: true });
writeFileSync(join(dir, 'data/pengguna.json'), JSON.stringify([
  { id: 'u-adm', nama: 'Ani Admin', github: 'adm', peran: 'administrator', kanal: [], aktif: true },
  { id: 'u-rani', nama: 'Rani Reporter', github: 'rani', peran: 'reporter', kanal: [], aktif: true },
  { id: 'u-mod', nama: 'Moni Moderator', github: 'mod', peran: 'moderator', kanal: [], aktif: true }]));
git('init', '-q', '-b', 'main'); git('config', 'user.email', 't@t'); git('config', 'user.name', 't'); git('add', '-A'); git('commit', '-qm', 'dasar');
const DASAR = git('rev-parse', 'HEAD');
const guard = (aktor) => spawnSync('node', ['scripts/guard.mjs', '--base', DASAR, '--head', git('rev-parse', 'HEAD'), '--aktor', aktor], { cwd: dir, encoding: 'utf8' });
const ulang = () => git('reset', '-q', '--hard', DASAR);
const contoh = () => JSON.parse(readFileSync(join(dir, 'data/artikel', readdirSync(join(dir, 'data/artikel'))[0]), 'utf8'));
const draf = (status = 'draf') => { const a = contoh(); for (const k of ['isi', 'lead', 'editor', 'menit_baca', 'keterangan_foto', 'kredit_foto', 'tag_halaman']) delete a[k]; return { ...a, id: 900, slug: 'draf-rani', judul: 'Draf Milik Rani Reporter', status, penulis: 'Rani Reporter' }; };
const komit = (berkas, isi) => { writeFileSync(join(dir, berkas), typeof isi === 'string' ? isi : JSON.stringify(isi, null, 2)); git('add', '-A'); git('commit', '-qm', 'u'); };

test('reporter menambah draf sendiri: lolos', () => { ulang(); komit('data/artikel/draf-rani.json', draf()); assert.equal(guard('rani').status, 0); });
test('reporter menerbitkan: ditolak (kode keluar 1)', () => { ulang(); komit('data/artikel/draf-rani.json', draf('terbit')); const r = guard('rani'); assert.equal(r.status, 1); assert.match(r.stderr, /menerbitkan|tidak diizinkan/); });
test('reporter menaikkan peran sendiri: ditolak, aturan dibaca dari revisi dasar', () => {
  ulang(); const u = JSON.parse(readFileSync(join(dir, 'data/pengguna.json'), 'utf8')); u[1].peran = 'administrator'; komit('data/pengguna.json', u);
  const r = guard('rani'); assert.equal(r.status, 1); assert.match(r.stderr, /mengelola pengguna/);
});
test('moderator mengubah kode situs: ditolak; administrator: lolos', () => {
  ulang(); komit('scripts/guard.mjs', readFileSync(join(dir, 'scripts/guard.mjs'), 'utf8') + '\n// x\n');
  assert.equal(guard('mod').status, 1); assert.equal(guard('adm').status, 0);
});
test('JSON rusak dan aktor tak dikenal: ditolak', () => {
  ulang(); komit('data/kanal.json', '{'); assert.match(guard('adm').stderr, /JSON tidak valid/);
  ulang(); komit('data/artikel/draf-rani.json', draf()); assert.match(guard('orang-asing').stderr, /tidak terdaftar/);
});
