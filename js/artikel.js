/* =====================================================
   dekil.io — Halaman baca artikel (demo).
   
===================================================== */
'use strict';

const CH = {
  dekilNews:'#0368b1', dekilFinance:'#00875a', dekilInet:'#00a0e3',
  dekilHot:'#e6007e', dekilSport:'#f05a22', Sepakbola:'#00a651',
  dekilOto:'#d1232a', dekilTravel:'#00aeef', dekilFood:'#f7941d',
  dekilHealth:'#2bb673', Wolipop:'#a626aa', dekilX:'#8a8f98',
  '20Dekil':'#e11b22', dekilFoto:'#5b2d90', dekilEdu:'#0072bc',
  dekilHikmah:'#009639', dekilProperti:'#00838f', dekilPop:'#ff4f9a'
};
const NAV_CHANNELS = Object.keys(CH);
const REGIONS = ['dekilJateng','dekilJatim','dekilJabar','dekilSulsel','dekilSumut','dekilBali','dekilSumbagsel','dekilJogja','dekilKalimantan'];
const TRENDS = ['nataru','harga emas','liga inggris','cuaca ekstrem','resep nastar'];

/* ---------- DATA ARTIKEL (dummy, ditulis orisinal) ---------- */
const ARTICLES = window.DEKIL.ARTICLES; /* data ada di js/berita.js */

/* ---------- Komentar seed ---------- */
const SEED_COMMENTS = {
  1:[
    {name:'Arif Budiman', ago:22, text:'Info titik rawan macetnya berguna banget. Tahun lalu saya terjebak 2 jam di jalur yang sama, tahun ini mau coba berangkat subuh.', likes:34, dislikes:2},
    {name:'Maya Sari', ago:48, text:'Checklist kendaraannya tolong ditambahin cek wiper ya, soalnya kalau hujan deras wiper jelek itu bahaya banget.', likes:21, dislikes:0},
    {name:'Komunitas Mudik Aman', ago:95, text:'Kami siap bantu posko istirahat di beberapa titik. Semoga tahun ini lebih tertib dari sebelumnya.', likes:18, dislikes:1},
    {name:'Doni Kurniawan', ago:150, text:'Kalau bisa update kepadatan real-time di aplikasi transportasi umum, pasti sangat membantu pemudik.', likes:9, dislikes:0}
  ],
  2:[
    {name:'Rina Investor', ago:30, text:'Strategi beli bertahap masuk akal. Saya selalu nyicil emas tiap gajian biar nggak kena pucuk.', likes:27, dislikes:1},
    {name:'Hendra Wijaya', ago:70, text:'Selisih buyback-nya memang perlu diperhatikan, banyak pemula kaget pas jual ternyata harganya turun jauh.', likes:19, dislikes:0},
    {name:'Sari Emas', ago:130, text:'Lebih baik emas batangan atau perhiasan untuk jangka 5 tahun? Mohon pencerahan.', likes:6, dislikes:0}
  ],
  3:[
    {name:'Pelajar SMK', ago:18, text:'Layar 120 Hz di harga 3 juta itu gila sih. Buat baca PDF sama nulis catatan enak banget kayaknya.', likes:41, dislikes:3},
    {name:'GadgetHunter', ago:55, text:'Pena aktifnya dijual terpisah berapaan? Kalau mahal mending rakit PC sekalian.', likes:12, dislikes:4},
    {name:'Ibu Dua Anak', ago:110, text:'Beliin anak buat sekolah online, semoga awet. Reviewnya jujur, makasih.', likes:15, dislikes:0}
  ],
  4:[
    {name:'Dapur Mimi', ago:25, text:'Tips selai harus kering itu kunci! Dulu nastar saya retak semua ternyata karena selainya masih basah.', likes:52, dislikes:1},
    {name:'Pemula Masak', ago:60, text:'Oven saya kecil, bisa pakai api atas bawah nggak? Takut gosong bawahnya.', likes:8, dislikes:0},
    {name:'Kue Lebaran', ago:140, text:'Dua lapis kuning telur bikin kilapnya beda banget, sudah coba dan berhasil. Terima kasih resepnya!', likes:23, dislikes:0}
  ],
  5:[
    {name:'Bola Mania', ago:15, text:'Periode Natal memang paling seru, tiap hari ada bola. Tidur siang dulu biar kuat begadang.', likes:38, dislikes:2},
    {name:'Taktik Board', ago:80, text:'Kedalaman skuad jadi pembeda. Tim yang rotasinya bagus biasanya finish kuat di Januari.', likes:17, dislikes:1},
    {name:'Fans Setia', ago:160, text:'Papan bawah juga panas, satu menang tandang bisa langsung aman dari zona merah.', likes:11, dislikes:0}
  ],
  6:[
    {name:'Pendaki Santai', ago:20, text:'Kabut pagi di dataran tinggi itu obat stres paling murah. Setuju datang sebelum sunrise!', likes:44, dislikes:0},
    {name:'Keluarga Bahagia', ago:65, text:'Rekomendasi yang ramah anak dong, yang jalurnya nggak terlalu curam. Makasih.', likes:9, dislikes:0},
    {name:'Traveler Hemat', ago:120, text:'Pesan penginapan jauh hari itu wajib, tahun lalu kehabisan dan harus tidur di mobil.', likes:16, dislikes:1}
  ]
};

