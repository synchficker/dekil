/* Service worker dekil.io — cache inti, stale-while-revalidate untuk aset, jaringan-dulu untuk halaman */
const VERSION = 'dekil-v10', MEDIA = 'dekil-media-v1', MAX_MEDIA = 80;
const CORE = [
  'index.html', 'kanal.html', 'cari.html', 'terpopuler.html', 'artikel.html', 'video.html', 'foto.html', 'topik.html',
  'penulis.html', 'masuk.html', 'halaman.html', 'tersimpan.html', '404.html', 'offline.html',
  'css/style.css', 'css/pages.css', 'css/hub.css', 'css/stage.css', 'css/artikel.css', 'css/baca.css', 'css/simpan.css', 'css/aksesibel.css',
  'js/data.js', 'js/data-store.js', 'js/berita.js', 'js/tautan.js', 'js/simpan.js', 'js/ikuti.js', 'js/kirim.js', 'css/kirim.css', 'kirim.html', 'js/notif.js', 'js/untukkamu.js', 'js/tersimpan.js', 'js/baca.js', 'js/aksesibel.js', 'js/pwa.js',
  'js/chrome.js', 'js/shell.js', 'js/wire.js', 'js/script.js', 'js/artikel.js', 'js/kanal.js', 'js/cari.js', 'js/terpopuler.js',
  'js/video.js', 'js/foto.js', 'js/listing.js', 'js/masuk.js', 'js/halaman.js',
  'manifest.webmanifest', 'icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => Promise.allSettled(CORE.map((u) => c.add(u)))).then(() => { if (!self.registration.active) self.skipWaiting(); }));
});
self.addEventListener('message', (e) => { if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION && k !== MEDIA).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

async function trim(cache) { const ks = await cache.keys(); for (let i = 0; i < ks.length - MAX_MEDIA; i++) await cache.delete(ks[i]); }
async function swr(req, name) {
  const cache = await caches.open(name), hit = await cache.match(req);
  const net = fetch(req).then((res) => { if (res && (res.status === 200 || res.type === 'opaque')) { cache.put(req, res.clone()).then(() => name === MEDIA && trim(cache)).catch(() => {}); } return res; }).catch(() => null);
  return hit || (await net) || Response.error();
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then((res) => { if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)).catch(() => {}); } return res; })
      .catch(async () => (await caches.match(req)) || (await caches.match(req, { ignoreSearch: true })) || (await caches.match('offline.html'))));
    return;
  }
  if (url.origin === self.location.origin && /\/(admin|scripts|data)\//.test(url.pathname)) return;   /* panel & data: selalu jaringan */
  if (url.origin === self.location.origin) { e.respondWith(swr(req, VERSION)); return; }
  if (/picsum\.photos|fonts\.(googleapis|gstatic)\.com/.test(url.hostname)) e.respondWith(swr(req, MEDIA));
});
