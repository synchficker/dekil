/* ===== Pengalaman membaca: tampilan baca, bacakan artikel (TTS), kartu kutipan ===== */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const body = $('articleBody'), toolbar = document.querySelector('.article-toolbar');
  if (!body || !toolbar) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const say = (m) => { if (typeof toast === 'function') toast(m); };
  const plain = (el) => { const c = el.cloneNode(true); c.querySelectorAll('.qc-btn').forEach((x) => x.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); };

  /* ---------- 1. Tampilan baca ---------- */
  const KEY = 'dekil_baca_v1';
  const DEF = { w: 0, lh: 0, font: 'sans', sepia: false, focus: false };
  let pref = { ...DEF };
  try { pref = { ...DEF, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) {}
  const GROUPS = [
    ['w', 'Lebar kolom', [[0, 'Bawaan'], [620, 'Sempit'], [720, 'Sedang'], [860, 'Lebar']]],
    ['lh', 'Jarak baris', [[0, 'Bawaan'], [1.6, 'Rapat'], [2, 'Lega']]],
    ['font', 'Huruf', [['sans', 'Sans'], ['serif', 'Serif']]],
    ['sepia', 'Warna', [[false, 'Biasa'], [true, 'Sepia']]],
    ['focus', 'Fokus', [[false, 'Normal'], [true, 'Tanpa sidebar & iklan']]]
  ];
  const hasTTS = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

  const tools = document.createElement('div');
  tools.className = 'rd-tools';
  tools.innerHTML = `<button type="button" class="rd-btn" id="rdToggle" aria-expanded="false" aria-controls="rdPanel"><span aria-hidden="true">Aa</span> Tampilan baca</button>` +
    (hasTTS ? `<button type="button" class="rd-btn" id="rdListen" aria-pressed="false"><span aria-hidden="true">🔊</span> <span id="rdListenTx">Dengarkan</span></button>` : '');
  const panel = document.createElement('div');
  panel.className = 'rd-panel'; panel.id = 'rdPanel'; panel.hidden = true;
  panel.innerHTML = GROUPS.map(([k, label, opts]) => `<div class="rd-group" role="group" aria-label="${label}"><span aria-hidden="true">${label}</span>` +
    opts.map(([v, t]) => `<button type="button" class="rd-opt" data-k="${k}" data-v="${v}" aria-pressed="false">${t}</button>`).join('') + '</div>').join('') +
    '<button type="button" class="rd-reset" id="rdReset">Kembalikan ke bawaan</button>';
  toolbar.after(tools); tools.after(panel);

  function apply() {
    const r = document.documentElement.style, b = document.body.classList;
    pref.w ? r.setProperty('--rd-w', pref.w + 'px') : r.removeProperty('--rd-w');
    pref.lh ? r.setProperty('--rd-lh', pref.lh) : r.removeProperty('--rd-lh');
    b.toggle('rd-serif', pref.font === 'serif'); b.toggle('rd-sepia', !!pref.sepia); b.toggle('rd-focus', !!pref.focus);
    panel.querySelectorAll('.rd-opt').forEach((o) => o.setAttribute('aria-pressed', String(pref[o.dataset.k]) === o.dataset.v));
    try { localStorage.setItem(KEY, JSON.stringify(pref)); } catch (e) {}
  }
  const parse = (v) => (v === 'true' ? true : v === 'false' ? false : v !== '' && !isNaN(v) ? Number(v) : v);
  panel.addEventListener('click', (e) => {
    const o = e.target.closest('.rd-opt');
    if (o) { pref[o.dataset.k] = parse(o.dataset.v); apply(); }
    if (e.target.id === 'rdReset') { pref = { ...DEF }; apply(); }
  });
  $('rdToggle').addEventListener('click', (e) => { panel.hidden = !panel.hidden; e.currentTarget.setAttribute('aria-expanded', String(!panel.hidden)); });
  apply();

  /* ---------- 2. Bacakan artikel ---------- */
  if (hasTTS) {
    const synth = window.speechSynthesis;
    const player = document.createElement('div');
    player.className = 'rd-player'; player.hidden = true;
    player.setAttribute('role', 'group'); player.setAttribute('aria-label', 'Pemutar bacaan artikel');
    player.innerHTML = `<button type="button" class="rd-pbtn" id="rdPrev" aria-label="Paragraf sebelumnya">⏮</button>
      <button type="button" class="rd-pbtn" id="rdPlay" aria-label="Jeda">⏸</button>
      <button type="button" class="rd-pbtn" id="rdNext" aria-label="Paragraf berikutnya">⏭</button>
      <button type="button" class="rd-pbtn stop" id="rdStop" aria-label="Berhenti membaca">⏹ Berhenti</button>
      <label class="rd-status" id="rdStatus" aria-live="polite"></label>
      <select id="rdRate" aria-label="Kecepatan"><option value="0.8">0,8×</option><option value="1" selected>1×</option><option value="1.25">1,25×</option><option value="1.5">1,5×</option></select>
      <select id="rdVoice" aria-label="Suara" hidden></select>`;
    document.body.appendChild(player);
    let items = [], idx = 0, state = 'stop', token = 0, now = null;
    const listen = $('rdListen'), status = $('rdStatus');

    const collect = () => {
      const lead = [$('articleTitle'), $('articleLead')];
      items = [...lead, ...[...body.children].filter((e) => /^(P|H2|BLOCKQUOTE)$/.test(e.tagName))]
        .map((el) => ({ el, text: plain(el) })).filter((x) => x.text);
    };
    const mark = (el) => { if (now) now.classList.remove('tts-now'); now = el; if (el) { el.classList.add('tts-now'); el.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' }); } };
    const voices = () => synth.getVoices().filter((v) => /^id([-_]|$)/i.test(v.lang));
    function fillVoices() {
      const sel = $('rdVoice'), v = voices();
      sel.hidden = v.length < 2;
      sel.innerHTML = v.map((x) => `<option value="${x.voiceURI}">${x.name}</option>`).join('');
    }
    fillVoices(); synth.addEventListener && synth.addEventListener('voiceschanged', fillVoices);
    function ui() {
      const on = state !== 'stop';
      player.hidden = !on;
      listen.setAttribute('aria-pressed', String(on));
      $('rdListenTx').textContent = on ? 'Hentikan' : 'Dengarkan';
      $('rdPlay').textContent = state === 'play' ? '⏸' : '▶';
      $('rdPlay').setAttribute('aria-label', state === 'play' ? 'Jeda' : 'Lanjutkan');
      status.textContent = on ? `${state === 'pause' ? 'Dijeda · ' : ''}${Math.min(idx + 1, items.length)}/${items.length}` : '';
    }
    function speak() {
      if (idx >= items.length) { stop(); say('Selesai dibacakan'); return; }
      synth.cancel();
      const it = items[idx], my = ++token;
      mark(it.el); ui();
      const u = new SpeechSynthesisUtterance(it.text);
      u.lang = 'id-ID'; u.rate = parseFloat($('rdRate').value) || 1;
      const v = synth.getVoices().find((x) => x.voiceURI === $('rdVoice').value);
      if (v) { u.voice = v; u.lang = v.lang; }
      u.onend = () => { if (my === token && state === 'play') { idx++; speak(); } };
      u.onerror = (e) => { if (my !== token || e.error === 'canceled' || e.error === 'interrupted') return; stop(); say('Pembacaan gagal. Coba lagi atau pilih suara lain.'); };
      synth.speak(u);
    }
    function start() { collect(); idx = 0; state = 'play'; speak(); $('rdPlay').focus(); }
    function pause() { state = 'pause'; token++; synth.cancel(); ui(); }
    function resume() { state = 'play'; speak(); }
    function stop() { state = 'stop'; token++; synth.cancel(); idx = 0; mark(null); ui(); }
    const jump = (d) => { idx = Math.max(0, Math.min(items.length - 1, idx + d)); if (state === 'play') speak(); else { mark(items[idx].el); ui(); } };

    listen.addEventListener('click', () => { if (state === 'stop') start(); else { stop(); listen.focus(); } });
    $('rdPlay').addEventListener('click', () => (state === 'play' ? pause() : resume()));
    $('rdStop').addEventListener('click', () => { stop(); listen.focus(); });
    $('rdPrev').addEventListener('click', () => jump(-1));
    $('rdNext').addEventListener('click', () => jump(1));
    $('rdRate').addEventListener('change', () => { if (state === 'play') speak(); });
    $('rdVoice').addEventListener('change', () => { if (state === 'play') speak(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && state !== 'stop' && !document.querySelector('dialog[open]')) { stop(); listen.focus(); } });
    addEventListener('pagehide', () => synth.cancel());
  }

  /* ---------- 3. Kartu kutipan ---------- */
  const titleText = () => $('articleTitle').textContent.trim();
  const chanText = () => ($('channelBadge').textContent || 'dekil.io').trim();
  body.querySelectorAll('p').forEach((p) => {
    if (p.closest('.inline-ad') || plain(p).length < 50) return;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'qc-btn'; b.textContent = '“';
    b.setAttribute('aria-label', 'Buat kartu kutipan dari paragraf ini'); b.title = 'Buat kartu kutipan';
    p.appendChild(b);
  });
  const shade = (hex, k) => {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim()); if (!m) return '#0f1f4d';
    const n = parseInt(m[1], 16);
    return '#' + [16, 8, 0].map((s) => Math.round(((n >> s) & 255) * (1 - k)).toString(16).padStart(2, '0')).join('');
  };
  const shorten = (t, max) => {
    if (t.length <= max) return t;
    const cut = t.slice(0, max), s = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '));
    return s > max * 0.45 ? cut.slice(0, s + 1) : cut.replace(/\s+\S*$/, '') + '…';
  };
  const wrap = (ctx, text, maxW) => {
    const lines = []; let line = '';
    for (const w of text.split(' ')) {
      const t = line ? line + ' ' + w : w;
      if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
    }
    return line ? [...lines, line] : lines;
  };
  async function draw(cv, quote) {
    const S = 1080, P = 96, ctx = cv.getContext('2d');
    cv.width = cv.height = S;
    const base = getComputedStyle(document.documentElement).getPropertyValue('--channel').trim() || '#21409A';
    try { await Promise.all([document.fonts.load('700 60px Merriweather'), document.fonts.load('900 40px Roboto')]); } catch (e) {}
    const g = ctx.createLinearGradient(0, 0, S, S);
    g.addColorStop(0, base); g.addColorStop(1, shade(base, .5));
    ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.font = '900 420px Merriweather, Georgia, serif'; ctx.textBaseline = 'alphabetic';
    ctx.fillText('“', 60, 470);
    // lencana kanal
    ctx.font = '900 30px Roboto, Arial, sans-serif';
    const ch = chanText(), cw = ctx.measureText(ch).width + 48;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(P, P, cw, 56, 12); ctx.fill();
    ctx.fillStyle = base; ctx.textBaseline = 'middle'; ctx.fillText(ch, P + 24, P + 29);
    // kutipan: kecilkan huruf sampai muat
    ctx.fillStyle = '#fff'; ctx.textBaseline = 'alphabetic';
    const boxTop = 250, boxH = 560, q = shorten(quote, 280);
    let fs = 70, lines;
    for (; fs >= 36; fs -= 2) { ctx.font = `700 ${fs}px Merriweather, Georgia, serif`; lines = wrap(ctx, q, S - P * 2); if (lines.length * fs * 1.38 <= boxH) break; }
    const lh = fs * 1.38, y0 = boxTop + (boxH - lines.length * lh) / 2 + fs;
    lines.forEach((l, i) => ctx.fillText(l, P, y0 + i * lh));
    // kaki: garis, judul, merek
    ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillRect(P, 870, S - P * 2, 2);
    ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.font = '500 28px Roboto, Arial, sans-serif';
    const tl = wrap(ctx, titleText(), 640);
    tl.slice(0, 2).forEach((l, i) => ctx.fillText(i === 1 && tl.length > 2 ? l.replace(/\s*\S*$/, '') + '…' : l, P, 925 + i * 38));
    ctx.font = '900 50px Roboto, Arial, sans-serif'; ctx.textAlign = 'right';
    ctx.fillText('dekil.io', S - P, 960); ctx.textAlign = 'left';
    cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Kartu kutipan: ' + q);
  }
  let dlg;
  function openCard(text) {
    if (typeof HTMLDialogElement === 'undefined') { say('Browser belum mendukung fitur ini.'); return; }
    if (!dlg) {
      dlg = document.createElement('dialog'); dlg.className = 'qc'; dlg.setAttribute('aria-labelledby', 'qcTitle');
      dlg.innerHTML = `<h2 id="qcTitle">Kartu kutipan</h2><canvas id="qcCanvas" width="1080" height="1080"></canvas>
        <div class="qc-actions"><button type="button" class="qc-act" id="qcClose">Tutup</button>
        <button type="button" class="qc-act" id="qcShare" hidden>Bagikan</button>
        <button type="button" class="qc-act main" id="qcSave">Unduh PNG</button></div>`;
      document.body.appendChild(dlg);
      const blob = () => new Promise((r) => $('qcCanvas').toBlob(r, 'image/png'));
      const name = () => 'kartu-' + (window.DEKIL ? window.DEKIL.slug(titleText()) : 'dekil') + '.png';
      $('qcClose').addEventListener('click', () => dlg.close());
      dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
      $('qcSave').addEventListener('click', async () => {
        const b = await blob(), a = document.createElement('a');
        a.href = URL.createObjectURL(b); a.download = name(); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1500);
        say('Kartu diunduh');
      });
      $('qcShare').addEventListener('click', async () => {
        const f = new File([await blob()], name(), { type: 'image/png' });
        try { await navigator.share({ files: [f], title: titleText() }); } catch (e) {}
      });
      try { if (navigator.canShare && navigator.canShare({ files: [new File([''], 'a.png', { type: 'image/png' })] })) $('qcShare').hidden = false; } catch (e) {}
    }
    dlg.showModal();
    draw($('qcCanvas'), text);
  }
  body.addEventListener('click', (e) => { const b = e.target.closest('.qc-btn'); if (b) openCard(plain(b.parentElement)); });
})();
