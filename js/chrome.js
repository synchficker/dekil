/* ============================================================
   dekil.io — chrome bersama (framebar, nav, drawer, tema)
   ============================================================ */
(function () {
  'use strict';
  const D = window.DTK;
  const $ = (id) => document.getElementById(id);
  const on = (id, ev, fn) => { const el = $(id); if (el) el.addEventListener(ev, fn); };
  const params = new URLSearchParams(location.search);

  /* ---------- toast ---------- */
  let toastTimer;
  function toast(msg, actionLabel, actionFn) {
    const el = $('toast'); if (!el) return;
    el.innerHTML = D.esc(msg) + (actionLabel ? '<button class="undo-btn" id="toastAction">' + D.esc(actionLabel) + '</button>' : '');
    el.classList.add('show');
    if (actionLabel) on('toastAction', 'click', () => { actionFn(); el.classList.remove('show'); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), actionLabel ? 6000 : 2600);
  }

  /* ---------- fallback gambar ---------- */
  document.addEventListener('error', (e) => {
    const t = e.target;
    if (t && t.tagName === 'IMG' && t.dataset.ph) {
      t.src = D.ph(t.dataset.ph, D.CH[t.dataset.ph] || '#21409A', +t.dataset.w || 400, +t.dataset.h || 260);
      delete t.dataset.ph;
    }
  }, true);

  /* ---------- tema ---------- */
  const applyTheme = (t) => document.documentElement.setAttribute('data-theme', t);
  applyTheme(localStorage.getItem('clone_theme') || 'light');
  on('themeBtn', 'click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next); localStorage.setItem('clone_theme', next);
  });

  /* ---------- jam WIB ---------- */
  function tickClock() {
    const d = $('dateNow'), c = $('clockNow');
    if (d) d.textContent = new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
    if (c) c.textContent = new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date()).replace(/\./g, ':') + ' WIB';
  }

  /* ---------- nav & drawer ---------- */
  const active = params.get('ch');
  function renderNav() {
    const list = $('navList');
    if (list) {
      list.innerHTML = Object.keys(D.CH).map((c) =>
        '<a href="' + D.kanalUrl(c) + '" class="nav-link' + (c === active ? ' is-active' : '') + '" style="--ch:' + D.CH[c] + '">' + D.esc(c) + '</a>'
      ).join('') + '<a href="kanal.html?ch=dekilNews" class="nav-link" style="--ch:#21409A">Indeks</a>';
      if (active) {
        const el = list.querySelector('.is-active');
        if (el) list.scrollLeft = Math.max(0, el.offsetLeft - 120);
      }
    }
    const dc = $('drawerChannels');
    if (dc) dc.innerHTML = Object.keys(D.CH).map((c) => '<a href="' + D.kanalUrl(c) + '" style="color:' + D.CH[c] + '">' + D.esc(c) + '</a>').join('');
    const dr = $('drawerRegions');
    if (dr) dr.innerHTML = ['dekilJateng','dekilJatim','dekilJabar','dekilSulsel','dekilSumut','dekilBali','dekilSumbagsel','dekilJogja','dekilKalimantan']
      .map((r) => '<a href="kanal.html?ch=dekilNews&sub=Daerah">' + r + '</a>').join('');
  }

  const openDrawer = () => { $('drawer').classList.add('open'); $('overlay').classList.add('show'); document.body.style.overflow = 'hidden'; };
  const closeDrawer = () => { $('drawer').classList.remove('open'); $('overlay').classList.remove('show'); document.body.style.overflow = ''; };
  on('burgerBtn', 'click', openDrawer);
  on('burgerBtn', 'keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDrawer(); } });
  on('drawerClose', 'click', closeDrawer);
  on('overlay', 'click', closeDrawer);

  /* ---------- pencarian ---------- */
  const small = $('searchInput'), big = $('searchInputBig'), dd = $('searchDropdown');
  const TRENDS = ['nataru', 'harga emas', 'liga inggris', 'cuaca ekstrem', 'resep nastar'];

  const getRecent = () => { try { return JSON.parse(localStorage.getItem('clone_recent')) || []; } catch (e) { return []; } };
  function saveRecent(q) {
    if (!q) return;
    const r = getRecent().filter((x) => x.toLowerCase() !== q.toLowerCase());
    r.unshift(q);
    localStorage.setItem('clone_recent', JSON.stringify(r.slice(0, 6)));
    renderRecent();
  }
  function renderRecent() {
    const el = $('recentList'); if (!el) return;
    const r = getRecent();
    el.innerHTML = r.length
      ? r.map((q) => '<li><a href="' + D.cariUrl(q) + '">' + D.esc(q) + '</a></li>').join('')
      : '<li class="fb-empty">Belum ada riwayat pencarian.</li>';
  }
  function renderTrends() {
    const el = $('trendList'); if (!el) return;
    el.innerHTML = TRENDS.map((t, i) => '<li><a href="' + D.cariUrl(t) + '"><span class="tr-num">#' + (i + 1) + '</span> ' + D.esc(t) + '</a></li>').join('');
  }
  function renderSuggest(q) {
    const wrap = $('secSuggest'), list = $('suggestList');
    const tr = $('secTrend'), rc = $('secRecent');
    if (!wrap || !list) return;
    if (!q) { wrap.hidden = true; if (tr) tr.hidden = false; if (rc) rc.hidden = false; return; }
    const hits = D.A.filter((a) => a.t.toLowerCase().includes(q.toLowerCase())).slice(0, 6);
    wrap.hidden = false; if (tr) tr.hidden = true; if (rc) rc.hidden = true;
    list.innerHTML = hits.length
      ? hits.map((a) => '<li><a href="' + D.artUrl(a.i) + '"><span class="sg-ch" style="color:' + D.CH[a.c] + '">' + D.esc(a.c) + '</span>' + D.esc(a.t) + '</a></li>').join('')
      : '<li class="fb-empty">Tidak ada judul yang cocok. Tekan Enter untuk mencari penuh.</li>';
  }
  function openSearch() { if (!dd) return; dd.classList.add('open'); if (big) { big.value = small ? small.value : ''; setTimeout(() => big.focus(), 60); } }
  function closeSearch() { if (dd) dd.classList.remove('open'); }
  function goSearch(q) {
    const v = (q || '').trim();
    if (!v) { toast('Ketik kata kunci dulu ya.'); return; }
    saveRecent(v);
    location.href = D.cariUrl(v);
  }
  if (small) {
    small.addEventListener('focus', openSearch);
    small.addEventListener('click', openSearch);
    small.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); goSearch(small.value); } });
  }
  if (big) {
    big.addEventListener('input', () => { if (small) small.value = big.value; renderSuggest(big.value.trim()); });
    big.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); goSearch(big.value); } });
  }
  on('searchBtn', 'click', (e) => { e.preventDefault(); dd && dd.classList.contains('open') ? goSearch(big ? big.value : small.value) : openSearch(); });
  on('searchBtnBig', 'click', (e) => { e.preventDefault(); goSearch(big ? big.value : ''); });
  on('searchCancel', 'click', closeSearch);
  on('clearRecent', 'click', () => { localStorage.removeItem('clone_recent'); renderRecent(); });
  document.addEventListener('click', (e) => { if (dd && dd.classList.contains('open') && !e.target.closest('#fbSearch')) closeSearch(); });

  /* ---------- modal login ---------- */
  const openModal = () => { $('loginModal').classList.add('open'); document.body.style.overflow = 'hidden'; };
  const closeModal = () => { $('loginModal').classList.remove('open'); document.body.style.overflow = ''; };
  on('loginBtn', 'click', openModal);
  on('registerBtn', 'click', (e) => { e.preventDefault(); openModal(); });
  on('modalClose', 'click', closeModal);
  on('loginModal', 'click', (e) => { if (e.target === $('loginModal')) closeModal(); });
  on('loginForm', 'submit', (e) => { e.preventDefault(); closeModal(); toast('Ini demo — login tidak terhubung ke server.'); });
  on('googleBtn', 'click', () => { closeModal(); toast('Ini demo — login Google tidak aktif.'); });

  /* ---------- keyboard ---------- */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeDrawer(); closeSearch(); closeModal(); }
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); }
  });
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-demo]');
    if (a) { e.preventDefault(); toast('Demo: halaman tujuan tidak dibuat.'); }
  });

  /* ---------- scroll ---------- */
  const header = $('siteHeader'), nav = $('mainNav'), navLogo = $('navLogo'), backTop = $('backTop');
  function onScroll() {
    const y = window.scrollY;
    if (header && nav) {
      const show = header.getBoundingClientRect().bottom <= 46;
      nav.classList.toggle('show-logo', show);
      nav.classList.toggle('scrolled', y > 140);
      if (navLogo) { navLogo.setAttribute('aria-hidden', show ? 'false' : 'true'); navLogo.tabIndex = show ? 0 : -1; }
    }
    if (backTop) backTop.classList.toggle('show', y > 600);
    document.dispatchEvent(new CustomEvent('dtk:scroll', { detail: { y } }));
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  on('backTop', 'click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  on('navPrev', 'click', () => $('navList').scrollBy({ left: -300, behavior: 'smooth' }));
  on('navNext', 'click', () => $('navList').scrollBy({ left: 300, behavior: 'smooth' }));

  /* ---------- init ---------- */
  const y = $('yearNow'); if (y) y.textContent = new Date().getFullYear();
  renderNav(); renderTrends(); renderRecent(); renderSuggest(''); tickClock();
  setInterval(tickClock, 1000);
  onScroll();

  window.DTKX = { toast, openModal, closeModal, openSearch, closeSearch, saveRecent, getRecent, onScroll };
})();