// Memeriksa seluruh data/*.json terhadap skema + aturan silang.  Pakai:  node scripts/validasi.mjs
import { muatDB } from './lib/db.mjs';
import { muatSkema, validasiDB } from './lib/validasi.mjs';
const db = muatDB('.'), err = validasiDB(db, muatSkema('.'));
if (err.length) { console.error(`✗ ${err.length} masalah pada data:\n - ` + err.join('\n - ')); process.exit(1); }
console.log(`✓ Data valid: ${db.artikel.length} artikel, ${db.kanal.length} kanal, ${db.penulis.length} penulis, ${db.pengguna.length} pengguna, ${db.peran.length} peran, ${db.kiriman.length} kiriman`);
