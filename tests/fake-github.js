// GitHub palsu (dalam memori) untuk menguji Panel Admin tanpa jaringan: pohon, konten, komit, cabang, pull request.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const sha = (s) => crypto.createHash('sha1').update(s).digest('hex');

function muatRepo(root = '.') {
  const main = new Map();
  const baca = (rel) => { const t = fs.readFileSync(path.join(root, rel), 'utf8'); main.set(rel, { text: t, sha: sha(t) }); };
  for (const f of ['kanal', 'penulis', 'peran', 'izin', 'pengaturan']) baca(`data/${f}.json`);
  for (const d of ['artikel', 'kiriman']) for (const f of fs.readdirSync(path.join(root, 'data', d)).filter((x) => x.endsWith('.json'))) baca(`data/${d}/${f}`);
  const pengguna = [
    { id: 'u-adm', nama: 'Ani Admin', github: 'adm', peran: 'administrator', kanal: [], aktif: true },
    { id: 'u-mod', nama: 'Moni Moderator', github: 'mod', peran: 'moderator', kanal: [], aktif: true },
    { id: 'u-rani', nama: 'Rani Reporter', github: 'rani', peran: 'reporter', kanal: [], aktif: true },
    { id: 'u-dedi', nama: 'Dedi Redaktur', github: 'dedi', peran: 'redaktur', kanal: ['dekilFinance'], aktif: true },
    { id: 'u-lama', nama: 'Akun Lama', github: 'lama', peran: 'reporter', kanal: [], aktif: false }
  ];
  const t = JSON.stringify(pengguna, null, 2) + '\n'; main.set('data/pengguna.json', { text: t, sha: sha(t) });
  return { branches: { main }, prs: [], commits: [], requests: [] };
}

const KAYA = { adm: 1, mod: 1, rani: 1, dedi: 1, lama: 1, asing: 1 };
async function pasang(page, repo, owner = 'o', nama = 'r') {
  await page.route('https://api.github.com/**', async (route) => {
    const req = route.request(), url = new URL(req.url()), method = req.method(), p = decodeURIComponent(url.pathname);
    repo.requests.push(method + ' ' + p);
    const json = (status, body) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
    const auth = (req.headers().authorization || '').replace('Bearer ', '');
    const login = auth.startsWith('tok-') ? auth.slice(4) : null;
    if (!login || !KAYA[login]) return json(401, { message: 'Bad credentials' });
    if (p === '/user') return json(200, { login });
    const base = `/repos/${owner}/${nama}`;
    if (!p.startsWith(base)) return json(404, { message: 'Not Found' });
    const r = p.slice(base.length);
    let m;
    if ((m = /^\/git\/trees\/(.+)$/.exec(r))) { const b = repo.branches[m[1]]; if (!b) return json(404, { message: 'Not Found' }); return json(200, { tree: [...b].map(([pt, v]) => ({ path: pt, type: 'blob', sha: v.sha })) }); }
    if ((m = /^\/contents\/(.+)$/.exec(r))) {
      const rel = m[1];
      if (method === 'GET') { const b = repo.branches[url.searchParams.get('ref')]; const f = b && b.get(rel); return f ? route.fulfill({ status: 200, contentType: 'text/plain', body: f.text }) : json(404, { message: 'Not Found' }); }
      const body = JSON.parse(req.postData()), b = repo.branches[body.branch];
      if (!b) return json(404, { message: 'Branch not found' });
      const ada = b.get(rel);
      if (ada && body.sha !== ada.sha) return json(409, { message: 'sha tidak cocok' });
      if (!ada && body.sha) return json(409, { message: 'sha tidak cocok' });
      if (method === 'DELETE') { b.delete(rel); repo.commits.push({ cabang: body.branch, pesan: body.message, path: rel, login, hapus: true }); return json(200, { commit: {} }); }
      const text = Buffer.from(body.content, 'base64').toString('utf8'); const baru = { text, sha: sha(text) };
      b.set(rel, baru); repo.commits.push({ cabang: body.branch, pesan: body.message, path: rel, login });
      return json(200, { content: { sha: baru.sha } });
    }
    if ((m = /^\/git\/ref\/heads\/(.+)$/.exec(r))) return repo.branches[m[1]] ? json(200, { object: { sha: 'abc' } }) : json(404, { message: 'Not Found' });
    if (r === '/git/refs' && method === 'POST') { const body = JSON.parse(req.postData()), nm = body.ref.replace('refs/heads/', ''); repo.branches[nm] = new Map(repo.branches.main); return json(201, { ref: body.ref }); }
    if (r === '/pulls' && method === 'POST') { const body = JSON.parse(req.postData()); if (repo.prs.some((x) => x.head === body.head)) return json(422, { message: 'A pull request already exists' }); repo.prs.push({ head: body.head, title: body.title, login }); return json(201, { number: repo.prs.length }); }
    if (r.startsWith('/commits')) return json(200, repo.commits.slice(-20).reverse().map((c) => ({ commit: { message: c.pesan, author: { name: c.login, date: new Date().toISOString() } }, author: { login: c.login }, html_url: '' })));
    return json(404, { message: 'Tidak dikenal: ' + r });
  });
}
module.exports = { muatRepo, pasang };
