/* ============================================================
   20Dekil — pemutar simulasi, daftar putar, riwayat, simpan
   ============================================================ */
(function () {
  'use strict';
  const D = window.DTK, X = window.DTKX, $ = X.$;
  const VIDEOS = D.A.filter((a) => a.k === 'v');
  const secs = (b) => { const p = String(b || '0:00').split(':'); return (+p[0]) * 60 + (+p[1]); };
  const fmt = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const HKEY = 'clone_video_history', SKEY = 'clone_video_saved', LKEY = 'clone_video_likes';
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };

  const state = { ch: 'all', sort: 'new', len: 'all', q: '', idx: 0, t: 0, playing: false, speed: 1, vol: 80, muted: false, auto: true, theater: false };
  let raf = null, last = 0, likes = read(LKEY, {}), saved = read(SKEY, []), hist = read(HKEY, []);

  const pool = () => {
    let a = VIDEOS.slice();
    if (state.ch !== 'all') a = a.filter((v) => v.c === state.ch);
    if (state.len === 'short') a = a.filter((v) => secs(v.b) < 120);
    if (state.len === 'mid') a = a.filter((v) => secs(v.b) >= 120 && secs(v.b) <= 360);
    if (state.len === 'long') a = a.filter((v) => secs(v.b) > 360);
    if (state.q) a = a.filter((v) => v.t.toLowerCase().includes(state.q.toLowerCase()));
    if (state.sort === 'new') a.sort((x, y) => x.m - y.m);
    else if (state.sort === 'pop') a.sort((x, y) => y.w - x.w);
    else if (state.sort === 'long') a.sort((x, y) => secs(y.b) - secs(x.b));
    else a.sort((x, y) => secs(x.b) - secs(y.b));
    return a;
  };
  const cur = () => { const p = pool(); return p[Math.min(state.idx, Math.max(0, p.length - 1))] || VIDEOS[0]; };

  function paint() {
    const v = cur(), total = secs(v.b);
    $('vPoster').src = 'https://picsum.photos/seed/dtk' + v.s + '/1280/720';
    $('vPoster').dataset.ph = v.c; $('vPoster').dataset.w = 1280; $('vPoster').dataset.h = 720;
    $('vTitle').textContent = v.t;
    $('vMeta').textContent = v.c + ' · ' + D.timeAgo(v.m) + ' · ' + D.nf(v.w) + ' ditonton';
    $('vDur').textContent = fmt(total);
    $('vArticle').href = D.artUrl(v.i);
    $('vLikeN').textContent = D.nf(120 + (likes[v.i] ? 1 : 0) + (v.n || 0));
    $('vLike').classList.toggle('on', !!likes[v.i]);
    $('vSave').classList.toggle('on', saved.indexOf(v.i) > -1);
    $('vSave').innerHTML = saved.indexOf(v.i) > -1 ? '🔖 Tersimpan' : '🔖 Simpan';
    document.title = v.t + ' — Video | dekil.io';
    tick(0);
  }

  function tick() {
    const v = cur(), total = secs(v.b);
    const pct = Math.min(100, (state.t / total) * 100);
    $('vFill').style.width = pct + '%';
    $('vKnob').style.left = pct + '%';
    $('vBuf').style.width = Math.min(100, pct + 12) + '%';
    $('vTime').textContent = fmt(state.t);
    $('vSeek').setAttribute('aria-valuenow', Math.round(pct));
  }

  function loop(ts) {
    if (!state.playing) { raf = null; return; }
    if (!last) last = ts;
    const dt = (ts - last) / 1000; last = ts;
    state.t += dt * state.speed;
    const total = secs(cur().b);
    if (state.t >= total) {
      state.t = total; tick();
      if (state.auto) { next(); return; }
      pause(); return;
    }
    tick();
    raf = requestAnimationFrame(loop);
  }
  function play() {
    if (state.playing) return;
    state.playing = true; last = 0;
    $('vStage').classList.add('playing');
    $('vPlay').innerHTML = '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';
    pushHist(cur());
    if (!raf) raf = requestAnimationFrame(loop);
  }
  function pause() {
    state.playing = false;
    $('vStage').classList.remove('playing');
    $('vPlay').innerHTML = '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
    if (raf) { cancelAnimationFrame(raf); raf = null; }
  }
  const toggle = () => (state.playing ? pause() : play());
  function load(i, autoplay) {
    pause(); state.idx = i; state.t = 0; paint(); renderUp(); renderGrid();
    if (autoplay) play();
  }
  function next() {
    const p = pool();
    if (!p.length) return;
    load((state.idx + 1) % p.length, state.playing || state.auto);
  }

  function pushHist(v) {
    hist = [v.i].concat(hist.filter((x) => x !== v.i)).slice(0, 10);
    localStorage.setItem(HKEY, JSON.stringify(hist)); renderHist();
  }
  function renderHist() {
    $('vHistWrap').hidden = hist.length === 0;
    $('vHist').innerHTML = hist.map((id) => { const v = D.byId(id); return '<div class="hist-item" data-jump="' + v.i + '"><div class="thumb">' + D.img(v.s, 340, 192, v.c) + D.badge(v) + '</div><span>' + D.esc(v.t) + '</span></div>'; }).join('');
  }
  function renderSaved() {
    $('vSaved').innerHTML = saved.length
      ? saved.map((id) => { const v = D.byId(id); return '<a href="#" data-jump="' + v.i + '"><span class="thumb" style="width:56px;height:36px;display:block;flex-shrink:0">' + D.img(v.s, 112, 72, v.c) + '</span>' + D.esc(v.t) + '</a>'; }).join('')
      : '<p class="cmp-empty">Belum ada klip tersimpan. Tekan Simpan pada pemutar untuk menambahkannya.</p>';
  }
  function renderUp() {
    const p = pool();
    $('vUpNext').innerHTML = p.map((v, i) => '<div class="up-item' + (i === state.idx ? ' on' : '') + '" data-load="' + i + '"><div class="thumb">' + D.img(v.s, 208, 124, v.c) + D.badge(v) + '</div><div><h4>' + D.esc(v.t) + '</h4><div class="m">' + D.esc(v.c) + ' · ' + v.b + '</div></div></div>').join('');
  }
  function renderGrid() {
    const p = pool();
    $('vGrid').innerHTML = p.map((v, i) => '<article class="v-card" data-load="' + i + '"><div class="thumb">' + D.img(v.s, 400, 225, v.c) + D.badge(v) + '</div><h3>' + D.esc(v.t) + '</h3>' + D.meta(v.c, v.m) + '</article>').join('');
    $('vEmpty').hidden = p.length > 0;
    $('vInfo').textContent = p.length ? p.length + ' klip tersedia · sedang diputar: ' + cur().t : '';
    $('vStat1').textContent = D.nf(VIDEOS.length);
    const tot = VIDEOS.reduce((s, v) => s + secs(v.b), 0);
    $('vStat2').textContent = Math.floor(tot / 60) + ' mnt';
    $('vStat3').textContent = D.nf(VIDEOS.reduce((s, v) => s + v.w, 0));
  }
  function refresh() { state.idx = 0; state.t = 0; pause(); paint(); renderUp(); renderGrid(); }

  /* kontrol */
  $('vBig').addEventListener('click', toggle);
  $('vPlay').addEventListener('click', toggle);
  $('vBack').addEventListener('click', () => { state.t = Math.max(0, state.t - 10); tick(); });
  $('vFwd').addEventListener('click', () => { state.t = Math.min(secs(cur().b), state.t + 10); tick(); });
  $('vNext').addEventListener('click', next);
  $('vSpeed').addEventListener('change', (e) => { state.speed = +e.target.value; X.toast('Kecepatan ' + e.target.value.replace('.', ',') + '×'); });
  $('vVol').addEventListener('input', (e) => { state.vol = +e.target.value; state.muted = state.vol === 0; $('vMute').classList.toggle('on', state.muted); });
  $('vMute').addEventListener('click', () => { state.muted = !state.muted; $('vMute').classList.toggle('on', state.muted); $('vVol').value = state.muted ? 0 : state.vol || 80; X.toast(state.muted ? 'Suara dibisukan.' : 'Suara dinyalakan.'); });
  $('vTheater').addEventListener('click', () => { state.theater = !state.theater; $('vStage').classList.toggle('theater', state.theater); $('vTheater').classList.toggle('on', state.theater); });
  $('vAuto').addEventListener('change', (e) => { state.auto = e.target.checked; });
  $('vLike').addEventListener('click', () => { likes[cur().i] = !likes[cur().i]; if (!likes[cur().i]) delete likes[cur().i]; localStorage.setItem(LKEY, JSON.stringify(likes)); paint(); });
  $('vSave').addEventListener('click', () => {
    const id = cur().i, at = saved.indexOf(id);
    if (at > -1) { saved.splice(at, 1); X.toast('Dihapus dari simpanan.'); } else { saved.unshift(id); X.toast('Klip disimpan.'); }
    localStorage.setItem(SKEY, JSON.stringify(saved)); paint(); renderSaved();
  });
  $('vShare').addEventListener('click', () => {
    const url = location.origin + location.pathname + '#v' + cur().i;
    const done = () => X.toast('Tautan klip disalin.');
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(done).catch(done); else done();
  });

  let dragging = false;
  function seekAt(clientX) {
    const r = $('vSeek').getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    state.t = p * secs(cur().b); tick();
  }
  $('vSeek').addEventListener('pointerdown', (e) => { dragging = true; $('vSeek').setPointerCapture(e.pointerId); seekAt(e.clientX); });
  $('vSeek').addEventListener('pointermove', (e) => { if (dragging) seekAt(e.clientX); });
  $('vSeek').addEventListener('pointerup', (e) => { dragging = false; try { $('vSeek').releasePointerCapture(e.pointerId); } catch (err) {} });
  $('vSeek').addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { state.t = Math.min(secs(cur().b), state.t + 5); tick(); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { state.t = Math.max(0, state.t - 5); tick(); e.preventDefault(); }
  });

  document.addEventListener('click', (e) => {
    const l = e.target.closest('[data-load]');
    if (l) { load(+l.dataset.load, true); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    const j = e.target.closest('[data-jump]');
    if (j) {
      e.preventDefault();
      const p = pool(), i = p.findIndex((v) => v.i === +j.dataset.jump);
      if (i > -1) load(i, true); else { state.ch = 'all'; state.q = ''; $('vCh').value = 'all'; $('vQ').value = ''; refresh(); load(pool().findIndex((v) => v.i === +j.dataset.jump), true); }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });
  $('vCh').innerHTML = '<option value="all">Semua kanal</option>' + Object.keys(D.CH).filter((c) => VIDEOS.some((v) => v.c === c)).map((c) => '<option value="' + D.esc(c) + '">' + D.esc(c) + '</option>').join('');
  $('vCh').addEventListener('change', (e) => { state.ch = e.target.value; refresh(); });
  $('vSort').addEventListener('change', (e) => { state.sort = e.target.value; refresh(); });
  $('vLen').addEventListener('change', (e) => { state.len = e.target.value; refresh(); });
  let qt = null;
  $('vQ').addEventListener('input', (e) => { clearTimeout(qt); const v = e.target.value; qt = setTimeout(() => { state.q = v.trim(); refresh(); }, 180); });
  function reset() { state.ch = 'all'; state.sort = 'new'; state.len = 'all'; state.q = ''; $('vCh').value = 'all'; $('vSort').value = 'new'; $('vLen').value = 'all'; $('vQ').value = ''; refresh(); X.toast('Filter video direset.'); }
  $('vReset').addEventListener('click', reset);
  $('vReset2').addEventListener('click', reset);
  $('vClearHist').addEventListener('click', () => {
    const back = hist.slice(); hist = []; localStorage.setItem(HKEY, '[]'); renderHist();
    X.toast('Riwayat tonton dihapus.', 'Urungkan', () => { hist = back; localStorage.setItem(HKEY, JSON.stringify(hist)); renderHist(); });
  });
  document.addEventListener('keydown', (e) => {
    if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
    const k = e.key.toLowerCase();
    if (k === ' ' || k === 'k') { e.preventDefault(); toggle(); }
    if (e.key === 'ArrowRight') { state.t = Math.min(secs(cur().b), state.t + 10); tick(); }
    if (e.key === 'ArrowLeft') { state.t = Math.max(0, state.t - 10); tick(); }
    if (k === 'm') $('vMute').click();
    if (k === 't') $('vTheater').click();
    if (k === 'n') next();
  });
  window.addEventListener('beforeunload', () => { if (raf) cancelAnimationFrame(raf); });

  paint(); renderUp(); renderGrid(); renderHist(); renderSaved();
})();