/* =====================================================
   dekil.io — Beranda (demo). Konten dummy fiktif.
===================================================== */
'use strict';

const CH = {
  dekilNews:'#0368b1', dekilFinance:'#00875a', dekilInet:'#00a0e3',
  dekilHot:'#e6007e', dekilSport:'#f05a22', Sepakbola:'#00a651',
  dekilOto:'#d1232a', dekilTravel:'#00aeef', dekilFood:'#f7941d',
  dekilHealth:'#2bb673', Wolipop:'#a626aa', dekilX:'#8a8f98',
  '20Dekil':'#e11b22', dekilFoto:'#5b2d90', dekilEdu:'#0072bc',
  dekilHikmah:'#009639', dekilProperti:'#00838f', dekilPop:'#ff4f9a'
};
const NAV_CHANNELS = Object.keys(CH);
const REGIONS = ['dekilJateng','dekilJatim','dekilJabar','dekilSulsel','dekilSumut','dekilBali','dekilSumbagsel','dekilJogja','dekilKalimantan'];
const artUrl = (id) => `artikel.html?id=${id}`;

const HERO = { t:'Libur Nataru di Depan Mata: Panduan Lengkap Perjalanan Aman dan Titik Antisipasi Kemacetan', c:'dekilNews', m:5, s:900, id:1,
  d:'Mulai dari rekayasa lalu lintas, jadwal transportasi tambahan, hingga tips menghadapi cuaca ekstrem — semuanya dirangkum dalam satu panduan.' };
