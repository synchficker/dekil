/* ===== Penyimpanan pembaca: bookmark artikel, riwayat baca, "Lanjutkan membaca" =====
   Data tersimpan di browser (localStorage) — tidak dikirim ke mana pun. */
(function () {
  'use strict';
  const KB = 'dekil_bookmarks_v1', KH = 'dekil_history_v1';
  const rd = (k) => { try { const v = JSON.parse(localStorage.getItem(k)); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
  const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const okUrl = (u) => typeof u === 'string' && /^artikel\.html\?s=[a-z0-9-]*(&|$)/.test(u);
  const clean = (r) => r && typeof r.k === 'string' && typeof r.t === 'string' && okUrl(r.u);
  const byTs = (a, b) => (b.ts || 0) - (a.ts || 0);
  const S = {
    bookmarks: () => rd(KB).filter(clean).sort(byTs),
    isSaved: (k) => S.bookmarks().some((r) => r.k === k),
    add: (rec) => wr(KB, [{ ...rec, ts: rec.ts || Date.now() }, ...rd(KB).filter((r) => r.k !== rec.k)].slice(0, 300)),
    remove: (k) => wr(KB, rd(KB).filter((r) => r.k !== k)),
    setBookmarks: (l) => wr(KB, l),
    history: () => rd(KH).filter(clean).sort(byTs),
    touch(rec, p) {
      const l = rd(KH), old = l.find((r) => r.k === rec.k), pp = p == null ? (old ? old.p || 0 : 0) : p;
      return wr(KH, [{ ...rec, p: pp, d: !!(old && old.d) || pp >= 0.9, ts: Date.now() }, ...l.filter((r) => r.k !== rec.k)].slice(0, 100));
    },
    putHist: (rec) => wr(KH, [rec, ...rd(KH).filter((r) => r.k !== rec.k)].slice(0, 100)),
    removeHist: (k) => wr(KH, rd(KH).filter((r) => r.k !== k)),
    setHistory: (l) => wr(KH, l)
  };
  window.DEKIL_STORE = S;

  const notify = (m, label, fn) => {
    if (window.DTKX && window.DTKX.toast) return window.DTKX.toast(m, label, fn);
    if (typeof toast === 'function') return toast(m, label, fn);
  };
  const $ = (id) => document.getElementById(id);
  const ago = (ts) => { const m = Math.max(1, Math.round((Date.now() - ts) / 60000)); return m < 60 ? m + ' menit lalu' : m < 1440 ? Math.floor(m / 60) + ' jam lalu' : Math.floor(m / 1440) + ' hari lalu'; };

  /* ---------- Halaman artikel ---------- */
  const body = $('articleBody');
  if (body && typeof A !== 'undefined' && window.DEKIL) {
    const rec = { k: A.slug, t: A.title, c: A.channel, s: A.seed, u: window.DEKIL.url(A.title, A.channel) };
    const prev = S.history().find((r) => r.k === rec.k);

    const holder = document.querySelector('.rd-tools') || document.querySelector('.article-toolbar');
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'rd-btn'; btn.id = 'bmBtn';
    holder.appendChild(btn);
    const paint = () => { const on = S.isSaved(rec.k); btn.setAttribute('aria-pressed', String(on)); btn.innerHTML = `<span aria-hidden="true">🔖</span> ${on ? 'Tersimpan' : 'Simpan'}`; };
    btn.addEventListener('click', () => {
      const old = S.bookmarks().find((r) => r.k === rec.k);
      if (old) { S.remove(rec.k); paint(); notify('Dihapus dari Tersimpan', 'Urungkan', () => { S.add(old); paint(); }); }
      else if (S.add(rec)) { paint(); notify('Artikel disimpan', 'Lihat', () => { location.href = 'tersimpan.html'; }); }
      else notify('Gagal menyimpan: penyimpanan browser penuh atau dinonaktifkan.');
    });
    paint();
    addEventListener('storage', paint);

    /* riwayat + posisi baca */
    S.touch(rec);
    const pct = () => { const r = body.getBoundingClientRect(); return Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / Math.max(1, r.height))); };
    let timer = null;
    const flush = () => { clearTimeout(timer); timer = null; S.touch(rec, Math.round(pct() * 100) / 100); };
    addEventListener('scroll', () => { if (!timer) timer = setTimeout(flush, 600); }, { passive: true });
    addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });

    if (location.hash === '#lanjut' && prev && prev.p > 0.03 && prev.p < 0.97) {
      addEventListener('load', () => setTimeout(() => {
        const top = scrollY + body.getBoundingClientRect().top + prev.p * body.offsetHeight - innerHeight * 0.6;
        scrollTo({ top: Math.max(0, top), behavior: 'auto' });
      }, 250));
    }
  }

  /* ---------- Beranda: strip "Lanjutkan membaca" ---------- */
  const hero = document.querySelector('.hero');
  if (hero && !body) {
    const items = S.history().filter((r) => !r.d && r.p >= 0.05).slice(0, 4);
    if (items.length) {
      const sec = document.createElement('section');
      sec.className = 'lm-strip'; sec.setAttribute('aria-labelledby', 'lmH');
      sec.innerHTML = '<div class="lm-head"><h2 id="lmH">Lanjutkan membaca</h2><a href="tersimpan.html#riwayat">Lihat riwayat</a></div><div class="lm-row"></div>';
      const row = sec.querySelector('.lm-row');
      items.forEach((r) => {
        const a = document.createElement('a');
        a.className = 'lm-card'; a.href = r.u + '#lanjut'; a.setAttribute('data-keep', '');
        a.innerHTML = '<span class="lm-ch"></span><span class="lm-t"></span><span class="lm-bar"><i></i></span><span class="lm-meta"></span>';
        const ch = a.querySelector('.lm-ch'); ch.textContent = r.c || '';
        if (typeof CH !== 'undefined' && CH[r.c]) ch.style.color = CH[r.c];
        a.querySelector('.lm-t').textContent = r.t;
        a.querySelector('.lm-bar i').style.width = Math.round(r.p * 100) + '%';
        a.querySelector('.lm-meta').textContent = Math.round(r.p * 100) + '% dibaca · ' + ago(r.ts);
        row.appendChild(a);
      });
      hero.before(sec);
    }
  }

  /* ---------- Menu samping: tautan ke Tersimpan ---------- */
  const dl = document.querySelector('#drawer .drawer-links:not(.two)');
  if (dl && !dl.querySelector('a[href="tersimpan.html"]')) {
    const a = document.createElement('a'); a.href = 'tersimpan.html'; a.textContent = 'Tersimpan'; dl.appendChild(a);
  }
})();
