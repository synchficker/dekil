/* ===== Kirim Tulisan: opini, kolom, gagasan dari pembaca ===== */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const P = (window.DEKIL_DB && window.DEKIL_DB.PENGATURAN) || {};
  const K = Object.assign({ endpoint: '', surel: '', min_karakter: 300, maks_karakter: 12000 }, P.kiriman || {});
  const repo = P.repo || {};
  const DRAF = 'dekil_kirim_draf_v1', LAST = 'dekil_kirim_last';
  const form = $('kForm'), err = $('kErr'), hasil = $('kHasil');
  const lsGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

  Object.keys(window.DEKIL_DB.META).forEach((c) => { const o = document.createElement('option'); o.value = c; o.textContent = c; $('kKanal').appendChild(o); });

  const nilai = () => ({
    jenis: (form.querySelector('[name=jenis]:checked') || {}).value, judul: $('kJudul').value.trim(), kanal: $('kKanal').value,
    isi: $('kIsi').value.replace(/\r\n/g, '\n').trim(), tag: $('kTag').value.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean),
    nama: $('kNama').value.trim(), surel: $('kSurel').value.trim()
  });
  const hitung = () => {
    const n = $('kIsi').value.trim().length;
    $('kCount').textContent = `${n.toLocaleString('id-ID')} karakter · minimal ${K.min_karakter}, maksimal ${K.maks_karakter.toLocaleString('id-ID')}`;
  };
  function periksa(v) {
    const m = [];
    if (v.judul.length < 8 || v.judul.length > 200) m.push(['kJudul', 'Judul harus 8–200 karakter.']);
    if (v.isi.length < K.min_karakter) m.push(['kIsi', `Isi tulisan minimal ${K.min_karakter} karakter (sekarang ${v.isi.length}).`]);
    if (v.isi.length > K.maks_karakter) m.push(['kIsi', `Isi tulisan maksimal ${K.maks_karakter} karakter.`]);
    if (v.nama.length < 2) m.push(['kNama', 'Nama penulis wajib diisi.']);
    if (v.surel && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.surel)) m.push(['kSurel', 'Format surel tidak valid.']);
    if (v.tag.length > 8) m.push(['kTag', 'Tag maksimal 8.']);
    if (!$('kSetuju').checked) m.push(['kSetuju', 'Centang pernyataan karya sendiri dan izin penerbitan.']);
    return m;
  }
  const buatId = () => { const d = new Date().toISOString().slice(0, 10).replace(/-/g, ''); const r = crypto.getRandomValues(new Uint32Array(1))[0].toString(36).slice(0, 6).padEnd(6, '0'); return `k-${d}-${r}`; };

  /* simpan draf otomatis agar tulisan panjang tidak hilang */
  const simpanDraf = () => { const v = nilai(); lsSet(DRAF, JSON.stringify({ ...v, tag: $('kTag').value })); $('kDraf').textContent = 'Draf tersimpan di browser ini.'; };
  try {
    const d = JSON.parse(lsGet(DRAF) || 'null');
    if (d) { const r = form.querySelector(`[name=jenis][value="${d.jenis}"]`); if (r) r.checked = true; $('kJudul').value = d.judul || ''; $('kKanal').value = d.kanal || ''; $('kIsi').value = d.isi || ''; $('kTag').value = d.tag || ''; $('kNama').value = d.nama || ''; $('kSurel').value = d.surel || ''; $('kDraf').textContent = 'Draf sebelumnya dipulihkan.'; }
  } catch (e) {}
  let t; form.addEventListener('input', () => { hitung(); clearTimeout(t); t = setTimeout(simpanDraf, 600); }); hitung();
  $('kBersih').addEventListener('click', () => { if (!$('kIsi').value.trim() || confirm('Kosongkan seluruh formulir?')) { form.reset(); try { localStorage.removeItem(DRAF); } catch (e) {} hitung(); $('kDraf').textContent = ''; err.hidden = true; } });

  const unduh = (obj) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' }));
    a.download = obj.id + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  };
  function tampilHasil(obj, mode, catatan) {
    form.hidden = true; err.hidden = true; hasil.hidden = false; hasil.innerHTML = '';
    const h = document.createElement('h2'); h.textContent = mode === 'terkirim' ? 'Terima kasih, tulisanmu sudah terkirim' : 'Tulisanmu siap dikirim';
    const p = document.createElement('p'); p.textContent = catatan;
    const idp = document.createElement('p'); idp.innerHTML = 'Nomor kiriman: <b></b>'; idp.querySelector('b').textContent = obj.id;
    hasil.append(h, p, idp);
    if (mode !== 'terkirim') {
      const box = document.createElement('div'); box.className = 'kr-btns';
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn-reset kr-kirim'; b.textContent = 'Unduh berkas tulisan (.json)'; b.addEventListener('click', () => unduh(obj));
      box.appendChild(b);
      if (K.surel) { const a = document.createElement('a'); a.className = 'btn-reset'; a.href = `mailto:${encodeURIComponent(K.surel).replace('%40', '@')}?subject=${encodeURIComponent('Kiriman ' + obj.jenis + ': ' + obj.judul)}&body=${encodeURIComponent('Terlampir berkas ' + obj.id + '.json (unduh dulu lalu lampirkan).')}`; a.textContent = 'Buka surel ke redaksi'; box.appendChild(a); }
      const json = JSON.stringify(obj, null, 2);
      if (repo.pemilik && repo.nama && json.length < 6000) { const a = document.createElement('a'); a.className = 'btn-reset'; a.target = '_blank'; a.rel = 'noopener'; a.href = `https://github.com/${repo.pemilik}/${repo.nama}/issues/new?title=${encodeURIComponent('Kiriman: ' + obj.judul)}&body=${encodeURIComponent('```json\n' + json + '\n```')}`; a.textContent = 'Kirim lewat GitHub Issue'; box.appendChild(a); }
      hasil.appendChild(box);
    }
    const lagi = document.createElement('a'); lagi.href = 'index.html'; lagi.textContent = 'Kembali ke beranda'; hasil.appendChild(lagi);
    hasil.focus();
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if ($('kHp').value) return;                                   /* jebakan bot */
    const v = nilai(), m = periksa(v);
    form.querySelectorAll('[aria-invalid]').forEach((x) => x.removeAttribute('aria-invalid'));
    if (m.length) {
      err.hidden = false; err.innerHTML = '<b>Periksa kembali:</b><ul></ul>';
      m.forEach(([id, teks]) => { const li = document.createElement('li'), a = document.createElement('a'); a.href = '#' + id; a.textContent = teks; a.addEventListener('click', (ev) => { ev.preventDefault(); $(id).focus(); }); li.appendChild(a); err.querySelector('ul').appendChild(li); $(id).setAttribute('aria-invalid', 'true'); });
      err.focus(); return;
    }
    const last = +lsGet(LAST) || 0;
    if (Date.now() - last < 60000) { err.hidden = false; err.textContent = 'Tunggu sebentar sebelum mengirim lagi (maks. 1 kiriman per menit).'; err.focus(); return; }
    const obj = { id: buatId(), jenis: v.jenis, judul: v.judul, isi: v.isi, nama: v.nama, status: 'masuk', dikirim: new Date().toISOString() };
    if (v.surel) obj.surel = v.surel; if (v.kanal) obj.kanal = v.kanal; if (v.tag.length) obj.tag = v.tag;
    $('kKirim').disabled = true; $('kKirim').textContent = 'Mengirim…';
    let kirim = false;
    if (K.endpoint) {
      try { const r = await fetch(K.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(obj) }); kirim = r.ok; } catch (x) { kirim = false; }
    }
    lsSet(LAST, String(Date.now())); try { localStorage.removeItem(DRAF); } catch (x) {}
    if (kirim) tampilHasil(obj, 'terkirim', 'Redaksi akan menyaring tulisanmu. Simpan nomor kiriman ini bila ingin menanyakan statusnya.');
    else tampilHasil(obj, 'manual', K.endpoint ? 'Pengiriman otomatis gagal. Kirim berkas tulisan ini secara manual ke redaksi.' : 'Pengiriman langsung belum diaktifkan di situs ini. Unduh berkas tulisanmu lalu kirim ke redaksi lewat salah satu cara di bawah.');
  });
})();