const HERO_SIDE = [
  { t:'Harga Tiket Pesawat Mulai Merangkak Naik, Maskapai Siapkan Kapasitas Tambahan', c:'dekilFinance', m:10, s:901, id:2 },
  { t:'Persaingan Gelar Liga Domestik Memanas, Tiga Tim Berebut Puncak Klasemen', c:'dekilSport', m:15, s:902, id:5 },
  { t:'Musim Hujan Puncak Desember: Perlengkapan yang Wajib Dibawa Saat Bepergian', c:'dekilTravel', m:20, s:903, id:6 },
  { t:'Konser Akhir Tahun Diprediksi Padati Kota Besar, Cek Tips Amankan Tiket dari Penipuan', c:'dekilHot', m:25, s:904, id:3 }
];
const FEED = [
  { t:'Waspada Hujan Lebat dan Angin Kencang di Wilayah Pesisir Pekan Ini, Ini Imbauannya', c:'dekilNews', m:4 },
  { t:'Operator Kereta Tambah Perjalanan Tambahan untuk Libur Akhir Tahun', c:'dekilNews', m:7 },
  { t:'Harga Emas Kembali Menguat, Analis Soroti Sentimen Global', c:'dekilFinance', m:12 },
  { t:'Rupiah Ditutup Menguat Tipis, Ini Faktor Pendorongnya', c:'dekilFinance', m:18 },
  { t:'Review Tablet Rp 3 Jutaan: Layar 120 Hz, Baterai Awet Seharian', c:'dekilInet', m:22, k:'v', b:'08:12' },
  { t:'Tips Aman Belanja Online Jelang Akhir Tahun, Jangan Klik Tautan Mencurigakan', c:'dekilInet', m:27 },
  { t:'5 Resep Kue Kering untuk Suguhan Tahun Baru, Renyah dan Anti Gagal', c:'dekilFood', m:33, k:'f', b:'5 Foto' },
  { t:'Kilas Balik Sepak Bola 2026: Dari Gelar Juara hingga Kejutan Papan Bawah', c:'Sepakbola', m:40, k:'v', b:'02:45' },
  { t:'Jadwal Lengkap Liga Inggris Pekan Ini, Big Match Tersaji Dini Hari Nanti', c:'dekilSport', m:45 },
  { t:'Mobil Listrik Makin Terjangkau, Ini Daftar Model di Bawah Rp 300 Juta', c:'dekilOto', m:52 },
  { t:'7 Destinasi Dingin di Indonesia untuk Liburan Akhir Tahun Tanpa ke Luar Negeri', c:'dekilTravel', m:60, k:'f', b:'7 Foto' },
  { t:'Dokter Ingatkan Risiko Begadang Saat Liburan: Jaga Pola Tidur Tetap Teratur', c:'dekilHealth', m:68 },
  { t:'Tren Gaya Busana 2027: Warna Earth Tone Diprediksi Masih Merajai', c:'Wolipop', m:75 },
  { t:'Kampus Buka Jalur Prestasi 2027, Ini Berkas yang Perlu Disiapkan', c:'dekilEdu', m:82 },
  { t:'Menikmati Sunrise di Puncak Bukit, Spot Foto Favorit Wisatawan', c:'dekilFoto', m:90, k:'f', b:'8 Foto' },
  { t:'Jelang Tahun Baru, Harga Cabai dan Bawang di Pasar Tradisional Mulai Naik', c:'dekilFinance', m:97 },
  { t:'Panduan Aman Mudik Pakai Motor: Cek 6 Komponen Ini Sebelum Berangkat', c:'dekilOto', m:105 },
  { t:'Cerita Perantau Pulang Kampung: Menabung Setahun demi Tiket Kereta', c:'dekilNews', m:118 },
  { t:'Menutup Tahun dengan Muhasabah, Ini Amalan yang Bisa Dikerjakan', c:'dekilHikmah', m:125 },
  { t:'Harga Rumah Subsidi 2027 Diprediksi Stabil, Pengembang Soroti Biaya Material', c:'dekilProperti', m:133 },
  { t:'Viral Video Kucing "Menyanyi" Saat Pemiliknya Karaoke, Lucu Banget!', c:'dekilPop', m:140, k:'v', b:'00:45' },
  { t:'Investigasi: Jejak Sampah Plastik di Sungai Kota dan Upaya Warga Membersihkannya', c:'dekilX', m:150 }
];
const POPULAR = [
  { t:'Cara Cek Jadwal dan Harga Tiket Kereta Tambahan untuk Libur Nataru', c:'dekilNews', m:60 },
  { t:'Daftar Hari Libur dan Cuti Bersama 2027, Siap-siap Long Weekend!', c:'dekilTravel', m:120 },
  { t:'Resep Nastar Lumer Anti Retak, Cocok untuk Pemula', c:'dekilFood', m:180 },
  { t:'Klasemen Sementara Liga Inggris: Persaingan Empat Besar Makin Ketat', c:'dekilSport', m:240 },
  { t:'Kenali Modus Penipuan Tiket Konser Online dan Cara Menghindarinya', c:'dekilInet', m:300 }
];
const COMMENTS = [
  { n:214, t:'Debat Sajian Wajib Tahun Baru: Ketupat atau Bakso? Warganet Ramai-ramai Pilih Kubu' },
  { n:187, t:'Lebih Baik Liburan di Puncak Musim atau Jauh-jauh Hari? Ini Hitungan Biayanya' },
  { n:156, t:'Resolusi 2027 Paling Sering Dibuat Orang Indonesia, Nomor 1 Selalu Sama' }
];
const VIDEOS = [
  { t:'Video: Suasana Stasiun Menjelang Puncak Arus Libur Akhir Tahun', b:'01:38', m:23 },
  { t:'Video: Cara Cepat Bungkus Kado Tahun Baru ala Kreator', b:'03:12', m:60 },
  { t:'Video: Intip Dapur Kue Kering Rumahan yang Kebanjiran Order', b:'05:47', m:120 },
  { t:'Video: Momen Seru Countdown di Berbagai Kota Dunia', b:'02:05', m:180 },
  { t:'Video: Tips Packing Ringan untuk Liburan 3 Hari 2 Malam', b:'04:20', m:240 },
  { t:'Video: Review Kereta Wisata Panoramic, Kaca Jumbo Pemandangan Luas', b:'08:43', m:300 }
];
const RECO = [
  { t:'Trik Pramugari Cek Keamanan Kamar Hotel, Cuma Modal Botol Air Mineral', c:'dekilTravel' },
  { t:'Kenapa Kucing Suka Duduk di Dalam Kardus? Ini Penjelasan Ilmiahnya', c:'dekilInet' },
  { t:'Resep Sup Hangat untuk Malam Tahun Baru, Kuahnya Bikin Nambah', c:'dekilFood' },
  { t:'5 Kebiasaan Kecil yang Bikin Tabungan Liburan Cepat Terkumpul', c:'dekilFinance' },
  { t:'Gaya Layering Outfit Musim Hujan, Tetap Stylish Tanpa Kehujanan', c:'Wolipop' },
  { t:'Sejarah Countdown Tahun Baru, Tradisi yang Sudah Berumur Ratusan Tahun', c:'dekilNews' }
];
const SPECIAL = [
  { n:'12 Konten', c:'dekilFood', topic:'Olahan Ayam Festif Akhir Tahun' },
  { n:'9 Konten', c:'dekilHealth', topic:'Tantangan 10 Ribu Langkah' },
  { n:'20 Konten', c:'dekilTravel', topic:'Wisata Kereta Panoramic Nusantara' },
  { n:'11 Konten', c:'dekilInet', topic:'Panduan Gadget untuk Pelajar' },
  { n:'15 Konten', c:'Wolipop', topic:'Inspirasi Outfit Wisuda' },
  { n:'8 Konten', c:'dekilHikmah', topic:'Kajian Penutup Tahun' }
];
const PHOTOS = [
  { t:'Antrean Penukaran Tiket Konser Mengular Sejak Pagi', b:'8 Foto', m:35 },
  { t:'Penampakan Dekorasi Tahun Baru di Pusat Perbelanjaan', b:'6 Foto', m:50 },
  { t:'Potret Wisatawan Nikmati Sunrise Pertama di Puncak Bukit', b:'10 Foto', m:80 },
  { t:'Kilas Olahraga 2026: Momen-momen Paling Ikonik Tahun Ini', b:'11 Foto', m:110 },
  { t:'Suasana Pasar Tradisional Jelang Malam Tahun Baru', b:'5 Foto', m:140 }
];
const TICKER = [
  'Layanan transportasi umum menambah jam operasional pada malam pergantian tahun',
  'BMKG memprakirakan hujan dengan intensitas sedang-lebat di sejumlah wilayah sore ini',
  'Harga kebutuhan pokok mulai naik menjelang libur panjang akhir tahun',
  'Jadwal lengkap dan rekayasa lalu lintas malam tahun baru segera diumumkan'
];
const TRENDS = ['nataru','harga emas','liga inggris','cuaca ekstrem','resep nastar'];
const PROMOTED = ['Promo Tiket Liburan Akhir Tahun, Diskon s.d. 50%'];
const TAGS = ['libur nataru','harga emas','liga inggris','resep kue kering','cuaca ekstrem','timnas','konser akhir tahun'];
const PH_RANGES = ['nataru','harga emas','liga inggris','cuaca ekstrem','resep nastar','konser akhir tahun'];
const POLL = { q:'Liburan akhir tahun ini kamu ke mana?', opts:[{label:'Bali',v:34},{label:'Bandung',v:21},{label:'Yogyakarta',v:18},{label:'Pulang Kampung',v:40},{label:'Di Rumah Saja',v:12}] };

