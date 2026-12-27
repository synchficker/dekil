// Penyimpanan Panel Admin: GitHub (komit nyata lewat API) atau Mode Uji (lokal, tidak mengubah situs).
export const b64 = (s) => btoa(unescape(encodeURIComponent(s)));
const enc = (p) => p.split('/').map(encodeURIComponent).join('/');

export class GitHub {
  constructor({ pemilik, nama, cabang, token }) { Object.assign(this, { pemilik, nama, cabang, token, mode: 'github' }); this.base = `https://api.github.com/repos/${pemilik}/${nama}`; }
  async req(path, { method = 'GET', body, raw = false, abs = false } = {}) {
    const r = await fetch(abs ? path : this.base + path, {
      method, body: body ? JSON.stringify(body) : undefined,
      headers: { Authorization: `Bearer ${this.token}`, Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(body ? { 'Content-Type': 'application/json' } : {}) }
    });
    if (!r.ok) {
      let m = ''; try { m = (await r.json()).message || ''; } catch (e) {}
      const e = new Error(r.status === 401 ? 'Token ditolak GitHub (salah atau kedaluwarsa).' : r.status === 403 ? 'Akses ditolak GitHub: ' + m : r.status === 404 ? 'Tidak ditemukan (periksa pemilik/repositori/cabang dan izin token).' : `GitHub ${r.status}: ${m}`);
      e.status = r.status; throw e;
    }
    return raw ? r.text() : r.status === 204 ? null : r.json();
  }
  async siapa() { return (await this.req('https://api.github.com/user', { abs: true })).login; }
  async pohon(ref = this.cabang) { const t = await this.req(`/git/trees/${enc(ref)}?recursive=1`); return t.tree.filter((x) => x.type === 'blob' && x.path.startsWith('data/') && x.path.endsWith('.json')).map((x) => ({ path: x.path, sha: x.sha })); }
  async bacaTeks(path, ref = this.cabang) { return this.req(`/contents/${enc(path)}?ref=${encodeURIComponent(ref)}`, { raw: true }); }
  async tulis(path, obj, { sha, pesan, cabang = this.cabang }) {
    const r = await this.req(`/contents/${enc(path)}`, { method: 'PUT', body: { message: pesan, content: b64(JSON.stringify(obj, null, 2) + '\n'), branch: cabang, ...(sha ? { sha } : {}) } });
    return r.content.sha;
  }
  async hapus(path, { sha, pesan, cabang = this.cabang }) { await this.req(`/contents/${enc(path)}`, { method: 'DELETE', body: { message: pesan, sha, branch: cabang } }); }
  async pastikanCabang(nama) {
    try { await this.req(`/git/ref/heads/${enc(nama)}`); return false; } catch (e) { if (e.status !== 404) throw e; }
    const dasar = await this.req(`/git/ref/heads/${enc(this.cabang)}`);
    await this.req('/git/refs', { method: 'POST', body: { ref: `refs/heads/${nama}`, sha: dasar.object.sha } }); return true;
  }
  async adaCabang(nama) { try { await this.req(`/git/ref/heads/${enc(nama)}`); return true; } catch (e) { if (e.status === 404) return false; throw e; } }
  async bukaPR({ judul, head, isi }) { try { return await this.req('/pulls', { method: 'POST', body: { title: judul, head, base: this.cabang, body: isi } }); } catch (e) { if (e.status === 422) return null; throw e; } }
  async riwayat() { const l = await this.req(`/commits?sha=${encodeURIComponent(this.cabang)}&path=data&per_page=20`); return l.map((c) => ({ pesan: c.commit.message.split('\n')[0], oleh: (c.author && c.author.login) || c.commit.author.name, waktu: c.commit.author.date, url: c.html_url })); }
}

export class Lokal {
  constructor(pengguna) { this.mode = 'lokal'; this.pengguna = pengguna; this.kunci = 'dekil_admin_lokal_v1'; this.ov = {}; this.log = [];
    try { const s = JSON.parse(localStorage.getItem(this.kunci) || '{}'); this.ov = s.ov || {}; this.log = s.log || []; } catch (e) {} }
  simpan() { try { localStorage.setItem(this.kunci, JSON.stringify({ ov: this.ov, log: this.log.slice(-60) })); } catch (e) {} }
  async siapa() { return this.pengguna; }
  async pohon() {
    const idx = await (await fetch('../data/_indeks.json')).json();
    const dasar = ['kanal', 'penulis', 'peran', 'izin', 'pengguna', 'pengaturan'].map((n) => `data/${n}.json`)
      .concat(idx.artikel.map((f) => `data/artikel/${f}`), idx.kiriman.map((f) => `data/kiriman/${f}`));
    const semua = new Set([...dasar, ...Object.keys(this.ov)]);
    return [...semua].filter((p) => this.ov[p] !== null).map((p) => ({ path: p, sha: p in this.ov ? 'lokal-' + JSON.stringify(this.ov[p]).length : 'dasar' }));
  }
  async bacaTeks(path) { return path in this.ov ? JSON.stringify(this.ov[path]) : (await fetch('../' + path)).text(); }
  async tulis(path, obj, { pesan }) { this.ov[path] = obj; this.log.push({ pesan, oleh: this.pengguna, waktu: new Date().toISOString() }); this.simpan(); return 'lokal'; }
  async hapus(path, { pesan }) { this.ov[path] = null; this.log.push({ pesan, oleh: this.pengguna, waktu: new Date().toISOString() }); this.simpan(); }
  async pastikanCabang() { return false; } async adaCabang() { return false; } async bukaPR() { return null; }
  async riwayat() { return this.log.slice().reverse().map((l) => ({ ...l, url: '' })); }
  reset() { this.ov = {}; this.log = []; this.simpan(); }
}
