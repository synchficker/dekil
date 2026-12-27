/* ============================================================
   Halaman statis: redaksi, pedoman, kontak, karir, iklan, dll.
   ============================================================ */
(function () {
  'use strict';
  const X = window.DTKX, $ = X.$;
  const DOCS = {
    redaksi: {
      title: 'Redaksi', lead: 'Susunan dan prinsip kerja tim yang menyusun seluruh konten pada situs demo ini.',
      form: false,
      body: `<h2>Tentang Situs Ini</h2><p>Situs ini adalah <b>clone tampilan untuk pembelajaran</b> yang dibangun dengan HTML, CSS, dan JavaScript murni. Seluruh judul berita, angka, komentar, dan gambar bersifat dummy dan tidak menggambarkan peristiwa nyata.</p>
      <div class="callout">Tidak ada hubungan, kerja sama, atau afiliasi apa pun dengan dekil.io maupun jaringan dekilnetwork.</div>
      <h2>Prinsip Penyusunan</h2><ul><li>Setiap konten ditulis orisinal untuk keperluan demonstrasi antarmuka.</li><li>Tidak menyalin artikel, judul, maupun aset gambar dari situs berita mana pun.</li><li>Gambar menggunakan layanan placeholder dan diganti otomatis bila gagal dimuat.</li><li>Data interaksi disimpan di perangkat pengunjung melalui localStorage.</li></ul>
      <h2>Struktur Tim (Ilustrasi)</h2><ul><li><b>Pemimpin Redaksi</b> — menetapkan arah dan standar isi.</li><li><b>Redaktur Kanal</b> — mengkurasi topik per kanal.</li><li><b>Reporter</b> — menulis liputan dan verifikasi lapangan.</li><li><b>Tim Visual</b> — menyiapkan foto, video, dan grafis.</li><li><b>Tim Produk</b> — merancang pengalaman membaca dan interaksi.</li></ul>
      <h2>Koreksi dan Klarifikasi</h2><p>Bila menemukan kekeliruan pada konten demo, sampaikan melalui halaman Kontak. Setiap laporan dicatat dan ditindaklanjuti pada pembaruan berikutnya.</p>`
    },
    pedoman: {
      title: 'Pedoman Media Siber', lead: 'Rambu-rambu penyajian konten siber yang menjadi acuan situs demo ini.',
      form: false,
      body: `<h2>Verifikasi dan Keberimbangan</h2><p>Informasi disajikan setelah melalui pemeriksaan sumber. Bila sebuah keterangan belum dapat dipastikan, statusnya dinyatakan terbuka dan tidak disajikan sebagai kesimpulan.</p>
      <h2>Hak Jawab dan Hak Koreksi</h2><p>Pihak yang dirugikan oleh suatu pemberitaan berhak mengajukan hak jawab. Koreksi dimuat pada bagian yang sama dengan kesalahan, disertai penjelasan perubahan.</p>
      <ol><li>Pengaduan diterima melalui formulir Kontak.</li><li>Redaksi menelaah bukti dan konteks pemberitaan.</li><li>Hasil penelaahan disampaikan kepada pengadu.</li><li>Bila terbukti keliru, koreksi dimuat dan diberi penanda.</li></ol>
      <h2>Privasi dan Perlindungan</h2><ul><li>Identitas korban kejahatan tertentu tidak ditampilkan.</li><li>Data pribadi narasumber tidak disebarluaskan tanpa persetujuan.</li><li>Anak di bawah umur mendapat perlindungan identitas lebih ketat.</li></ul>
      <h2>Konten Buatan Pengguna</h2><p>Komentar pembaca dimoderasi. Ujaran kebencian, fitnah, spam, dan tautan berbahaya dihapus tanpa mengurangi kritik yang membangun.</p>
      <div class="callout">Pada situs demo ini, komentar hanya tersimpan di perangkatmu dan tidak dikirim ke pihak mana pun.</div>`
    },
    kontak: {
      title: 'Kontak', lead: 'Sampaikan pertanyaan, koreksi, atau masukan melalui formulir di bawah ini.',
      form: true, formTitle: 'Kirim Pesan ke Redaksi',
      body: `<h2>Saluran Komunikasi</h2><p>Kami membaca setiap pesan yang masuk. Untuk laporan yang menyangkut koreksi pemberitaan, sertakan tautan artikel dan bagian yang perlu diperbaiki agar penelaahan lebih cepat.</p>
      <ul><li><b>Umum &amp; masukan</b> — gunakan formulir di bawah.</li><li><b>Koreksi berita</b> — pilih perihal “Koreksi berita”.</li><li><b>Kerja sama</b> — pilih perihal “Kerja sama iklan”.</li><li><b>Aduan teknis</b> — sertakan peramban dan langkah reproduksi.</li></ul>
      <h2>Waktu Respons</h2><p>Pesan demo tidak dikirim ke server. Pada situs sungguhan, waktu respons wajar adalah 2–5 hari kerja tergantung kompleksitas laporan.</p>`
    },
    kotakpos: {
      title: 'Kotak Pos', lead: 'Kirim tulisan, opini, atau surat pembaca untuk dipertimbangkan tayang.',
      form: true, formTitle: 'Kirim Tulisan',
      body: `<h2>Ketentuan Tulisan</h2><ul><li>Panjang 600–900 kata, berbahasa Indonesia yang baik.</li><li>Orisinal, belum pernah tayang di media lain.</li><li>Sertakan sumber bila mengutip data atau pernyataan.</li><li>Lampirkan nama, kota, dan kontak yang bisa dihubungi.</li></ul>
      <h2>Proses Seleksi</h2><p>Redaksi menelaah relevansi topik, kejelasan argumen, dan kelengkapan sumber. Tulisan yang lolos akan disunting untuk keterbacaan tanpa mengubah gagasan penulis.</p>
      <div class="callout">Formulir ini adalah demo. Tulisan tidak benar-benar dikirim atau disimpan di server.</div>`
    },
    karir: {
      title: 'Karir', lead: 'Posisi yang biasanya ada di tim produk dan redaksi situs berita digital.',
      form: true, formTitle: 'Kirim Lamaran',
      body: `<h2>Posisi Terbuka (Ilustrasi)</h2><ul><li><b>Frontend Engineer</b> — membangun antarmuka baca yang cepat dan aksesibel.</li><li><b>Product Designer</b> — merancang alur kanal, pencarian, dan halaman artikel.</li><li><b>Data Journalist</b> — mengolah data menjadi cerita dan grafis.</li><li><b>Video Producer</b> — memproduksi klip ringkas berdurasi pendek.</li><li><b>Community Moderator</b> — menjaga kualitas percakapan pembaca.</li></ul>
      <h2>Yang Kami Nilai</h2><ol><li>Kejelasan berpikir dan ketelitian pada detail.</li><li>Kepedulian pada pengalaman pembaca di perangkat sederhana.</li><li>Kemampuan bekerja lintas peran dengan komunikasi yang rapi.</li></ol>
      <h2>Cara Melamar</h2><p>Gunakan formulir di bawah dengan perihal “Lamaran kerja”, sertakan tautan portofolio dan ringkasan pengalaman.</p>`
    },
    iklan: {
      title: 'Info Iklan', lead: 'Format penempatan iklan yang tersedia pada situs demo beserta spesifikasinya.',
      form: true, formTitle: 'Ajukan Kerja Sama',
      body: `<h2>Format Penempatan</h2><ul><li><b>Billboard</b> — 970×250, area atas beranda.</li><li><b>Medium Rectangle</b> — 300×250, sidebar kanal dan artikel.</li><li><b>Half Page</b> — 300×600, sidebar lengket mengikuti gulir.</li><li><b>In-article</b> — sisipan di antara paragraf, lebar penuh kolom baca.</li><li><b>Native Recommendation</b> — kartu menyatu dengan daftar rekomendasi.</li></ul>
      <h2>Prinsip Penempatan</h2><p>Iklan selalu diberi penanda yang jelas dan tidak menyerupai judul berita.Slot tidak menutupi tombol navigasi, tidak memaksa klik, dan tidak menggeser tata letak setelah konten tampil.</p>
      <div class="callout">Seluruh slot pada situs ini berupa kotak placeholder bertuliskan ADVERTISEMENT — tidak ada iklan nyata yang dimuat.</div>`
    },
    privacy: {
      title: 'Privacy Policy', lead: 'Data apa yang disimpan situs demo ini dan di mana data itu berada.',
      form: false,
      body: `<h2>Data yang Disimpan</h2><p>Situs ini tidak memiliki server. Semua interaksi disimpan secara lokal di peramban pengunjung menggunakan <b>localStorage</b>, meliputi:</p>
      <ul><li>Preferensi tema terang/gelap dan ukuran teks baca.</li><li>Riwayat dan pencarian tersimpan.</li><li>Komentar, balasan, serta reaksi yang kamu buat.</li><li>Klip video tersimpan dan riwayat tonton.</li><li>Akun demo (nama, email, kata sandi) bila kamu mendaftar.</li><li>Kanal, topik, dan penulis yang kamu ikuti.</li></ul>
      <h2>Yang Tidak Kami Lakukan</h2><ul><li>Tidak mengirim data ke server mana pun.</li><li>Tidak memasang pelacak, analitik, atau iklan pihak ketiga.</li><li>Tidak membagikan data kepada pihak lain.</li></ul>
      <h2>Menghapus Data</h2><p>K Keluar dari akun pada halaman Akun MPC, atau hapus data situs melalui pengaturan peramban untuk menghapus seluruh jejak demo sekaligus.</p>
      <h2>Aset Eksternal</h2><p>Gambar placeholder dan font dimuat dari layanan publik. Permintaan tersebut tunduk pada kebijakan penyedia layanan terkait.</p>`
    },
    disclaimer: {
      title: 'Disclaimer', lead: 'Batasan penggunaan dan status konten pada situs pembelajaran ini.',
      form: false,
      body: `<h2>Status Konten</h2><p>Seluruh judul, ringkasan, angka pembaca, jumlah komentar, nama penulis, dan gambar pada situs ini adalah <b>fiktif</b> dan dibuat semata-mata untuk mendemonstrasikan antarmuka. Tidak ada peristiwa nyata yang dilaporkan.</p>
      <h2>Tidak Berafiliasi</h2><p>Situs ini tidak berafiliasi, tidak disponsori, dan tidak didukung oleh dekil.io, dekilnetwork, CNN Indonesia, CNBC Indonesia, maupun entitas terkait lainnya. Nama kanal digunakan sebagai rujukan struktur navigasi untuk keperluan belajar.</p>
      <h2>Batasan Tanggung Jawab</h2><ul><li>Konten tidak boleh dijadikan rujukan faktual atau dasar pengambilan keputusan.</li><li>Pemutar video adalah simulasi di atas gambar diam, bukan pemutaran berkas video sungguhan.</li><li>Angka pada papan peringkat dihasilkan secara deterministik untuk demonstrasi.</li></ul>
      <h2>Penggunaan yang Dianjurkan</h2><p>Gunakan sebagai bahan belajar struktur front-end, pola interaksi, dan tata kelola state. Untuk publikasi, ganti seluruh konten dengan materi berlisensi milikmu sendiri.</p>`
    }
  };

  const key = new URLSearchParams(location.search).get('p');
  const doc = DOCS[key] || DOCS.redaksi;
  const id = DOCS[key] ? key : 'redaksi';

  $('docCrumb').textContent = doc.title;
  $('docHead').textContent = doc.title;
  $('docLead').textContent = doc.lead;
  $('docBody').innerHTML = doc.body;
  document.title = doc.title + ' — dekil.io';
  $('docNav').innerHTML = Object.keys(DOCS).map((k) => '<a href="halaman.html?p=' + k + '" class="' + (k === id ? 'on' : '') + '">' + DOCS[k].title + '</a>').join('');

  if (doc.form) {
    $('docForm').hidden = false;
    $('docFormTitle').textContent = doc.formTitle;
    const isMail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    $('docForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const n = $('cName').value.trim(), m = $('cMail').value.trim(), msg = $('cMsg').value.trim();
      if (n.length < 3) { $('cErr').textContent = 'Nama minimal 3 karakter.'; return; }
      if (!isMail(m)) { $('cErr').textContent = 'Format email belum benar.'; return; }
      if (msg.length < 20) { $('cErr').textContent = 'Pesan minimal 20 karakter agar mudah ditindaklanjuti.'; return; }
      $('cErr').textContent = '';
      const box = $('cOk');
      box.hidden = false;
      box.textContent = '✓ Pesan tercatat (demo). Tidak ada data yang dikirim ke server. Terima kasih, ' + n + '!';
      $('cMsg').value = '';
      X.toast('Pesan demo terkirim.');
    });
  }
})();