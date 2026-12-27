// Panel Admin CMS dekil.io — antarmuka dibatasi per peran. Penegakan sesungguhnya: izin repositori GitHub + scripts/guard.mjs di CI.
import { GitHub, Lokal } from './api.js';
import { profil, cekPerubahan, bolehEditArtikel, bolehLihatArtikel } from '../scripts/lib/izin.mjs';
import { cek } from '../scripts/lib/skema.mjs';
import { slugify } from '../scripts/lib/umum.mjs';

const S = { store: null, login: '', db: null, p: null, skema: null, sha: {}, ref: {}, filter: { q: '', status: '', kanal: '', jenis: '' } };
const app = document.getElementById('app');
const CFG = 'dekil_admin_repo_v1', TOK = 'dekil_admin_token_v1';
const JENIS_SEMUA = ['berita', 'video', 'foto', 'opini', 'kolom', 'gagasan'];
const STATUS_SEMUA = ['draf', 'ditinjau', 'dijadwalkan', 'terbit', 'arsip'];

/* ---------- pembantu DOM (selalu textContent: aman dari XSS) ---------- */
function h(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v === true) e.setAttribute(k, ''); else e.setAttribute(k, v);
  }
  for (const c of kids.flat(2)) { if (c == null || c === false) continue; e.append(c.nodeType ? c : document.createTextNode(String(c))); }
  return e;
}
const $ = (s, r = document) => r.querySelector(s);
const bidang = (label, el, catatan) => h('div', { class: 'bidang' }, h('label', { for: el.id }, label), el, catatan ? h('small', { class: 'catatan' }, catatan) : null);
const opsi = (daftar, nilai) => daftar.map((o) => { const [v, t] = Array.isArray(o) ? o : [o, o]; return h('option', { value: v, selected: v === nilai }, t); });
const waktu = (iso) => new Date(iso).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
function toast(m) { document.querySelectorAll('.toast').forEach((x) => x.remove()); const t = h('div', { class: 'toast', role: 'status' }, m); document.body.append(t); setTimeout(() => t.remove(), 3800); }
function dialog(judul, isi, aksi = []) {
  const d = h('dialog', { 'aria-labelledby': 'dlgH' }, h('h2', { id: 'dlgH' }, judul), isi, h('div', { class: 'aksi-dialog' }, aksi.map((a) => h('button', { type: 'button', class: a.kelas || '', onclick: async (e) => { e.target.disabled = true; try { if (await a.fn(d) !== false) d.close(); } finally { e.target.disabled = false; } } }, a.label))));
  d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal(); return d;
}
const galat = (el, e) => { el.replaceChildren(h('div', { class: 'pesan', role: 'alert' }, ...String(e.message || e).split('\n').map((l, i) => [i ? h('br') : null, l]))); el.hidden = false; el.focus && el.focus(); };

/* ---------- memuat basis data dari penyimpanan ---------- */
async function paralel(daftar, n, fn) { const out = new Array(daftar.length); let i = 0; await Promise.all(Array.from({ length: Math.min(n, daftar.length) }, async () => { while (i < daftar.length) { const k = i++; out[k] = await fn(daftar[k]); } })); return out; }
const cabangUser = () => 'kontribusi/' + S.login.toLowerCase();
const tetapDiMain = (path) => ['data/pengguna.json', 'data/peran.json', 'data/izin.json'].includes(path);

async function muat() {
  const st = S.store;
  const peta = new Map((await st.pohon()).map((x) => [x.path, { ...x, ref: st.cabang }]));
  if (st.mode === 'github' && S.login && await st.adaCabang(cabangUser())) {
    for (const x of await st.pohon(cabangUser())) { const m = peta.get(x.path); if (!tetapDiMain(x.path) && (!m || m.sha !== x.sha)) peta.set(x.path, { ...x, ref: cabangUser() }); }
  }
  const db = { kanal: [], penulis: [], peran: [], izin: [], pengguna: [], pengaturan: {}, artikel: [], kiriman: [] };
  S.sha = {}; S.ref = {};
  await paralel([...peta.values()].filter((x) => !x.path.split('/').pop().startsWith('_') && !x.path.includes('/skema/')), 8, async (x) => {
    const kunci = 'dekil_admin_c_' + x.sha; let teks = x.sha.startsWith('lokal') || x.sha === 'dasar' ? null : sessionStorage.getItem(kunci);
    if (teks == null) { teks = await st.bacaTeks(x.path, x.ref); if (!x.sha.startsWith('lokal') && x.sha !== 'dasar') { try { sessionStorage.setItem(kunci, teks); } catch (e) {} } }
    let o; try { o = JSON.parse(teks); } catch (e) { return; }
    S.sha[x.path] = x.sha; S.ref[x.path] = x.ref;
    const f = x.path.split('/').pop();
    if (x.path.startsWith('data/artikel/')) db.artikel.push({ ...o, _path: x.path }); else if (x.path.startsWith('data/kiriman/')) db.kiriman.push({ ...o, _path: x.path });
    else if (/^data\/(kanal|penulis|peran|izin|pengguna|pengaturan)\.json$/.test(x.path)) db[f.replace('.json', '')] = o;
  });
  S.db = db;
}
const bersih = (o) => JSON.parse(JSON.stringify(o, (k, v) => (k.startsWith('_') ? undefined : v)));
const izinDB = () => ({ pengguna: S.db.pengguna, peran: S.db.peran });
const bisa = (i) => S.p.izin.has(i);

/* ---------- komit perubahan (dengan pemeriksaan hak akses yang sama seperti CI) ---------- */
async function komit(perubahan, pesan) {
  const masalah = cekPerubahan(izinDB(), S.login, perubahan.map(({ path, aksi, sebelum, sesudah }) => ({ path, aksi, sebelum: sebelum && bersih(sebelum), sesudah: sesudah && bersih(sesudah) })));
  if (masalah.length) throw new Error('Ditolak oleh aturan hak akses:\n' + masalah.join('\n'));
  const st = S.store; let lewatCabang = false;
  const pesanLengkap = `${pesan} (oleh @${S.login})`;
  for (const c of perubahan) {
    const langsung = st.mode === 'lokal' || !c.path.startsWith('data/artikel/') || bisa('artikel.terbitkan');
    const opt = { sha: S.sha[c.path], pesan: pesanLengkap };
    if (!langsung) { await st.pastikanCabang(cabangUser()); opt.cabang = cabangUser(); lewatCabang = true; }
    if (c.aksi === 'hapus') await st.hapus(c.path, opt); else S.sha[c.path] = await st.tulis(c.path, bersih(c.sesudah), opt);
  }
  if (lewatCabang) await st.bukaPR({ judul: `Kontribusi dari @${S.login}`, head: cabangUser(), isi: `Perubahan artikel oleh @${S.login} melalui Panel Admin.\n\n${pesan}` });
  await muat();
  return lewatCabang;
}

