/* ============================================================
   Halaman Hasil Pencarian — skor relevansi, filter, paginasi
   ============================================================ */
(function () {
  'use strict';
  const D = window.DTK, X = window.DTKX;
  const $ = (id) => document.getElementById(id);
  const P = new URLSearchParams(location.search);
  const TRENDS = ['nataru', 'harga emas', 'liga inggris', 'cuaca ekstrem', 'resep nastar', 'mobil listrik'];

  const state = {
    q: (P.get('q') || '').trim(),
    type: ['all', 'b', 'v', 'f'].includes(P.get('type')) ? P.get('type') : 'all',
    ch: D.CH[P.get('ch')] ? P.get('ch') : 'all',
    time: ['all', '1', '7', '30'].includes(P.get('time')) ? P.get('time') : 'all',
    sort: ['rel', 'new', 'pop', 'old'].includes(P.get('sort')) ? P.get('sort') : 'rel',
    per: [5, 10, 20].includes(+P.get('per')) ? +P.get('per') : 10,
    page: Math.max(1, parseInt(P.get('page'), 10) || 1)
  };

  const SKEY = 'clone_saved_searches';
  const getSaved = () => { try { return JSON.parse(localStorage.getItem(SKEY)) || []; } catch (e) { return []; } };
  const setSaved = (v) => localStorage.setItem(SKEY, JSON.stringify(v));

  const words = () => state.q.toLowerCase().split(/\s+/).filter(Boolean);

  function score(a) {
    if (!state.q) return 1;
    const q = state.q.toLowerCase();
    const t = a.t.toLowerCase(), e = a.e.toLowerCase(), g = a.g.join(' ').toLowerCase(), c = a.c.toLowerCase(), u = a.u.toLowerCase();
    let s = 0;
    if (t.includes(q)) s += 8;
    if (g.includes(q)) s += 4;
    words().forEach((w) => {
      if (t.includes(w)) s += 3;
      if (g.includes(w)) s += 2;
      if (e.includes(w)) s += 1;
      if (c.includes(w) || u.includes(w)) s += 1;
    });
    return s;
  }

  function collect() {
    const limit = state.time === 'all' ? Infinity : (+state.time) * 1440;
    let arr = D.A.map((a) => ({ a, s: score(a) }))
      .filter((r) => r.s > 0)
      .filter((r) => state.type === 'all' || r.a.k === state.type)
      .filter((r) => state.ch === 'all' || r.a.c === state.ch)
      .filter((r) => r.a.m <= limit);
    if (state.sort === 'rel') arr.sort((x, y) => y.s - x.s || x.a.m - y.a.m);
    else if (state.sort === 'new') arr.sort((x, y) => x.a.m - y.a.m);
    else if (state.sort === 'old') arr.sort((x, y) => y.a.m - x.a.m);
    else arr.sort((x, y) => y.a.w - x.a.w);
    return arr.map((r) => r.a);
  }

  function highlight(text) {
    const safe = D.esc(text);
    const ws = words().filter((w) => w.length > 1).sort((a, b) => b.length - a.length);
    if (!ws.length) return safe;
    const rx = new RegExp('(' + ws.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
    return safe.replace(rx, '<mark>$1</mark>');
  }

  function syncUrl() {
    const q = new URLSearchParams();
    if (state.q) q.set('q', state.q);
    if (state.type !== 'all') q.set('type', state.type);
    if (state.ch !== 'all') q.set('ch', state.ch);
    if (state.time !== 'all') q.set('time', state.time);
    if (state.sort !== 'rel') q.set('sort', state.sort);
    if (state.per !== 10) q.set('per', state.per);
    if (state.page > 1) q.set('page', state.page);
    const s = q.toString();
    const u = new URL('cari/', document.baseURI); if (s) u.search = s; history.replaceState(null, '', u.pathname + u.search);
    document.title = (state.q ? '"' + state.q + '" — ' : '') + 'Pencarian | dekil.io';
  }

  function resultHtml(a, idx) {
    return '<article class="item" style="animation-delay:' + Math.min(idx * 45, 300) + 'ms">' +
      '<div class="item-text">' +
        '<h3><a href="' + D.artUrl(a.i) + '">' + highlight(a.t) + '</a></h3>' +
        '<div class="meta"><span class="ch" style="color:' + D.CH[a.c] + '">' + D.esc(a.c) + '</span><span>|</span><span>' + D.esc(a.u) + '</span><span>|</span><span>' + D.timeAgo(a.m) + '</span></div>' +
        '<p>' + highlight(a.e) + '</p>' +
        '<div class="item-stats"><span class="type-pill">' + D.TYPE[a.k] + '</span><span>👁 ' + D.nf(a.w) + '</span><span>💬 ' + D.nf(a.n) + '</span>' +
        a.g.slice(0, 3).map((t) => '<a href="' + D.cariUrl(t) + '">#' + D.esc(t) + '</a>').join('') + '</div>' +
      '</div>' +
      '<a href="' + D.artUrl(a.i) + '" class="thumb-link"><div class="thumb">' + D.img(a.s, 336, 220, a.c) + D.badge(a) + '</div></a>' +
    '</article>';
  }

  function renderPager(total) {
    const pages = Math.max(1, Math.ceil(total / state.per));
    const el = $('pagination');
    if (total === 0) { el.innerHTML = ''; return; }
    const cur = state.page;
    const nums = [];
    for (let i = 1; i <= pages; i++) {
      if (i === 1 || i === pages || Math.abs(i - cur) <= 1) nums.push(i);
      else if (nums[nums.length - 1] !== '…') nums.push('…');
    }
    el.innerHTML =
      '<button data-page="' + (cur - 1) + '"' + (cur === 1 ? ' disabled' : '') + '>‹ Sebelumnya</button>' +
      nums.map((n) => n === '…' ? '<span class="gap">…</span>' :
        '<button data-page="' + n + '" class="' + (n === cur ? 'on' : '') + '">' + n + '</button>').join('') +
      '<button data-page="' + (cur + 1) + '"' + (cur === pages ? ' disabled' : '') + '>Berikutnya ›</button>';
  }

  function render() {
    const t0 = performance.now();
    const arr = collect();
    const pages = Math.max(1, Math.ceil(arr.length / state.per));
    if (state.page > pages) state.page = pages;
    const start = (state.page - 1) * state.per;
    const slice = arr.slice(start, start + state.per);

    $('resultsWrap').innerHTML = slice.map(resultHtml).join('');
    $('emptySearch').hidden = arr.length > 0;
    $('resultInfo').innerHTML = state.q
      ? 'Hasil untuk <span class="q">“' + D.esc(state.q) + '”</span> — ' + D.nf(arr.length) + ' konten'
      : 'Semua konten — ' + D.nf(arr.length) + ' konten';
    if (arr.length) $('resultInfo').innerHTML += ' <span style="font-weight:400;color:var(--text-soft);font-size:13px">(halaman ' + state.page + ' dari ' + pages + ')</span>';
    $('resultTime').textContent = 'Diproses dalam ' + (performance.now() - t0).toFixed(1) + ' ms';
    renderPager(arr.length);
    syncUrl();
  }

  function renderControls() {
    $('qInput').value = state.q;
    $('filterType').querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.type === state.type));
    $('filterChannel').innerHTML = '<option value="all">Semua kanal</option>' +
      Object.keys(D.CH).map((c) => '<option value="' + D.esc(c) + '"' + (state.ch === c ? ' selected' : '') + '>' + D.esc(c) + '</option>').join('');
    $('filterTime').value = state.time;
    $('filterSort').value = state.sort;
    $('perPage').value = String(state.per);
  }

  function renderChips() {
    $('trendChips').innerHTML = '<span class="lbl">Populer</span>' +
      TRENDS.map((t) => '<button class="hero-chip" data-q="' + D.esc(t) + '">' + D.esc(t) + '</button>').join('');
    const r = X.getRecent();
    $('recentChips').innerHTML = '<span class="lbl">Riwayat</span>' +
      (r.length ? r.map((t) => '<button class="hero-chip ghost" data-q="' + D.esc(t) + '">' + D.esc(t) + '</button>').join('') +
        '<button class="hero-chip ghost" id="clearRecent2">Hapus riwayat</button>'
        : '<span style="font-size:12.5px;opacity:.8">Belum ada riwayat pencarian.</span>');
    $('emptySuggest').innerHTML = TRENDS.slice(0, 4).map((t) =>
      '<button class="chip" data-q="' + D.esc(t) + '">' + D.esc(t) + '</button>').join('');
    const c2 = $('clearRecent2');
    if (c2) c2.addEventListener('click', () => { localStorage.removeItem('clone_recent'); renderChips(); X.toast('Riwayat pencarian dihapus.'); });
  }

  function renderSaved() {
    const s = getSaved();
    $('savedList').innerHTML = s.length
      ? s.map((q, i) => '<span class="saved-item"><a href="' + D.cariUrl(q) + '">' + D.esc(q) + '</a><button data-del="' + i + '" aria-label="Hapus">&times;</button></span>').join('')
      : '<span class="saved-empty">Belum ada pencarian tersimpan. Simpan kata kunci favoritmu agar bisa dibuka lagi kapan saja.</span>';
  }

  function renderSide() {
    const pop = D.A.slice().sort((a, b) => b.w - a.w).slice(0, 5);
    $('sidePop').innerHTML = pop.map((a, i) =>
      '<div class="pop-item"><span class="rank">#' + (i + 1) + '</span><div><h4><a href="' + D.artUrl(a.i) + '">' + D.esc(a.t) + '</a></h4>' + D.meta(a.c, a.m) + '</div></div>').join('');
    const tags = Array.from(new Set(D.A.flatMap((a) => a.g))).slice(0, 12);
    $('sideTags').innerHTML = tags.map((t) => '<a class="tag" href="' + D.cariUrl(t) + '"># ' + D.esc(t) + '</a>').join('');
  }

  function runSearch(q) {
    state.q = (q || '').trim();
    state.page = 1;
    X.saveRecent(state.q);
    renderControls(); renderChips(); render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------- interaksi ---------- */
  $('qBtn').addEventListener('click', () => runSearch($('qInput').value));
  $('qInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); runSearch($('qInput').value); } });
  $('qClear').addEventListener('click', () => { $('qInput').value = ''; $('qInput').focus(); runSearch(''); });
  $('filterType').addEventListener('click', (e) => {
    const b = e.target.closest('[data-type]'); if (!b) return;
    state.type = b.dataset.type; state.page = 1; renderControls(); render();
  });
  $('filterChannel').addEventListener('change', (e) => { state.ch = e.target.value; state.page = 1; render(); });
  $('filterTime').addEventListener('change', (e) => { state.time = e.target.value; state.page = 1; render(); });
  $('filterSort').addEventListener('change', (e) => { state.sort = e.target.value; state.page = 1; render(); });
  $('perPage').addEventListener('change', (e) => { state.per = +e.target.value; state.page = 1; render(); });
  $('pagination').addEventListener('click', (e) => {
    const b = e.target.closest('[data-page]'); if (!b || b.disabled) return;
    state.page = Math.max(1, +b.dataset.page); render();
    $('resultsWrap').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  document.addEventListener('click', (e) => {
    const c = e.target.closest('.hero-chip[data-q], .chip[data-q]');
    if (c) runSearch(c.dataset.q);
  });
  $('saveSearch').addEventListener('click', () => {
    if (!state.q) { X.toast('Ketik kata kunci dulu sebelum menyimpan.'); return; }
    const s = getSaved();
    if (s.some((x) => x.toLowerCase() === state.q.toLowerCase())) { X.toast('Pencarian ini sudah tersimpan.'); return; }
    s.unshift(state.q); setSaved(s.slice(0, 12)); renderSaved();
    X.toast('Pencarian "' + state.q + '" disimpan.');
  });
  $('savedList').addEventListener('click', (e) => {
    const b = e.target.closest('[data-del]'); if (!b) return;
    const s = getSaved(); const i = +b.dataset.del; const removed = s[i];
    s.splice(i, 1); setSaved(s); renderSaved();
    X.toast('Pencarian dihapus.', 'Urungkan', () => { const cur = getSaved(); cur.splice(i, 0, removed); setSaved(cur); renderSaved(); });
  });

  /* ---------- init ---------- */
  document.documentElement.style.setProperty('--ch', state.ch !== 'all' ? D.CH[state.ch] : '#21409A');
  renderControls(); renderChips(); renderSaved(); renderSide(); render();
  if (state.q) X.saveRecent(state.q);
  renderChips();
})();