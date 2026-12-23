/* ===== Halaman Tersimpan: Artikel / Riwayat / Video / Pencarian ===== */
(function () {
  'use strict';
  const D = window.DTK, X = window.DTKX, S = window.DEKIL_STORE, $ = X.$;
  const rd = (k) => { try { const v = JSON.parse(localStorage.getItem(k)); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
  const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const ago = (ts) => D.timeAgo(Math.max(1, Math.round((Date.now() - ts) / 60000)));
  const hash = (s) => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 400; return 100 + h; };
  const art = (r, sub, extra) => `<div class="sv-item"><a class="sv-thumb" href="${D.esc(r.u)}${extra || ''}" data-keep tabindex="-1" aria-hidden="true">${D.img(r.s || hash(r.k), 240, 160, r.c)}</a>
    <div class="sv-text"><span class="sv-ch" style="color:${D.CH[r.c] || '#888'}">${D.esc(r.c || '')}</span>
    <h3><a href="${D.esc(r.u)}${extra || ''}" data-keep>${D.esc(r.t)}</a></h3>${sub}</div>
    <button type="button" class="sv-del" data-k="${D.esc(r.k)}" aria-label="Hapus: ${D.esc(r.t)}">✕</button></div>`;
  const TABS = {
    artikel: { label: 'Artikel', list: () => S.bookmarks(), id: (r) => r.k,
      row: (r) => art(r, `<span class="sv-sub">Disimpan ${ago(r.ts)}</span>`),
      del: (r) => S.remove(r.k), put: (r) => S.add(r), all: (l) => S.setBookmarks(l), wipe: () => S.setBookmarks([]),
      empty: ['🔖', 'Belum ada artikel tersimpan', 'Tekan tombol “Simpan” di halaman artikel untuk menyimpannya di sini.'] },
    riwayat: { label: 'Riwayat', list: () => S.history(), id: (r) => r.k,
      row: (r) => art(r, `<span class="lm-bar sv-prog"><i style="width:${Math.round((r.p || 0) * 100)}%"></i></span><span class="sv-sub">${r.d ? 'Selesai dibaca' : Math.round((r.p || 0) * 100) + '% dibaca'} · ${ago(r.ts)}</span>`, r.d ? '' : '#lanjut'),
      del: (r) => S.removeHist(r.k), put: (r) => S.putHist(r), all: (l) => S.setHistory(l), wipe: () => S.setHistory([]),
      empty: ['📖', 'Riwayat baca masih kosong', 'Artikel yang kamu buka akan tercatat di sini beserta posisi bacanya.'] },
    video: { label: 'Video', key: 'clone_video_saved',
      list() { return rd(this.key).map((i) => D.A.find((a) => a.i === i)).filter(Boolean).map((a) => ({ k: String(a.i), a })); },
      row: ({ a }) => `<div class="sv-item"><a class="sv-thumb" href="video.html" tabindex="-1" aria-hidden="true">${D.img(a.s, 240, 160, a.c)}</a><div class="sv-text"><span class="sv-ch" style="color:${D.CH[a.c] || '#888'}">${D.esc(a.c)}</span><h3><a href="video.html">${D.esc(a.t)}</a></h3><span class="sv-sub">Klip tersimpan</span></div><button type="button" class="sv-del" data-k="${a.i}" aria-label="Hapus: ${D.esc(a.t)}">✕</button></div>`,
      del(r) { wr(this.key, rd(this.key).filter((i) => String(i) !== r.k)); }, put(r) { wr(this.key, [r.a.i, ...rd(this.key)]); },
      all(l) { wr(this.key, l.map((r) => r.a.i)); }, wipe() { wr(this.key, []); },
      empty: ['🎬', 'Belum ada video tersimpan', 'Simpan klip dari halaman Video agar mudah ditemukan lagi.'] },
    pencarian: { label: 'Pencarian', key: 'clone_recent',
      list() { return rd(this.key).filter((q) => typeof q === 'string').map((q) => ({ k: q, q })); },
      row: ({ q }) => `<div class="sv-item sv-q"><a class="sv-qlink" href="cari.html?q=${encodeURIComponent(q)}">🔍 ${D.esc(q)}</a><button type="button" class="sv-del" data-k="${D.esc(q)}" aria-label="Hapus pencarian: ${D.esc(q)}">✕</button></div>`,
      del(r) { wr(this.key, rd(this.key).filter((q) => q !== r.k)); }, put(r) { wr(this.key, [r.q, ...rd(this.key)]); },
      all(l) { wr(this.key, l.map((r) => r.q)); }, wipe() { wr(this.key, []); },
      empty: ['🔍', 'Belum ada pencarian', 'Kata kunci yang kamu cari akan muncul di sini.'] }
  };
  const names = Object.keys(TABS);
  let cur = names.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'artikel';

  function tabs() {
    $('svTabs').innerHTML = names.map((n) => `<button type="button" role="tab" id="tab-${n}" aria-selected="${n === cur}" aria-controls="svList" class="${n === cur ? 'on' : ''}" data-t="${n}">${TABS[n].label} <small>${TABS[n].list().length}</small></button>`).join('');
  }
  function paint() {
    const T = TABS[cur], l = T.list();
    tabs();
    $('svList').setAttribute('aria-labelledby', 'tab-' + cur);
    $('svList').innerHTML = l.map((r) => T.row(r)).join('');
    $('svEmpty').hidden = l.length > 0;
    $('svEmpty').innerHTML = `<div class="emo">${T.empty[0]}</div><h3>${T.empty[1]}</h3><p>${T.empty[2]}</p>`;
    $('svClear').disabled = !l.length;
    $('svInfo').textContent = l.length ? `${l.length} ${T.label.toLowerCase()}` : '';
  }
  $('svTabs').addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (!b) return; cur = b.dataset.t; history.replaceState(null, '', '#' + cur); paint(); $('tab-' + cur).focus(); });
  $('svTabs').addEventListener('keydown', (e) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
    cur = names[(names.indexOf(cur) + d + names.length) % names.length]; history.replaceState(null, '', '#' + cur); paint(); $('tab-' + cur).focus();
  });
  $('svList').addEventListener('click', (e) => {
    const b = e.target.closest('.sv-del'); if (!b) return;
    const T = TABS[cur], r = T.list().find((x) => T.id ? T.id(x) === b.dataset.k : x.k === b.dataset.k);
    if (!r) return;
    T.del(r); paint(); X.toast('Dihapus', 'Urungkan', () => { T.put(r); paint(); });
    ($('svList').querySelector('.sv-del') || $('svTabs').querySelector('.on')).focus();
  });
  $('svClear').addEventListener('click', () => {
    const T = TABS[cur], snap = T.list();
    if (!snap.length) return;
    T.wipe(); paint(); X.toast(`${snap.length} item dihapus`, 'Urungkan', () => { T.all(snap); paint(); });
  });
  $('svExport').addEventListener('click', () => {
    const data = { app: 'dekil.io', versi: 1, diekspor: new Date().toISOString(),
      artikel: S.bookmarks().map(({ k, t, c, u, ts }) => ({ k, t, c, u, ts })), riwayat: S.history().map(({ k, t, c, u, p, d, ts }) => ({ k, t, c, u, p, d, ts })),
      video: rd(TABS.video.key), pencarian: rd(TABS.pencarian.key) };
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    a.download = 'dekil-tersimpan-' + new Date().toISOString().slice(0, 10) + '.json'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500); X.toast('Data diekspor');
  });
  addEventListener('storage', paint);
  paint();
})();