/* ---------- masuk ---------- */
function layarMasuk(pesan) {
  const simpan = (() => { try { return JSON.parse(localStorage.getItem(CFG) || '{}'); } catch (e) { return {}; } })();
  const f = { pemilik: h('input', { id: 'fPemilik', value: simpan.pemilik || '', autocomplete: 'off' }), nama: h('input', { id: 'fRepo', value: simpan.nama || '', autocomplete: 'off' }), cabang: h('input', { id: 'fCabang', value: simpan.cabang || 'main', autocomplete: 'off' }), token: h('input', { id: 'fToken', type: 'password', autocomplete: 'off', spellcheck: 'false' }), ingat: h('input', { id: 'fIngat', type: 'checkbox' }) };
  const err = h('div', { id: 'err', tabindex: '-1', hidden: !pesan }); if (pesan) galat(err, pesan);
  const peranUji = h('select', { id: 'fPeranUji' }, opsi([['administrator', 'Administrator'], ['pemred', 'Pemimpin Redaksi'], ['redaktur', 'Redaktur Kanal'], ['moderator', 'Moderator'], ['reporter', 'Reporter / Penulis'], ['kontributor', 'Kontributor / Kolumnis']]));
  app.replaceChildren(h('main', { id: 'utama', tabindex: '-1' }, h('div', { class: 'login' },
    h('h1', {}, 'Panel Admin dekil.io'),
    h('p', {}, 'Masuk memakai akun GitHub. Hak aksesmu ditentukan oleh peran yang tercatat di data/pengguna.json.'),
    err,
    h('form', { id: 'fMasuk', style: 'display:grid;gap:12px', onsubmit: async (e) => {
      e.preventDefault(); err.hidden = true;
      const cfg = { pemilik: f.pemilik.value.trim(), nama: f.nama.value.trim(), cabang: f.cabang.value.trim() || 'main' };
      if (!cfg.pemilik || !cfg.nama || !f.token.value) { galat(err, 'Lengkapi pemilik, repositori, dan token.'); return; }
      const btn = e.submitter; btn.disabled = true; btn.textContent = 'Memeriksa…';
      try {
        localStorage.setItem(CFG, JSON.stringify(cfg));
        const gh = new GitHub({ ...cfg, token: f.token.value.trim() });
        await masuk(gh, f.ingat.checked);
      } catch (x) { galat(err, x); btn.disabled = false; btn.textContent = 'Masuk dengan GitHub'; }
    } },
      h('div', { class: 'baris2' }, bidang('Pemilik repositori', f.pemilik), bidang('Nama repositori', f.nama)),
      bidang('Cabang utama', f.cabang),
      bidang('Token akses GitHub', f.token, 'Gunakan fine-grained token khusus repositori ini: Contents (Read & write), Pull requests (Read & write), Metadata (Read). Token tidak dikirim ke server mana pun selain api.github.com.'),
      h('div', { class: 'pilih' }, f.ingat, h('label', { for: 'fIngat' }, 'Ingat token di perangkat ini (hindari di komputer bersama)')),
      h('button', { class: 'utama', type: 'submit' }, 'Masuk dengan GitHub')),
    h('hr'),
    h('h2', { style: 'margin:0;font-size:16px' }, 'Coba tanpa GitHub (Mode Uji)'),
    h('p', {}, 'Menjelajahi panel dengan akun contoh. Perubahan hanya tersimpan di browser ini dan tidak mengubah situs.'),
    h('div', { class: 'alat' }, bidang('Masuk sebagai', peranUji), h('button', { type: 'button', id: 'bUji', onclick: async () => { try { await masukUji(peranUji.value); } catch (x) { galat(err, x); } } }, 'Masuk Mode Uji')))));
  $('#utama').focus();
}

async function ambilSkema() { S.skema = await (await fetch('../data/skema/skema.json')).json(); }
async function masuk(store, ingat) {
  await ambilSkema();
  S.store = store; S.login = await store.siapa(); await muat();
  S.p = profil(izinDB(), S.login);
  if (!S.p || !S.p.izin.has('panel.akses')) {
    const l = S.login; S.store = null; S.p = null; S.login = '';
    throw new Error(`Akun GitHub @${l} belum terdaftar sebagai pengguna aktif dengan akses panel. Minta administrator menambahkannya di data/pengguna.json.`);
  }
  try { (ingat ? localStorage : sessionStorage).setItem(TOK, store.token); (ingat ? sessionStorage : localStorage).removeItem(TOK); } catch (e) {}
  location.hash = '#/dasbor'; tampil();
}
async function masukUji(idPeran) {
  await ambilSkema();
  const pj = async (n) => (await fetch(`../data/${n}.json`)).json();
  const [peran, kanal, pengguna] = await Promise.all([pj('peran'), pj('kanal'), pj('pengguna')]);
  const virt = peran.filter((p) => p.id !== 'pembaca').map((p) => ({ id: 'u-uji-' + p.id, nama: 'Uji ' + p.nama, github: 'uji-' + p.id, peran: p.id, kanal: p.lingkup_kanal === 'ditugaskan' ? [kanal[1].id] : [], aktif: true }));
  const st = new Lokal('uji-' + idPeran); st.virt = [...pengguna, ...virt]; st.cabang = 'main';
  const asli = st.bacaTeks.bind(st);
  st.bacaTeks = async (path) => (path === 'data/pengguna.json' && !(path in st.ov) ? JSON.stringify(st.virt) : asli(path));
  S.store = st; S.login = 'uji-' + idPeran; await muat(); S.p = profil(izinDB(), S.login);
  location.hash = '#/dasbor'; tampil();
}
function keluar() { try { sessionStorage.removeItem(TOK); localStorage.removeItem(TOK); } catch (e) {} S.store = null; S.db = null; S.p = null; layarMasuk(); }