const $ = (id) => document.getElementById(id);
const svgPh = (label, c, w=400, h=260) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'><rect width='100%' height='100%' fill='${c}'/><text x='50%' y='50%' fill='rgba(255,255,255,.92)' font-family='Arial' font-size='${Math.max(14,Math.round(w/12))}' font-weight='bold' text-anchor='middle' dominant-baseline='middle'>${label}</text></svg>`);
const imgTag = (seed, w, h, ch) => `<img src="https://picsum.photos/seed/dtk${seed}/${w}/${h}" alt="" loading="lazy" data-ph="${ch}" data-w="${w}" data-h="${h}">`;
document.addEventListener('error', (e) => { const t = e.target; if (t.tagName === 'IMG' && t.dataset.ph) { t.src = svgPh(t.dataset.ph, CH[t.dataset.ph] || '#21409A', +t.dataset.w || 400, +t.dataset.h || 260); delete t.dataset.ph; } }, true);
const timeAgo = (m) => m < 60 ? `${m} menit yang lalu` : m < 1440 ? `${Math.floor(m/60)} jam yang lalu` : `${Math.floor(m/1440)} hari yang lalu`;
const metaHtml = (c, m) => `<div class="meta"><span class="ch" style="color:${CH[c]||'#888'}">${c}</span><span>|</span><span>${timeAgo(m)}</span></div>`;
const PLAY_SVG = `<svg viewBox="0 0 24 24" width="16" height="16" fill="#fff"><path d="M8 5v14l11-7z"/></svg>`;
const CAM_SVG = `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="#fff" stroke-width="2"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.2"/></svg>`;
const badgeHtml = (a) => a.k === 'v' ? `<span class="play-overlay"><span>${PLAY_SVG}</span></span><span class="badge">${PLAY_SVG.replace('width="16" height="16"','width="10" height="10"')} ${a.b}</span>` : a.k === 'f' ? `<span class="badge">${CAM_SVG} ${a.b}</span>` : '';

