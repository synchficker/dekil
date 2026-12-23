/* ============================================================
   Topik & Penulis — daftar karya, ikuti, saring, urutkan
   ============================================================ */
(function () {
  'use strict';
  const D = window.DTK, X = window.DTKX, $ = X.$;
  const MODE = document.body.dataset.mode;
  const P = new URLSearchParams(location.search);
  const AUTHORS = Array.from(new Set(D.A.map((a) => a.a)));
  const TAGS = Array.from(new Set(D.A.flatMap((a) => a.g)));

  const key = MODE === 'topik' ? (P.get('tag') || 'libur nataru') : (P.get('nama') || AUTHORS[0]);
  const state = { sort: 'new', q: '', shown: 8 };
  const FKEY = 'clone_follow_' + MODE + '_' + key;

  const base = () => MODE === 'topik' ? D.A.filter((a) => a.g.includes(key)) : D.A.filter((a) => a.a === key);
  function rows() {
    let a = base().filter((x) => !state.q || x.t.toLowerCase().includes(state.q.toLowerCase()));
    if (state.sort === 'new') a.sort((x, y) => x.m - y.m);
    else if (state.sort === 'old') a.sort((x, y) => y.m - x.m);
    else a.sort((x, y) => y.w - x.w);
    return a;
  }

  function head() {
    const b = base();
    $('lstCrumb').textContent = key;
    $('lstTitle').textContent = MODE === 'topik' ? '#' + key : key;
    if (MODE === 'topik') {
      $('lstSub').textContent = 'Kumpulan liputan, video, dan galeri foto yang ditandai dengan topik ini lintas kanal redaksi.';
    } else {
      const ch = Array.from(new Set(b.map((x) => x.c))).join(', ');
      $('lstSub').textContent = 'Reporter yang meliput ' + (ch || 'berbagai kanal') + '. Menulis ' + b.length + ' karya pada periode ini dengan total pembaca ' + D.nf(b.reduce((s, x) => s + x.w, 0)) + '.';
      const av = $('lstAva'); if (av) { av.textContent = D.initials(key); av.style.background = D.hue(key); }
    }
    $('lstStats').innerHTML =
      '<div><b>' + D.nf(b.length) + '</b><span>KARYA</span></div>' +
      '<div><b>' + D.nf(b.reduce((s, x) => s + x.w, 0)) + '</b><span>DIBACA</span></div>' +
      '<div><b>' + D.nf(b.reduce((s, x) => s + x.n, 0)) + '</b><span>KOMENTAR</span></div>';
    const on = localStorage.getItem(FKEY) === '1';
    const f = $('lstFollow');
    f.classList.toggle('on', on);
    f.textContent = on ? 'Mengikuti ✓' : (MODE === 'topik' ? 'Ikuti Topik' : 'Ikuti Penulis');
    document.title = (MODE === 'topik' ? '#' + key : key) + ' — dekil.io';
  }

  function render() {
    const all = rows(), slice = all.slice(0, state.shown);
    $('lstList').innerHTML = slice.map((a, i) =>
      '<article class="item" style="animation-delay:' + Math.min(i * 40, 280) + 'ms"><div class="item-text">' +
      '<h3><a href="' + D.artUrl(a.i) + '">' + D.esc(a.t) + '</a></h3>' + D.meta(a.c, a.m) +
      '<p>' + D.esc(a.e) + '</p><div class="item-stats"><span class="type-pill">' + D.TYPE[a.k] + '</span><span>👁 ' + D.nf(a.w) + '</span><span>💬 ' + D.nf(a.n) + '</span>' +
      (MODE === 'topik' ? '<a href="penulis.html?nama=' + encodeURIComponent(a.a) + '">✍ ' + D.esc(a.a) + '</a>' : '<span>' + D.esc(a.u) + '</span>') +
      '</div></div><a href="' + D.artUrl(a.i) + '" class="thumb-link"><div class="thumb">' + D.img(a.s, 336, 220, a.c) + D.badge(a) + '</div></a></article>').join('');
    $('lstEmpty').hidden = all.length > 0;
    $('lstInfo').textContent = all.length ? 'Menampilkan ' + slice.length + ' dari ' + all.length + ' karya' : '';
    const b = $('lstMore');
    if (state.shown >= all.length) { b.disabled = true; b.textContent = all.length ? 'Semua karya telah dimuat' : 'Tidak ada karya'; }
    else { b.disabled = false; b.textContent = 'Muat lebih banyak (' + (all.length - state.shown) + ' tersisa)'; }
    $('lstSort').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x.dataset.s === state.sort));
  }

  function side() {
    if (MODE === 'topik') {
      const count = {};
      D.A.forEach((a) => a.g.forEach((t) => { count[t] = (count[t] || 0) + 1; }));
      $('lstCloud').innerHTML = TAGS.sort((a, b) => count[b] - count[a]).map((t) =>
        '<a href="topik.html?tag=' + encodeURIComponent(t) + '" style="font-size:' + (11 + Math.min(6, count[t])) + 'px;' + (t === key ? 'border-color:var(--accent);color:var(--accent)' : '') + '">#' + D.esc(t) + '</a>').join('');
      const rel = {};
      base().forEach((a) => a.g.forEach((t) => { if (t !== key) rel[t] = (rel[t] || 0) + 1; }));
      $('lstRelated').innerHTML = Object.keys(rel).sort((a, b) => rel[b] - rel[a]).slice(0, 10)
        .map((t) => '<a href="topik.html?tag=' + encodeURIComponent(t) + '">#' + D.esc(t) + '</a>').join('') || '<p class="cmp-empty">Belum ada topik terkait.</p>';
    } else {
      $('lstCloud').innerHTML = AUTHORS.map((n) =>
        '<a href="penulis.html?nama=' + encodeURIComponent(n) + '" style="' + (n === key ? 'border-color:var(--accent);color:var(--accent)' : '') + '">' + D.esc(n) + '</a>').join('');
      const rel = {};
      base().forEach((a) => a.g.forEach((t) => { rel[t] = (rel[t] || 0) + 1; }));
      $('lstRelated').innerHTML = Object.keys(rel).sort((a, b) => rel[b] - rel[a]).slice(0, 10)
        .map((t) => '<a href="topik.html?tag=' + encodeURIComponent(t) + '">#' + D.esc(t) + '</a>').join('');
    }
  }

  $('lstFollow').addEventListener('click', () => {
    const on = localStorage.getItem(FKEY) === '1';
    if (on) localStorage.removeItem(FKEY); else localStorage.setItem(FKEY, '1');
    head(); X.toast(on ? 'Berhenti mengikuti (demo).' : 'Kamu mengikuti ' + key + ' (demo).');
  });
  $('lstSort').addEventListener('click', (e) => { const b = e.target.closest('[data-s]'); if (b) { state.sort = b.dataset.s; state.shown = 8; render(); } });
  let qt = null;
  $('lstQ').addEventListener('input', (e) => { clearTimeout(qt); const v = e.target.value; qt = setTimeout(() => { state.q = v.trim(); state.shown = 8; render(); }, 180); });
  function reset() { state.sort = 'new'; state.q = ''; state.shown = 8; $('lstQ').value = ''; render(); X.toast('Filter direset.'); }
  $('lstReset').addEventListener('click', reset);
  $('lstReset2').addEventListener('click', reset);
  $('lstMore').addEventListener('click', () => { state.shown += 8; render(); });

  head(); side(); render();
})();