/* ---------- kerangka ---------- */
const MENU = [
  ['dasbor', 'Dasbor', () => true], ['artikel', 'Artikel', () => bisa('artikel.buat') || bisa('artikel.lihat.semua') || bisa('artikel.edit.sendiri')],
  ['kiriman', 'Kiriman Pembaca', () => bisa('kiriman.lihat')], ['kanal', 'Kanal', () => bisa('kanal.kelola')], ['penulis', 'Penulis', () => bisa('penulis.kelola')],
  ['pengguna', 'Pengguna & Peran', () => bisa('pengguna.kelola') || bisa('peran.lihat')], ['pengaturan', 'Pengaturan', () => bisa('pengaturan.ubah')], ['riwayat', 'Riwayat', () => bisa('log.lihat')]
];
function tampil() {
  const [, rute = 'dasbor', arg] = location.hash.replace(/^#\/?/, '#/').split('/');
  const ada = MENU.find((m) => m[0] === rute && m[2]());
  const aktif = ada ? rute : 'dasbor';
  const isi = h('main', { id: 'utama', class: 'isi', tabindex: '-1' });
  app.replaceChildren(
    S.store.mode === 'lokal' ? h('div', { class: 'mode-uji', role: 'region', 'aria-label': 'Mode uji' }, 'MODE UJI — akun contoh; perubahan hanya di browser ini dan tidak mengubah situs. ', h('button', { type: 'button', onclick: () => { S.store.reset(); muat().then(tampil); toast('Data uji direset'); } }, 'Reset data uji')) : null,
    h('div', { class: 'kerangka' },
      h('nav', { class: 'samping', 'aria-label': 'Menu panel' }, h('div', { class: 'merek' }, 'dekil.io'),
        MENU.filter((m) => m[2]()).map(([id, t]) => h('a', { class: 'menu', href: '#/' + id, 'aria-current': id === aktif ? 'page' : null }, t)),
        h('div', { class: 'akun' }, h('div', {}, h('b', {}, S.p.user.nama), h('br'), '@' + S.login), h('span', { class: 'lencana', id: 'peranSaya' }, S.p.peran.nama), h('button', { type: 'button', id: 'bKeluar', onclick: keluar }, 'Keluar'))),
      isi));
  const peta = { dasbor: vDasbor, artikel: vArtikel, kiriman: vKiriman, kanal: vKanal, penulis: vPenulis, pengguna: vPengguna, pengaturan: vPengaturan, riwayat: vRiwayat };
  isi.replaceChildren(...[].concat(peta[aktif](arg, isi)).filter(Boolean));
  document.title = (MENU.find((m) => m[0] === aktif) || [])[1] + ' — Panel Admin dekil.io';
}
addEventListener('hashchange', () => { if (S.store && S.p) tampil(); });

/* ---------- Dasbor ---------- */
function vDasbor() {
  const a = S.db.artikel, hit = (s) => a.filter((x) => x.status === s).length, masuk = S.db.kiriman.filter((k) => k.status === 'masuk').length;
  const milik = a.filter((x) => x.penulis === S.p.user.nama && x.status !== 'terbit').length;
  const kel = {}; (S.db.izin || []).filter((i) => S.p.izin.has(i.id)).forEach((i) => (kel[i.kelompok] = kel[i.kelompok] || []).push(i.nama));
  return [h('h1', {}, `Selamat datang, ${S.p.user.nama}`),
    h('div', { class: 'grid' },
      [['Terbit', hit('terbit')], ['Draf', hit('draf')], ['Menunggu tinjauan', hit('ditinjau')], bisa('kiriman.lihat') ? ['Kiriman baru', masuk] : ['Naskah saya (belum terbit)', milik]].map(([t, n]) => h('div', { class: 'kartu angka' }, n, h('small', {}, t)))),
    h('section', { class: 'kartu', 'aria-labelledby': 'hPeran' }, h('h2', { id: 'hPeran' }, `Peran: ${S.p.peran.nama}`), h('p', { class: 'catatan' }, S.p.peran.deskripsi),
      S.p.peran.lingkup_kanal === 'ditugaskan' ? h('p', {}, 'Kanal yang ditugaskan: ', S.p.user.kanal.join(', ') || '—') : null,
      Object.entries(kel).map(([g, l]) => h('div', {}, h('b', {}, g + ': '), l.join('; ')))),
    h('p', { class: 'catatan' }, 'Perubahan baru terlihat di situs setelah proses build dan deploy otomatis selesai.')];
}

/* ---------- Artikel ---------- */
function vArtikel(arg) {
  if (arg === 'baru') return vEditor(null);
  if (arg && arg.startsWith('edit:')) return vEditor(decodeURIComponent(arg.slice(5)));
  const dapat = S.db.artikel.filter((a) => (bisa('artikel.lihat.semua') ? (S.p.peran.lingkup_kanal === 'semua' || S.p.user.kanal.includes(a.kanal)) : a.penulis === S.p.user.nama));
  const F = S.filter, kanalOpsi = [['', 'Semua kanal'], ...[...new Set(dapat.map((a) => a.kanal))].sort().map((k) => [k, k])];
  const q = h('input', { id: 'fQ', type: 'search', value: F.q, placeholder: 'Cari judul atau penulis…', 'aria-label': 'Cari' });
  const sSt = h('select', { id: 'fSt', 'aria-label': 'Status' }, opsi([['', 'Semua status'], ...STATUS_SEMUA.map((x) => [x, x])], F.status));
  const sKa = h('select', { id: 'fKa', 'aria-label': 'Kanal' }, opsi(kanalOpsi, F.kanal));
  const sJe = h('select', { id: 'fJe', 'aria-label': 'Jenis' }, opsi([['', 'Semua jenis'], ...JENIS_SEMUA.map((x) => [x, x])], F.jenis));
  const wadah = h('div', { class: 'tabel-bungkus' });
  const gambar = () => {
    F.q = q.value; F.status = sSt.value; F.kanal = sKa.value; F.jenis = sJe.value;
    const t = F.q.toLowerCase();
    const l = dapat.filter((a) => (!F.status || a.status === F.status) && (!F.kanal || a.kanal === F.kanal) && (!F.jenis || a.jenis === F.jenis) && (!t || (a.judul + ' ' + a.penulis).toLowerCase().includes(t))).sort((a, b) => Date.parse(b.tayang) - Date.parse(a.tayang));
    wadah.replaceChildren(l.length ? h('table', {}, h('caption', {}, `${l.length} artikel${l.length > 60 ? ' (60 teratas ditampilkan)' : ''}`),
      h('thead', {}, h('tr', {}, ['Judul', 'Jenis', 'Kanal', 'Status', 'Penulis', 'Tayang', 'Aksi'].map((c) => h('th', { scope: 'col' }, c)))),
      h('tbody', {}, l.slice(0, 60).map((a) => h('tr', {}, h('td', { class: 'judul-sel' }, a.judul), h('td', {}, a.jenis), h('td', {}, a.kanal), h('td', {}, h('span', { class: 'lencana ' + a.status }, a.status)), h('td', {}, a.penulis), h('td', {}, waktu(a.tayang)),
        h('td', { class: 'aksi' }, bolehEditArtikel(S.p, a) ? h('a', { href: '#/artikel/edit:' + encodeURIComponent(a.slug), 'aria-label': 'Edit: ' + a.judul }, 'Edit') : h('span', { class: 'catatan' }, 'Lihat saja')))))) : h('p', { class: 'kosong' }, 'Belum ada artikel yang cocok.'));
  };
  [q, sSt, sKa, sJe].forEach((e) => e.addEventListener('input', gambar)); gambar();
  return [h('h1', {}, 'Artikel'), h('div', { class: 'alat' }, h('div', { class: 'rentang' }, q), sSt, sKa, sJe, bisa('artikel.buat') ? h('a', { href: '#/artikel/baru', class: 'tombol utama', id: 'aBaru' }, '+ Artikel baru') : null), wadah];
}

const isiKeTeks = (bl = []) => bl.map((b) => (b.t === 'h2' ? `## ${b.v}` : b.t === 'quote' ? `> ${b.v}${b.cite ? ' | ' + b.cite : ''}` : b.t === 'baca' ? `[baca:${b.id}]` : b.t === 'img' ? `[gambar:${b.seed}|${b.cap}]` : b.v)).join('\n\n');
const teksKeIsi = (t) => t.replace(/\r\n/g, '\n').split(/\n{2,}/).map((s) => s.trim()).filter(Boolean).map((s) => {
  let m;
  if (s.startsWith('## ')) return { t: 'h2', v: s.slice(3).trim() };
  if (s.startsWith('> ')) { const [v, c = ''] = s.slice(2).split(' | '); return { t: 'quote', v: v.trim(), cite: c.trim() || 'Redaksi' }; }
  if ((m = /^\[baca:(\d+)\]$/.exec(s))) return { t: 'baca', id: +m[1] };
  if ((m = /^\[gambar:(\d+)\|([\s\S]*)\]$/.exec(s))) return { t: 'img', seed: +m[1], cap: m[2].trim() };
  return { t: 'p', v: s.replace(/\n/g, ' ') };
});

function vEditor(slug) {
  const ada = slug ? S.db.artikel.find((a) => a.slug === slug) : null;
  if (slug && (!ada || !bolehLihatArtikel(S.p, ada))) return h('p', { class: 'kosong' }, 'Artikel tidak ditemukan.');
  if (ada && !bolehEditArtikel(S.p, ada)) return [h('h1', {}, ada.judul), h('div', { class: 'pesan' }, 'Kamu tidak berhak mengedit artikel ini (status, kanal, atau pemilik tidak sesuai peranmu).'), h('p', {}, h('a', { href: '#/artikel' }, '← Kembali'))];
  const pr = S.p.peran, lingkup = (k) => pr.lingkup_kanal === 'semua' || S.p.user.kanal.includes(k.id);
  const kanalL = S.db.kanal.filter(lingkup), jenisL = pr.jenis_diizinkan || JENIS_SEMUA;
  const statusL = [...new Set([...(pr.status_diizinkan || []), ...(ada ? [ada.status] : [])])];
  const o = ada || { jenis: jenisL[0], status: statusL[0] || 'draf', kanal: kanalL[0] && kanalL[0].id, penulis: S.p.user.nama, tag: [], tayang: new Date().toISOString() };
  const lokal = (iso) => { const d = new Date(iso); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); };
  const el = {
    judul: h('input', { id: 'eJudul', value: o.judul || '', maxlength: 200 }), kanal: h('select', { id: 'eKanal' }, opsi(kanalL.map((k) => [k.id, k.id]), o.kanal)), sub: h('select', { id: 'eSub' }),
    jenis: h('select', { id: 'eJenis' }, opsi(jenisL, o.jenis)), status: h('select', { id: 'eStatus' }, opsi(statusL, o.status)),
    tayang: h('input', { id: 'eTayang', type: 'datetime-local', value: lokal(o.tayang) }),
    penulis: h('input', { id: 'ePenulis', value: o.penulis || '', list: 'dlPenulis', readonly: !bisa('artikel.edit.semua') }),
    editor: h('input', { id: 'eEditor', value: o.editor || '' }), tag: h('input', { id: 'eTag', value: (o.tag || []).join(', ') }),
    ringkasan: h('textarea', { id: 'eRingkasan', maxlength: 400 }, o.ringkasan || ''), lead: h('textarea', { id: 'eLead' }, o.lead || ''),
    isi: h('textarea', { id: 'eIsi', style: 'min-height:320px' }, isiKeTeks(o.isi))
  };
  const subIsi = () => { const k = S.db.kanal.find((x) => x.id === el.kanal.value); el.sub.replaceChildren(...opsi((k && k.subkanal) || [], o.subkanal)); };
  el.kanal.addEventListener('change', subIsi); subIsi();
  const err = h('div', { id: 'eErr', tabindex: '-1', hidden: true });
  const simpan = async (btn) => {
    err.hidden = true;
    const tag = el.tag.value.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean), isi = teksKeIsi(el.isi.value);
    const id = ada ? ada.id : Math.max(0, ...S.db.artikel.map((a) => a.id)) + 1, slugBaru = ada ? ada.slug : slugify(el.judul.value);
    if (!ada && S.db.artikel.some((a) => a.slug === slugBaru)) return galat(err, `Slug "${slugBaru}" sudah dipakai. Ubah judul agar berbeda.`);
    const baru = { ...bersih(ada || {}), id, slug: slugBaru, judul: el.judul.value.trim(), kanal: el.kanal.value, subkanal: el.sub.value || undefined, jenis: el.jenis.value, status: el.status.value,
      penulis: el.penulis.value.trim(), tag, ringkasan: el.ringkasan.value.trim(), tayang: new Date(el.tayang.value || Date.now()).toISOString(), seed: ada ? ada.seed : 900 + id };
    if (el.editor.value.trim()) baru.editor = el.editor.value.trim(); else delete baru.editor;
    if (isi.length) { baru.isi = isi; baru.lead = el.lead.value.trim() || baru.ringkasan; baru.menit_baca = Math.max(1, Math.round(isi.map((b) => b.v || '').join(' ').split(/\s+/).length / 200)); } else { delete baru.isi; delete baru.lead; }
    const salah = cek(baru, S.skema.artikel);
    if (salah.length) return galat(err, 'Data belum valid:\n' + salah.join('\n'));
    btn.disabled = true;
    try {
      const pr2 = await komit([{ path: `data/artikel/${slugBaru}.json`, aksi: ada ? 'ubah' : 'tambah', sebelum: ada, sesudah: baru }], `artikel: ${ada ? 'ubah' : 'tambah'} ${slugBaru}`);
      toast(pr2 ? 'Tersimpan di cabang kontribusimu; pull request dibuka untuk ditinjau redaktur.' : 'Artikel tersimpan.'); location.hash = '#/artikel';
    } catch (e) { galat(err, e); } finally { btn.disabled = false; }
  };
  const hapus = () => dialog('Hapus artikel?', h('p', {}, `"${ada.judul}" akan dihapus dari repositori (riwayat Git tetap menyimpannya).`), [{ label: 'Batal' }, { label: 'Hapus', kelas: 'bahaya', fn: async () => { try { await komit([{ path: ada._path, aksi: 'hapus', sebelum: ada, sesudah: null }], `artikel: hapus ${ada.slug}`); toast('Artikel dihapus.'); location.hash = '#/artikel'; } catch (e) { galat(err, e); } } }].map((a) => ({ fn: () => true, ...a })));
  return [h('h1', {}, ada ? 'Edit artikel' : 'Artikel baru'), err,
    h('datalist', { id: 'dlPenulis' }, S.db.penulis.map((p) => h('option', { value: p.nama }))),
    h('form', { class: 'editor', onsubmit: (e) => { e.preventDefault(); simpan(e.submitter); } },
      h('div', { class: 'kolom kartu' }, bidang('Judul', el.judul), bidang('Ringkasan (maks. 400 karakter)', el.ringkasan), bidang('Lead / pembuka', el.lead, 'Opsional. Dipakai bila artikel punya isi lengkap.'),
        bidang('Isi artikel', el.isi, 'Pisahkan paragraf dengan baris kosong. "## Judul" = subjudul · "> kutipan | sumber" = kutipan · "[baca:ID]" = Baca juga · "[gambar:SEED|keterangan]" = gambar. Kosongkan bila hanya berupa daftar tanpa naskah lengkap.')),
      h('div', { class: 'kolom kartu' }, bidang('Jenis', el.jenis), bidang('Kanal', el.kanal), bidang('Subkanal', el.sub), bidang('Status', el.status, 'Menerbitkan artikel hanya untuk peran yang berhak.'), bidang('Waktu tayang', el.tayang), bidang('Penulis', el.penulis), bidang('Editor', el.editor), bidang('Tag (pisahkan koma)', el.tag),
        h('div', { class: 'alat' }, h('button', { type: 'submit', class: 'utama', id: 'bSimpanArtikel' }, 'Simpan'), h('a', { href: '#/artikel' }, 'Batal'), ada && bisa('artikel.hapus') ? h('button', { type: 'button', class: 'bahaya', onclick: hapus }, 'Hapus') : null)))];
}