const REACTIONS = [
  {emo:'👍', label:'Suka', base:128},
  {emo:'💡', label:'Bermanfaat', base:64},
  {emo:'😮', label:'Terkejut', base:21},
  {emo:'❤️', label:'Peduli', base:37},
  {emo:'😢', label:'Sedih', base:8}
];

/* ---------- UTIL ---------- */
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const artUrl = (id) => 'artikel/?s=' + (ARTICLES.find(x => x.id === id) || ARTICLES[0]).slug;
const currentId = (() => {
  const n = parseInt(new URLSearchParams(location.search).get('id'), 10);
  return Number.isFinite(n) && n >= 1 ? ((n - 1) % ARTICLES.length) + 1 : 1;
})();
/* Judul yang diklik dikirim lewat ?judul= ; bila bukan salah satu artikel lengkap, susun halaman sesuai judul itu */
const A = (() => {
  const P = new URLSearchParams(location.search);
  const base = ARTICLES.find(a => a.id === currentId);
  const title = (P.get('judul') || '').trim().slice(0, 200);
  const wantSlug = P.get('s');
  const bySlug = wantSlug && ARTICLES.find(a => a.slug === wantSlug);
  if (bySlug) return bySlug;
  if (!title) {
    if (wantSlug) location.replace('404.html');          /* alamat tidak dikenal */
    else { const u = new URL('artikel/', document.baseURI); u.searchParams.set('s', base.slug); history.replaceState(null, '', u.pathname + u.search); } /* ?id= lama -> alamat baru */
    return base;
  }
  const full = ARTICLES.find(a => a.title === title);
  if (full) return full;
  const channel = CH[P.get('ch')] ? P.get('ch') : base.channel;
  let h = 0; for (const c of title) h = (h * 31 + c.charCodeAt(0)) % 100000;
  return {
    id: 1000 + h, slug: window.DEKIL.slug(title), channel, title, author: base.author, editor: base.editor, ago: 30 + h % 300, read: 2, seed: 1000 + h % 500,
    lead: `${title}. Berikut ringkasannya.`,
    caption: `Ilustrasi: ${title}`, credit: 'Foto: dok. demo / Picsum',
    tags: [channel.replace('dekil', '').toLowerCase() || 'berita'],
    body: [
      { t: 'p', v: `Artikel ini membahas topik “${title}”.` },
      { t: 'p', v: 'Ini adalah isi contoh untuk keperluan demo. Naskah lengkap untuk judul ini belum tersedia, dan tidak menggambarkan peristiwa nyata.' }
    ]
  };
})();
const color = CH[A.channel] || '#21409A';
document.documentElement.style.setProperty('--channel', color);

const svgPh = (label, c, w, h) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'><rect width='100%' height='100%' fill='${c}'/><text x='50%' y='50%' fill='rgba(255,255,255,.92)' font-family='Arial' font-size='${Math.max(14, Math.round(w/12))}' font-weight='bold' text-anchor='middle' dominant-baseline='middle'>${label}</text></svg>`);
const imgTag = (seed, w, h, ch) => `<img src="https://picsum.photos/seed/dtk${seed}/${w}/${h}" alt="" loading="lazy" data-ph="${ch}" data-w="${w}" data-h="${h}">`;
document.addEventListener('error', (e) => {
  const t = e.target;
  if (t.tagName === 'IMG' && t.dataset.ph) { t.src = svgPh(t.dataset.ph, CH[t.dataset.ph] || color, +t.dataset.w || 400, +t.dataset.h || 260); delete t.dataset.ph; }
}, true);

const timeAgo = (m) => m < 60 ? `${m} menit yang lalu` : m < 1440 ? `${Math.floor(m/60)} jam yang lalu` : `${Math.floor(m/1440)} hari yang lalu`;
const agoFromTs = (ts) => timeAgo(Math.max(1, Math.round((Date.now() - ts) / 60000)));
const initials = (n) => n.trim().split(/\s+/).slice(0,2).map(w => w[0]).join('').toUpperCase();
const avatarColor = (n) => { let h=0; for (const c of n) h=(h*31+c.charCodeAt(0))%360; return `hsl(${h} 52% 44%)`; };
const metaHtml = (c, m) => `<div class="meta"><span class="ch" style="color:${CH[c]||'#888'}">${c}</span><span>|</span><span>${timeAgo(m)}</span></div>`;

