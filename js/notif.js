/* ===== Lonceng notifikasi: berita baru dari kanal, penulis, dan topik yang diikuti ===== */
(function () {
  'use strict';
  const F = window.DEKIL_FOLLOW; if (!F) return;
  const KN = 'dekil_notif_v1', KS = 'dekil_notif_seen_v1', MAXN = 40;
  const rd = (k) => { try { const v = JSON.parse(localStorage.getItem(k)); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
  const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const okUrl = (u) => typeof u === 'string' && /^artikel\.html\?s=[a-z0-9-]*(&|$)/.test(u);
  const list = () => rd(KN).filter((n) => n && typeof n.id === 'string' && typeof n.t === 'string' && okUrl(n.u)).sort((a, b) => b.ts - a.ts);
  const ago = (ts) => { const m = Math.max(1, Math.round((Date.now() - ts) / 60000)); return m < 60 ? m + ' menit lalu' : m < 1440 ? Math.floor(m / 60) + ' jam lalu' : Math.floor(m / 1440) + ' hari lalu'; };
  const say = (m, l, f) => { if (window.DTKX && window.DTKX.toast) return window.DTKX.toast(m, l, f); if (typeof toast === 'function') return toast(m, l, f); };

  /* ---------- UI ---------- */
  const host = document.querySelector('.fb-user') || document.querySelector('.framebar .container') || document.body;
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'nt-btn'; btn.id = 'notifBtn';
  btn.setAttribute('aria-haspopup', 'dialog'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'notifPanel');
  btn.innerHTML = '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 20a2 2 0 0 0 3.4 0"/></svg><span class="nt-badge" hidden></span>';
  /* dipasang di SAMPING .fb-user (bukan di dalamnya): wire.js mengisi ulang isi .fb-user dengan innerHTML */
  if (host.classList && host.classList.contains('fb-user')) host.before(btn); else host.prepend(btn);
  const panel = document.createElement('div');
  panel.className = 'nt-panel'; panel.id = 'notifPanel'; panel.hidden = true;
  panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Notifikasi');
  panel.innerHTML = '<div class="nt-head"><span class="nt-title" role="heading" aria-level="2">Notifikasi</span><span><button type="button" id="ntRead">Tandai dibaca</button><button type="button" id="ntClear">Hapus semua</button></span></div><ul class="nt-list"></ul><p class="nt-empty" hidden></p>';
  document.body.appendChild(panel);
  const ul = panel.querySelector('.nt-list'), empty = panel.querySelector('.nt-empty'), badge = btn.querySelector('.nt-badge');

  function paint() {
    const l = list(), unread = l.filter((n) => !n.r).length;
    badge.hidden = !unread; badge.textContent = unread > 9 ? '9+' : String(unread);
    btn.setAttribute('aria-label', unread ? `Notifikasi, ${unread} belum dibaca` : 'Notifikasi');
    ul.innerHTML = '';
    l.forEach((n) => {
      const li = document.createElement('li'), a = document.createElement('a');
      a.href = n.u; a.setAttribute('data-keep', ''); a.className = 'nt-item' + (n.r ? '' : ' unread'); a.dataset.id = n.id;
      a.innerHTML = '<span class="nt-x"></span><span class="nt-t"></span><span class="nt-m"></span>';
      a.querySelector('.nt-x').textContent = n.x || ''; a.querySelector('.nt-t').textContent = n.t; a.querySelector('.nt-m').textContent = ago(n.ts);
      li.appendChild(a); ul.appendChild(li);
    });
    empty.hidden = l.length > 0;
    empty.textContent = F.count() ? 'Belum ada berita baru dari yang kamu ikuti.' : 'Ikuti kanal, penulis, atau topik untuk mendapat notifikasi berita baru.';
    panel.querySelector('#ntRead').disabled = !unread; panel.querySelector('#ntClear').disabled = !l.length;
  }
  function place() {
    const r = btn.getBoundingClientRect(), small = innerWidth < 600;
    panel.style.top = Math.round(r.bottom + 8) + 'px';
    panel.style.left = small ? '8px' : 'auto'; panel.style.right = small ? '8px' : Math.max(8, Math.round(innerWidth - r.right)) + 'px';
  }
  function open() { paint(); place(); panel.hidden = false; btn.setAttribute('aria-expanded', 'true'); (panel.querySelector('.nt-item') || panel.querySelector('button:not(:disabled)') || panel).focus(); }
  function close(back) { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); if (back) btn.focus(); }
  btn.addEventListener('click', () => (panel.hidden ? open() : close(true)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) { e.preventDefault(); close(true); } });
  document.addEventListener('click', (e) => { if (!panel.hidden && !panel.contains(e.target) && !btn.contains(e.target)) close(false); });
  addEventListener('resize', () => { if (!panel.hidden) place(); });
  panel.addEventListener('click', (e) => {
    const a = e.target.closest('.nt-item');
    if (a) { wr(KN, rd(KN).map((n) => (n.id === a.dataset.id ? { ...n, r: true } : n))); return; }
    if (e.target.id === 'ntRead') { wr(KN, rd(KN).map((n) => ({ ...n, r: true }))); paint(); }
    if (e.target.id === 'ntClear') { const snap = rd(KN); wr(KN, []); paint(); say('Notifikasi dihapus', 'Urungkan', () => { wr(KN, snap); paint(); }); }
  });

  /* ---------- Pembuatan notifikasi dari yang diikuti ---------- */
  let busy = false;
  async function sync() {
    if (busy) return; busy = true;
    try {
      if (F.count()) {
        const D = await F.data();
        if (D) {
          const f = F.all(), seen = new Set(rd(KS)), cur = rd(KN);
          const add = (type, name, a, x) => { const id = `${type}:${name}:${a.i}`; if (seen.has(id)) return; seen.add(id); cur.push({ id, type, x, t: a.t, u: window.DEKIL.url(a.t, a.c), ts: Date.now() - a.m * 60000, r: false }); };
          const newest = (arr) => arr.sort((x, y) => x.m - y.m).slice(0, 2);
          f.kanal.forEach((c) => newest(D.A.filter((a) => a.c === c)).forEach((a) => add('kanal', c, a, 'Baru di ' + c)));
          f.penulis.forEach((n) => newest(D.A.filter((a) => a.a === n)).forEach((a) => add('penulis', n, a, n + ' menulis')));
          f.topik.forEach((t) => newest(D.A.filter((a) => a.g.includes(t))).forEach((a) => add('topik', t, a, 'Topik #' + t)));
          wr(KN, cur.sort((a, b) => b.ts - a.ts).slice(0, MAXN)); wr(KS, [...seen].slice(-400));
        }
      }
    } finally { busy = false; paint(); }
  }
  document.addEventListener('dekil:follow', () => { setTimeout(sync, 60); });
  addEventListener('storage', (e) => { if (e.key === KN) paint(); });
  paint(); sync();
})();