/* ---------- Kiriman pembaca ---------- */
function vKiriman() {
  const urut = [...S.db.kiriman].sort((a, b) => Date.parse(b.dikirim) - Date.parse(a.dikirim));
  const lingkup = (k) => !k.kanal || S.p.peran.lingkup_kanal === 'semua' || S.p.user.kanal.includes(k.kanal);
  const l = urut.filter(lingkup);
  const tabel = l.length ? h('div', { class: 'tabel-bungkus' }, h('table', {}, h('caption', {}, `${l.length} kiriman`), h('thead', {}, h('tr', {}, ['Judul', 'Jenis', 'Pengirim', 'Dikirim', 'Status', 'Aksi'].map((c) => h('th', { scope: 'col' }, c)))),
    h('tbody', {}, l.map((k) => h('tr', {}, h('td', { class: 'judul-sel' }, k.judul), h('td', {}, k.jenis), h('td', {}, k.nama), h('td', {}, waktu(k.dikirim)), h('td', {}, h('span', { class: 'lencana ' + k.status }, k.status)), h('td', { class: 'aksi' }, h('button', { type: 'button', onclick: () => tinjau(k), 'aria-label': 'Tinjau: ' + k.judul }, 'Tinjau'))))))) : h('p', { class: 'kosong' }, 'Belum ada kiriman pembaca.');
  return [h('h1', {}, 'Kiriman Pembaca'), h('p', { class: 'catatan' }, 'Opini, kolom, dan gagasan dari pembaca. Moderator menyaring; redaktur menjadikannya draf artikel.'),
    bisa('kiriman.moderasi') ? h('div', { class: 'alat' }, h('button', { type: 'button', id: 'bImpor', onclick: impor }, 'Impor kiriman (.json)')) : null, tabel];
}
function tinjau(k) {
  const err = h('div', { tabindex: '-1', hidden: true }), alasan = h('input', { id: 'kAlasan', maxlength: 500, placeholder: 'Alasan penolakan (wajib bila menolak)' });
  const kanalPil = h('select', { id: 'kKanalPil' }, opsi(S.db.kanal.filter((c) => S.p.peran.lingkup_kanal === 'semua' || S.p.user.kanal.includes(c.id)).map((c) => [c.id, c.id]), k.kanal));
  const ubah = async (sesudah, pesan) => { try { await komit([{ path: k._path, aksi: 'ubah', sebelum: k, sesudah }], pesan); toast('Kiriman diperbarui.'); tampil(); } catch (e) { galat(err, e); return false; } };
  const aksi = [{ label: 'Tutup', fn: () => true }];
  if (k.status === 'masuk' && bisa('kiriman.moderasi')) {
    aksi.push({ label: 'Tolak', kelas: 'bahaya', fn: async () => { if (!alasan.value.trim()) { galat(err, 'Isi alasan penolakan.'); return false; } return ubah({ ...bersih(k), status: 'ditolak', alasan: alasan.value.trim(), ditinjau_oleh: S.login }, `kiriman: tolak ${k.id}`); } });
    aksi.push({ label: 'Setujui', kelas: 'utama', fn: () => ubah({ ...bersih(k), status: 'disetujui', ditinjau_oleh: S.login }, `kiriman: setujui ${k.id}`) });
  }
  if (k.status === 'disetujui' && !k.artikel_id && bisa('artikel.buat') && bisa('kiriman.moderasi')) aksi.push({ label: 'Jadikan draf artikel', kelas: 'utama', fn: async () => {
    const id = Math.max(0, ...S.db.artikel.map((a) => a.id)) + 1; let slug = slugify(k.judul), n = 2; while (S.db.artikel.some((a) => a.slug === slug)) slug = slugify(k.judul) + '-' + n++;
    const kn = S.db.kanal.find((c) => c.id === kanalPil.value), isi = teksKeIsi(k.isi), ring = k.isi.replace(/\s+/g, ' ').slice(0, 200).replace(/\s+\S*$/, '') + '…';
    const art = { id, slug, judul: k.judul, kanal: kn.id, subkanal: kn.subkanal.includes('Opini') ? 'Opini' : kn.subkanal[0], jenis: k.jenis, status: 'draf', penulis: k.nama, tag: k.tag || [], ringkasan: ring, tayang: new Date().toISOString(), seed: 900 + id, isi, lead: ring, menit_baca: Math.max(1, Math.round(k.isi.split(/\s+/).length / 200)), sumber_kiriman: k.id };
    const salah = cek(art, S.skema.artikel); if (salah.length) { galat(err, salah.join('\n')); return false; }
    try { await komit([{ path: `data/artikel/${slug}.json`, aksi: 'tambah', sebelum: null, sesudah: art }, { path: k._path, aksi: 'ubah', sebelum: k, sesudah: { ...bersih(k), artikel_id: id } }], `kiriman: jadikan draf ${k.id}`); toast('Draf artikel dibuat.'); location.hash = '#/artikel/edit:' + encodeURIComponent(slug); } catch (e) { galat(err, e); return false; } } });
  dialog(k.judul, h('div', { class: 'kolom', style: 'display:grid;gap:10px' }, err,
    h('p', { class: 'catatan' }, `${k.jenis} · oleh ${k.nama}${k.surel ? ' (' + k.surel + ')' : ''} · ${waktu(k.dikirim)} · kanal usulan: ${k.kanal || '—'} · tag: ${(k.tag || []).join(', ') || '—'}`),
    h('div', { class: 'kiriman-isi' }, k.isi), h('span', { class: 'lencana ' + k.status }, k.status), k.alasan ? h('p', {}, 'Alasan: ' + k.alasan) : null,
    k.status === 'masuk' && bisa('kiriman.moderasi') ? bidang('Alasan penolakan', alasan) : null, k.status === 'disetujui' && !k.artikel_id ? bidang('Kanal untuk draf artikel', kanalPil) : null), aksi);
}
function impor() {
  const ta = h('textarea', { id: 'iJson', placeholder: '{ "id": "k-…", … }', 'aria-label': 'Isi berkas kiriman (JSON)' }), err = h('div', { tabindex: '-1', hidden: true });
  const file = h('input', { type: 'file', id: 'iFile', accept: '.json,application/json', 'aria-label': 'Pilih berkas .json', onchange: async (e) => { if (e.target.files[0]) ta.value = await e.target.files[0].text(); } });
  dialog('Impor kiriman pembaca', h('div', { style: 'display:grid;gap:10px' }, err, h('p', { class: 'catatan' }, 'Tempel isi berkas .json yang dikirim pembaca (dari surel atau GitHub Issue), atau pilih berkasnya.'), file, ta), [{ label: 'Batal', fn: () => true }, { label: 'Impor', kelas: 'utama', fn: async () => {
    try {
      const o = JSON.parse(ta.value); o.status = 'masuk'; delete o.alasan; delete o.artikel_id; delete o.ditinjau_oleh;
      const s = cek(o, S.skema.kiriman); if (s.length) throw new Error('Berkas tidak valid:\n' + s.join('\n'));
      if (S.db.kiriman.some((k) => k.id === o.id)) throw new Error('Kiriman dengan id ini sudah ada.');
      await komit([{ path: `data/kiriman/${o.id}.json`, aksi: 'tambah', sebelum: null, sesudah: o }], `kiriman: impor ${o.id}`); toast('Kiriman diimpor.'); tampil();
    } catch (e) { galat(err, e); return false; } } }]);
}

