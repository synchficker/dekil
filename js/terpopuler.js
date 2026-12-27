/* ============================================================
   Papan peringkat: Terpopuler / Dibaca / Komentar
   ============================================================ */
(function () {
  'use strict';
  const D = window.DTK, X = window.DTKX;
  const $ = (id) => document.getElementById(id);
  const P = new URLSearchParams(location.search);

  const TABS = {
    pop: { title: 'Terpopuler', label: 'Skor populer', sub: 'Peringkat artikel berdasarkan kombinasi pembaca dan percakapan yang terjadi di kolom komentar.' },
    read: { title: 'Paling Banyak Dibaca', label: 'Dibaca', sub: 'Urutan artikel dengan jumlah pembaca tertinggi pada periode yang dipilih.' },
    comment: { title: 'Komentar Terbanyak', label: 'Komentar', sub: 'Artikel yang paling ramai diperbincangkan pembaca di kolom komentar.' }
  };
  const RANGES = { day: { label: 'Hari ini', mult: 1 }, week: { label: 'Minggu ini', mult: 6.2 }, month: { label: 'Bulan ini', mult: 23.5 } };
  const HUES = ['#21409A', '#00a0e3', '#00875a', '#f7941d', '#e6007e', '#7b2ff7', '#e11b22', '#2bb673'];

  const state = {
    tab: TABS[P.get('tab')] ? P.get('tab') : 'pop',
    range: RANGES[P.get('range')] ? P.get('range') : 'day',
    ch: D.CH[P.get('ch')] ? P.get('ch') : 'all',
    q: (P.get('q') || '').trim(),
    density: P.get('density') === 'compact' ? 'compact' : 'cozy',
    shown: 10
  };

  const VKEY = 'clone_rank_views', CKEY = 'clone_rank_compare';
  const bump = new Map();
  let pinned = [];
  try { pinned = JSON.parse(localStorage.getItem(CKEY)) || []; } catch (e) { pinned = []; }
  let live = !matchMedia('(prefers-reduced-motion: reduce)').matches, lastTick = Date.now(), prevOrder = [], tickTimer = null, ageTimer = null;

  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return Math.abs(h); };
  const jitter = (a, k) => 0.82 + (hash(a.i + k) % 37) / 100;

  function metrics(a) {
    const b = bump.get(a.i) || { w: 0, n: 0 };
    const m = RANGES[state.range].mult;
    const w = Math.round((a.w + b.w) * m * jitter(a, state.range + 'w'));
    const n = Math.round((a.n + b.n) * m * jitter(a, state.range + 'n'));
    const score = Math.round(w * 0.55 + n * 420);
    return { w, n, score, value: state.tab === 'read' ? w : state.tab === 'comment' ? n : score };
  }

  function movement(a) {
    const h = hash(a.i + state.tab + state.range) % 11;
    if (h === 10) return { cls: 'new', txt: 'BARU' };
    const d = (h % 7) - 3;
    if (d > 0) return { cls: 'up', txt: '▲ ' + d };
    if (d < 0) return { cls: 'down', txt: '▼ ' + Math.abs(d) };
    return { cls: 'flat', txt: '— 0' };
  }

  function ranked() {
    const q = state.q.toLowerCase();
    return D.A
      .filter((a) => state.ch === 'all' || a.c === state.ch)
      .filter((a) => !q || a.t.toLowerCase().includes(q) || a.g.join(' ').toLowerCase().includes(q))
      .map((a) => ({ a, m: metrics(a) }))
      .sort((x, y) => y.m.value - x.m.value);
  }

  function syncUrl() {
    const q = new URLSearchParams();
    if (state.tab !== 'pop') q.set('tab', state.tab);
    if (state.range !== 'day') q.set('range', state.range);
    if (state.ch !== 'all') q.set('ch', state.ch);
    if (state.q) q.set('q', state.q);
    if (state.density !== 'cozy') q.set('density', state.density);
    const s = q.toString();
    const u = new URL('terpopuler/', document.baseURI); if (s) u.search = s; history.replaceState(null, '', u.pathname + u.search);
    document.title = TABS[state.tab].title + ' — ' + RANGES[state.range].label + ' | dekil.io';
  }

  /* ---------- stat cards ---------- */
  function spark(seed, color) {
    const pts = [];
    for (let i = 0; i < 12; i++) pts.push(4 + (hash(seed + i) % 20));
    const max = Math.max.apply(null, pts);
    const d = pts.map((v, i) => (i * 6) + ',' + (26 - (v / max) * 22)).join(' ');
    return '<svg class="spark" width="72" height="28" viewBox="0 0 72 28" fill="none">' +
      '<polyline points="' + d + '" stroke="' + color + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="66" cy="' + (26 - (pts[11] / max) * 22) + '" r="2.6" fill="' + color + '"/></svg>';
  }

  function renderStats(rows) {
    const totW = rows.reduce((s, r) => s + r.m.w, 0);
    const totN = rows.reduce((s, r) => s + r.m.n, 0);
    const byCh = {};
    rows.forEach((r) => { byCh[r.a.c] = (byCh[r.a.c] || 0) + r.m.value; });
    const topCh = Object.keys(byCh).sort((a, b) => byCh[b] - byCh[a])[0] || '—';
    const topArt = rows[0] ? rows[0].a.t : '—';
    const cards = [
      { l: 'Total Dibaca', v: D.nf(totW), f: '+12,4% vs periode lalu', up: true, c: '#9ecbff', s: 'w' + state.range },
      { l: 'Total Komentar', v: D.nf(totN), f: '+8,1% vs periode lalu', up: true, c: '#ffd79a', s: 'n' + state.range },
      { l: 'Kanal Teratas', v: topCh, small: true, f: D.nf(byCh[topCh] || 0) + ' ' + TABS[state.tab].label.toLowerCase(), up: true, c: '#c6ffe0', s: 'c' + state.range },
      { l: 'Juara Peringkat', v: topArt.length > 42 ? topArt.slice(0, 42) + '…' : topArt, small: true, f: rows[0] ? D.nf(rows[0].m.value) + ' ' + TABS[state.tab].label.toLowerCase() : '—', up: true, c: '#ffc9ea', s: 't' + state.range }
    ];
    $('statCards').innerHTML = cards.map((c) =>
      '<div class="stat-card"><div class="s-label">' + D.esc(c.l) + '</div>' +
      '<div class="s-value' + (c.small ? ' small' : '') + '">' + D.esc(c.v) + '</div>' +
      '<div class="s-foot"><span class="' + (c.up ? 's-up' : 's-down') + '">' + D.esc(c.f) + '</span></div>' +
      spark(c.s, c.c) + '</div>').join('');
  }

  /* ---------- chart ---------- */
  function renderChart(rows) {
    const byCh = {};
    rows.forEach((r) => { byCh[r.a.c] = (byCh[r.a.c] || 0) + r.m.value; });
    const list = Object.keys(byCh).map((c) => ({ c, v: byCh[c] })).sort((a, b) => b.v - a.v).slice(0, 8);
    if (!list.length) { $('chartWrap').innerHTML = '<p class="chart-note">Tidak ada data untuk digambarkan.</p>'; return; }
    const max = list[0].v, rowH = 30, H = list.length * rowH + 8;
    let defs = '', body = '';
    list.forEach((it, i) => {
      const hue = HUES[i % HUES.length];
      const w = Math.max(4, (it.v / max) * 150);
      const y = i * rowH + 6;
      defs += '<pattern id="hp' + i + '" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(' + (i * 22) + ')">' +
        '<rect width="7" height="7" fill="' + hue + '"/><path d="M0 0v7" stroke="rgba(255,255,255,.42)" stroke-width="' + (1 + (i % 3)) + '"/></pattern>';
      body += '<g class="chart-bar"><title>' + D.esc(it.c) + ': ' + D.nf(it.v) + '</title>' +
        '<text x="0" y="' + (y + 13) + '" font-size="10.5" font-weight="700" fill="currentColor">' + D.esc(it.c.replace('dekil', 'd')) + '</text>' +
        '<rect x="86" y="' + y + '" width="150" height="17" rx="5" fill="rgba(127,127,127,.14)"/>' +
        '<rect x="86" y="' + y + '" width="' + w.toFixed(1) + '" height="17" rx="5" fill="url(#hp' + i + ')"/>' +
        '<text x="244" y="' + (y + 13) + '" font-size="10.5" font-weight="800" fill="currentColor">' + D.nf(it.v) + '</text></g>';
    });
    $('chartWrap').innerHTML = '<svg viewBox="0 0 320 ' + H + '" role="img" aria-label="Distribusi kanal"><defs>' + defs + '</defs>' + body + '</svg>';
  }

  /* ---------- compare ---------- */
  function renderCompare() {
    const box = $('compareList');
    if (!pinned.length) {
      box.innerHTML = '<p class="cmp-empty">Tekan <b>Bandingkan</b> pada maksimal tiga artikel untuk melihat perbandingan pembaca dan komentarnya berdampingan.</p>';
      $('compareClear').hidden = true;
      return;
    }
    $('compareClear').hidden = false;
    const items = pinned.map((id) => D.byId(id)).map((a) => ({ a, m: metrics(a) }));
    const maxW = Math.max.apply(null, items.map((i) => i.m.w));
    const maxN = Math.max.apply(null, items.map((i) => i.m.n));
    box.innerHTML = '<div class="compare-list">' + items.map((it, i) =>
      '<div class="cmp-item"><div class="cmp-head"><h4>' + D.esc(it.a.t) + '</h4>' +
      '<button class="cmp-x" data-unpin="' + it.a.i + '" aria-label="Hapus dari perbandingan">&times;</button></div>' +
      '<div class="cmp-row"><div class="lbl"><span>Dibaca</span><span>' + D.nf(it.m.w) + '</span></div>' +
      '<div class="cmp-bar"><div class="cmp-fill" style="background:' + HUES[i % HUES.length] + '" data-w="' + (it.m.w / maxW * 100).toFixed(1) + '"></div></div></div>' +
      '<div class="cmp-row"><div class="lbl"><span>Komentar</span><span>' + D.nf(it.m.n) + '</span></div>' +
      '<div class="cmp-bar"><div class="cmp-fill" style="background:' + HUES[(i + 3) % HUES.length] + '" data-w="' + (it.m.n / maxN * 100).toFixed(1) + '"></div></div></div>' +
      '</div>').join('') + '</div>';
    requestAnimationFrame(() => box.querySelectorAll('.cmp-fill').forEach((el) => { el.style.width = el.dataset.w + '%'; }));
  }

  /* ---------- saved views ---------- */
  const seedViews = [
    { name: 'Terpopuler hari ini', tab: 'pop', range: 'day', ch: 'all', q: '' },
    { name: 'Komentar terbanyak minggu ini', tab: 'comment', range: 'week', ch: 'all', q: '' }
  ];
  function getViews() {
    try {
      const raw = localStorage.getItem(VKEY);
      if (!raw) { localStorage.setItem(VKEY, JSON.stringify(seedViews)); return seedViews.slice(); }
      return JSON.parse(raw) || [];
    } catch (e) { return seedViews.slice(); }
  }
  const setViews = (v) => localStorage.setItem(VKEY, JSON.stringify(v));
  function renderViews() {
    const v = getViews();
    $('savedViews').innerHTML = v.length
      ? v.map((s, i) => '<div class="view-item"><div class="v-main" data-view="' + i + '">' +
          '<div class="v-name">' + D.esc(s.name) + '</div>' +
          '<div class="v-meta">' + TABS[s.tab].title + ' · ' + RANGES[s.range].label + ' · ' + (s.ch === 'all' ? 'Semua kanal' : D.esc(s.ch)) + (s.q ? ' · “' + D.esc(s.q) + '”' : '') + '</div>' +
        '</div><button class="view-x" data-delview="' + i + '" aria-label="Hapus tampilan">&times;</button></div>').join('')
      : '<p class="views-empty">Belum ada tampilan tersimpan. Atur tab, periode, dan kanal lalu tekan “Simpan tampilan”.</p>';
  }

  /* ---------- rank list ---------- */
  function rowHtml(r, idx, max) {
    const a = r.a, mv = movement(a);
    const pct = Math.max(3, (r.m.value / max) * 100);
    const hue = HUES[idx % HUES.length];
    const on = pinned.indexOf(a.i) > -1;
    return '<article class="rank-row' + (idx < 3 ? ' top' + (idx + 1) : '') + '" data-id="' + a.i + '" style="animation-delay:' + Math.min(idx * 35, 300) + 'ms">' +
      '<div class="rank-badge"><span class="rank-num">' + (idx + 1) + '</span><span class="move ' + mv.cls + '">' + mv.txt + '</span></div>' +
      '<div class="rank-main"><h3><a href="' + D.artUrl(a.i) + '">' + D.esc(a.t) + '</a></h3>' +
        '<div class="rank-sub"><span class="ch" style="color:' + D.CH[a.c] + '">' + D.esc(a.c) + '</span><span>·</span><span>' + D.esc(a.u) + '</span><span>·</span><span>' + D.timeAgo(a.m) + '</span>' +
        '<span>·</span><span>👁 ' + D.nf(r.m.w) + '</span><span>💬 ' + D.nf(r.m.n) + '</span>' +
        '<button class="pin-btn' + (on ? ' on' : '') + '" data-pin="' + a.i + '">' + (on ? '✓ Dibandingkan' : 'Bandingkan') + '</button></div></div>' +
      '<div class="rank-right"><div class="rank-metric"><div class="metric-top"><span class="metric-val">' + D.nf(r.m.value) + '</span><span class="metric-lbl">' + TABS[state.tab].label + '</span></div>' +
        '<div class="metric-bar"><div class="metric-fill" style="background:linear-gradient(90deg,' + hue + ',' + HUES[(idx + 4) % HUES.length] + ')" data-w="' + pct.toFixed(1) + '"></div></div></div>' +
        '<a href="' + D.artUrl(a.i) + '"><div class="thumb rank-thumb">' + D.img(a.s, 336, 210, a.c) + D.badge(a) + '</div></a></div>' +
    '</article>';
  }

  function renderList(flashIds) {
    const rows = ranked();
    const slice = rows.slice(0, state.shown);
    const max = rows.length ? rows[0].m.value : 1;
    const list = $('rankList');
    list.className = 'rank-list' + (state.density === 'compact' ? ' compact' : '');
    list.innerHTML = slice.map((r, i) => rowHtml(r, i, max)).join('');
    requestAnimationFrame(() => list.querySelectorAll('.metric-fill').forEach((el) => { el.style.width = el.dataset.w + '%'; }));
    if (flashIds && flashIds.length) {
      flashIds.forEach((id) => { const el = list.querySelector('[data-id="' + id + '"]'); if (el) el.classList.add('flash'); });
    }
    $('emptyState').hidden = rows.length > 0;
    $('rankInfo').textContent = rows.length
      ? 'Menampilkan ' + slice.length + ' dari ' + rows.length + ' artikel · ' + TABS[state.tab].title + ' · ' + RANGES[state.range].label + (state.ch !== 'all' ? ' · ' + state.ch : '')
      : '';
    const btn = $('loadMore');
    if (state.shown >= rows.length) { btn.disabled = true; btn.textContent = rows.length ? 'Seluruh peringkat telah dimuat' : 'Tidak ada peringkat'; }
    else { btn.disabled = false; btn.textContent = 'Muat peringkat berikutnya (' + (rows.length - state.shown) + ' tersisa)'; }
    renderStats(rows);
    renderChart(rows);
    renderCompare();
    const tags = {};
    rows.forEach((r) => r.a.g.forEach((t) => { tags[t] = (tags[t] || 0) + r.m.value; }));
    $('topTagList').innerHTML = Object.keys(tags).sort((a, b) => tags[b] - tags[a]).slice(0, 12)
      .map((t) => '<a class="tag" href="' + D.cariUrl(t) + '"># ' + D.esc(t) + '</a>').join('');
    prevOrder = slice.map((r) => r.a.i);
    syncUrl();
    if (window.DEKIL_A11Y) window.DEKIL_A11Y(); /* rapikan label/kontras segera, tanpa jeda */
  }

  function renderControls() {
    $('hubTitle').textContent = TABS[state.tab].title;
    $('hubSub').textContent = TABS[state.tab].sub;
    $('tabBar').querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.tab === state.tab));
    $('rangeSeg').querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.range === state.range));
    $('densitySeg').querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.density === state.density));
    $('chFilter').innerHTML = '<option value="all">Semua kanal</option>' +
      Object.keys(D.CH).map((c) => '<option value="' + D.esc(c) + '"' + (state.ch === c ? ' selected' : '') + '>' + D.esc(c) + '</option>').join('');
    $('qFilter').value = state.q;
  }

  function refresh(skeleton) {
    renderControls();
    if (!skeleton) { renderList(); return; }
    $('skeleton').classList.add('on');
    $('rankList').innerHTML = '';
    $('emptyState').hidden = true;
    $('rankInfo').textContent = 'Menghitung peringkat…';
    setTimeout(() => { $('skeleton').classList.remove('on'); renderList(); }, 240);
  }

  /* ---------- live ---------- */
  function ageLabel() {
    const s = Math.round((Date.now() - lastTick) / 1000);
    $('liveText').textContent = live ? (s < 3 ? 'Diperbarui baru saja' : 'Diperbarui ' + s + ' detik lalu') : 'Pembaruan dijeda';
  }
  function tick(force) {
    if (!live && !force) return;
    if (!force && $('rankList').contains(document.activeElement)) return; /* jangan rebut fokus pembaca */
    const pool = D.A.slice();
    const changed = [];
    for (let k = 0; k < 5; k++) {
      const a = pool[Math.floor(Math.random() * pool.length)];
      const b = bump.get(a.i) || { w: 0, n: 0 };
      b.w += 40 + Math.floor(Math.random() * 520);
      b.n += Math.random() < 0.6 ? 1 + Math.floor(Math.random() * 4) : 0;
      bump.set(a.i, b);
    }
    const before = prevOrder.slice();
    const rows = ranked().slice(0, state.shown);
    rows.forEach((r, i) => { const old = before.indexOf(r.a.i); if (old > -1 && old !== i) changed.push(r.a.i); });
    lastTick = Date.now();
    renderList(changed);
    ageLabel();
  }
  function startTimers() {
    if (tickTimer) clearInterval(tickTimer);
    if (ageTimer) clearInterval(ageTimer);
    tickTimer = setInterval(() => tick(false), 5000);
    ageTimer = setInterval(ageLabel, 1000);
  }

  /* ---------- interaksi ---------- */
  $('tabBar').addEventListener('click', (e) => {
    const b = e.target.closest('[data-tab]'); if (!b) return;
    state.tab = b.dataset.tab; state.shown = 10; refresh(true);
  });
  $('rangeSeg').addEventListener('click', (e) => {
    const b = e.target.closest('[data-range]'); if (!b) return;
    state.range = b.dataset.range; state.shown = 10; refresh(true);
  });
  $('densitySeg').addEventListener('click', (e) => {
    const b = e.target.closest('[data-density]'); if (!b) return;
    state.density = b.dataset.density; renderControls(); renderList();
  });
  $('chFilter').addEventListener('change', (e) => { state.ch = e.target.value; state.shown = 10; refresh(true); });
  let qTimer = null;
  $('qFilter').addEventListener('input', (e) => {
    clearTimeout(qTimer);
    const v = e.target.value;
    qTimer = setTimeout(() => { state.q = v.trim(); state.shown = 10; renderList(); }, 180);
  });
  function reset() {
    state.tab = 'pop'; state.range = 'day'; state.ch = 'all'; state.q = ''; state.shown = 10;
    refresh(true); X.toast('Filter dikembalikan ke awal.');
  }
  $('clearFilters').addEventListener('click', reset);
  $('resetBtn').addEventListener('click', reset);
  $('loadMore').addEventListener('click', () => { state.shown += 10; renderList(); });
  $('refreshBtn').addEventListener('click', () => { tick(true); X.toast('Peringkat disegarkan.'); });
  $('liveToggle').addEventListener('click', () => {
    live = !live;
    $('livePill').classList.toggle('paused', !live);
    $('liveToggle').textContent = live ? 'Jeda pembaruan' : 'Lanjutkan pembaruan';
    ageLabel();
    X.toast(live ? 'Pembaruan langsung dilanjutkan.' : 'Pembaruan langsung dijeda.');
  });

  $('rankList').addEventListener('click', (e) => {
    const b = e.target.closest('[data-pin]'); if (!b) return;
    const id = +b.dataset.pin;
    const at = pinned.indexOf(id);
    if (at > -1) { pinned.splice(at, 1); X.toast('Dihapus dari perbandingan.'); }
    else {
      if (pinned.length >= 3) { X.toast('Maksimal tiga artikel dibandingkan.'); return; }
      pinned.push(id); X.toast('Ditambahkan ke perbandingan.');
    }
    localStorage.setItem(CKEY, JSON.stringify(pinned));
    renderList();
  });
  $('compareList').addEventListener('click', (e) => {
    const b = e.target.closest('[data-unpin]'); if (!b) return;
    pinned = pinned.filter((x) => x !== +b.dataset.unpin);
    localStorage.setItem(CKEY, JSON.stringify(pinned));
    renderList();
  });
  $('compareClear').addEventListener('click', () => {
    if (!pinned.length) return;
    const backup = pinned.slice();
    pinned = []; localStorage.setItem(CKEY, '[]'); renderList();
    X.toast('Perbandingan dikosongkan.', 'Urungkan', () => { pinned = backup; localStorage.setItem(CKEY, JSON.stringify(pinned)); renderList(); });
  });

  $('saveViewBtn').addEventListener('click', () => {
    const name = TABS[state.tab].title + ' · ' + RANGES[state.range].label + (state.ch !== 'all' ? ' · ' + state.ch : '');
    const v = getViews();
    if (v.some((s) => s.name === name)) { X.toast('Tampilan ini sudah tersimpan.'); return; }
    v.unshift({ name, tab: state.tab, range: state.range, ch: state.ch, q: state.q });
    setViews(v.slice(0, 10)); renderViews();
    X.toast('Tampilan disimpan.');
  });
  $('savedViews').addEventListener('click', (e) => {
    const apply = e.target.closest('[data-view]');
    const del = e.target.closest('[data-delview]');
    if (apply) {
      const s = getViews()[+apply.dataset.view]; if (!s) return;
      state.tab = s.tab; state.range = s.range; state.ch = s.ch; state.q = s.q || ''; state.shown = 10;
      refresh(true); X.toast('Tampilan “' + s.name + '” diterapkan.');
      return;
    }
    if (del) {
      const v = getViews(); const i = +del.dataset.delview; const removed = v[i];
      v.splice(i, 1); setViews(v); renderViews();
      X.toast('Tampilan dihapus.', 'Urungkan', () => { const cur = getViews(); cur.splice(i, 0, removed); setViews(cur); renderViews(); });
    }
  });

  $('exportBtn').addEventListener('click', () => {
    const rows = ranked();
    if (!rows.length) { X.toast('Tidak ada data untuk diekspor.'); return; }
    const head = ['Peringkat', 'Judul', 'Kanal', 'Subkanal', 'Jenis', TABS[state.tab].label, 'Dibaca', 'Komentar', 'Waktu'];
    const esc = (v) => '"' + String(v).replace(/"/g, '""') + '"';
    const csv = [head.map(esc).join(',')].concat(rows.map((r, i) =>
      [i + 1, r.a.t, r.a.c, r.a.u, D.TYPE[r.a.k], r.m.value, r.m.w, r.m.n, D.timeAgo(r.a.m)].map(esc).join(','))).join('\r\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'terpopuler-' + state.tab + '-' + state.range + '.csv';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    X.toast(rows.length + ' baris diekspor ke CSV.');
  });

  document.addEventListener('keydown', (e) => {
    if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
    if (e.key === '1') { state.tab = 'pop'; refresh(true); }
    if (e.key === '2') { state.tab = 'read'; refresh(true); }
    if (e.key === '3') { state.tab = 'comment'; refresh(true); }
    if (e.key.toLowerCase() === 'p') $('liveToggle').click();
  });
  window.addEventListener('beforeunload', () => { clearInterval(tickTimer); clearInterval(ageTimer); });

  /* ---------- init ---------- */
  renderViews();
  refresh(false);
  ageLabel();
  startTimers();
})();