let toastTimer;
function toast(msg, actionLabel, actionFn) {
  const el = $('toast');
  el.innerHTML = esc(msg) + (actionLabel ? `<button class="undo-btn" id="toastAction">${esc(actionLabel)}</button>` : '');
  el.classList.add('show');
  if (actionLabel) $('toastAction').addEventListener('click', () => { actionFn(); el.classList.remove('show'); });
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), actionLabel ? 6000 : 2600);
}

/* ---------- RENDER ARTIKEL ---------- */
function renderArticle() {
  document.title = `${A.title} — dekil.io`;
  $('breadcrumb').innerHTML = `<a href="./">dekil.io</a><span class="sep">›</span><a href="#" data-demo>${A.channel}</a><span class="sep">›</span><span class="cur">Berita</span>`;
  const badge = $('channelBadge'); badge.textContent = A.channel; badge.style.background = color;
  $('articleTitle').textContent = A.title;
  $('articleLead').textContent = A.lead;

  const publish = new Date(Date.now() - A.ago * 60000);
  const dateStr = new Intl.DateTimeFormat('id-ID', { timeZone:'Asia/Jakarta', weekday:'long', day:'numeric', month:'long', year:'numeric' }).format(publish);
  const timeStr = new Intl.DateTimeFormat('id-ID', { timeZone:'Asia/Jakarta', hour:'2-digit', minute:'2-digit' }).format(publish).replace(/\./g, ':');
  $('articleMeta').innerHTML = `
    <span class="author"><span class="avatar" style="background:${avatarColor(A.author)}">${initials(A.author)}</span><span><b>${esc(A.author)}</b> — ${esc(A.channel)}</span></span>
    <span class="dotsep"></span><span>${dateStr} ${timeStr} WIB</span>
    <span class="dotsep"></span><span class="read-time"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>${A.read} menit baca</span>`;

  $('articleHero').innerHTML = `<div class="hero-img">${imgTag(A.seed, 960, 540, A.channel)}</div>
    <figcaption>${esc(A.caption)}<span class="credit">${esc(A.credit)}</span></figcaption>`;

  let html = '', pCount = 0;
  for (const b of A.body) {
    if (b.t === 'p') { html += `<p>${esc(b.v)}</p>`; pCount++; if (pCount === 3) html += `<div class="inline-ad"><div class="ad-box">ADVERTISEMENT</div></div>`; }
    else if (b.t === 'h2') html += `<h2>${esc(b.v)}</h2>`;
    else if (b.t === 'quote') html += `<blockquote>“${esc(b.v)}”<cite>— ${esc(b.cite)}</cite></blockquote>`;
    else if (b.t === 'baca') { const r = ARTICLES.find(x => x.id === b.id); html += `<div class="baca-juga"><b>Baca juga:</b><a href="${artUrl(r.id)}">${esc(r.title)}</a></div>`; }
    else if (b.t === 'img') html += `<figure><div class="hero-img">${imgTag(b.seed, 800, 450, A.channel)}</div><figcaption>${esc(b.cap)}</figcaption></figure>`;
  }
  $('articleBody').innerHTML = html;

  $('tagRow').innerHTML = A.tags.map(t => `<a class="tag" href="./"># ${esc(t)}</a>`).join('');

  $('authorCard').innerHTML = `
    <span class="avatar" style="background:${avatarColor(A.author)}">${initials(A.author)}</span>
    <span><span class="a-name">${esc(A.author)}</span><br><span class="a-role">Reporter ${esc(A.channel)} · Editor: ${esc(A.editor)}</span></span>
    <span class="a-follow"><button class="btn-follow" id="followBtn">Ikuti</button></span>`;
  const FF = window.DEKIL_FOLLOW;
  const paintF = (b, on, yes, no) => { b.classList.toggle('on', on); b.textContent = on ? yes : no; b.setAttribute('aria-pressed', String(on)); };
  paintF($('followBtn'), FF.isOn('penulis', A.author), 'Mengikuti', 'Ikuti');
  $('followBtn').addEventListener('click', (e) => {
    const on = FF.toggle('penulis', A.author);
    paintF(e.currentTarget, on, 'Mengikuti', 'Ikuti');
    toast(on ? `Kamu mengikuti ${A.author}` : `Berhenti mengikuti ${A.author}`);
  });

  renderReactions();
  renderRelated();
  renderNext();
  renderSidebar();
}