/* ---------- Editor formulir (Kanal, Penulis, Pengaturan) ---------- */
const inputForm = (id, value = '', type = 'text', attrs = {}) => h('input', { id, type, value: value ?? '', ...attrs });
const areaForm = (id, value = '', rows = 4) => h('textarea', { id, rows }, value ?? '');
const listText = (v) => Array.isArray(v) ? v.join('\n') : '';
const lines = (v) => v.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);

function editorData({ path, title, permission, schemaKey, data, fields, keyName, allowDelete = true }) {
  if (!bisa(permission)) return h('p', { class: 'kosong' }, 'Tidak ada akses.');
  const error = h('div', { tabindex: '-1', hidden: true });
  const saveItem = async (original, values, isNew, close) => {
    const before = data;
    const after = isNew ? [...before, values] : before.map((x) => x[keyName] === original[keyName] ? values : x);
    const errors = [];
    const schemaErrors = after.flatMap((x, i) => cek(x, S.skema[schemaKey]).map((m) => `[${i + 1}] ${m}`));
    errors.push(...schemaErrors);
    const ids = after.map((x) => String(x[keyName]).toLowerCase());
    if (new Set(ids).size !== ids.length) errors.push(`${keyName} tidak boleh duplikat.`);
    if (errors.length) { galat(error, errors.join('\n')); return false; }
    try {
      await komit([{ path, aksi: 'ubah', sebelum: before, sesudah: after }], `${title.toLowerCase()}: ${isNew ? 'tambah' : 'ubah'} ${values[keyName]}`);
      toast(`${title} berhasil disimpan.`); tampil(); return true;
    } catch (e) { galat(error, e); return false; }
  };
  const openEditor = (original = null) => {
    const isNew = !original;
    const model = original ? { ...original } : fields.create();
    const controls = {};
    const form = h('div', { class: 'form-editor' });
    const controlsWrap = h('div', { class: 'form-grid' });
    for (const field of fields.items) {
      const val = model[field.key];
      let control;
      if (field.type === 'textarea') control = areaForm('f_' + field.key, field.array ? listText(val) : val, field.rows || 4);
      else if (field.type === 'color') control = inputForm('f_' + field.key, val, 'color', { class: 'warna-input' });
      else if (field.type === 'number') control = inputForm('f_' + field.key, val, 'number', { min: field.min ?? 0, step: field.step || 1 });
      else control = inputForm('f_' + field.key, val, field.type || 'text', field.attrs || {});
      controls[field.key] = control;
      controlsWrap.append(bidang(field.label, control, field.note));
    }
    form.append(error, controlsWrap);
    dialog(`${isNew ? 'Tambah' : 'Edit'} ${title}`, form, [
      { label: 'Batal', fn: () => true },
      { label: 'Simpan', kelas: 'utama', fn: async () => {
        const next = { ...model };
        for (const field of fields.items) {
          const value = controls[field.key].value;
          next[field.key] = field.array ? lines(value) : field.type === 'number' ? Number(value) : value.trim();
        }
        return saveItem(model, next, isNew);
      } }
    ]);
  };
  const rows = h('div', { class: 'tabel-bungkus' });
  const draw = () => {
    const columns = fields.columns;
    rows.replaceChildren(h('table', {},
      h('thead', {}, h('tr', {}, ...columns.map((c) => h('th', { scope: 'col' }, c.label)), h('th', { scope: 'col' }, 'Aksi'))),
      h('tbody', {}, data.map((item) => h('tr', {},
        ...columns.map((c) => h('td', {}, c.render ? c.render(item) : String(item[c.key] ?? '—'))),
        h('td', { class: 'aksi' },
          h('button', { type: 'button', onclick: () => openEditor(item) }, 'Edit'),
          allowDelete ? h('button', { type: 'button', class: 'bahaya', onclick: () => {
            dialog(`Hapus ${title.toLowerCase()}?`, h('p', {}, `Data “${item[fields.titleKey] || item[keyName]}” akan dihapus dari daftar.`), [
              { label: 'Batal', fn: () => true },
              { label: 'Hapus', kelas: 'bahaya', fn: async () => {
                const after = data.filter((x) => x[keyName] !== item[keyName]);
                try { await komit([{ path, aksi: 'ubah', sebelum: data, sesudah: after }], `${title.toLowerCase()}: hapus ${item[keyName]}`); toast(`${title} dihapus.`); tampil(); return true; }
                catch (e) { toast(e.message); return false; }
              } }
            ]);
          } }, 'Hapus') : null)
      )))
    ));
  };
  draw();
  return [h('h1', {}, title), h('p', { class: 'catatan' }, `Kelola ${title.toLowerCase()} melalui formulir. Data akan divalidasi otomatis sebelum disimpan.`),
    h('div', { class: 'alat' }, h('button', { type: 'button', class: 'utama', onclick: () => openEditor() }, `+ Tambah ${title}`)), rows];
}

