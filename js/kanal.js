/* ============================================================
   Halaman Kanal — filter, urutan, tampilan, infinite scroll
   ============================================================ */
(function () {
  'use strict';
  const D = window.DTK, X = window.DTKX;
  const $ = (id) => document.getElementById(id);
  const P = new URLSearchParams(location.search);

  const ch = D.CH[P.get('ch')] ? P.get('ch') : 'dekilNews';
  const color = D.CH[ch];
  const info = D.META[ch];
  document.documentElement.style.setProperty('--ch', color);
  document.title = ch + ' — Kanal Berita | dekil.io';

  const state = {
    sub: info.s.includes(P.get('sub')) ? P.get('sub') : 'all',
    sort: ['new', 'pop', 'old'].includes(P.get('sort')) ? P.get('sort') : 'new',
    type: ['all', 'b', 'v', 'f'].includes(P.get('type')) ? P.get('type') : 'all',
    view: P.get('view') === 'grid' ? 'grid' : 'list',
    shown: 8
  };
  const PAGE = 8;
  let busy = false;

  const pool = D.A.filter((a) => a.c === ch);

  function filtered() {
    let arr = pool.slice();
    if (state.sub !== 'all') arr = arr.filter((a) => a.u === state.sub);
    if (state.type !== 'all') arr = arr.filter((a) => a.k === state.type);
    if (state.sort === 'new') arr.sort((a, b) => a.m - b.m);
    else if (state.sort === 'old') arr.sort((a, b) => b.m - a.m);
    else arr.sort((a, b) => b.w - a.w);
    return arr;
  }

  function syncUrl() {
    const q = new URLSearchParams({ ch });
    if (state.sub !== 'all') q.set('sub', state.sub);
    if (state.sort !== 'new') q.set('sort', state.sort);
    if (state.type !== 'all') q.set('type', state.type);
    if (state.view !== 'list') q.set('view', state.view);
    const u = new URL('kanal/', document.baseURI); u.search = q.toString(); history.replaceState(null, '', u.pathname + u.search);
  }

  function itemHtml(a, idx) {
    return '<article class="item" style="animation-delay:' + Math.min(idx * 40, 320) + 'ms">' +
      '<div class="item-text">' +
        '<h3><a href="' + D.artUrl(a.i) + '">' + D.esc(a.t) + '</a></h3>' +
        D.meta(a.c, a.m) +
        '<p>' + D.esc(a.e) + '</p>' +
        '<div class="item-stats">' +
          '<span class="type-pill">' + D.TYPE[a.k] + '</span>' +
          '<span>' + D.esc(a.u) + '</span>' +
          '<span>👁 ' + D.nf(a.w) + '</span>' +
          '<span>💬 ' + D.nf(a.n) + '</span>' +
        '</div>' +
      '</div>' +
      '<a href="' + D.artUrl(a.i) + '" class="thumb-link"><div class="thumb">' + D.img(a.s, 336, 220, a.c) + D.badge(a) + '</div></a>' +
    '</article>';
  }

  function renderBand() {
    $('breadcrumb').innerHTML = '<a href="./">dekil.io</a><span class="sep">›</span><span>' + D.esc(ch) + '</span>' +
      (state.sub !== 'all' ? '<span class="sep">›</span><span>' + D.esc(state.sub) + '</span>' : '');
    $('chName').textContent = ch;
    $('chDesc').textContent = info.d;
    $('chStat1').textContent = D.nf(pool.length);
    $('chStat2').textContent = D.nf(pool.reduce((s, a) => s + a.w, 0));
    $('chStat3').textContent = D.nf(pool.reduce((s, a) => s + a.n, 0));
    const key = 'clone_follow_' + ch;
    const btn = $('chFollow');
    const on = localStorage.getItem(key) === '1';
    btn.classList.toggle('on', on);
    btn.textContent = on ? 'Mengikuti ✓' : 'Ikuti Kanal';
  }

  function renderChips() {
    $('subChips').innerHTML = ['all'].concat(info.s).map((s) =>
      '<button class="chip' + (state.sub === s ? ' on' : '') + '" data-sub="' + D.esc(s) + '">' + (s === 'all' ? 'Semua Subkanal' : D.esc(s)) + '</button>'
    ).join('');
    $('sortSeg').querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.sort === state.sort));
    $('typeSeg').querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.type === state.type));
    $('viewToggle').querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.view === state.view));
  }

  function renderFeatured(arr) {
    const wrap = $('featWrap');
    const useFeat = state.sub === 'all' && state.type === 'all' && arr.length >= 3;
    if (!useFeat) { wrap.hidden = true; wrap.innerHTML = ''; return 0; }
    const [m, ...rest] = arr;
    wrap.hidden = false;
    wrap.innerHTML =
      '<article class="feat-main">' +
        '<a href="' + D.artUrl(m.i) + '"><div class="thumb">' + D.img(m.s, 760, 428, m.c) + D.badge(m) + '</div></a>' +
        '<h2><a href="' + D.artUrl(m.i) + '">' + D.esc(m.t) + '</a></h2>' +
        '<p>' + D.esc(m.e) + '</p>' + D.meta(m.c, m.m) +
      '</article>' +
      '<div class="feat-side">' + rest.slice(0, 3).map((a) =>
        '<article class="feat-card">' +
          '<a href="' + D.artUrl(a.i) + '"><div class="thumb">' + D.img(a.s, 264, 172, a.c) + D.badge(a) + '</div></a>' +
          '<div><h3><a href="' + D.artUrl(a.i) + '">' + D.esc(a.t) + '</a></h3>' + D.meta(a.c, a.m) + '</div>' +
        '</article>').join('') + '</div>';
    return 4;
  }

  function renderList() {
    const arr = filtered();
    const skip = renderFeatured(arr);
    const rest = arr.slice(skip);
    const slice = rest.slice(0, state.shown);
    const wrap = $('listWrap');
    wrap.className = state.view === 'grid' ? 'grid-view' : '';
    wrap.innerHTML = slice.map(itemHtml).join('');

    $('listInfo').textContent = arr.length
      ? 'Menampilkan ' + Math.min(skip + slice.length, arr.length) + ' dari ' + arr.length + ' konten di ' + ch +
        (state.sub !== 'all' ? ' · ' + state.sub : '') + (state.type !== 'all' ? ' · ' + D.TYPE[state.type] : '')
      : '';
    $('emptyState').hidden = arr.length > 0;
    const btn = $('loadMore');
    if (state.shown >= rest.length) { btn.disabled = true; btn.textContent = rest.length ? 'Semua konten telah dimuat' : 'Tidak ada konten'; }
    else { btn.disabled = false; btn.textContent = 'Muat Lebih Banyak (' + (rest.length - state.shown) + ' tersisa)'; }
    syncUrl();
  }

  function refresh(withSkeleton) {
    renderChips();
    renderBand();
    if (!withSkeleton) { renderList(); return; }
    $('skeleton').classList.add('on');
    $('listWrap').innerHTML = '';
    $('featWrap').hidden = true;
    $('emptyState').hidden = true;
    $('listInfo').textContent = 'Memuat konten…';
    setTimeout(() => { $('skeleton').classList.remove('on'); renderList(); }, 260);
  }

  function renderSide() {
    const pop = pool.slice().sort((a, b) => b.w - a.w).slice(0, 5);
    $('sidePop').innerHTML = pop.map((a, i) =>
      '<div class="pop-item"><span class="rank">#' + (i + 1) + '</span><div><h4><a href="' + D.artUrl(a.i) + '">' + D.esc(a.t) + '</a></h4>' + D.meta(a.c, a.m) + '</div></div>'
    ).join('');
    const tags = Array.from(new Set(pool.flatMap((a) => a.g))).slice(0, 10);
    $('sideTags').innerHTML = tags.map((t) => '<a class="tag" href="' + D.cariUrl(t) + '"># ' + D.esc(t) + '</a>').join('');
    $('sideChannels').innerHTML = Object.keys(D.CH).filter((c) => c !== ch).map((c) =>
      '<a href="' + D.kanalUrl(c) + '" style="color:' + D.CH[c] + '">' + D.esc(c) + '</a>').join('');
  }

  /* ---------- interaksi ---------- */
  $('subChips').addEventListener('click', (e) => {
    const b = e.target.closest('[data-sub]'); if (!b) return;
    state.sub = b.dataset.sub; state.shown = PAGE; refresh(true);
  });
  $('sortSeg').addEventListener('click', (e) => {
    const b = e.target.closest('[data-sort]'); if (!b) return;
    state.sort = b.dataset.sort; state.shown = PAGE; refresh(true);
  });
  $('typeSeg').addEventListener('click', (e) => {
    const b = e.target.closest('[data-type]'); if (!b) return;
    state.type = b.dataset.type; state.shown = PAGE; refresh(true);
  });
  $('viewToggle').addEventListener('click', (e) => {
    const b = e.target.closest('[data-view]'); if (!b) return;
    state.view = b.dataset.view; renderChips(); renderList();
  });
  $('resetFilters').addEventListener('click', () => {
    state.sub = 'all'; state.sort = 'new'; state.type = 'all'; state.shown = PAGE; refresh(true);
    X.toast('Filter direset.');
  });
  $('chFollow').addEventListener('click', () => {
    const key = 'clone_follow_' + ch;
    const on = localStorage.getItem(key) === '1';
    if (on) localStorage.removeItem(key); else localStorage.setItem(key, '1');
    renderBand();
    X.toast(on ? 'Berhenti mengikuti ' + ch + ' (demo).' : 'Kamu mengikuti ' + ch + ' (demo).');
  });

  function loadMore() {
    if (busy) return;
    const arr = filtered();
    const skip = (state.sub === 'all' && state.type === 'all' && arr.length >= 3) ? 4 : 0;
    if (state.shown >= arr.length - skip) return;
    busy = true;
    state.shown += PAGE;
    renderList();
    setTimeout(() => { busy = false; }, 220);
  }
  $('loadMore').addEventListener('click', loadMore);

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) loadMore(); });
    }, { rootMargin: '320px' });
    io.observe($('sentinel'));
  }

  renderSide();
  refresh(false);
})();