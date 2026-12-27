/* ============================================================
   Akun MPC — daftar, masuk, profil, keluar (sesi lokal demo)
   ============================================================ */
(function () {
  'use strict';
  const D = window.DTK, X = window.DTKX, $ = X.$;
  const COLORS = ['#21409A', '#e11b22', '#00875a', '#f7941d', '#7b2ff7', '#00a0e3', '#e6007e', '#2bb673'];
  const UKEY = 'clone_users';
  const users = () => { try { return JSON.parse(localStorage.getItem(UKEY)) || []; } catch (e) { return []; } };
  const setUsers = (u) => localStorage.setItem(UKEY, JSON.stringify(u));
  const isMail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  let pick = COLORS[0], tab = new URLSearchParams(location.search).get('tab') || 'masuk';

  function swatches(el, current, onPick) {
    el.innerHTML = COLORS.map((c) => '<button type="button" class="swatch' + (c === current ? ' on' : '') + '" data-c="' + c + '" style="background:' + c + '" aria-label="Warna ' + c + '"></button>').join('');
    el.onclick = (e) => { const b = e.target.closest('[data-c]'); if (!b) return; onPick(b.dataset.c); swatches(el, b.dataset.c, onPick); };
  }

  function show(t) {
    const s = X.session();
    if (t === 'profil' && !s) t = 'masuk';
    if (s && t !== 'profil') t = 'profil';
    tab = t;
    $('authTabs').querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.t === t));
    $('formMasuk').hidden = t !== 'masuk';
    $('formDaftar').hidden = t !== 'daftar';
    $('boxProfil').hidden = t !== 'profil';
    $('authHead').textContent = t === 'profil' ? 'Profil Kamu' : t === 'daftar' ? 'Buat Akun MPC' : 'Masuk ke Akun';
    if (t === 'profil') paintProfile();
    const u = new URL('masuk/', document.baseURI); if (t !== 'masuk') u.searchParams.set('tab', t); history.replaceState(null, '', u.pathname + u.search);
  }

  function paintProfile() {
    const s = X.session(); if (!s) return;
    $('pAva').textContent = D.initials(s.name); $('pAva').style.background = s.color;
    $('pHead').textContent = s.name; $('pMail').textContent = s.email;
    $('pName').value = s.name; pick = s.color;
    swatches($('pSwatch'), pick, (c) => { pick = c; });
    const saved = JSON.parse(localStorage.getItem('clone_video_saved') || '[]');
    const searches = JSON.parse(localStorage.getItem('clone_saved_searches') || '[]');
    let comments = 0;
    try { const all = JSON.parse(localStorage.getItem('clone_comments_v1')) || {}; Object.values(all).forEach((l) => l.forEach((c) => { if (c.mine) comments++; (c.replies || []).forEach((r) => { if (r.mine) comments++; }); })); } catch (e) {}
    $('pStats').innerHTML =
      '<div class="prof-stat"><b>' + saved.length + '</b><span>KLIP DISIMPAN</span></div>' +
      '<div class="prof-stat"><b>' + comments + '</b><span>KOMENTAR KAMU</span></div>' +
      '<div class="prof-stat"><b>' + searches.length + '</b><span>PENCARIAN</span></div>';
    $('pSaved').innerHTML = saved.length ? saved.map((id) => { const v = D.byId(id); return '<a href="video/">🎬 ' + D.esc(v.t) + '</a>'; }).join('') : '<p class="cmp-empty">Belum ada klip tersimpan.</p>';
    $('pSearch').innerHTML = searches.length ? searches.map((q) => '<a href="' + D.cariUrl(q) + '">🔎 ' + D.esc(q) + '</a>').join('') : '<p class="cmp-empty">Belum ada pencarian tersimpan.</p>';
  }

  $('authTabs').addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (b) show(b.dataset.t); });
  document.addEventListener('click', (e) => { const g = e.target.closest('[data-goto]'); if (g) { e.preventDefault(); show(g.dataset.goto); } });

  $('formMasuk').addEventListener('submit', (e) => {
    e.preventDefault();
    const em = $('mEmail').value.trim(), pw = $('mPass').value;
    if (!isMail(em)) { $('mErr').textContent = 'Format email belum benar.'; return; }
    if (pw.length < 6) { $('mErr').textContent = 'Kata sandi minimal 6 karakter.'; return; }
    const u = users().find((x) => x.email.toLowerCase() === em.toLowerCase());
    if (!u) { $('mErr').textContent = 'Akun belum ada. Silakan daftar dulu.'; return; }
    if (u.pass !== pw) { $('mErr').textContent = 'Kata sandi tidak cocok.'; return; }
    $('mErr').textContent = '';
    X.setSession({ name: u.name, email: u.email, color: u.color });
    X.renderAccount(); show('profil'); X.toast('Selamat datang kembali, ' + u.name + '!');
  });

  $('formDaftar').addEventListener('submit', (e) => {
    e.preventDefault();
    const nm = $('dName').value.trim(), em = $('dEmail').value.trim(), p1 = $('dPass').value, p2 = $('dPass2').value;
    if (nm.length < 3) { $('dErr').textContent = 'Nama minimal 3 karakter.'; return; }
    if (!isMail(em)) { $('dErr').textContent = 'Format email belum benar.'; return; }
    if (p1.length < 6) { $('dErr').textContent = 'Kata sandi minimal 6 karakter.'; return; }
    if (p1 !== p2) { $('dErr').textContent = 'Ulangi kata sandi belum sama.'; return; }
    const list = users();
    if (list.some((x) => x.email.toLowerCase() === em.toLowerCase())) { $('dErr').textContent = 'Email sudah terdaftar. Silakan masuk.'; return; }
    const u = { name: nm, email: em, pass: p1, color: pick };
    list.push(u); setUsers(list);
    $('dErr').textContent = '';
    localStorage.setItem('clone_comment_name', nm);
    X.setSession({ name: nm, email: em, color: pick });
    X.renderAccount(); show('profil'); X.toast('Akun dibuat. Selamat datang, ' + nm + '!');
  });

  $('formProfil').addEventListener('submit', (e) => {
    e.preventDefault();
    const nm = $('pName').value.trim();
    if (nm.length < 3) { $('pErr').textContent = 'Nama minimal 3 karakter.'; return; }
    $('pErr').textContent = '';
    const s = X.session();
    const next = { name: nm, email: s.email, color: pick };
    X.setSession(next);
    const list = users().map((u) => u.email === s.email ? Object.assign({}, u, { name: nm, color: pick }) : u);
    setUsers(list);
    localStorage.setItem('clone_comment_name', nm);
    X.renderAccount(); paintProfile(); X.toast('Profil diperbarui.');
  });

  $('pLogout').addEventListener('click', () => {
    const s = X.session();
    X.setSession(null); X.renderAccount(); show('masuk');
    X.toast('Kamu sudah keluar.', 'Urungkan', () => { X.setSession(s); X.renderAccount(); show('profil'); });
  });

  swatches($('dSwatch'), pick, (c) => { pick = c; });
  show(X.session() ? 'profil' : (tab === 'daftar' ? 'daftar' : 'masuk'));
})();