/* ===== Aksesibilitas lintas halaman: skip-link, landmark, nama link, urutan judul, kontras, jebakan fokus ===== */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  function skipLink() {
    const m = $('main'); if (!m || $('.skip-link')) return;
    if (!m.id) m.id = 'main';
    m.setAttribute('tabindex', '-1');
    const a = document.createElement('a');
    a.className = 'skip-link'; a.href = '#' + m.id; a.textContent = 'Lewati ke konten utama';
    a.addEventListener('click', (e) => { e.preventDefault(); m.focus(); m.scrollIntoView(); });
    document.body.prepend(a);
  }

  function landmarks() {
    const set = (el, k, v) => { if (el && !el.hasAttribute(k)) el.setAttribute(k, v); };
    const fb = $('.framebar'); if (fb) { set(fb, 'role', 'region'); set(fb, 'aria-label', 'Bilah atas'); }
    const sr = $('#shareRail'); if (sr) { set(sr, 'role', 'region'); }
    set($('#mainNav'), 'aria-label', 'Kanal berita'); set($('#bottomNav'), 'aria-label', 'Navigasi bawah');
    const seen = new Set($$('nav[aria-label],aside[aria-label],[role=region][aria-label]').map((n) => n.getAttribute('aria-label')));
    $$('nav:not([aria-label])').forEach((n, i) => { let l = n.classList.contains('breadcrumb') ? 'Breadcrumb' : 'Navigasi ' + (n.id || i + 1); while (seen.has(l)) l += ' ·'; seen.add(l); n.setAttribute('aria-label', l); });
    $$('nav, aside').forEach((n) => { const l = n.getAttribute('aria-label'); if (l && $$('nav[aria-label="' + l.replace(/"/g, '') + '"], aside[aria-label="' + l.replace(/"/g, '') + '"]').length > 1) n.setAttribute('aria-label', l + ' ' + ($$('nav,aside').indexOf(n) + 1)); });
    const up = $('#vUpNext'); if (up) { set(up, 'tabindex', '0'); set(up, 'role', 'region'); set(up, 'aria-label', 'Video berikutnya'); }
    const t = $('#toast'); if (t) { set(t, 'role', 'status'); set(t, 'aria-live', 'polite'); set(t, 'aria-atomic', 'true'); }
    $$('#mainNav a.is-active, #bottomNav a.on, .drawer a.is-active').forEach((a) => a.setAttribute('aria-current', 'page'));
    $$('#mainNav a:not(.is-active), #bottomNav a:not(.on)').forEach((a) => a.removeAttribute('aria-current'));
  }

  function linkNames() {
    $$('a[href]:not([data-a11y])').forEach((a) => {
      const onlyBadge = $('img[alt=""]', a) && !a.hasAttribute('aria-label') && $$('h1,h2,h3,h4,h5,h6', a).length === 0;
      const name = onlyBadge ? '' : (a.textContent || '').trim() || a.getAttribute('aria-label') || $$('img[alt]', a).map((i) => i.alt).join('').trim() || a.title;
      if (name) { a.dataset.a11y = '1'; return; }
      const box = a.closest('article, li, [data-id], .item') || a.parentElement, href = a.getAttribute('href');
      const twin = $$('a[href]', box).find((x) => x !== a && x.getAttribute('href') === href && (x.textContent || '').trim());
      if (twin) { a.setAttribute('tabindex', '-1'); a.setAttribute('aria-hidden', 'true'); }
      else { const h = $('h1,h2,h3,h4,h5,h6', box); a.setAttribute('aria-label', h ? h.textContent.trim().slice(0, 120) : 'Buka tautan'); }
      a.dataset.a11y = '1';
    });
  }

  function headings() {
    let prev = 0;
    $$('h1,h2,h3,h4,h5,h6').forEach((h) => {
      if (!h.offsetParent && getComputedStyle(h).position !== 'fixed') return;
      const orig = +h.tagName[1]; let lvl = orig;
      if (prev && orig > prev + 1) { lvl = prev + 1; h.setAttribute('aria-level', String(lvl)); }
      else if (h.hasAttribute('aria-level') && h.dataset.fixedLevel) h.removeAttribute('aria-level');
      if (h.hasAttribute('aria-level')) h.dataset.fixedLevel = '1';
      prev = lvl;
    });
  }

  /* kontras teks berwarna (warna kanal, nomor peringkat, dll.) */
  const lum = (r, g, b) => { const f = (c) => { c /= 255; return c <= .03928 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
  const rgb = (s) => { const m = /rgba?\(([^)]+)\)/.exec(s); if (!m) return null; const p = m[1].split(/[ ,/]+/).map(Number); return { r: p[0], g: p[1], b: p[2], a: p[3] == null ? 1 : p[3] }; };
  function bgOf(el) {
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.backgroundImage !== 'none') return null;
      const c = rgb(cs.backgroundColor); if (c && c.a >= .99) return c;
    }
    return { r: 255, g: 255, b: 255 };
  }
  const SEL = '.ch, .rank, .up.move, #followBtn, .sg-ch, .sv-ch, .lm-ch, .meta > span, .rank-sub span, .ch-label, .ch-label a, .sp-card div, .credit, .baca-juga > b, .cb-logo, #followChannel, #sideChannels > a, [style*="var(--accent)"]';
  function contrast(reset) {
    $$(SEL).forEach((el) => {
      if (reset && el.dataset.a11yC0 != null) { el.style.color = el.dataset.a11yC0; delete el.dataset.a11yC0; delete el.dataset.a11yDone; }
      if (el.dataset.a11yDone) return;
      if (el.getAnimations && el.getAnimations().length) return;   /* warna sedang beranimasi: ukur nanti */
      const cs = getComputedStyle(el), fg = rgb(cs.color), bg = bgOf(el);
      if (!fg || !bg || fg.a < 1) return;
      const fs = parseFloat(cs.fontSize), need = (fs >= 24 || (fs >= 18.66 && +cs.fontWeight >= 700)) ? 3 : 4.5;
      let op = 1; for (let n = el; n && n.nodeType === 1; n = n.parentElement) op *= parseFloat(getComputedStyle(n).opacity);
      const L2 = lum(bg.r, bg.g, bg.b); let { r, g, b } = fg;
      op = Math.max(op, .6);   /* jangan menggelapkan berlebihan akibat fade sesaat */
      const mix = (c, k) => c * op + k * (1 - op);
      const ratio = () => { const L1 = lum(mix(r, bg.r), mix(g, bg.g), mix(b, bg.b)); return (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05); };
      el.dataset.a11yDone = '1';
      if (ratio() >= need) return;
      const lighten = lum(mix(r, bg.r), mix(g, bg.g), mix(b, bg.b)) > L2;
      for (let i = 0; i < 40 && ratio() < need; i++) {
        if (lighten) { r += (255 - r) * .08; g += (255 - g) * .08; b += (255 - b) * .08; } else { r *= .93; g *= .93; b *= .93; }
      }
      el.dataset.a11yC0 = el.style.color || '';
      el.style.color = `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
    });
  }

  /* lencana berlatar warna kanal dengan teks putih: gelapkan latar secukupnya */
  function badges(reset) {
    $$('#channelBadge, .avatar').forEach((el) => {
      if (reset && el.dataset.a11yB0 != null) { el.style.background = el.dataset.a11yB0; delete el.dataset.a11yB0; }
      if (el.dataset.a11yB0 != null) return;
      const cs = getComputedStyle(el), fg = rgb(cs.color), bg = rgb(cs.backgroundColor); if (!fg || !bg || bg.a < .99) return;
      let { r, g, b } = bg; const L1 = lum(fg.r, fg.g, fg.b), ratio = () => { const L2 = lum(r, g, b); return (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05); };
      if (ratio() >= 4.5) return;
      el.dataset.a11yB0 = el.style.background || '';
      for (let i = 0; i < 40 && ratio() < 4.5; i++) { r *= .94; g *= .94; b *= .94; }
      el.style.background = `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
    });
  }

  /* dialog: inert saat tertutup, kunci fokus saat terbuka, kembalikan fokus */
  function dialog(sel, cls, label) {
    const el = $(sel); if (!el) return;
    let opener = null, locked = [];
    const sync = () => {
      const open = el.classList.contains(cls);
      el.inert = !open;
      locked.forEach((n) => { n.inert = false; }); locked = [];
      if (open) {
        opener = document.activeElement;
        el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
        if (!el.hasAttribute('aria-label') && !el.hasAttribute('aria-labelledby')) el.setAttribute('aria-label', label);
        for (let n = el; n && n !== document.body; n = n.parentElement) {
          [...n.parentElement.children].forEach((s) => { if (s !== n && !/^(SCRIPT|STYLE)$/.test(s.tagName) && s.id !== 'toast' && s.id !== 'overlay' && !s.classList.contains('skip-link')) { if (!s.inert) { s.inert = true; locked.push(s); } } });
        }
        setTimeout(() => { const f = $('[autofocus], input:not([type=hidden]), select, button, a[href]', el); (f || el).focus && (f || el).focus(); }, 40);
      } else if (opener && opener.focus && document.contains(opener)) { opener.focus(); opener = null; }
    };
    new MutationObserver(sync).observe(el, { attributes: true, attributeFilter: ['class'] });
    sync();
  }

  let t;
  const run = () => { landmarks(); linkNames(); headings(); contrast(false); badges(false); };
  window.DEKIL_A11Y = run;
  const later = () => { clearTimeout(t); t = setTimeout(run, 120); };
  skipLink();
  dialog('#drawer', 'open', 'Menu lengkap'); dialog('#loginModal', 'open', 'Masuk ke akun'); dialog('#lb', 'open', 'Penampil foto');
  document.addEventListener('animationend', later, true); document.addEventListener('transitionend', later, true);
  new MutationObserver(later).observe(document.body, { childList: true, subtree: true });
  new MutationObserver(() => { contrast(true); badges(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
  run(); setTimeout(run, 500);
})();
