// Mesin hak akses dekil.io — dipakai oleh Panel Admin (antarmuka) DAN penjaga CI (penegakan di server).
// Fungsi di sini murni (tanpa I/O) agar mudah diuji.
const DITERBITKAN = ['terbit', 'dijadwalkan', 'arsip'];
const BOT = new Set(['github-actions[bot]']);

export function cariPengguna(pengguna, login) {
  if (!login) return null;
  return pengguna.find((u) => u.github.toLowerCase() === String(login).toLowerCase()) || null;
}

/* Profil hak akses seorang pengguna GitHub, atau null bila tidak berhak masuk panel. */
export function profil(db, login) {
  const user = cariPengguna(db.pengguna, login);
  if (!user || !user.aktif) return null;
  const peran = db.peran.find((p) => p.id === user.peran);
  if (!peran) return null;
  return { user, peran, izin: new Set(peran.izin) };
}

const lingkupOk = (p, kanal) => p.peran.lingkup_kanal === 'semua' || p.user.kanal.includes(kanal);
const jenisOk = (p, jenis) => !p.peran.jenis_diizinkan || p.peran.jenis_diizinkan.includes(jenis);
const statusOk = (p, st) => p.peran.status_diizinkan.includes(st);

/* Bolehkah profil ini melihat / mengedit artikel tertentu di antarmuka? */
export const bolehLihatArtikel = (p, a) => p.izin.has('artikel.lihat.semua') ? lingkupOk(p, a.kanal) : (a.penulis === p.user.nama && p.izin.has('artikel.edit.sendiri'));
export function bolehEditArtikel(p, a) {
  if (DITERBITKAN.includes(a.status) && !p.izin.has('artikel.terbitkan')) return false;
  if (!lingkupOk(p, a.kanal)) return false;
  if (p.izin.has('artikel.edit.semua')) return true;
  return p.izin.has('artikel.edit.sendiri') && a.penulis === p.user.nama;
}

function cekArtikel(p, aksi, sebelum, sesudah, f, out) {
  const salah = (m) => out.push(`${f}: ${m}`);
  if (aksi === 'tambah') {
    if (!p.izin.has('artikel.buat')) return salah('tidak berhak membuat artikel');
  } else if (aksi === 'hapus') {
    if (!p.izin.has('artikel.hapus')) return salah('tidak berhak menghapus artikel');
    if (!lingkupOk(p, sebelum.kanal)) salah(`kanal ${sebelum.kanal} di luar penugasan`);
    return;
  } else {
    if (!(p.izin.has('artikel.edit.semua') || (p.izin.has('artikel.edit.sendiri') && sebelum.penulis === p.user.nama && sesudah.penulis === p.user.nama))) return salah('tidak berhak mengedit artikel ini');
    if (DITERBITKAN.includes(sebelum.status) && !p.izin.has('artikel.terbitkan')) salah('artikel sudah terbit/diarsipkan; hanya yang berhak menerbitkan yang boleh mengubahnya');
    if (!lingkupOk(p, sebelum.kanal)) salah(`kanal ${sebelum.kanal} di luar penugasan`);
  }
  if (aksi === 'tambah' && !p.izin.has('artikel.edit.semua') && sesudah.penulis !== p.user.nama) salah('penulis harus nama sendiri');
  if (!lingkupOk(p, sesudah.kanal)) salah(`kanal ${sesudah.kanal} di luar penugasan`);
  if (!jenisOk(p, sesudah.jenis)) salah(`jenis "${sesudah.jenis}" tidak diizinkan untuk peran ${p.peran.id}`);
  if ((aksi === 'tambah' || sebelum.status !== sesudah.status) && !statusOk(p, sesudah.status)) salah(`status "${sesudah.status}" tidak diizinkan untuk peran ${p.peran.id}`);
  if (DITERBITKAN.includes(sesudah.status) && !p.izin.has('artikel.terbitkan')) salah('tidak berhak menerbitkan');
}

const KOLOM_MODERASI = ['status', 'alasan', 'artikel_id', 'ditinjau_oleh'];
function cekKiriman(p, aksi, sebelum, sesudah, f, out) {
  const salah = (m) => out.push(`${f}: ${m}`);
  if (!p.izin.has('kiriman.moderasi')) return salah('tidak berhak memoderasi kiriman');
  const k = (sesudah || sebelum).kanal;
  if (k && !lingkupOk(p, k)) salah(`kanal ${k} di luar penugasan`);
  if (aksi === 'ubah') {
    for (const key of new Set([...Object.keys(sebelum), ...Object.keys(sesudah)])) {
      if (!KOLOM_MODERASI.includes(key) && JSON.stringify(sebelum[key]) !== JSON.stringify(sesudah[key])) salah(`isi kiriman tidak boleh diubah (kolom ${key})`);
    }
  }
}

function cekPengguna(db, p, sebelum, sesudah, f, out) {
  if (!p.izin.has('pengguna.kelola')) return out.push(`${f}: tidak berhak mengelola pengguna`);
  const aktifAdmin = (l) => (l || []).filter((u) => u.aktif && u.peran === 'administrator').length;
  if (aktifAdmin(sebelum) > 0 && aktifAdmin(sesudah) === 0) out.push(`${f}: tidak boleh menghapus/menonaktifkan administrator terakhir`);
  const diri = (l) => (l || []).find((u) => u.github.toLowerCase() === p.user.github.toLowerCase());
  const a = diri(sebelum), b = diri(sesudah);
  if (a && (!b || b.peran !== a.peran || !b.aktif) && p.peran.id !== 'administrator') out.push(`${f}: tidak boleh mengubah peran/status akun sendiri`);
}

/* perubahan: [{ path, aksi: 'tambah'|'ubah'|'hapus', sebelum, sesudah }]  → daftar pelanggaran ([] = boleh) */
export function cekPerubahan(db, aktor, perubahan) {
  const out = [];
  const p = profil(db, aktor);
  const bot = BOT.has(aktor);
  if (!p && !bot) return [`aktor "${aktor}" tidak terdaftar sebagai pengguna aktif (data/pengguna.json)`];
  for (const c of perubahan) {
    const { path: f, aksi, sebelum, sesudah } = c;
    if (bot) { if (!/^(js\/data-store\.js|sitemap\.xml|feed\.xml|robots\.txt)$/.test(f)) out.push(`${f}: bot hanya boleh mengubah berkas hasil build`); continue; }
    if (/^data\/artikel\/[^/]+\.json$/.test(f)) cekArtikel(p, aksi, sebelum, sesudah, f, out);
    else if (/^data\/kiriman\/[^/]+\.json$/.test(f)) cekKiriman(p, aksi, sebelum, sesudah, f, out);
    else if (f === 'data/pengguna.json') cekPengguna(db, p, sebelum, sesudah, f, out);
    else if (f === 'data/kanal.json') { if (!p.izin.has('kanal.kelola')) out.push(`${f}: tidak berhak mengelola kanal`); }
    else if (f === 'data/penulis.json') { if (!p.izin.has('penulis.kelola')) out.push(`${f}: tidak berhak mengelola penulis`); }
    else if (!p.izin.has('pengaturan.ubah')) out.push(`${f}: hanya administrator yang boleh mengubah berkas ini`);
  }
  return out;
}