/* ---------- REAKSI ---------- */
function renderReactions() {
  const key = 'clone_reaction_' + A.id;
  const chosen = localStorage.getItem(key);
  $('reactionRow').innerHTML = REACTIONS.map((r, i) => {
    const n = r.base + (chosen === String(i) ? 1 : 0);
    return `<button class="reaction ${chosen === String(i) ? 'active' : ''}" data-r="${i}"><span class="emo">${r.emo}</span>${r.label}<span class="n">${n}</span></button>`;
  }).join('');
}
$('reactionRow').addEventListener('click', (e) => {
  const b = e.target.closest('[data-r]'); if (!b) return;
  const key = 'clone_reaction_' + A.id, cur = localStorage.getItem(key);
  if (cur === b.dataset.r) localStorage.removeItem(key); else localStorage.setItem(key, b.dataset.r);
  renderReactions();
});

/* ---------- TERKAIT & NEXT ---------- */
let relatedQuery = '';
function relatedPool() { return ARTICLES.filter(a => a.id !== A.id); }
function renderRelated() {
  const pool = relatedPool().filter(a => a.title.toLowerCase().includes(relatedQuery.toLowerCase()));
  $('relatedList').innerHTML = pool.length ? pool.map(a => `
    <article class="related-item">
      <a href="${artUrl(a.id)}" class="thumb-link"><div class="thumb">${imgTag(a.seed, 200, 134, a.channel)}</div></a>
      <div><h4><a href="${artUrl(a.id)}">${esc(a.title)}</a></h4>${metaHtml(a.channel, a.ago)}</div>
    </article>`).join('') : `<p class="comment-empty">Tidak ada artikel terkait yang cocok.</p>`;
}
function renderNext() {
  const next = ARTICLES.find(a => a.id === (A.id % ARTICLES.length) + 1);
  $('nextArticle').innerHTML = `<div class="section-head"><h2>Baca Selanjutnya</h2></div>
    <a class="next-card" href="${artUrl(next.id)}">
      <div class="thumb">${imgTag(next.seed, 300, 192, next.channel)}</div>
      <div><span class="n-label">Selanjutnya</span><h3>${esc(next.title)}</h3>${metaHtml(next.channel, next.ago)}</div>
    </a>`;
}
function renderSidebar() {
  const pop = [...ARTICLES].sort((a, b) => a.ago - b.ago).slice(0, 5);
  $('popularList').innerHTML = pop.map((a, i) => `
    <div class="pop-item"><span class="rank">#${i+1}</span>
      <div><h4><a href="${artUrl(a.id)}">${esc(a.title)}</a></h4>${metaHtml(a.channel, a.ago)}</div></div>`).join('');
  $('commentedBox').innerHTML = [...ARTICLES].sort((a,b)=>(SEED_COMMENTS[b.id]?.length||0)-(SEED_COMMENTS[a.id]?.length||0)).slice(0,3).map(a => `
    <div class="comment-item"><div class="cnum"><b>${(SEED_COMMENTS[a.id]||[]).length * 37 + 12}</b><small>Komentar</small></div>
      <h4><a href="${artUrl(a.id)}">${esc(a.title)}</a></h4></div>`).join('');
  $('channelBox').innerHTML = `<div class="cb-head"><span class="cb-logo" style="color:${color}">${esc(A.channel)}</span></div>
    <p>Kanal ${esc(A.channel)} menyajikan berita terbaru dan mendalam seputar topiknya. Ikuti untuk mendapat notifikasi artikel baru.</p>
    <button class="btn-follow" id="followChannel">Ikuti Kanal</button>`;
  const paintF = (b, on, yes, no) => { b.classList.toggle('on', on); b.textContent = on ? yes : no; b.setAttribute('aria-pressed', String(on)); };
  paintF($('followChannel'), window.DEKIL_FOLLOW.isOn('kanal', A.channel), 'Mengikuti Kanal', 'Ikuti Kanal');
  $('followChannel').addEventListener('click', (e) => {
    const on = window.DEKIL_FOLLOW.toggle('kanal', A.channel);
    paintF(e.currentTarget, on, 'Mengikuti Kanal', 'Ikuti Kanal');
    toast(on ? `Kamu mengikuti ${A.channel}` : `Berhenti mengikuti ${A.channel}`);
  });
}

