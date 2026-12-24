/* ===== Beranda "Untuk Kamu": rekomendasi dari yang diikuti & dibaca, selalu dengan alasannya ===== */
(function () {
  'use strict';
  const hero = document.querySelector('.hero'), F = window.DEKIL_FOLLOW, S = window.DEKIL_STORE;
  if (!hero || !F || !S || document.getElementById('articleBody')) return;
  const ago = (m) => (m < 60 ? m + ' menit lalu' : m < 1440 ? Math.floor(m / 60) + ' jam lalu' : Math.floor(m / 1440) + ' hari lalu');
  let sec = null;

  async function render() {
    if (sec) { sec.remove(); sec = null; }
    const f = F.all(), hist = S.history(), saved = S.bookmarks();
    const aff = {}; [...hist, ...saved].forEach((r) => { aff[r.c] = (aff[r.c] || 0) + 1; });
    const signals = F.count() + Object.keys(aff).length;
    sec = document.createElement('section');
    sec.className = 'uk-strip'; sec.setAttribute('aria-labelledby', 'ukH');
    if (!signals) {
      sec.innerHTML = '<div class="lm-head"><h2 id="ukH">Untuk Kamu</h2></div><p class="uk-hint">Ikuti kanal, penulis, atau topik favoritmu agar beranda menampilkan berita yang paling relevan. <a href="kanal.html?ch=dekilNews">Pilih kanal</a></p>';
      hero.after(sec); return;
    }
    const D = await F.data(); if (!D) { sec = null; return; }
    const read = new Set(hist.map((r) => r.k));
    const picks = D.A.filter((a) => a.k === 'b' && !read.has(window.DEKIL.slug(a.t))).map((a) => {
      let s = 0, why = '';
      const tg = a.g.filter((t) => f.topik.includes(t));
      if (f.kanal.includes(a.c)) { s += 6; why = 'Karena kamu mengikuti ' + a.c; }
      if (f.penulis.includes(a.a)) { s += 5; why = why || 'Dari ' + a.a + ', penulis yang kamu ikuti'; }
      if (tg.length) { s += 3 * tg.length; why = why || 'Sesuai topik #' + tg[0]; }
      if (aff[a.c] && !f.kanal.includes(a.c)) { s += Math.min(3, aff[a.c]); why = why || 'Karena kamu sering membaca ' + a.c; }
      if (s > 0) s -= Math.min(2, a.m / 1440);
      return { a, s, why };
    }).filter((x) => x.s > 0).sort((x, y) => y.s - x.s || x.a.m - y.a.m).slice(0, 6);
    if (!picks.length) { sec = null; return; }
    sec.innerHTML = '<div class="lm-head"><h2 id="ukH">Untuk Kamu</h2><span class="uk-note">Berdasarkan yang kamu ikuti dan baca · hanya di browser ini</span></div><div class="lm-row"></div>';
    const row = sec.querySelector('.lm-row');
    picks.forEach(({ a, why }) => {
      const el = document.createElement('a');
      el.className = 'lm-card uk-card'; el.href = window.DEKIL.url(a.t, a.c); el.setAttribute('data-keep', '');
      el.innerHTML = '<span class="lm-ch"></span><span class="lm-t"></span><span class="uk-why"></span><span class="lm-meta"></span>';
      const ch = el.querySelector('.lm-ch'); ch.textContent = a.c; if (typeof CH !== 'undefined' && CH[a.c]) ch.style.color = CH[a.c];
      el.querySelector('.lm-t').textContent = a.t; el.querySelector('.uk-why').textContent = why; el.querySelector('.lm-meta').textContent = ago(a.m);
      row.appendChild(el);
    });
    hero.after(sec);
  }
  render();
  document.addEventListener('dekil:follow', render);
  addEventListener('pageshow', (e) => { if (e.persisted) render(); });
})();
