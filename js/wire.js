/* ============================================================
   Penghubung beranda & artikel ke seluruh halaman baru.
   Tambahkan sebelum </body> pada index.html dan artikel.html,
   setelah script halaman masing-masing:
   <script src="js/wire.js"></script>
   ============================================================ */
(function () {
  'use strict';
  const REGIONS = ['dekilJateng','dekilJatim','dekilJabar','dekilSulsel','dekilSumut','dekilBali','dekilSumbagsel','dekilJogja','dekilKalimantan'];
  const kanal = (ch) => 'kanal.html?ch=' + encodeURIComponent(ch);
  const cari = (q) => 'cari.html?q=' + encodeURIComponent(q);
  const pop = (t) => 'terpopuler.html' + (t ? '?tab=' + t : '');
  const SKEY = 'clone_session';
  const session = () => { try { return JSON.parse(localStorage.getItem(SKEY)); } catch (e) { return null; } };
  const initials = (n) => String(n).trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

  const ICO = {
    home: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10l9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
    grid: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>',
    search: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>',
    play: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8.5l6 3.5-6 3.5z" fill="currentColor" stroke="none"/></svg>',
    user: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/></svg>'
  };

  function injectStage() {
    if (!document.querySelector('link[href="css/stage.css"]')) {
      const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'css/stage.css';
      document.head.appendChild(l);
    }
    if (!document.querySelector('link[rel="manifest"]')) {
      const m = document.createElement('link'); m.rel = 'manifest'; m.href = 'manifest.webmanifest';
      document.head.appendChild(m);
    }
  }

  function bottomNav() {
    if (document.getElementById('bottomNav')) return;
    const page = document.querySelector('script[src="js/artikel.js"]') ? 'artikel' : 'home';
    const nav = document.createElement('nav');
    nav.className = 'bottom-nav'; nav.id = 'bottomNav'; nav.setAttribute('aria-label', 'Navigasi bawah');
    nav.innerHTML =
      '<a href="index.html" class="' + (page === 'home' ? 'on' : '') + '">' + ICO.home + '<span>Beranda</span></a>' +
      '<a href="' + kanal('dekilNews') + '">' + ICO.grid + '<span>Kanal</span></a>' +
      '<a href="cari.html">' + ICO.search + '<span>Cari</span></a>' +
      '<a href="video.html">' + ICO.play + '<span>Video</span></a>' +
      '<a href="masuk.html">' + ICO.user + '<span>Akun</span></a>';
    document.body.appendChild(nav);
  }

  function account() {
    const box = document.getElementById('fbUser') || document.querySelector('.fb-user');
    if (!box) return;
    const s = session();
    if (s) {
      box.innerHTML = '<div class="fb-account"><a href="masuk.html" class="fb-account" style="text-decoration:none">' +
        '<span class="fb-ava" style="background:' + s.color + '">' + initials(s.name) + '</span>' +
        '<span class="fb-name">' + s.name.replace(/[<>&]/g, '') + '</span></a>' +
        '<button class="fb-out" id="fbOut">Keluar</button></div>';
      const out = document.getElementById('fbOut');
      if (out) out.addEventListener('click', () => { localStorage.removeItem(SKEY); account(); });
    } else {
      box.innerHTML = '<a href="masuk.html?tab=daftar" class="fb-btn">Daftar MPC</a><a href="masuk.html" class="fb-btn blue">Masuk</a>';
    }
  }

  function upgradeLinks() {
    document.querySelectorAll('#navList .nav-link').forEach((a) => {
      const t = a.textContent.trim();
      a.removeAttribute('data-demo');
      a.href = t === 'Indeks' ? kanal('dekilNews') : t === 'Terpopuler' ? pop('pop') : t === 'Video' ? 'video.html' : t === 'Foto' ? 'foto.html' : kanal(t);
    });
    document.querySelectorAll('#drawerChannels a').forEach((a) => { a.removeAttribute('data-demo'); a.href = kanal(a.textContent.trim()); });
    document.querySelectorAll('#drawerRegions a').forEach((a) => {
      if (REGIONS.includes(a.textContent.trim())) { a.removeAttribute('data-demo'); a.href = kanal('dekilNews') + '&sub=Daerah'; }
    });
    document.querySelectorAll('.drawer-links a').forEach((a) => {
      const t = a.textContent.trim();
      const map = { Terpopuler: pop('pop'), Pencarian: 'cari.html', Video: 'video.html', Foto: 'foto.html', Topik: 'topik.html', Penulis: 'penulis.html', 'Akun MPC': 'masuk.html', 'Live TV': 'video.html', 'Kirim Tulisan': 'halaman.html?p=kotakpos' };
      if (map[t]) { a.removeAttribute('data-demo'); a.href = map[t]; }
    });
    document.querySelectorAll('.footer-col a, .legal-links a').forEach((a) => {
      const t = a.textContent.trim();
      const map = {
        Terpopuler: pop('pop'), 'Paling Banyak Dibaca': pop('read'), 'Komentar Terbanyak': pop('comment'),
        Video: 'video.html', Foto: 'foto.html', Topik: 'topik.html', Penulis: 'penulis.html',
        'Indeks Berita': kanal('dekilNews'), Pencarian: 'cari.html', Beranda: 'index.html',
        Redaksi: 'halaman.html?p=redaksi', 'Pedoman Media Siber': 'halaman.html?p=pedoman',
        Kontak: 'halaman.html?p=kontak', Karir: 'halaman.html?p=karir', 'Info Iklan': 'halaman.html?p=iklan',
        'Privacy Policy': 'halaman.html?p=privacy', Disclaimer: 'halaman.html?p=disclaimer',
        'Kotak Pos': 'halaman.html?p=kotakpos', 'Kirim Tulisan': 'halaman.html?p=kotakpos'
      };
      if (map[t]) { a.removeAttribute('data-demo'); a.href = map[t]; }
      if (a.closest('.footer-col') && /^dekil/.test(t) && !map[t]) { a.removeAttribute('data-demo'); a.href = kanal(t); }
    });
    document.querySelectorAll('.see-all').forEach((a) => {
      const t = a.textContent.trim();
      if (t === 'Indeks Berita') { a.removeAttribute('data-demo'); a.href = kanal('dekilNews'); }
      if (t === 'Lihat Selengkapnya') { a.removeAttribute('data-demo'); a.href = pop('pop'); }
      if (t === 'Ke Halaman Video') { a.removeAttribute('data-demo'); a.href = 'video.html'; }
      if (t === 'Lihat Semua') { a.removeAttribute('data-demo'); a.href = 'foto.html'; }
    });
    document.querySelectorAll('#tagList .tag').forEach((b) => {
      if (b.dataset.wired) return;
      b.dataset.wired = '1';
      const t = (b.dataset.tag || b.textContent.replace(/^#\s*/, '')).trim();
      b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); location.href = cari(t); }, true);
    });
    document.querySelectorAll('.widget-title').forEach((h) => {
      const t = h.textContent.trim();
      if (t !== 'Berita Terpopuler' && t !== 'Komentar Terbanyak') return;
      if (h.querySelector('a')) return;
      h.innerHTML = '<a href="' + (t === 'Komentar Terbanyak' ? pop('comment') : pop('pop')) + '" style="color:inherit">' + t + '</a>';
    });
    document.querySelectorAll('.comment-item h4 a').forEach((a) => { a.removeAttribute('data-demo'); a.href = pop('comment'); });
    document.querySelectorAll('.v-card h3 a, .v-card > a').forEach((a) => {
      const card = a.closest('.v-card');
      if (!card) return;
      const isPhoto = !!card.querySelector('.badge') && /Foto/.test(card.querySelector('.badge').textContent);
      a.removeAttribute('data-demo'); a.href = isPhoto ? 'foto.html' : 'video.html';
    });
    document.querySelectorAll('.sp-card').forEach((a) => { a.removeAttribute('data-demo'); a.href = 'topik.html'; });
    document.querySelectorAll('.reco-card .ch-label, .feat-card .ch-label').forEach((s) => {
      const t = s.textContent.trim();
      if (!/^dekil|^Wolipop|^Sepakbola/.test(t) || s.querySelector('a')) return;
      s.innerHTML = '<a href="' + kanal(t) + '" style="color:inherit">' + t + '</a>';
    });
    document.querySelectorAll('.header-right .live-link').forEach((a) => { a.removeAttribute('data-demo'); a.href = 'video.html'; });
    document.querySelectorAll('.link-plain').forEach((a) => {
      const t = a.textContent.trim();
      if (t === 'Kirim Tulisan') { a.removeAttribute('data-demo'); a.href = 'halaman.html?p=kotakpos'; }
    });
    document.querySelectorAll('.article-meta .author b, .author-card .a-name').forEach((b) => {
      if (b.querySelector('a')) return;
      const n = b.textContent.trim();
      b.innerHTML = '<a href="penulis.html?nama=' + encodeURIComponent(n) + '" style="color:inherit">' + n + '</a>';
    });
    document.querySelectorAll('.tag-row .tag').forEach((a) => {
      const t = a.textContent.replace(/^#\s*/, '').trim();
      a.href = 'topik.html?tag=' + encodeURIComponent(t);
    });
  }

  function go(e) {
    const small = document.getElementById('searchInput'), big = document.getElementById('searchInputBig');
    const q = ((big && big.value) || (small && small.value) || '').trim();
    e.preventDefault(); e.stopPropagation();
    if (!q) return;
    try {
      const r = JSON.parse(localStorage.getItem('clone_recent')) || [];
      localStorage.setItem('clone_recent', JSON.stringify([q].concat(r.filter((x) => x.toLowerCase() !== q.toLowerCase())).slice(0, 6)));
    } catch (err) { /* abaikan */ }
    location.href = cari(q);
  }
  document.addEventListener('click', (e) => { if (e.target.closest('#searchBtn, #searchBtnBig')) go(e); }, true);
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const id = e.target && e.target.id;
    if (id === 'searchInput' || id === 'searchInputBig') go(e);
  }, true);

  function boot() { injectStage(); bottomNav(); account(); upgradeLinks(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(boot, 120);
})();