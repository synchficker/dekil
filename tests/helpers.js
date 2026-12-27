const { test: base, expect } = require('@playwright/test');

/* Semua permintaan ke luar (Google Fonts, picsum) diblokir agar tes cepat dan stabil. */
const test = base.extend({
  page: async ({ page }, use) => {
    await page.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());
    await page.addInitScript(() => document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = 'html{scroll-behavior:auto!important}'; document.head.appendChild(s); }));
    const errors = [], bad = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('response', (r) => { if (r.url().startsWith('http://localhost') && r.status() >= 400 && !r.url().endsWith('favicon.ico')) bad.push(r.status() + ' ' + r.url()); });
    page.errors = errors; page.bad = bad;
    await use(page);
  }
});

const PAGES = ['index.html', 'artikel.html?s=7-destinasi-dingin-di-indonesia-untuk-liburan-akhir-tahun', 'kanal.html?ch=dekilNews',
  'cari.html?q=nataru', 'terpopuler.html', 'video.html', 'foto.html', 'topik.html', 'penulis.html', 'halaman.html', 'masuk.html', 'tersimpan.html', 'kirim.html', '404.html'];
const SLUG = '7-destinasi-dingin-di-indonesia-untuk-liburan-akhir-tahun';
const overflow = (page) => page.evaluate(() => document.scrollingElement.scrollWidth - document.documentElement.clientWidth);
module.exports = { test, expect, PAGES, SLUG, overflow };