function vKanal() {
  return editorData({ path: 'data/kanal.json', title: 'Kanal', permission: 'kanal.kelola', schemaKey: 'kanal', data: S.db.kanal, keyName: 'id',
    fields: { create: () => ({ id: '', nama: '', warna: '#21409a', deskripsi: '', subkanal: [], urutan: S.db.kanal.length + 1 }),
      titleKey: 'nama', items: [
        { key: 'id', label: 'ID kanal', note: 'Gunakan huruf dan angka tanpa spasi.' },
        { key: 'nama', label: 'Nama kanal' }, { key: 'warna', label: 'Warna kanal', type: 'color' },
        { key: 'urutan', label: 'Urutan tampil', type: 'number', min: 1 },
        { key: 'deskripsi', label: 'Deskripsi', type: 'textarea', rows: 3 },
        { key: 'subkanal', label: 'Subkanal', type: 'textarea', array: true, rows: 5, note: 'Satu subkanal per baris.' }
      ], columns: [{ key: 'urutan', label: '#' }, { key: 'nama', label: 'Nama' }, { key: 'id', label: 'ID' }, { key: 'warna', label: 'Warna', render: (x) => h('span', { class: 'swatch' }, h('i', { style: `background:${x.warna}` }), x.warna) }, { key: 'subkanal', label: 'Subkanal', render: (x) => x.subkanal.join(', ') || '—' }] }
  });
}
function vPenulis() {
  return editorData({ path: 'data/penulis.json', title: 'Penulis', permission: 'penulis.kelola', schemaKey: 'penulis', data: S.db.penulis, keyName: 'id',
    fields: { create: () => ({ id: '', nama: '', peran: 'Reporter', bio: '' }), titleKey: 'nama',
      items: [{ key: 'id', label: 'ID penulis', note: 'Gunakan slug unik, contoh: nama-penulis.' }, { key: 'nama', label: 'Nama penulis' },
        { key: 'peran', label: 'Peran / jabatan' }, { key: 'bio', label: 'Biografi singkat', type: 'textarea', rows: 4 }],
      columns: [{ key: 'nama', label: 'Nama' }, { key: 'peran', label: 'Peran' }, { key: 'id', label: 'ID' }, { key: 'bio', label: 'Bio', render: (x) => x.bio || '—' }] }
  });
}
function vPengaturan() {
  if (!bisa('pengaturan.ubah')) return h('p', { class: 'kosong' }, 'Tidak ada akses.');
  const data = S.db.pengaturan;
  const wrap = h('div', { class: 'pengaturan-form' });
  const error = h('div', { tabindex: '-1', hidden: true });
  const fields = {};
  const groups = [
    ['Identitas situs', [['nama','Nama website',data.situs?.nama],['url','URL website',data.situs?.url],['bahasa','Kode bahasa',data.situs?.bahasa]]],
    ['Repositori GitHub', [['pemilik','Pemilik repositori',data.repo?.pemilik],['namaRepo','Nama repositori',data.repo?.nama],['cabang','Cabang utama',data.repo?.cabang]]],
    ['Pengiriman tulisan', [['endpoint','URL endpoint (opsional)',data.kiriman?.endpoint],['surel','Email redaksi',data.kiriman?.surel],['min','Minimal karakter',data.kiriman?.min_karakter,'number'],['maks','Maksimal karakter',data.kiriman?.maks_karakter,'number']]],
    ['Moderasi', [['kata','Kata terlarang (satu per baris)',listText(data.moderasi?.kata_terlarang),'textarea']]]
  ];
  for (const [group, items] of groups) {
    const box = h('section', { class: 'kartu' }, h('h2', {}, group));
    const grid = h('div', { class: 'form-grid' });
    for (const [key, label, value, type] of items) {
      const el = type === 'textarea' ? areaForm('set_' + key, value, 5) : inputForm('set_' + key, value, type || 'text');
      fields[key] = el; grid.append(bidang(label, el));
    }
    box.append(grid); wrap.append(box);
  }
  const jenis = ['opini','kolom','gagasan'];
  const cekJenis = jenis.map((j) => { const c = h('input', { type: 'checkbox', checked: (data.kiriman?.jenis || []).includes(j), value: j }); return h('label', { class: 'pilih' }, c, j); });
  wrap.append(h('section', { class: 'kartu' }, h('h2', {}, 'Jenis tulisan yang diterima'), h('div', { class: 'pilih-bungkus' }, cekJenis)));
  const save = h('button', { type: 'button', class: 'utama', onclick: async (e) => {
    error.hidden = true;
    const next = {
      ...data,
      situs: { ...data.situs, nama: fields.nama.value.trim(), url: fields.url.value.trim(), bahasa: fields.bahasa.value.trim() },
      repo: { ...data.repo, pemilik: fields.pemilik.value.trim(), nama: fields.namaRepo.value.trim(), cabang: fields.cabang.value.trim() },
      kiriman: { ...data.kiriman, endpoint: fields.endpoint.value.trim(), surel: fields.surel.value.trim(), min_karakter: Number(fields.min.value), maks_karakter: Number(fields.maks.value), jenis: cekJenis.filter((x) => x.firstChild.checked).map((x) => x.firstChild.value) },
      moderasi: { ...(data.moderasi || {}), kata_terlarang: lines(fields.kata.value) }
    };
    if (!next.situs.url || !/^https?:\/\//i.test(next.situs.url)) return galat(error, 'URL website harus diawali http:// atau https://.');
    if (!next.repo.pemilik || !next.repo.nama || !next.repo.cabang) return galat(error, 'Lengkapi pemilik, nama repositori, dan cabang GitHub.');
    if (next.kiriman.min_karakter < 1 || next.kiriman.maks_karakter < next.kiriman.min_karakter) return galat(error, 'Rentang karakter kiriman tidak valid.');
    e.target.disabled = true;
    try { await komit([{ path: 'data/pengaturan.json', aksi: 'ubah', sebelum: data, sesudah: next }], 'pengaturan: ubah konfigurasi situs'); toast('Pengaturan berhasil disimpan.'); tampil(); }
    catch (x) { galat(error, x); } finally { e.target.disabled = false; }
  } }, 'Simpan pengaturan');
  return [h('h1', {}, 'Pengaturan situs'), h('p', { class: 'catatan' }, 'Ubah konfigurasi melalui formulir. Token GitHub tidak disimpan di berkas pengaturan ini.'), error, wrap, save];
}

/* ---------- Pengguna & Peran ---------- */
function vPengguna() {
  const kelola = bisa('pengguna.kelola');
  const ubah = (u) => {
    const baru = !u, o = u ? { ...u } : { id: 'u-' + Math.random().toString(36).slice(2, 8), nama: '', github: '', peran: 'reporter', kanal: [], aktif: true };
    const f = { nama: h('input', { id: 'uNama', value: o.nama }), gh: h('input', { id: 'uGh', value: o.github, autocomplete: 'off' }), peran: h('select', { id: 'uPeran' }, opsi(S.db.peran.filter((p) => p.id !== 'pembaca').map((p) => [p.id, p.nama]), o.peran)), aktif: h('input', { id: 'uAktif', type: 'checkbox', checked: o.aktif }) };
    const kanalCek = S.db.kanal.map((k) => h('label', { class: 'pilih' }, h('input', { type: 'checkbox', value: k.id, checked: o.kanal.includes(k.id) }), k.id));
    const err = h('div', { tabindex: '-1', hidden: true });
    dialog(baru ? 'Tambah pengguna' : 'Edit pengguna', h('div', { style: 'display:grid;gap:10px' }, err, bidang('Nama lengkap', f.nama), bidang('Username GitHub', f.gh, 'Akun GitHub yang dipakai untuk masuk ke panel.'), bidang('Peran', f.peran),
      h('fieldset', {}, h('legend', {}, 'Kanal yang ditugaskan (untuk Redaktur)'), h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:4px' }, kanalCek)), h('div', { class: 'pilih' }, f.aktif, h('label', { for: 'uAktif' }, 'Akun aktif'))),
      [{ label: 'Batal', fn: () => true }, { label: 'Simpan', kelas: 'utama', fn: async () => {
        const baruU = { ...o, nama: f.nama.value.trim(), github: f.gh.value.trim(), peran: f.peran.value, kanal: kanalCek.map((l) => l.firstChild).filter((c) => c.checked).map((c) => c.value), aktif: f.aktif.checked };
        const daftar = baru ? [...S.db.pengguna, baruU] : S.db.pengguna.map((x) => (x.id === o.id ? baruU : x));
        const salah = [...cek(baruU, S.skema.pengguna)]; if (new Set(daftar.map((x) => x.github.toLowerCase())).size !== daftar.length) salah.push('Username GitHub sudah dipakai.');
        const pr = S.db.peran.find((p) => p.id === baruU.peran); if (pr && pr.lingkup_kanal === 'ditugaskan' && baruU.aktif && !baruU.kanal.length) salah.push('Peran ini wajib punya kanal yang ditugaskan.');
        if (salah.length) { galat(err, salah.join('\n')); return false; }
        try { await komit([{ path: 'data/pengguna.json', aksi: 'ubah', sebelum: S.db.pengguna, sesudah: daftar }], `pengguna: ${baru ? 'tambah' : 'ubah'} ${baruU.github}`); toast('Pengguna disimpan.'); tampil(); } catch (e) { galat(err, e); return false; } } }]);
  };
  const tabel = h('div', { class: 'tabel-bungkus' }, h('table', {}, h('caption', {}, 'Pengguna panel'), h('thead', {}, h('tr', {}, ['Nama', 'GitHub', 'Peran', 'Kanal', 'Status', kelola ? 'Aksi' : null].map((c) => c && h('th', { scope: 'col' }, c)))),
    h('tbody', {}, S.db.pengguna.map((u) => h('tr', {}, h('td', {}, u.nama), h('td', {}, '@' + u.github), h('td', {}, (S.db.peran.find((p) => p.id === u.peran) || {}).nama || u.peran), h('td', {}, u.kanal.join(', ') || '—'), h('td', {}, h('span', { class: 'lencana ' + (u.aktif ? 'terbit' : 'arsip') }, u.aktif ? 'aktif' : 'nonaktif')), kelola ? h('td', { class: 'aksi' }, h('button', { type: 'button', onclick: () => ubah(u), 'aria-label': 'Edit: ' + u.nama }, 'Edit')) : null)))));
  const izinList = S.db.izin || [];
  const matriks = h('div', { class: 'tabel-bungkus' }, h('table', { class: 'matriks' }, h('caption', {}, 'Matriks hak akses per peran'), h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Hak akses'), S.db.peran.map((p) => h('th', { scope: 'col' }, p.nama)))),
    h('tbody', {}, izinList.map((i) => h('tr', {}, h('th', { scope: 'row' }, i.nama), S.db.peran.map((p) => h('td', {}, p.izin.includes(i.id) ? h('span', { 'aria-label': 'Ya' }, '✓') : h('span', { 'aria-label': 'Tidak', style: 'opacity:.3' }, '–'))))))));
  return [h('h1', {}, 'Pengguna & Peran'), h('p', { class: 'catatan' }, 'Panel hanya dapat dipakai oleh akun GitHub yang terdaftar dan aktif di sini. Penegakan akhir ada di izin repositori GitHub dan pemeriksaan CI.'), kelola ? h('div', { class: 'alat' }, h('button', { type: 'button', class: 'utama', id: 'bTambahUser', onclick: () => ubah(null) }, '+ Tambah pengguna')) : null, tabel, h('h2', {}, 'Peran dan hak akses'), matriks];
}

/* ---------- Riwayat ---------- */
function vRiwayat(_, isi) {
  const wadah = h('div', { class: 'kartu' }, 'Memuat…');
  S.store.riwayat().then((l) => wadah.replaceChildren(l.length ? h('ul', { style: 'list-style:none;margin:0;padding:0;display:grid;gap:8px' }, l.map((c) => h('li', {}, h('b', {}, c.pesan), h('br'), h('span', { class: 'catatan' }, `${c.oleh || ''} · ${waktu(c.waktu)} `), c.url ? h('a', { href: c.url, target: '_blank', rel: 'noopener' }, 'lihat') : null))) : 'Belum ada riwayat.')).catch((e) => galat(wadah, e));
  return [h('h1', {}, 'Riwayat perubahan'), wadah];
}

/* ---------- mulai ---------- */
(async function boot() {
  try {
    const cfg = JSON.parse(localStorage.getItem(CFG) || 'null'), tok = sessionStorage.getItem(TOK) || localStorage.getItem(TOK);
    if (cfg && tok) { try { await masuk(new GitHub({ ...cfg, token: tok }), !!localStorage.getItem(TOK)); return; } catch (e) { layarMasuk(e.message); return; } }
  } catch (e) {}
  layarMasuk();
})();
