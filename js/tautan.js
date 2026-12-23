/* Menyertakan judul & kanal pada setiap link artikel agar halaman yang dibuka sesuai */
(function () {
  'use strict';
  const HEAD = 'h1 a[href^="artikel.html"], h2 a[href^="artikel.html"], h3 a[href^="artikel.html"], h4 a[href^="artikel.html"]';
  const text = (el) => {
    const c = el.cloneNode(true);
    c.querySelectorAll('.sg-ch, .ch-label, .rank, .meta, .badge, .thumb').forEach((x) => x.remove());
    return c.textContent.replace(/\s+/g, ' ').trim();
  };
  function source(a) {
    if (a.id === 'vArticle') return document.getElementById('vTitle');
    if (a.matches(HEAD) || (!a.querySelector('img, .thumb') && text(a).length > 20 && !/^baca/i.test(text(a)))) return a;
    for (let p = a.parentElement, i = 0; p && i < 3; p = p.parentElement, i++) {
      const h = p.querySelector(HEAD);
      if (h) return h;
    }
    return null;
  }
  function run() {
    document.querySelectorAll('a[href^="artikel.html"]').forEach((a) => {
      if (a.hasAttribute('data-keep')) return;
      const s = source(a);
      const title = s && text(s);
      if (!title) return;
      const u = new URL(a.getAttribute('href'), location.href);
      const found = window.DTK && window.DTK.A.find((x) => x.t === title);
      const box = a.closest('article, li, .item, .pop-item, .feed-item') || a.parentElement.parentElement;
      const m = (box.textContent || '').match(/dekil[A-Z][a-z]+|Sepakbola|Wolipop/);
      const ch = found ? found.c : (m ? m[0] : '');
      const href = window.DEKIL ? window.DEKIL.url(title, ch) : 'artikel.html?judul=' + encodeURIComponent(title);
      if (a.getAttribute('href') !== href) a.setAttribute('href', href);
    });
  }
  let t;
  new MutationObserver(() => { clearTimeout(t); t = setTimeout(run, 30); })
    .observe(document.body, { childList: true, subtree: true, characterData: true });
  document.addEventListener('click', run, true);
  document.addEventListener('contextmenu', run, true);
  run();
})();
