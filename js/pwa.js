/* ===== PWA: pendaftaran service worker, ajakan pembaruan, info luring ===== */
(function () {
  'use strict';
  const say = (m) => { if (window.DTKX && window.DTKX.toast) window.DTKX.toast(m); else if (typeof toast === 'function') toast(m); };
  addEventListener('offline', () => say('Kamu sedang luring. Halaman yang pernah dibuka tetap bisa dibaca.'));
  addEventListener('online', () => say('Kembali daring.'));
  if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;

  let bar;
  function promptUpdate(worker) {
    if (bar) return;
    bar = document.createElement('div');
    bar.className = 'pwa-bar'; bar.setAttribute('role', 'status');
    bar.innerHTML = '<span>Versi baru dekil.io tersedia.</span><button type="button" class="main">Muat ulang</button><button type="button">Nanti</button>';
    document.body.appendChild(bar);
    const [go, later] = bar.querySelectorAll('button');
    go.addEventListener('click', () => { wantReload = true; worker.postMessage({ type: 'SKIP_WAITING' }); });
    later.addEventListener('click', () => { bar.remove(); bar = null; });
    go.focus();
  }
  let reloading = false, wantReload = false;   /* muat ulang hanya bila pengguna menekan "Muat ulang" */
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!wantReload || reloading) return; reloading = true; location.reload(); });
  addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').then((reg) => {
      if (reg.waiting && navigator.serviceWorker.controller) promptUpdate(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const w = reg.installing;
        w && w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) promptUpdate(w); });
      });
      setInterval(() => reg.update().catch(() => {}), 60 * 60 * 1000);
    }).catch(() => {});
  });
})();