let toastTimer;
function toast(msg) { const el = $('toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2600); }

function renderNav() {
  $('navList').innerHTML = NAV_CHANNELS.map(c => `<a href="#" class="nav-link" style="--ch:${CH[c]}" data-demo>${c}</a>`).join('') + `<a href="#" class="nav-link" style="--ch:#21409A" data-demo>Indeks</a>`;
  $('drawerChannels').innerHTML = NAV_CHANNELS.map(c => `<a href="#" data-demo style="color:${CH[c]}">${c}</a>`).join('');
  $('drawerRegions').innerHTML = REGIONS.map(c => `<a href="#" data-demo>${c}</a>`).join('');
}
function renderHero() {
  const a = HERO;
  $('heroFeatured').innerHTML = `<a href="${artUrl(a.id)}"><div class="thumb">${imgTag(a.s,720,405,a.c)}</div></a>
    <h1><a href="${artUrl(a.id)}">${a.t}</a></h1><p>${a.d}</p>${metaHtml(a.c,a.m)}`;
  $('heroSide').innerHTML = HERO_SIDE.map(a => `<article class="hero-card">
    <a href="${artUrl(a.id)}"><div class="thumb">${imgTag(a.s,360,225,a.c)}${badgeHtml(a)}</div></a>
    <h3><a href="${artUrl(a.id)}">${a.t}</a></h3>${metaHtml(a.c,a.m)}</article>`).join('');
}
let shown = 8, query = '';
function renderFeed() {
  const list = FEED.filter(a => a.t.toLowerCase().includes(query.toLowerCase()));
  const slice = list.slice(0, shown);
  $('feedList').innerHTML = slice.length ? slice.map((a, i) => `<article class="feed-item">
    <div class="feed-text"><h3><a href="${artUrl(i+1)}">${a.t}</a></h3>${metaHtml(a.c,a.m)}</div>
    <a href="${artUrl(i+1)}" class="thumb-link"><div class="thumb">${imgTag(100+i,320,208,a.c)}${badgeHtml(a)}</div></a></article>`).join('')
    : `<p class="feed-info">Tidak ada berita yang cocok dengan pencarianmu.</p>`;
  const info = $('feedInfo');
  if (query) { info.hidden = false; info.textContent = `${list.length} hasil untuk "${query}"`; } else info.hidden = true;
  const btn = $('loadMoreBtn');
  if (shown >= list.length) { btn.disabled = true; btn.textContent = 'Semua berita telah dimuat'; } else { btn.disabled = false; btn.textContent = 'Lihat Lebih Banyak'; }
}
function renderSidebar() {
  $('popularList').innerHTML = POPULAR.map((a, i) => `<div class="pop-item"><span class="rank">#${i+1}</span>
    <div><h4><a href="${artUrl(i+1)}">${a.t}</a></h4>${metaHtml(a.c,a.m)}</div></div>`).join('');
  $('commentList').innerHTML = COMMENTS.map(a => `<div class="comment-item"><div class="cnum"><b>${a.n}</b><small>Komentar</small></div><h4><a href="#" data-demo>${a.t}</a></h4></div>`).join('');
  $('tagList').innerHTML = TAGS.map(t => `<button class="tag" data-tag="${t}"># ${t}</button>`).join('');
}
function renderStrips() {
  $('videoRow').innerHTML = VIDEOS.map((a, i) => `<article class="v-card">
    <a href="#" data-demo><div class="thumb">${imgTag(200+i,400,225,'20Dekil')}<span class="play-overlay"><span>${PLAY_SVG}</span></span><span class="badge">${a.b}</span></div></a>
    <h3><a href="#" data-demo>${a.t}</a></h3><div class="meta"><span>${timeAgo(a.m)}</span></div></article>`).join('');
  $('photoRow').innerHTML = PHOTOS.map((a, i) => `<article class="v-card">
    <a href="#" data-demo><div class="thumb">${imgTag(300+i,400,225,'dekilFoto')}<span class="badge">${CAM_SVG} ${a.b}</span></div></a>
    <h3><a href="#" data-demo>${a.t}</a></h3><div class="meta"><span>${timeAgo(a.m)}</span></div></article>`).join('');
  $('recoGrid').innerHTML = RECO.map((a, i) => `<article class="reco-card">
    <a href="${artUrl(i+1)}"><div class="thumb">${imgTag(400+i,360,225,a.c)}</div></a>
    <span class="ch-label" style="color:${CH[a.c]}">${a.c}</span><h3><a href="${artUrl(i+1)}">${a.t}</a></h3></article>`).join('');
  $('specialRow').innerHTML = SPECIAL.map((a, i) => `<a href="#" class="sp-card" data-demo>
    <div class="thumb">${imgTag(500+i,148,148,a.c)}</div><div><small>${a.n}</small><span class="ch-label" style="color:${CH[a.c]}">${a.c}</span><strong>${a.topic}</strong></div></a>`).join('');
}
function renderPoll() {
  const box = $('pollBox'), voted = localStorage.getItem('clone_poll_voted');
  const votes = POLL.opts.map((o, i) => o.v + (voted !== null && +voted === i ? 1 : 0));
  const total = votes.reduce((a, b) => a + b, 0);
  if (voted === null) {
    box.innerHTML = `<p class="poll-q">${POLL.q}</p>` + POLL.opts.map((o, i) => `<button class="poll-option" data-vote="${i}">${o.label}</button>`).join('');
  } else {
    const max = Math.max(...votes);
    box.innerHTML = `<p class="poll-q">${POLL.q}</p>` + POLL.opts.map((o, i) => { const pct = Math.round(votes[i]/total*100);
      return `<div class="poll-row"><div class="poll-label"><span>${o.label}${+voted===i?' ✅':''}</span><span>${pct}%</span></div>
        <div class="poll-bar"><div class="poll-fill ${votes[i]===max?'win':''}" data-w="${pct}"></div></div></div>`; }).join('') + `<p class="poll-total">${total} suara • Polling demo</p>`;
    requestAnimationFrame(() => box.querySelectorAll('.poll-fill').forEach(el => el.style.width = el.dataset.w + '%'));
  }
}
$('pollBox').addEventListener('click', (e) => { const b = e.target.closest('[data-vote]'); if (!b) return; localStorage.setItem('clone_poll_voted', b.dataset.vote); renderPoll(); toast('Suara kamu tercatat (demo) 🗳️'); });

function tickClock() {
  $('dateNow').textContent = new Intl.DateTimeFormat('id-ID', { timeZone:'Asia/Jakarta', weekday:'long', day:'numeric', month:'long', year:'numeric' }).format(new Date());
  $('clockNow').textContent = new Intl.DateTimeFormat('id-ID', { timeZone:'Asia/Jakarta', hour:'2-digit', minute:'2-digit', second:'2-digit' }).format(new Date()).replace(/\./g, ':') + ' WIB';
}
let tickIdx = 0;
function startTicker() { const el = $('tickerText'); el.textContent = TICKER[0];
  setInterval(() => { el.classList.add('fade'); setTimeout(() => { tickIdx = (tickIdx+1)%TICKER.length; el.textContent = TICKER[tickIdx]; el.classList.remove('fade'); }, 300); }, 4500); }

function applyTheme(t) { document.documentElement.setAttribute('data-theme', t); }
applyTheme(localStorage.getItem('clone_theme') || 'light');
$('themeBtn').addEventListener('click', () => { const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'; applyTheme(next); localStorage.setItem('clone_theme', next); });

const openDrawer = () => { $('drawer').classList.add('open'); $('overlay').classList.add('show'); document.body.style.overflow = 'hidden'; };
const closeDrawer = () => { $('drawer').classList.remove('open'); $('overlay').classList.remove('show'); document.body.style.overflow = ''; };
$('burgerBtn').addEventListener('click', openDrawer);
$('drawerClose').addEventListener('click', closeDrawer);
$('overlay').addEventListener('click', closeDrawer);

const smallInput = $('searchInput'), bigInput = $('searchInputBig'), dropdown = $('searchDropdown');
function getRecent() { try { return JSON.parse(localStorage.getItem('clone_recent')) || []; } catch { return []; } }
function saveRecent(q) { if (!q) return; let r = getRecent().filter(x => x.toLowerCase() !== q.toLowerCase()); r.unshift(q); localStorage.setItem('clone_recent', JSON.stringify(r.slice(0,5))); renderRecent(); }
function renderRecent() { const r = getRecent();
  $('recentList').innerHTML = r.length ? r.map(q => `<li><span class="fb-row" data-q="${q}"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>${q}</span></li>`).join('') : `<li class="fb-empty">Belum ada riwayat pencarian.</li>`; }
function renderSearchLists() {
  $('trendList').innerHTML = TRENDS.map((t, i) => `<li><a href="#" data-q="${t}"><span class="tr-num">#${i+1}</span> ${t}</a></li>`).join('');
  $('promotedList').innerHTML = PROMOTED.map(t => `<li><a href="#" data-demo>${t}</a></li>`).join('');
  renderRecent();
}
function openSearch() { dropdown.classList.add('open'); bigInput.value = smallInput.value; setTimeout(() => bigInput.focus(), 60); }
function closeSearch() { dropdown.classList.remove('open'); }
function setQuery(q) { query = q; shown = 8; smallInput.value = q; bigInput.value = q; renderFeed(); }
function submitSearch() { const q = bigInput.value.trim() || smallInput.value.trim(); setQuery(q); saveRecent(q); closeSearch(); $('feedList').scrollIntoView({ behavior:'smooth', block:'start' }); }
smallInput.addEventListener('focus', openSearch);
smallInput.addEventListener('click', openSearch);
$('searchBtn').addEventListener('click', (e) => { e.preventDefault(); dropdown.classList.contains('open') ? submitSearch() : openSearch(); });
$('searchBtnBig').addEventListener('click', (e) => { e.preventDefault(); submitSearch(); });
$('searchCancel').addEventListener('click', closeSearch);
bigInput.addEventListener('input', () => { query = bigInput.value.trim(); shown = 8; smallInput.value = bigInput.value; renderFeed(); });
bigInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); submitSearch(); } });
smallInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); submitSearch(); } });
$('trendList').addEventListener('click', (e) => { const a = e.target.closest('[data-q]'); if (!a) return; e.preventDefault(); setQuery(a.dataset.q); saveRecent(a.dataset.q); closeSearch(); $('feedList').scrollIntoView({ behavior:'smooth' }); });
$('recentList').addEventListener('click', (e) => { const row = e.target.closest('[data-q]'); if (!row) return; setQuery(row.dataset.q); closeSearch(); $('feedList').scrollIntoView({ behavior:'smooth' }); });
$('clearRecent').addEventListener('click', () => { localStorage.removeItem('clone_recent'); renderRecent(); });
document.addEventListener('click', (e) => { if (dropdown.classList.contains('open') && !e.target.closest('#fbSearch')) closeSearch(); });
let phIdx = 0;
setInterval(() => { if (document.activeElement === smallInput || smallInput.value) return; smallInput.classList.add('ph-fade');
  setTimeout(() => { phIdx = (phIdx+1)%PH_RANGES.length; smallInput.placeholder = 'Cari berita ' + PH_RANGES[phIdx]; smallInput.classList.remove('ph-fade'); }, 400); }, 3200);
