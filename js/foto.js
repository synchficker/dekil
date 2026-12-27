/* ============================================================
   Galeri foto + lightbox (filmstrip, zoom, slideshow, unduh)
   ============================================================ */
(function () {
  'use strict';
  const D = window.DTK, X = window.DTKX, $ = X.$;
  const ALBUMS = D.A.filter((a) => a.k === 'f');
  const framesOf = (a) => {
    const n = parseInt(a.b, 10) || 6;
    return Array.from({ length: n }, (_, i) => ({
      seed: a.s + i * 137,
      cap: a.e + ' — bingkai ' + (i + 1) + ' dari ' + n + '. ' + a.t + '.'
    }));
  };
  const state = { ch: 'all', sort: 'new', q: '', density: 'normal', album: null, i: 0, zoom: 100, playing: false, speed: 2500 };
  let timer = null;

  const pool = () => {
    let a = ALBUMS.slice();
    if (state.ch !== 'all') a = a.filter((x) => x.c === state.ch);
    if (state.q) a = a.filter((x) => x.t.toLowerCase().includes(state.q.toLowerCase()));
    if (state.sort === 'new') a.sort((x, y) => x.m - y.m);
    else if (state.sort === 'pop') a.sort((x, y) => y.w - x.w);
    else a.sort((x, y) => (parseInt(y.b, 10) || 0) - (parseInt(x.b, 10) || 0));
    return a;
  };

  function renderGrid() {
    const p = pool();
    const g = $('fGrid');
    g.className = 'f-grid ' + (state.density === 'cozy' ? 'cozy' : state.density === 'dense' ? 'dense' : '');
    g.innerHTML = p.map((a) => '<article class="f-card" data-album="' + a.i + '"><div class="thumb">' + D.img(a.s, 480, 360, a.c) + D.badge(a) + '</div><h3>' + D.esc(a.t) + '</h3>' + (state.density === 'dense' ? '' : D.meta(a.c, a.m)) + '</article>').join('');
    $('fEmpty').hidden = p.length > 0;
    $('fInfo').textContent = p.length + ' album · ' + p.reduce((s, a) => s + (parseInt(a.b, 10) || 0), 0) + ' bingkai tersedia';
    $('fStat1').textContent = D.nf(ALBUMS.length);
    $('fStat2').textContent = D.nf(ALBUMS.reduce((s, a) => s + (parseInt(a.b, 10) || 0), 0));
    $('fStat3').textContent = D.nf(ALBUMS.reduce((s, a) => s + a.w, 0));
    $('fDensity').querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.d === state.density));
  }

  function paintFrame() {
    const a = state.album, fr = framesOf(a), f = fr[state.i];
    $('lbAlbum').textContent = a.t;
    $('lbCount').textContent = (state.i + 1) + ' / ' + fr.length;
    $('lbCap').textContent = f.cap;
    const img = $('lbImg');
    img.src = 'https://picsum.photos/seed/dtk' + f.seed + '/1400/900';
    img.dataset.ph = a.c; img.dataset.w = 1400; img.dataset.h = 900;
    img.style.transform = 'scale(' + (state.zoom / 100) + ')';
    $('lbZoomVal').textContent = state.zoom + '%';
    $('lbStrip').innerHTML = fr.map((x, i) => '<button data-frame="' + i + '" class="' + (i === state.i ? 'on' : '') + '" aria-label="Bingkai ' + (i + 1) + '"><img src="https://picsum.photos/seed/dtk' + x.seed + '/184/120" alt=""></button>').join('');
    const on = $('lbStrip').querySelector('.on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }
  function open(id) {
    state.album = D.byId(id); state.i = 0; state.zoom = 100; $('lbZoom').value = 100;
    $('lb').classList.add('open'); document.body.style.overflow = 'hidden';
    paintFrame();
  }
  function close() { stop(); $('lb').classList.remove('open'); document.body.style.overflow = ''; }
  function step(d) { const n = framesOf(state.album).length; state.i = (state.i + d + n) % n; paintFrame(); }
  function play() {
    if (state.playing) return;
    state.playing = true; $('lbPlay').classList.add('on'); $('lbPlay').textContent = '⏸ Jeda';
    timer = setInterval(() => step(1), state.speed);
  }
  function stop() {
    state.playing = false; $('lbPlay').classList.remove('on'); $('lbPlay').textContent = '▶ Slideshow';
    if (timer) { clearInterval(timer); timer = null; }
  }

  $('fGrid').addEventListener('click', (e) => { const c = e.target.closest('[data-album]'); if (c) open(+c.dataset.album); });
  $('lbClose').addEventListener('click', close);
  $('lbPrev').addEventListener('click', () => step(-1));
  $('lbNext').addEventListener('click', () => step(1));
  $('lbStrip').addEventListener('click', (e) => { const b = e.target.closest('[data-frame]'); if (b) { state.i = +b.dataset.frame; paintFrame(); } });
  $('lbZoom').addEventListener('input', (e) => { state.zoom = +e.target.value; paintFrame(); });
  $('lbPlay').addEventListener('click', () => (state.playing ? stop() : play()));
  $('lbSpeed').addEventListener('change', (e) => { state.speed = +e.target.value; if (state.playing) { stop(); play(); } });
  $('lbDown').addEventListener('click', () => {
    const f = framesOf(state.album)[state.i];
    const a = document.createElement('a');
    a.href = 'https://picsum.photos/seed/dtk' + f.seed + '/1400/900';
    a.target = '_blank'; a.rel = 'noopener'; a.download = 'bingkai-' + (state.i + 1) + '.jpg';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    X.toast('Bingkai ' + (state.i + 1) + ' diunduh.');
  });
  $('lb').addEventListener('click', (e) => { if (e.target === $('lb')) close(); });
  document.addEventListener('shell:esc', () => { if ($('lb').classList.contains('open')) close(); });
  document.addEventListener('keydown', (e) => {
    if (!$('lb').classList.contains('open')) return;
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === ' ') { e.preventDefault(); state.playing ? stop() : play(); }
  });
  window.addEventListener('beforeunload', stop);

  $('fCh').innerHTML = '<option value="all">Semua kanal</option>' + Object.keys(D.CH).filter((c) => ALBUMS.some((a) => a.c === c)).map((c) => '<option value="' + D.esc(c) + '">' + D.esc(c) + '</option>').join('');
  $('fCh').addEventListener('change', (e) => { state.ch = e.target.value; renderGrid(); });
  $('fSort').addEventListener('change', (e) => { state.sort = e.target.value; renderGrid(); });
  $('fDensity').addEventListener('click', (e) => { const b = e.target.closest('[data-d]'); if (b) { state.density = b.dataset.d; renderGrid(); } });
  let qt = null;
  $('fQ').addEventListener('input', (e) => { clearTimeout(qt); const v = e.target.value; qt = setTimeout(() => { state.q = v.trim(); renderGrid(); }, 180); });
  function reset() { state.ch = 'all'; state.sort = 'new'; state.q = ''; state.density = 'normal'; $('fCh').value = 'all'; $('fSort').value = 'new'; $('fQ').value = ''; renderGrid(); X.toast('Filter galeri direset.'); }
  $('fReset').addEventListener('click', reset);
  $('fReset2').addEventListener('click', reset);

  renderGrid();
})();