/* ---------- KOMENTAR ---------- */
const CKEY = 'clone_comments_v1';
function loadComments() {
  let all; try { all = JSON.parse(localStorage.getItem(CKEY)) || {}; } catch { all = {}; }
  if (!all[A.id]) {
    all[A.id] = (SEED_COMMENTS[A.id] || []).map((c, i) => ({
      id: `s${A.id}-${i}`, name: c.name, text: c.text, likes: c.likes, dislikes: c.dislikes,
      ts: Date.now() - c.ago * 60000, mine: false, replies: []
    }));
    localStorage.setItem(CKEY, JSON.stringify(all));
  }
  return all[A.id];
}
function saveComments(list) {
  let all; try { all = JSON.parse(localStorage.getItem(CKEY)) || {}; } catch { all = {}; }
  all[A.id] = list; localStorage.setItem(CKEY, JSON.stringify(all));
}
let comments = loadComments();
let votes; try { votes = JSON.parse(localStorage.getItem('clone_comment_votes')) || {}; } catch { votes = {}; }
let shownComments = 4, sortMode = 'new', openReply = null;

function sortedComments() {
  const arr = [...comments];
  if (sortMode === 'new') arr.sort((a, b) => b.ts - a.ts);
  else if (sortMode === 'old') arr.sort((a, b) => a.ts - b.ts);
  else arr.sort((a, b) => (b.likes - b.dislikes) - (a.likes - a.dislikes));
  return arr;
}
function renderComments() {
  const arr = sortedComments(), slice = arr.slice(0, shownComments);
  $('commentCount').textContent = comments.length;
  $('commentList').innerHTML = slice.length ? slice.map(c => commentHtml(c)).join('') : `<p class="comment-empty">Belum ada komentar. Jadilah yang pertama!</p>`;
  const btn = $('loadComments');
  if (shownComments >= arr.length) { btn.disabled = true; btn.textContent = arr.length ? 'Semua komentar telah dimuat' : 'Belum ada komentar'; }
  else { btn.disabled = false; btn.textContent = 'Muat komentar lainnya'; }
}
function commentHtml(c) {
  const v = votes[c.id];
  const replies = (c.replies || []).map(r => `
    <div class="reply"><span class="avatar" style="background:${avatarColor(r.name)}">${initials(r.name)}</span>
      <div><div class="comment-top"><span class="comment-name">${esc(r.name)}</span>${r.mine?'<span class="comment-badge">Kamu</span>':''}<span class="comment-time">${agoFromTs(r.ts)}</span></div>
      <p class="comment-text">${esc(r.text)}</p></div></div>`).join('');
  const replyForm = openReply === c.id ? `
    <form class="reply-form" data-reply="${c.id}"><input type="text" maxlength="300" placeholder="Tulis balasan…" required><button type="submit">Balas</button></form>` : '';
  return `<div class="comment" data-id="${c.id}">
    <span class="avatar" style="background:${avatarColor(c.name)}">${initials(c.name)}</span>
    <div class="comment-main">
      <div class="comment-top"><span class="comment-name">${esc(c.name)}</span>${c.mine?'<span class="comment-badge">Kamu</span>':''}<span class="comment-time">${agoFromTs(c.ts)}</span></div>
      <p class="comment-text">${esc(c.text)}</p>
      <div class="comment-actions">
        <button class="c-act ${v===1?'on-like':''}" data-like="${c.id}"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 10v11H3V10zM7 10l4-7a2 2 0 0 1 3 2l-1 5h6a2 2 0 0 1 2 2l-2 7a2 2 0 0 1-2 2H7"/></svg>${c.likes}</button>
        <button class="c-act ${v===-1?'on-dislike':''}" data-dislike="${c.id}"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" style="transform:rotate(180deg)"><path d="M7 10v11H3V10zM7 10l4-7a2 2 0 0 1 3 2l-1 5h6a2 2 0 0 1 2 2l-2 7a2 2 0 0 1-2 2H7"/></svg>${c.dislikes}</button>
        <button class="c-act" data-reply-open="${c.id}">Balas${(c.replies||[]).length?` (${c.replies.length})`:''}</button>
        ${c.mine?`<button class="c-act del" data-del="${c.id}">Hapus</button>`:''}
      </div>
      ${replies?`<div class="comment-replies">${replies}</div>`:''}
      ${replyForm}
    </div></div>`;
}
function persistVotes() { localStorage.setItem('clone_comment_votes', JSON.stringify(votes)); }

