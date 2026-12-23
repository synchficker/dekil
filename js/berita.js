/* ===== Sumber data berita (satu tempat) =====
   Tambah / ubah berita lengkap HANYA di daftar ARTICLES di bawah.
   Setelah mengubah, jalankan:  node build.mjs   (memperbarui sitemap.xml, feed.xml, robots.txt) */
(function () {
  'use strict';
  const SITE = 'https://dekil.io';
  const slug = (t) => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ').trim().split(' ').slice(0, 9).join('-');

  const ARTICLES = [
  {
    id:1, channel:'dekilNews', author:'Rangga Prasetya', editor:'Siti Nurhaliza', ago:38, read:4, seed:900,
    title:'Libur Nataru di Depan Mata: Panduan Lengkap Perjalanan Aman dan Titik Antisipasi Kemacetan',
    lead:'Puncak arus libur akhir tahun diprediksi jatuh pada 24 Desember. Sejumlah titik penyempitan jalan dan simpul transportasi menjadi perhatian utama pengelola kawasan.',
    caption:'SuasanaTerminal keberangkatan pada pagi hari menjelang libur panjang akhir tahun. (Ilustrasi)',
    credit:'Foto: dok. demo / Picsum',
    tags:['libur nataru','rekayasa lalu lintas','transportasi','cuaca ekstrem'],
    body:[
      {t:'p', v:'Menjelang pergantian tahun, mobilitas masyarakat diperkirakan meningkat tajam sejak akhir pekan terakhir Desember. Pengelola terminal dan stasiun menyiapkan skema penambahan perjalanan serta pengaturan alur penumpang agar penumpukan dapat diurai sebelum terjadi.'},
      {t:'p', v:'Petugas di lapangan menyebut titik penyempitan jalan di beberapa ruas utama menjadi fokus pengawasan. Rekayasa lalu lintas bersifat situasional akan diterapkan menyesuaikan kepadatan, dengan prioritas pada jalur menuju kawasan wisata dan pusat perbelanjaan.'},
      {t:'h2', v:'Titik-titik yang Perlu Diwaspadai'},
      {t:'p', v:'Simpul keluar-masuk kota, jembatan timbang yang beralih fungsi menjadi tempat istirahat, serta persimpangan menuju jalur tol menjadi lokasi yang rawan padat. Pengendara diimbau menyiapkan rute alternatif dan memantau informasi kepadatan secara berkala.'},
      {t:'baca', id:5},
      {t:'quote', v:'Kunci perjalanan aman saat libur panjang bukan pada kecepatan, melainkan pada persiapan: kondisi kendaraan, waktu berangkat, dan kesediaan menyesuaikan rute.', cite:'Pengamat transportasi (pernyataan ilustratif untuk demo)'},
      {t:'p', v:'Selain faktor kepadatan, cuaca menjadi variabel yang tidak bisa diabaikan. Hujan dengan intensitas sedang hingga lebat berpotensi menurunkan jarak pandang dan membuat permukaan jalan licin, terutama pada ruas yang melintasi perbukitan dan area terbuka.'},
      {t:'h2', v:'Checklist Sebelum Berangkat'},
      {t:'p', v:'Periksa tekanan ban, rem, lampu, dan cairan pendingin mesin. Pastikan dokumen kendaraan serta identitas dibawa, dan siapkan perbekalan ringan termasuk air minum. Untuk perjalanan malam, jadwalkan istirahat berkala setiap dua hingga tiga jam.'},
      {t:'img', seed:910, cap:'Ilustrasi pemeriksaan kendaraan sebelum perjalanan jauh. (Foto demo)'},
      {t:'p', v:'Bagi yang menggunakan transportasi umum, datang lebih awal dari jadwal keberangkatan memberi ruang bila terjadi antrean pemeriksaan. Simpan tiket dalam bentuk digital yang mudah diakses dan catat nomor layanan pengaduan operator.'},
      {t:'p', v:'Akhirnya, perjalanan yang nyaman adalah perjalanan yang memberi ruang bagi sesama pengguna jalan. Menahan diri dari bermanuver agresif dan memberi jarak aman jauh lebih berharga daripada mengejar waktu tiba beberapa menit lebih cepat.'}
    ]
  },
  {
    id:2, channel:'dekilFinance', author:'Dewi Anggraini', editor:'Budi Santoso', ago:74, read:3, seed:901,
    title:'Harga Emas Kembali Menguat, Analis Soroti Sentimen Global dan Arah Rupiah',
    lead:'Logam mulia kembali menjadi incaran investor di tengah ketidakpastian pasar. Pelemahan nilai tukar turut menambah daya tarik emas sebagai aset lindung nilai.',
    caption:'Ilustrasi emas batangan dan perhiasan di gerai penjualan logam mulia. (Foto demo)',
    credit:'Foto: dok. demo / Picsum',
    tags:['harga emas','investasi','rupiah','pasar modal'],
    body:[
      {t:'p', v:'Harga emas doméstik bergerak menguat mengikuti tren global. Pelaku pasar menyebut kombinasi ekspektasi suku bunga dan permintaan aset aman sebagai pendorong utama kenaikan dalam beberapa hari terakhir.'},
      {t:'p', v:'Di dalam negeri, pergerakan nilai tukar rupiah terhadap dolar ikut memengaruhi harga emas yang dijual dalam rupiah. Ketika rupiah melemah, harga emas cenderung terangkat meski harga global relatif stabil.'},
      {t:'h2', v:'Emas sebagai Lindung Nilai'},
      {t:'p', v:'Emas kerap diposisikan sebagai pelindung nilai kekayaan saat inflasi atau ketidakpastian meningkat. Namun perencana keuangan mengingatkan bahwa porsi emas dalam portofolio sebaiknya disesuaikan dengan tujuan dan jangka waktu investasi.'},
      {t:'baca', id:4},
      {t:'quote', v:'Emas itu seperti sabuk pengaman: bukan untuk membuat mobil melaju kencang, tetapi untuk menjaga saat jalan berguncang.', cite:'Perencana keuangan (ilustrasi demo)'},
      {t:'p', v:'Bagi pembeli pemula, penting membedakan emas perhiasan dan emas batangan. Perhiasan mengandung biaya pembuatan yang tidak kembali saat dijual, sehingga kurang ideal untuk tujuan investasi murni.'},
      {t:'p', v:'Sebelum membeli, bandingkan harga beli dan harga buyback pada hari yang sama. Selisih keduanya memberi gambaran realistis tentang biaya keluar-masuk investasi emas fisik.'},
      {t:'p', v:'Analis menyarankan pembelian bertahap daripada sekaligus, agar harga rata-rata tidak terkonsentrasi pada satu titik puncak. Strategi ini membantu meredam dampak fluktuasi jangka pendek.'}
    ]
  },
  {
    id:3, channel:'dekilInet', author:'Fajar Nugroho', editor:'Rina Marlina', ago:120, read:5, seed:902,
    title:'Review Tablet Rp 3 Jutaan: Layar 120 Hz, Baterai Awet Seharian, Cocok untuk Pelajar?',
    lead:'Tablet kelas menengah kini menawarkan fitur yang dulu hanya ada di perangkat mahal. Kami mengujinya untuk belajar, menonton, dan pekerjaan ringan selama sepekan.',
    caption:'Tablet kelas menengah diuji untuk kebutuhan belajar dan hiburan ringan. (Foto demo)',
    credit:'Foto: dok. demo / Picsum',
    tags:['review gadget','tablet','gadget pelajar','teknologi'],
    body:[
      {t:'p', v:'Segmen tablet Rp 3 jutaan semakin ramai. Produsen berlomba menyematkan layar dengan laju penyegaran tinggi, baterai besar, dan bodi tipis yang nyaman digenggam dalam waktu lama.'},
      {t:'h2', v:'Layar dan Performa'},
      {t:'p', v:'Layar 120 Hz membuat gulir terasa halus, terutama saat membaca dan menelusuri media sosial. Untuk tugas mengetik dokumen, membuka banyak tab, dan menonton video, performanya terasa lebih dari cukup.'},
      {t:'p', v:'Permainan ringan berjalan lancar, namun gim berat dengan grafis tinggi perlu pengaturan menengah agar suhu tetap terkendali. Ini wajar untuk kelas harga yang ditempati.'},
      {t:'baca', id:6},
      {t:'quote', v:'Di kelas harga ini, yang dicari bukan angka benchmark tertinggi, melainkan pengalaman pakai yang konsisten dari pagi sampai malam.', cite:'Catatan pengujian demo'},
      {t:'h2', v:'Baterai dan Produktivitas'},
      {t:'p', v:'Dalam pemakaian campuran, baterai bertahan seharian dengan sisa yang cukup untuk sesi malam. Pengisian daya memang bukan yang tercepat, tetapi cukup untuk diisi saat istirahat.'},
      {t:'img', seed:920, cap:'Mode multitasking dengan dua aplikasi berdampingan. (Foto demo)'},
      {t:'p', v:'Dukungan pena aktif menjadi nilai tambah bagi pelajar yang gemar mencatat rumus atau membuat sketsa. Namun pena biasanya dijual terpisah, sehingga perlu diperhitungkan dalam anggaran.'},
      {t:'p', v:'Kesimpulannya, tablet ini cocok untuk pelajar dan pekerja mobile yang mengutamakan layar luas, baterai awet, dan harga bersahabat. Bagi pengguna yang mengejar performa gim maksimal, kelas harga di atasnya tetap lebih masuk akal.'}
    ]
  },
  {
    id:4, channel:'dekilFood', author:'Laras Wulandari', editor:'Agus Firmansyah', ago:180, read:4, seed:903,
    title:'Resep Nastar Lumer Anti Retak, Cocok untuk Pemula yang Baru Belajar Bikin Kue Kering',
    lead:'Kunci nastar yang mulus ada pada adonan yang tidak overmix dan suhu oven yang stabil. Ikuti takaran dan langkah berikut agar hasil pertama sudah layak dipamerkan.',
    caption:'Nastar lumer dengan permukaan mulus dan isian selai nanas homemade. (Foto demo)',
    credit:'Foto: dok. demo / Picsum',
    tags:['resep kue kering','nastar','resep pemula','masakan rumahan'],
    body:[
      {t:'p', v:'Nastar sering menjadi kue pertama yang dicoba pemula karena bentuknya sederhana dan rasanya akrab. Tantangannya biasanya dua: permukaan retak dan isian yang bocor saat dipanggang.'},
      {t:'h2', v:'Bahan dan Takaran'},
      {t:'p', v:'Gunakan mentega dan margarin dengan perbandingan yang seimbang agar aroma tetap gurih namun bentuk kokoh. Tepung terigu protein rendah membantu tekstur tetap renyah dan tidak keras.'},
      {t:'baca', id:2},
      {t:'p', v:'Untuk isian, selai nanas yang dimasak hingga benar-benar kering lebih aman dibungkus adonan. Selai yang masih basah akan menguap di oven dan mendorong kulit nastar hingga retak.'},
      {t:'quote', v:'Adonan nastar cukup diaduk sampai rata. Semakin lama diuleni, semakin besar kemungkinan kue mengembang tidak beraturan dan retak.', cite:'Catatan dapur demo'},
      {t:'h2', v:'Memanggang dengan Suhu Stabil'},
      {t:'p', v:'Panaskan oven terlebih dahulu dan hindari membuka pintu oven terlalu sering. Suhu yang naik-turun membuat permukaan kue mengering tidak merata dan memicu retakan halus.'},
      {t:'img', seed:930, cap:'Proses memoles kuning telur untuk kilap permukaan nastar. (Foto demo)'},
      {t:'p', v:'Polesan kuning telur sebaiknya dilakukan dua lapis tipis setelah kue setengah dingin, lalu panggang singkat kembali. Cara ini menghasilkan kilap yang rata tanpa membuat permukaan bergelombang.'},
      {t:'p', v:'Simpan nastar dalam wadah kedap udara setelah benar-benar dingin. Dengan begitu tekstur tetap renyah hingga berminggu-minggu, siap disuguhkan saat tamu datang di hari raya.'}
    ]
  },
  {
    id:5, channel:'dekilSport', author:'Yoga Pratama', editor:'Maya Sari', ago:240, read:3, seed:904,
    title:'Klasemen Sementara Liga Inggris: Persaingan Empat Besar Makin Ketat Jelang Akhir Tahun',
    lead:'Jarak poin di papan atas semakin rapat. Dua kemenangan beruntun bisa mengubah posisi, sementara papan bawah menyajikan drama yang tak kalah panas.',
    caption:'Ilustrasi suasana pertandingan sepak bola pada malam hari. (Foto demo)',
    credit:'Foto: dok. demo / Picsum',
    tags:['liga inggris','klasemen','sepak bola','olahraga'],
    body:[
      {t:'p', v:'Memasuki periode padat akhir tahun, persaingan di empat besar klasemen Liga Inggris呈现 bentuk yang jarang terjadi: selisih poin yang tipis membuat setiap pekan terasa seperti final.'},
      {t:'p', v:'Tim-tim dengan kedalaman skuad memadai mulai menunjukkan keunggulan. Rotasi pemain menjadi kunci saat jadwal pertandingan datang setiap tiga atau empat hari.'},
      {t:'h2', v:'Periode Padat dan Faktor Kelelahan'},
      {t:'p', v:'Pelatih yang mampu menjaga kebugaran pemain cenderung menuai hasil lebih stabil. Cedera otot meningkat pada periode ini, dan tim medis memainkan peran yang sama pentingnya dengan taktik di lapangan.'},
      {t:'baca', id:1},
      {t:'quote', v:'Di periode Natal dan tahun baru, gelar sering ditentukan bukan oleh siapa yang bermain paling indah, melainkan siapa yang paling jarang kehilangan poin.', cite:'Analisis ilustratif demo'},
      {t:'p', v:'Sementara itu, perjuangan menghindari degradasi tak kalah menarik. Tim papan bawah yang meraih satu kemenangan tandang bisa melompat beberapa posisi dan mengubah momentum musim mereka.'},
      {t:'p', v:'Bagi penonton, periode ini adalah waktu terbaik menikmati sepak bola: pertandingan datang hampir setiap hari, dan kejutan bisa muncul dari stadion yang tidak diduga.'}
    ]
  },
  {
    id:6, channel:'dekilTravel', author:'Nadia Putri', editor:'Hendra Wijaya', ago:300, read:4, seed:905,
    title:'7 Destinasi Dingin di Indonesia untuk Liburan Akhir Tahun Tanpa ke Luar Negeri',
    lead:'Tidak perlu paspor untuk menikmati udara pegunungan dan kabut pagi. Deretan destinasi ini menawarkan suasana sejuk dengan akses yang semakin mudah.',
    caption:'Kabut pagi menyelimuti perbukitan di salah satu destinasi dataran tinggi. (Foto demo)',
    credit:'Foto: dok. demo / Picsum',
    tags:['destinasi wisata','libur akhir tahun','dataran tinggi','travel'],
    body:[
      {t:'p', v:'Liburan akhir tahun tidak selalu identik dengan pantai. Bagi pencinta udara sejuk, dataran tinggi Indonesia menawarkan kabut pagi, perkebunan teh, dan malam yang membutuhkan jaket tebal.'},
      {t:'h2', v:'Pilih Ketinggian, Pilih Suasana'},
      {t:'p', v:'Setiap kawasan dataran tinggi punya karakter berbeda: ada yang menonjolkan kebun teh dan jalur pendakian ramah keluarga, ada yang menawarkan pasar sayur pagi dan kuliner hangat khas pegunungan.'},
      {t:'baca', id:3},
      {t:'p', v:'Akses jalan menuju kawasan ini umumnya sudah baik, namun tetap需要准备 kendaraan dengan rem yang prima. Jalur menurun panjang menuntut penggunaan gigi rendah agar rem tidak bekerja berlebihan.'},
      {t:'quote', v:'Datanglah sebelum matahari terbit. Kabut yang perlahan naik dari lembah adalah pertunjukan yang tidak bisa dibeli dengan tiket mana pun.', cite:'Catatan perjalanan demo'},
      {t:'img', seed:950, cap:'Jalur pendakian ramah keluarga di kawasan dataran tinggi. (Foto demo)'},
      {t:'p', v:'Pesan penginapan jauh hari karena tingkat hunian melonjak saat libur panjang. Pilih tempat yang menyediakan pemanas air dan selimut tebal; dua hal sederhana ini sangat menentukan kenyamanan menginap di udara dingin.'},
      {t:'p', v:'Terakhir, hormati ritme lokal. Kawasan dataran tinggi biasanya tenang pada malam hari; menjaga volume suara dan membuang sampah pada tempatnya membantu suasana tetap terjaga untuk pengunjung berikutnya.'}
    ]
  }
];
  ARTICLES.forEach((a) => { a.slug = slug(a.title); });

  const byTitle = (t) => ARTICLES.find((a) => a.title === t);
  /* Alamat artikel: berita lengkap -> ?s=slug ; judul lain -> ?s=slug&judul=...&ch=... (halaman contoh) */
  const url = (title, ch) => {
    const f = byTitle(title);
    if (f) return 'artikel.html?s=' + f.slug;
    return 'artikel.html?s=' + slug(title) + '&judul=' + encodeURIComponent(title) + (ch ? '&ch=' + encodeURIComponent(ch) : '');
  };
  window.DEKIL = { SITE, slug, ARTICLES, byTitle, url };
})();
