// Membuat sitemap.xml, feed.xml, robots.txt dari js/berita.js.   Pakai:  node build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const w = {}; new Function('window', readFileSync('js/berita.js', 'utf8'))(w);
const { SITE, ARTICLES } = w.DEKIL;
const x = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const now = new Date(), day = now.toISOString().slice(0, 10);
const pages = ['', 'terpopuler.html', 'video.html', 'foto.html'].map((p) => `${SITE}/${p}`);
const urls = [...pages, ...ARTICLES.map((a) => `${SITE}/artikel.html?s=${a.slug}`)];
writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${x(u)}</loc><lastmod>${day}</lastmod></url>`).join('\n')}\n</urlset>\n`);
writeFileSync('feed.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel>\n<title>dekil.io</title><link>${SITE}/</link><description>Berita terbaru dari dekil.io</description><language>id-ID</language>\n${ARTICLES.map((a) => `<item><title>${x(a.title)}</title><link>${x(`${SITE}/artikel.html?s=${a.slug}`)}</link><guid>${x(`${SITE}/artikel.html?s=${a.slug}`)}</guid><category>${x(a.channel)}</category><description>${x(a.lead)}</description><pubDate>${new Date(now - a.ago * 60000).toUTCString()}</pubDate></item>`).join('\n')}\n</channel></rss>\n`);
writeFileSync('robots.txt', `User-agent: *\nAllow: /\nDisallow: /masuk.html\nDisallow: /tersimpan.html\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log('OK:', urls.length, 'URL di sitemap,', ARTICLES.length, 'item feed');
