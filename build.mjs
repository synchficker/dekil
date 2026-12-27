// Membangun situs dari folder data/ :  node build.mjs
//   1. memvalidasi seluruh data JSON
//   2. menulis js/data-store.js (data publik yang dibaca situs)
//   3. menulis sitemap.xml, feed.xml, robots.txt
import { writeFileSync, readdirSync, mkdirSync, readFileSync } from 'node:fs';
import { muatDB, kompilasi, tulisDataStore } from './scripts/lib/db.mjs';
import { muatSkema, validasiDB } from './scripts/lib/validasi.mjs';

mkdirSync('data/kiriman', { recursive: true });
const db = muatDB('.');
const err = validasiDB(db, muatSkema('.'));
if (err.length) { console.error(`✗ Build dibatalkan, ${err.length} masalah pada data:\n - ` + err.join('\n - ')); process.exit(1); }

writeFileSync('data/_indeks.json', JSON.stringify({ artikel: readdirSync('data/artikel').filter((f) => f.endsWith('.json')).sort(), kiriman: readdirSync('data/kiriman').filter((f) => f.endsWith('.json')).sort() }, null, 1) + '\n'); /* daftar berkas untuk Panel mode uji */
const now = Date.now(), SITE = (db.pengaturan.situs && db.pengaturan.situs.url) || 'https://dekil.io';
writeFileSync('js/data-store.js', tulisDataStore(db, now));
const { ARTICLES, A } = kompilasi(db, now);
const x = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const day = new Date(now).toISOString().slice(0, 10);
const link = (a) => `${SITE}/artikel/?s=${a.slug}`;
const urls = [...['', 'terpopuler/', 'video/', 'foto/'].map((p) => `${SITE}/${p}`), ...ARTICLES.map(link)];
writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${x(u)}</loc><lastmod>${day}</lastmod></url>`).join('\n')}\n</urlset>\n`);
writeFileSync('feed.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel>\n<title>${x(db.pengaturan.situs.nama)}</title><link>${SITE}/</link><description>Berita terbaru dari ${x(db.pengaturan.situs.nama)}</description><language>${x(db.pengaturan.situs.bahasa)}</language>\n${ARTICLES.map((a) => `<item><title>${x(a.title)}</title><link>${x(link(a))}</link><guid>${x(link(a))}</guid><category>${x(a.channel)}</category><description>${x(a.lead)}</description><pubDate>${new Date(a.tp).toUTCString()}</pubDate></item>`).join('\n')}\n</channel></rss>\n`);
writeFileSync('robots.txt', `User-agent: *\nAllow: /\nDisallow: /masuk/\nDisallow: /tersimpan/\nDisallow: /admin/\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`✓ Build: ${A.length} item terbit (${ARTICLES.length} artikel lengkap), ${db.artikel.length - A.length} belum terbit, ${db.kiriman.filter((k) => k.status === 'masuk').length} kiriman menunggu`);


// Rute bersih tanpa ekstensi .html: setiap halaman memiliki folder dengan index.html.
// <base href="../"> menjaga aset dan tautan relatif tetap mengarah ke root proyek,
// termasuk ketika situs dipasang pada GitHub Pages di subpath repositori.
for (const file of readdirSync('.').filter((f) => f.endsWith('.html') && !['index.html', '404.html'].includes(f))) {
  const route = file.slice(0, -5);
  mkdirSync(route, { recursive: true });
  let html = readFileSync(file, 'utf8');
  html = html.replace(/<head(\s[^>]*)?>/i, (m) => `${m}\n  <base href="../">`);
  writeFileSync(`${route}/index.html`, html);
}
