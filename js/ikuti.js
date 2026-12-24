/* ===== Ikuti kanal / penulis / topik — satu pintu untuk semua halaman =====
   Memakai kunci lama (clone_follow_*) agar pilihan yang sudah tersimpan tidak hilang. */
(function () {
  'use strict';
  const P = 'clone_follow_';
  const parse = (k) => { if (!k.startsWith(P)) return null; const r = k.slice(P.length); return r.startsWith('penulis_') ? ['penulis', r.slice(8)] : r.startsWith('topik_') ? ['topik', r.slice(6)] : ['kanal', r]; };
  const key = (t, n) => P + (t === 'kanal' ? '' : t + '_') + n;
  let dataP = null;
  const F = {
    all() {
      const o = { kanal: [], penulis: [], topik: [] };
      try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i), p = parse(k); if (p && localStorage.getItem(k) === '1') o[p[0]].push(p[1]); } } catch (e) {}
      return o;
    },
    count() { const a = F.all(); return a.kanal.length + a.penulis.length + a.topik.length; },
    isOn(t, n) { try { return localStorage.getItem(key(t, n)) === '1'; } catch (e) { return false; } },
    set(t, n, on) { try { on ? localStorage.setItem(key(t, n), '1') : localStorage.removeItem(key(t, n)); } catch (e) {} },
    toggle(t, n) { const on = !F.isOn(t, n); F.set(t, n, on); return on; },
    /* dataset berita dimuat hanya bila dibutuhkan (halaman beranda/artikel tidak memuatnya) */
    data() {
      if (window.DTK) return Promise.resolve(window.DTK);
      return dataP || (dataP = new Promise((res) => { const s = document.createElement('script'); s.src = 'js/data.js'; s.onload = () => res(window.DTK); s.onerror = () => res(null); document.head.appendChild(s); }));
    }
  };
  window.DEKIL_FOLLOW = F;

  /* kanal.js & listing.js menulis localStorage langsung: beri tahu bagian lain lewat event */
  const sp = Storage.prototype.setItem, rp = Storage.prototype.removeItem;
  const fire = (k) => { if (typeof k === 'string' && k.startsWith(P)) setTimeout(() => document.dispatchEvent(new CustomEvent('dekil:follow')), 0); };
  Storage.prototype.setItem = function (k, v) { sp.call(this, k, v); fire(k); };
  Storage.prototype.removeItem = function (k) { rp.call(this, k); fire(k); };
  addEventListener('storage', (e) => { if (e.key && e.key.startsWith(P)) document.dispatchEvent(new CustomEvent('dekil:follow')); });
})();