$('commentList').addEventListener('click', (e) => {
  const like = e.target.closest('[data-like]'), dis = e.target.closest('[data-dislike]'),
        ro = e.target.closest('[data-reply-open]'), del = e.target.closest('[data-del]');
  if (like) {
    const c = comments.find(x => x.id === like.dataset.like); const prev = votes[c.id];
    if (prev === 1) { c.likes--; delete votes[c.id]; } else { if (prev === -1) c.dislikes--; c.likes++; votes[c.id] = 1; }
    saveComments(comments); persistVotes(); renderComments();
  } else if (dis) {
    const c = comments.find(x => x.id === dis.dataset.dislike); const prev = votes[c.id];
    if (prev === -1) { c.dislikes--; delete votes[c.id]; } else { if (prev === 1) c.likes--; c.dislikes++; votes[c.id] = -1; }
    saveComments(comments); persistVotes(); renderComments();
  } else if (ro) {
    openReply = openReply === ro.dataset.replyOpen ? null : ro.dataset.replyOpen; renderComments();
    const inp = document.querySelector(`[data-reply="${openReply}"] input`); if (inp) inp.focus();
  } else if (del) {
    const idx = comments.findIndex(x => x.id === del.dataset.del);
    const removed = comments[idx]; comments.splice(idx, 1); saveComments(comments); renderComments();
    toast('Komentar dihapus.', 'Urungkan', () => { comments.splice(idx, 0, removed); saveComments(comments); renderComments(); });
  }
});
$('commentList').addEventListener('submit', (e) => {
  const f = e.target.closest('[data-reply]'); if (!f) return;
  e.preventDefault();
  const input = f.querySelector('input'), text = input.value.trim(); if (!text) return;
  const c = comments.find(x => x.id === f.dataset.reply);
  const name = ($('commentName').value.trim() || 'Kamu');
  c.replies = c.replies || [];
  c.replies.push({ id: 'r' + Date.now(), name, text, ts: Date.now(), mine: true });
  saveComments(comments); openReply = null; renderComments(); toast('Balasan terkirim (demo).');
});

$('commentInput').addEventListener('input', () => {
  const n = $('commentInput').value.length;
  const cc = $('charCount'); cc.textContent = `${n}/500`; cc.classList.toggle('warn', n > 440);
  $('commentSubmit').disabled = n === 0;
});
$('commentForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const text = $('commentInput').value.trim(); if (!text) return;
  const name = $('commentName').value.trim() || 'Kamu';
  localStorage.setItem('clone_comment_name', name);
  comments.unshift({ id: 'me-' + Date.now(), name, text, likes: 0, dislikes: 0, ts: Date.now(), mine: true, replies: [] });
  saveComments(comments);
  $('commentInput').value = ''; $('charCount').textContent = '0/500'; $('commentSubmit').disabled = true;
  shownComments = Math.max(shownComments, 4); sortMode = 'new'; $('commentSort').value = 'new';
  renderComments(); toast('Komentar kamu terkirim (demo).');
  $('commentList').scrollIntoView({ behavior: 'smooth', block: 'start' });
});
$('commentSort').addEventListener('change', (e) => { sortMode = e.target.value; renderComments(); });
$('loadComments').addEventListener('click', () => { shownComments += 4; renderComments(); });

/* ---------- UKURAN TEKS ---------- */
const SIZES = [15, 16, 17, 18, 19, 20, 22];
let sizeIdx = Math.max(0, SIZES.indexOf(parseInt(localStorage.getItem('clone_reader_size')) || 18));
function applySize() {
  document.documentElement.style.setProperty('--reader-size', SIZES[sizeIdx] + 'px');
  localStorage.setItem('clone_reader_size', SIZES[sizeIdx]);
  $('fontReset').classList.toggle('active', sizeIdx === 3);
}
$('fontDown').addEventListener('click', () => { sizeIdx = Math.max(0, sizeIdx - 1); applySize(); });
$('fontUp').addEventListener('click', () => { sizeIdx = Math.min(SIZES.length - 1, sizeIdx + 1); applySize(); });
$('fontReset').addEventListener('click', () => { sizeIdx = 3; applySize(); });

/* ---------- SHARE ---------- */
function share(kind) {
  const url = location.href, title = A.title, u = encodeURIComponent(url), t = encodeURIComponent(title);
  const map = {
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
    x: `https://twitter.com/intent/tweet?url=${u}&text=${t}`,
    whatsapp: `https://wa.me/?text=${t}%20${u}`,
    telegram: `https://t.me/share/url?url=${u}&text=${t}`
  };
  if (kind === 'copy') {
    const done = () => toast('Tautan artikel disalin.');
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(done).catch(() => fallbackCopy(url, done));
    else fallbackCopy(url, done);
    return;
  }
  window.open(map[kind], '_blank', 'noopener,width=640,height=560');
}
function fallbackCopy(text, done) {
  const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch { toast('Gagal menyalin tautan.'); }
  document.body.removeChild(ta);
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-share]'); if (b) share(b.dataset.share);
});

