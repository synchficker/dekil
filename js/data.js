/* ============================================================
   dekil.io — dataset & util bersama (konten dummy fiktif)
   ============================================================ */
window.DTK = (function () {
  'use strict';

  const TYPE = { b:'Berita', v:'Video', f:'Foto' };

  /* i:id t:judul c:kanal k:jenis m:menit-lalu s:seed u:subkanal a:penulis
     g:tag e:ringkasan w:dilihat n:komentar b:badge */
  /* data berita dibaca dari js/data-store.js (dihasilkan dari folder data/) */
  const { CH, META, A } = window.DEKIL_DB;

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));

  const ph = (label, color, w, h) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='" + w + "' height='" + h + "'>" +
    "<rect width='100%' height='100%' fill='" + color + "'/>" +
    "<text x='50%' y='50%' fill='rgba(255,255,255,.92)' font-family='Arial' font-size='" + Math.max(13, Math.round(w / 13)) + "' font-weight='bold' text-anchor='middle' dominant-baseline='middle'>" + label + "</text></svg>");

  const img = (seed, w, h, ch) => '<img src="https://picsum.photos/seed/dtk' + seed + '/' + w + '/' + h + '" alt="" loading="lazy" data-ph="' + esc(ch) + '" data-w="' + w + '" data-h="' + h + '">';

  const timeAgo = (m) => m < 60 ? m + ' menit yang lalu' : m < 1440 ? Math.floor(m / 60) + ' jam yang lalu' : Math.floor(m / 1440) + ' hari yang lalu';

  const meta = (c, m) => '<div class="meta"><span class="ch" style="color:' + (CH[c] || '#888') + '">' + esc(c) + '</span><span>|</span><span>' + timeAgo(m) + '</span></div>';

  const PLAY = '<svg viewBox="0 0 24 24" width="16" height="16" fill="#fff"><path d="M8 5v14l11-7z"/></svg>';
  const CAM = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="#fff" stroke-width="2"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.2"/></svg>';

  const badge = (a) => {
    if (a.k === 'v') return '<span class="play-overlay"><span>' + PLAY + '</span></span><span class="badge">' + PLAY.replace('width="16" height="16"', 'width="10" height="10"') + ' ' + esc(a.b || '') + '</span>';
    if (a.k === 'f') return '<span class="badge">' + CAM + ' ' + esc(a.b || '') + '</span>';
    return '';
  };

  const artUrl = (id) => 'artikel.html?id=' + id;
  const kanalUrl = (ch) => 'kanal.html?ch=' + encodeURIComponent(ch);
  const cariUrl = (q) => 'cari.html?q=' + encodeURIComponent(q);
  const nf = (n) => new Intl.NumberFormat('id-ID').format(n);
  const initials = (n) => String(n).trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  const hue = (n) => { let h = 0; for (const c of String(n)) h = (h * 31 + c.charCodeAt(0)) % 360; return 'hsl(' + h + ' 52% 44%)'; };
  const byId = (id) => A.find((a) => a.i === id) || A[0];

  return { CH, META, TYPE, A, esc, ph, img, timeAgo, meta, badge, artUrl, kanalUrl, cariUrl, nf, initials, hue, byId, PLAY, CAM };
})();