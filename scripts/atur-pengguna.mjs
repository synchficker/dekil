// Mengisi akun pengguna panel:  node scripts/atur-pengguna.mjs u-admin USERNAME-GITHUB [Nama Lengkap]
import { readFileSync, writeFileSync } from 'node:fs';
const [id, login, ...nama] = process.argv.slice(2);
if (!id || !login) { console.error('Pemakaian: node scripts/atur-pengguna.mjs <id> <username-github> [nama lengkap]'); process.exit(2); }
if (!/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/.test(login)) { console.error('Username GitHub tidak valid.'); process.exit(1); }
const p = 'data/pengguna.json', l = JSON.parse(readFileSync(p, 'utf8')), u = l.find((x) => x.id === id);
if (!u) { console.error(`Pengguna "${id}" tidak ada. Yang tersedia: ${l.map((x) => x.id).join(', ')}`); process.exit(1); }
u.github = login; u.aktif = true; if (nama.length) u.nama = nama.join(' ');
writeFileSync(p, JSON.stringify(l, null, 2) + '\n');
console.log(`✓ ${u.id} (${u.peran}) kini terhubung ke GitHub @${login} dan aktif.`);