$('tagList').addEventListener('click', (e) => { const tag = e.target.closest('[data-tag]'); if (!tag) return; setQuery(tag.dataset.tag); openSearch(); });

const openModal = () => { $('loginModal').classList.add('open'); document.body.style.overflow = 'hidden'; };
const closeModal = () => { $('loginModal').classList.remove('open'); document.body.style.overflow = ''; };
$('loginBtn').addEventListener('click', openModal);
$('registerBtn').addEventListener('click', (e) => { e.preventDefault(); openModal(); });
$('modalClose').addEventListener('click', closeModal);
$('loginModal').addEventListener('click', (e) => { if (e.target === $('loginModal')) closeModal(); });
$('loginForm').addEventListener('submit', (e) => { e.preventDefault(); closeModal(); toast('Ini demo — login tidak terhubung ke server 🙂'); });
$('googleBtn').addEventListener('click', () => { closeModal(); toast('Ini demo — login Google tidak aktif 🙂'); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeDrawer(); closeSearch(); closeModal(); }
  if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); } });
document.addEventListener('click', (e) => { const a = e.target.closest('[data-demo]'); if (a) { e.preventDefault(); toast('Demo: halaman tujuan tidak dibuat 🙂'); } });
document.querySelectorAll('[data-scroll-top]').forEach(el => el.addEventListener('click', (e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }));

const siteHeader = $('siteHeader'), mainNav = $('mainNav'), navLogo = $('navLogo');
function onScroll() {
  const y = window.scrollY;
  const showLogo = siteHeader.getBoundingClientRect().bottom <= 46;
  mainNav.classList.toggle('show-logo', showLogo);
  mainNav.classList.toggle('scrolled', y > 140);
  navLogo.setAttribute('aria-hidden', showLogo ? 'false' : 'true');
  navLogo.tabIndex = showLogo ? 0 : -1;
  $('backTop').classList.toggle('show', y > 600);
}
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll);
$('backTop').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
$('navPrev').addEventListener('click', () => $('navList').scrollBy({ left: -300, behavior: 'smooth' }));
$('navNext').addEventListener('click', () => $('navList').scrollBy({ left: 300, behavior: 'smooth' }));
$('loadMoreBtn').addEventListener('click', () => { shown += 6; renderFeed(); });
$('yearNow').textContent = new Date().getFullYear();

renderNav(); renderHero(); renderFeed(); renderSidebar(); renderStrips(); renderSearchLists(); renderPoll();
tickClock(); setInterval(tickClock, 1000); startTicker(); onScroll();