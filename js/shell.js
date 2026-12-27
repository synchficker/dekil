/* ============================================================
   Shell: menyuntik chrome lengkap + perilaku bersama
   ============================================================ */
(function () {
  'use strict';
  const D = window.DTK;
  const PAGE = document.body.dataset.page || '';
  const SKEY = 'clone_session';
  const session = () => { try { return JSON.parse(localStorage.getItem(SKEY)); } catch (e) { return null; } };
  const setSession = (s) => { if (s) localStorage.setItem(SKEY, JSON.stringify(s)); else localStorage.removeItem(SKEY); };

  const MAG = '<svg width="60" height="35" viewBox="0 0 60 35" fill="none"><path fill-rule="evenodd" clip-rule="evenodd" d="M17.5 0C7.835 0 0 7.835 0 17.5S7.835 35 17.5 35H42.5C52.165 35 60 27.165 60 17.5S52.165 0 42.5 0H17.5Z" fill="#21409A"/><path d="M33.755 20.255h-.79l-.28-.27a6.5 6.5 0 1 0-.7.7l.27.28v.79l5 4.99 1.49-1.49-4.99-5zm-6 0a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9z" fill="#fff"/></svg>';
  const ICO = {
    home: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10l9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
    grid: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>',
    search: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>',
    play: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8.5l6 3.5-6 3.5z" fill="currentColor" stroke="none"/></svg>',
    user: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/></svg>'
  };

  const TOP = `
  <div class="framebar" id="framebar"><div class="container framebar-inner">
    <div class="fb-menu" id="burgerBtn" role="button" tabindex="0" aria-label="Buka menu"><span class="fb-burger"><span></span><span></span><span></span></span><span class="fb-menu-text">MENU</span></div>
    <div class="fb-search" id="fbSearch">
      <div class="fb-search-box"><input type="text" id="searchInput" class="fb-search-input" placeholder="Cari berita" autocomplete="off" aria-label="Cari berita"><button class="fb-search-btn" id="searchBtn" aria-label="Cari">${MAG}</button></div>
      <div class="fb-search-dropdown" id="searchDropdown">
        <div class="fb-search-form"><div class="fb-search-box fb-search-box--big"><input type="text" id="searchInputBig" class="fb-search-input" placeholder="Cari berita" autocomplete="off"><button class="fb-search-btn" id="searchBtnBig" aria-label="Cari">${MAG}</button></div><button class="fb-cancel" id="searchCancel">Cancel</button></div>
        <div class="fb-search-content">
          <div class="fb-sec" id="secSuggest" hidden><div class="fb-sec-title">Saran judul</div><ol class="fb-list" id="suggestList"></ol></div>
          <div class="fb-sec" id="secTrend"><div class="fb-sec-title">Yang sedang ramai dicari</div><ol class="fb-list" id="trendList"></ol></div>
          <div class="fb-sec" id="secRecent"><div class="fb-sec-title">Terakhir yang dicari <button class="fb-clear" id="clearRecent">Hapus</button></div><ol class="fb-list" id="recentList"></ol></div>
        </div>
      </div>
    </div>
    <div class="fb-user" id="fbUser"></div>
  </div></div>
  <header class="header" id="siteHeader"><div class="container header-inner">
    <a href="index.html" class="logo" aria-label="dekil.io — beranda"><span class="logo-dekil">dekil</span><span class="logo-com">.io</span></a>
    <div class="header-right">
      <div class="header-datetime"><span id="dateNow"></span><span id="clockNow"></span></div>
      <a href="video.html" class="live-link"><span class="dot"></span> Video</a>
      <a href="foto.html" class="hide-mobile link-plain">Foto</a>
      <a href="terpopuler.html" class="hide-mobile link-plain">Terpopuler</a>
      <button class="icon-btn" id="themeBtn" aria-label="Ganti mode gelap/terang">
        <svg class="icon-moon" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>
        <svg class="icon-sun" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
      </button>
    </div></div>
  </header>
  <nav class="nav" id="mainNav"><div class="container nav-inner">
    <a href="index.html" class="nav-logo" id="navLogo" aria-label="dekil.io" aria-hidden="true" tabindex="-1"><span class="logo-dekil">dekil</span><span class="logo-com">.io</span></a>
    <button class="nav-arrow" id="navPrev" aria-label="Geser kiri"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M15 18l-6-6 6-6"/></svg></button>
    <div class="nav-list" id="navList"></div>
    <button class="nav-arrow" id="navNext" aria-label="Geser kanan"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg></button>
  </div></nav>`;

  const BOTTOM = `
  <footer class="footer"><div class="container footer-grid">
    <div class="footer-brand">
      <a href="index.html" class="logo"><span class="logo-dekil">dekil</span><span class="logo-com">.io</span></a>
      <button class="btn-reset sm" id="installBtn" hidden>⭳ Pasang aplikasi</button>
    </div>
    <div class="footer-col"><h4>Kategori</h4><a href="kanal.html?ch=dekilNews">dekilNews</a><a href="kanal.html?ch=dekilFinance">dekilFinance</a><a href="kanal.html?ch=dekilHot">dekilHot</a><a href="kanal.html?ch=dekilInet">dekilInet</a><a href="kanal.html?ch=dekilSport">dekilSport</a></div>
    <div class="footer-col"><h4>Jelajah</h4><a href="terpopuler.html">Terpopuler</a><a href="video.html">Video</a><a href="foto.html">Foto</a><a href="topik.html">Topik</a><a href="penulis.html">Penulis</a><a href="cari.html">Pencarian</a></div>
    <div class="footer-col"><h4>Tentang</h4><a href="halaman.html?p=redaksi">Redaksi</a><a href="halaman.html?p=pedoman">Pedoman Media Siber</a><a href="halaman.html?p=kontak">Kontak</a><a href="halaman.html?p=karir">Karir</a><a href="halaman.html?p=iklan">Info Iklan</a><a href="halaman.html?p=privacy">Privacy Policy</a><a href="halaman.html?p=disclaimer">Disclaimer</a></div>
  </div><div class="footer-bottom"><div class="container">
    <div class="legal-links"><a href="halaman.html?p=redaksi">Redaksi</a><a href="halaman.html?p=pedoman">Pedoman Media Siber</a><a href="halaman.html?p=kotakpos">Kotak Pos</a><a href="halaman.html?p=iklan">Info Iklan</a><a href="halaman.html?p=privacy">Privacy Policy</a><a href="halaman.html?p=disclaimer">Disclaimer</a></div>
    <p>Copyright © <span id="yearNow">2026</span> dekil.io. Seluruh hak cipta dilindungi.</p>
  </div></div></footer>
  <div class="overlay" id="overlay"></div>
  <aside class="drawer" id="drawer" aria-label="Menu lengkap"><div class="drawer-head">
    <span class="logo logo-sm"><span class="logo-dekil">dekil</span><span class="logo-com">.io</span></span>
    <button class="icon-btn" id="drawerClose" aria-label="Tutup menu"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
    <div class="drawer-body">
      <h4>dekil.io</h4><div class="drawer-links"><a href="index.html">Beranda</a><a href="terpopuler.html">Terpopuler</a><a href="video.html">Video</a><a href="foto.html">Foto</a><a href="topik.html">Topik</a><a href="penulis.html">Penulis</a><a href="tersimpan.html">Tersimpan</a><a href="masuk.html">Akun MPC</a></div>
      <h4>Kategori Berita</h4><div class="drawer-links two" id="drawerChannels"></div>
      <h4>Daerah</h4><div class="drawer-links two" id="drawerRegions"></div>
    </div></aside>
  <div class="modal" id="loginModal"><div class="modal-card">
    <button class="icon-btn modal-close" id="modalClose" aria-label="Tutup"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
    <span class="logo logo-sm"><span class="logo-dekil">dekil</span><span class="logo-com">.io</span></span>
    <h3>Masuk</h3><p class="modal-sub">Lanjutkan ke halaman akun untuk masuk atau mendaftar (demo).</p>
    <a class="btn-primary" href="masuk.html" style="display:block;text-align:center;text-decoration:none">Buka Halaman Akun</a>
    <div class="modal-divider"><span>atau</span></div>
    <button class="btn-social" id="googleBtn">Lanjutkan dengan Google</button>
    <p class="modal-foot">Belum punya akun? <a href="masuk.html?tab=daftar">Daftar</a></p>
  </div></div>
  <nav class="bottom-nav" id="bottomNav" aria-label="Navigasi bawah">
    <a href="index.html" data-nav="home">${ICO.home}<span>Beranda</span></a>
    <a href="kanal.html?ch=dekilNews" data-nav="kanal">${ICO.grid}<span>Kanal</span></a>
    <a href="cari.html" data-nav="cari">${ICO.search}<span>Cari</span></a>
    <a href="video.html" data-nav="video">${ICO.play}<span>Video</span></a>
    <a href="masuk.html" data-nav="masuk">${ICO.user}<span>Akun</span></a>
  </nav>
  <button class="back-top" id="backTop" aria-label="Kembali ke atas"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button>
  <div class="toast" id="toast"></div>`;

  document.body.insertAdjacentHTML('afterbegin', TOP);
  document.body.insertAdjacentHTML('beforeend', BOTTOM);

  const $ = (id) => document.getElementById(id);
  const on = (id, ev, fn) => { const el = $(id); if (el) el.addEventListener(ev, fn); };

  let toastTimer;
  function toast(msg, label, fn) {
    const el = $('toast'); if (!el) return;
    el.innerHTML = D.esc(msg) + (label ? '<button class="undo-btn" id="toastAction">' + D.esc(label) + '</button>' : '');
    el.classList.add('show');
    if (label) on('toastAction', 'click', () => { fn(); el.classList.remove('show'); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), label ? 6000 : 2600);
  }

  document.addEventListener('error', (e) => {
    const t = e.target;
    if (t && t.tagName === 'IMG' && t.dataset.ph) { t.src = D.ph(t.dataset.ph, D.CH[t.dataset.ph] || '#21409A', +t.dataset.w || 400, +t.dataset.h || 260); delete t.dataset.ph; }
  }, true);

  const applyTheme = (t) => document.documentElement.setAttribute('data-theme', t);
  applyTheme(localStorage.getItem('clone_theme') || 'light');
  on('themeBtn', 'click', () => { const n = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'; applyTheme(n); localStorage.setItem('clone_theme', n); });

  function tickClock() {
    $('dateNow').textContent = new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
    $('clockNow').textContent = new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date()).replace(/\./g, ':') + ' WIB';
  }

  function renderAccount() {
    const s = session(), box = $('fbUser');
    if (s) {
      box.innerHTML = '<div class="fb-account"><a href="masuk.html" class="fb-account" style="text-decoration:none"><span class="fb-ava" style="background:' + s.color + '">' + D.esc(D.initials(s.name)) + '</span><span class="fb-name">' + D.esc(s.name) + '</span></a><button class="fb-out" id="fbOut">Keluar</button></div>';
      on('fbOut', 'click', () => { setSession(null); renderAccount(); toast('Kamu sudah keluar (demo).'); });
    } else {
      box.innerHTML = '<a href="masuk.html?tab=daftar" class="fb-btn">Daftar MPC</a><a href="masuk.html" class="fb-btn blue">Masuk</a>';
    }
  }

  const active = new URLSearchParams(location.search).get('ch');
  $('navList').innerHTML = Object.keys(D.CH).map((c) => '<a href="' + D.kanalUrl(c) + '" class="nav-link' + (c === active ? ' is-active' : '') + '" style="--ch:' + D.CH[c] + '">' + D.esc(c) + '</a>').join('') + '<a href="terpopuler.html" class="nav-link" style="--ch:#e11b22">Terpopuler</a><a href="video.html" class="nav-link" style="--ch:#e11b22">Video</a><a href="foto.html" class="nav-link" style="--ch:#5b2d90">Foto</a>';
  $('drawerChannels').innerHTML = Object.keys(D.CH).map((c) => '<a href="' + D.kanalUrl(c) + '" style="color:' + D.CH[c] + '">' + D.esc(c) + '</a>').join('');
  $('drawerRegions').innerHTML = ['dekilJateng','dekilJatim','dekilJabar','dekilSulsel','dekilSumut','dekilBali','dekilSumbagsel','dekilJogja','dekilKalimantan'].map((r) => '<a href="kanal.html?ch=dekilNews&sub=Daerah">' + r + '</a>').join('');
  document.querySelectorAll('#bottomNav a').forEach((a) => a.classList.toggle('on', a.dataset.nav === PAGE));
  if (active) { const el = $('navList').querySelector('.is-active'); if (el) $('navList').scrollLeft = Math.max(0, el.offsetLeft - 120); }

  const openDrawer = () => { $('drawer').classList.add('open'); $('overlay').classList.add('show'); document.body.style.overflow = 'hidden'; };
  const closeDrawer = () => { $('drawer').classList.remove('open'); $('overlay').classList.remove('show'); document.body.style.overflow = ''; };
  on('burgerBtn', 'click', openDrawer);
  on('burgerBtn', 'keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDrawer(); } });
  on('drawerClose', 'click', closeDrawer);
  on('overlay', 'click', closeDrawer);

  const small = $('searchInput'), big = $('searchInputBig'), dd = $('searchDropdown');
  const TRENDS = ['nataru', 'harga emas', 'liga inggris', 'cuaca ekstrem', 'resep nastar'];
  const getRecent = () => { try { return JSON.parse(localStorage.getItem('clone_recent')) || []; } catch (e) { return []; } };
  function saveRecent(q) { if (!q) return; const r = getRecent().filter((x) => x.toLowerCase() !== q.toLowerCase()); r.unshift(q); localStorage.setItem('clone_recent', JSON.stringify(r.slice(0, 6))); renderRecent(); }
  function renderRecent() { const r = getRecent(); $('recentList').innerHTML = r.length ? r.map((q) => '<li><a href="' + D.cariUrl(q) + '">' + D.esc(q) + '</a></li>').join('') : '<li class="fb-empty">Belum ada riwayat pencarian.</li>'; }
  $('trendList').innerHTML = TRENDS.map((t, i) => '<li><a href="' + D.cariUrl(t) + '"><span class="tr-num">#' + (i + 1) + '</span> ' + D.esc(t) + '</a></li>').join('');
  function renderSuggest(q) {
    const w = $('secSuggest');
    if (!q) { w.hidden = true; $('secTrend').hidden = false; $('secRecent').hidden = false; return; }
    const hits = D.A.filter((a) => a.t.toLowerCase().includes(q.toLowerCase())).slice(0, 6);
    w.hidden = false; $('secTrend').hidden = true; $('secRecent').hidden = true;
    $('suggestList').innerHTML = hits.length ? hits.map((a) => '<li><a href="' + D.artUrl(a.i) + '"><span class="sg-ch" style="color:' + D.CH[a.c] + '">' + D.esc(a.c) + '</span>' + D.esc(a.t) + '</a></li>').join('') : '<li class="fb-empty">Tekan Enter untuk mencari penuh.</li>';
  }
  const openSearch = () => { dd.classList.add('open'); big.value = small.value; setTimeout(() => big.focus(), 60); };
  const closeSearch = () => dd.classList.remove('open');
  function goSearch(q) { const v = (q || '').trim(); if (!v) { toast('Ketik kata kunci dulu ya.'); return; } saveRecent(v); location.href = D.cariUrl(v); }
  small.addEventListener('focus', openSearch);
  small.addEventListener('click', openSearch);
  small.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); goSearch(small.value); } });
  big.addEventListener('input', () => { small.value = big.value; renderSuggest(big.value.trim()); });
  big.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); goSearch(big.value); } });
  on('searchBtn', 'click', (e) => { e.preventDefault(); dd.classList.contains('open') ? goSearch(big.value) : openSearch(); });
  on('searchBtnBig', 'click', (e) => { e.preventDefault(); goSearch(big.value); });
  on('searchCancel', 'click', closeSearch);
  on('clearRecent', 'click', () => { localStorage.removeItem('clone_recent'); renderRecent(); });
  document.addEventListener('click', (e) => { if (dd.classList.contains('open') && !e.target.closest('#fbSearch')) closeSearch(); });

  const openModal = () => { $('loginModal').classList.add('open'); document.body.style.overflow = 'hidden'; };
  const closeModal = () => { $('loginModal').classList.remove('open'); document.body.style.overflow = ''; };
  on('modalClose', 'click', closeModal);
  on('loginModal', 'click', (e) => { if (e.target === $('loginModal')) closeModal(); });
  on('googleBtn', 'click', () => { closeModal(); toast('Ini demo — login Google tidak aktif.'); });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeDrawer(); closeSearch(); closeModal(); document.dispatchEvent(new CustomEvent('shell:esc')); }
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); }
  });
  document.addEventListener('click', (e) => { const a = e.target.closest('[data-demo]'); if (a) { e.preventDefault(); toast('Demo: halaman tujuan tidak dibuat.'); } });

  const header = $('siteHeader'), nav = $('mainNav'), navLogo = $('navLogo');
  function onScroll() {
    const y = window.scrollY, show = header.getBoundingClientRect().bottom <= 46;
    nav.classList.toggle('show-logo', show);
    nav.classList.toggle('scrolled', y > 140);
    navLogo.setAttribute('aria-hidden', show ? 'false' : 'true');
    navLogo.tabIndex = show ? 0 : -1;
    $('backTop').classList.toggle('show', y > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  on('backTop', 'click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  on('navPrev', 'click', () => $('navList').scrollBy({ left: -300, behavior: 'smooth' }));
  on('navNext', 'click', () => $('navList').scrollBy({ left: 300, behavior: 'smooth' }));

  /* PWA */
  let deferred = null;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; $('installBtn').hidden = false; });
  on('installBtn', 'click', async () => {
    if (!deferred) { toast('Browser ini belum menawarkan pemasangan.'); return; }
    deferred.prompt(); const r = await deferred.userChoice;
    toast(r.outcome === 'accepted' ? 'Aplikasi dipasang.' : 'Pemasangan dibatalkan.');
    deferred = null; $('installBtn').hidden = true;
  });

  $('yearNow').textContent = new Date().getFullYear();
  renderAccount(); renderRecent(); renderSuggest(''); tickClock(); setInterval(tickClock, 1000); onScroll();

  window.DTKX = { toast, session, setSession, renderAccount, openModal, closeModal, openSearch, closeSearch, saveRecent, getRecent, onScroll, $, on };
})();