/* ---------- CHROME (nav, drawer, search, theme, modal, scroll) ---------- */
function renderNav() {
  $('navList').innerHTML = NAV_CHANNELS.map(c => `<a href="./" class="nav-link" style="--ch:${CH[c]}">${c}</a>`).join('') + `<a href="./" class="nav-link" style="--ch:#21409A">Indeks</a>`;
  $('drawerChannels').innerHTML = NAV_CHANNELS.map(c => `<a href="./" style="color:${CH[c]}">${c}</a>`).join('');
  $('drawerRegions').innerHTML = REGIONS.map(c => `<a href="#" data-demo>${c}</a>`).join('');
}
function tickClock() {
  $('dateNow').textContent = new Intl.DateTimeFormat('id-ID', { timeZone:'Asia/Jakarta', weekday:'long', day:'numeric', month:'long', year:'numeric' }).format(new Date());
  $('clockNow').textContent = new Intl.DateTimeFormat('id-ID', { timeZone:'Asia/Jakarta', hour:'2-digit', minute:'2-digit', second:'2-digit' }).format(new Date()).replace(/\./g, ':') + ' WIB';
}
function applyTheme(t) { document.documentElement.setAttribute('data-theme', t); }
applyTheme(localStorage.getItem('clone_theme') || 'light');
$('themeBtn').addEventListener('click', () => {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  applyTheme(next); localStorage.setItem('clone_theme', next);
});
const openDrawer = () => { $('drawer').classList.add('open'); $('overlay').classList.add('show'); document.body.style.overflow = 'hidden'; };
const closeDrawer = () => { $('drawer').classList.remove('open'); $('overlay').classList.remove('show'); document.body.style.overflow = ''; };
$('burgerBtn').addEventListener('click', openDrawer);
$('drawerClose').addEventListener('click', closeDrawer);
$('overlay').addEventListener('click', closeDrawer);

/* Search (memfilter Berita Terkait di halaman ini) */
const smallInput = $('searchInput'), bigInput = $('searchInputBig'), dropdown = $('searchDropdown');
function getRecent() { try { return JSON.parse(localStorage.getItem('clone_recent')) || []; } catch { return []; } }
function saveRecent(q) { if (!q) return; let r = getRecent().filter(x => x.toLowerCase() !== q.toLowerCase()); r.unshift(q); localStorage.setItem('clone_recent', JSON.stringify(r.slice(0,5))); renderRecent(); }
function renderRecent() {
  const r = getRecent();
  $('recentList').innerHTML = r.length ? r.map(q => `<li><span class="fb-row" data-q="${esc(q)}">${esc(q)}</span></li>`).join('') : `<li class="fb-empty">Belum ada riwayat pencarian.</li>`;
}
function renderSearchLists() {
  $('trendList').innerHTML = TRENDS.map((t,i) => `<li><a href="#" data-q="${t}"><span class="tr-num">#${i+1}</span> ${t}</a></li>`).join('');
  renderRecent();
}
function openSearch() { dropdown.classList.add('open'); bigInput.value = smallInput.value; setTimeout(() => bigInput.focus(), 60); }
function closeSearch() { dropdown.classList.remove('open'); }
function setQuery(q) { relatedQuery = q; smallInput.value = q; bigInput.value = q; renderRelated(); }
function submitSearch() { const q = bigInput.value.trim() || smallInput.value.trim(); setQuery(q); saveRecent(q); closeSearch(); $('relatedList').scrollIntoView({ behavior:'smooth', block:'start' }); }
smallInput.addEventListener('focus', openSearch);
smallInput.addEventListener('click', openSearch);
$('searchBtn').addEventListener('click', (e) => { e.preventDefault(); dropdown.classList.contains('open') ? submitSearch() : openSearch(); });
$('searchBtnBig').addEventListener('click', (e) => { e.preventDefault(); submitSearch(); });
$('searchCancel').addEventListener('click', closeSearch);
bigInput.addEventListener('input', () => { relatedQuery = bigInput.value.trim(); smallInput.value = bigInput.value; renderRelated(); });
bigInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); submitSearch(); } });
smallInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); submitSearch(); } });
$('trendList').addEventListener('click', (e) => { const a = e.target.closest('[data-q]'); if (!a) return; e.preventDefault(); setQuery(a.dataset.q); saveRecent(a.dataset.q); closeSearch(); $('relatedList').scrollIntoView({ behavior:'smooth' }); });
$('recentList').addEventListener('click', (e) => { const row = e.target.closest('[data-q]'); if (!row) return; setQuery(row.dataset.q); closeSearch(); $('relatedList').scrollIntoView({ behavior:'smooth' }); });
$('clearRecent').addEventListener('click', () => { localStorage.removeItem('clone_recent'); renderRecent(); });
document.addEventListener('click', (e) => { if (dropdown.classList.contains('open') && !e.target.closest('#fbSearch')) closeSearch(); });

/* Modal */
const openModal = () => { $('loginModal').classList.add('open'); document.body.style.overflow = 'hidden'; };
const closeModal = () => { $('loginModal').classList.remove('open'); document.body.style.overflow = ''; };
$('loginBtn').addEventListener('click', openModal);
$('registerBtn').addEventListener('click', (e) => { e.preventDefault(); openModal(); });
$('modalClose').addEventListener('click', closeModal);
$('loginModal').addEventListener('click', (e) => { if (e.target === $('loginModal')) closeModal(); });
$('loginForm').addEventListener('submit', (e) => { e.preventDefault(); closeModal(); toast('Ini demo — login tidak terhubung ke server.'); });
$('googleBtn').addEventListener('click', () => { closeModal(); toast('Ini demo — login Google tidak aktif.'); });

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { closeDrawer(); closeSearch(); closeModal(); }
  if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); }
});
document.addEventListener('click', (e) => { const a = e.target.closest('[data-demo]'); if (a) { e.preventDefault(); toast('Demo: halaman tujuan tidak dibuat.'); } });

/* Scroll: progress, logo nav, back-top */
const siteHeader = $('siteHeader'), mainNav = $('mainNav'), navLogo = $('navLogo');
function onScroll() {
  const y = window.scrollY;
  const body = $('articleBody');
  const start = body.offsetTop - 140, end = body.offsetTop + body.offsetHeight - window.innerHeight + 200;
  const pct = Math.min(100, Math.max(0, ((y - start) / Math.max(1, end - start)) * 100));
  $('readProgressBar').style.width = pct + '%';
  const showLogo = siteHeader.getBoundingClientRect().bottom <= 46;
  mainNav.classList.toggle('show-logo', showLogo);
  mainNav.classList.toggle('scrolled', y > 140);
  navLogo.setAttribute('aria-hidden', showLogo ? 'false' : 'true');
  navLogo.tabIndex = showLogo ? 0 : -1;
  $('backTop').classList.toggle('show', y > 600);
}
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll);
$('backTop').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
$('navPrev').addEventListener('click', () => $('navList').scrollBy({ left: -300, behavior: 'smooth' }));
$('navNext').addEventListener('click', () => $('navList').scrollBy({ left: 300, behavior: 'smooth' }));
$('loadComments').addEventListener('click', () => {});
$('yearNow').textContent = new Date().getFullYear();

/* ---------- INIT ---------- */
$('commentName').value = localStorage.getItem('clone_comment_name') || '';
$('meAvatar').textContent = initials($('commentName').value || 'Kamu');
$('commentName').addEventListener('input', () => { $('meAvatar').textContent = initials($('commentName').value || 'Kamu'); });
$('commentSubmit').disabled = true;
renderNav();
renderArticle();
renderSearchLists();
applySize();
renderComments();
tickClock();
setInterval(tickClock, 1000);
onScroll();

/* ---------- SEO / metadata per artikel ---------- */
(function seo() {
  const D = window.DEKIL, full = ARTICLES.includes(A);
  const canon = D.SITE + '/artikel/?s=' + A.slug + (full ? '' : '&judul=' + encodeURIComponent(A.title));
  const img = `https://picsum.photos/seed/dtk${A.seed}/1200/630`;
  const desc = String(A.lead).slice(0, 160);
  const set = (k, v, attr = 'name') => {
    let m = document.head.querySelector(`meta[${attr}="${k}"]`);
    if (!m) { m = document.createElement('meta'); m.setAttribute(attr, k); document.head.appendChild(m); }
    m.setAttribute('content', v);
  };
  set('description', desc);
  set('og:title', A.title, 'property'); set('og:description', desc, 'property'); set('og:type', 'article', 'property');
  set('og:url', canon, 'property'); set('og:image', img, 'property'); set('og:site_name', 'dekil.io', 'property');
  set('og:locale', 'id_ID', 'property'); set('twitter:card', 'summary_large_image');
  if (!full) set('robots', 'noindex, follow'); /* halaman contoh tidak perlu diindeks */
  let l = document.head.querySelector('link[rel="canonical"]');
  if (!l) { l = document.createElement('link'); l.rel = 'canonical'; document.head.appendChild(l); }
  l.href = canon;
  if (full) {
    const when = new Date(Date.now() - A.ago * 60000).toISOString();
    const j = document.createElement('script'); j.type = 'application/ld+json';
    j.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'NewsArticle', headline: A.title, description: desc,
      image: [img], datePublished: when, dateModified: when, articleSection: A.channel, mainEntityOfPage: canon,
      author: { '@type': 'Person', name: A.author }, publisher: { '@type': 'Organization', name: 'dekil.io' } });
    document.head.appendChild(j);
  }
})();
