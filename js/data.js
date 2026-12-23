/* ============================================================
   dekil.io — dataset & util bersama (konten dummy fiktif)
   ============================================================ */
window.DTK = (function () {
  'use strict';

  const CH = {
    dekilNews:'#0368b1', dekilFinance:'#00875a', dekilInet:'#00a0e3',
    dekilHot:'#e6007e', dekilSport:'#f05a22', Sepakbola:'#00a651',
    dekilOto:'#d1232a', dekilTravel:'#00aeef', dekilFood:'#f7941d',
    dekilHealth:'#2bb673', Wolipop:'#a626aa', dekilX:'#6b7280',
    '20Dekil':'#e11b22', dekilFoto:'#5b2d90', dekilEdu:'#0072bc',
    dekilHikmah:'#009639', dekilProperti:'#00838f', dekilPop:'#ff4f9a'
  };

  const META = {
    dekilNews:{d:'Kabar terbaru dari dalam dan luar negeri, dilaporkan cepat dan berimbang sepanjang hari.',s:['Nasional','Daerah','Internasional','Hukum']},
    dekilFinance:{d:'Denyut ekonomi, pasar modal, nilai tukar, dan kebijakan yang memengaruhi dompet Anda.',s:['Moneter','Bursa','Makro','Industri']},
    dekilInet:{d:'Gadget, keamanan siber, sains, dan tren teknologi yang membentuk keseharian digital.',s:['Gadget','Cyber Security','Sains','Startup']},
    dekilHot:{d:'Dunia hiburan, musik, film, dan gaya hidup selebritas terkini.',s:['Musik','Seleb','Film','K-Pop']},
    dekilSport:{d:'Skor, klasemen, jadwal, dan analisis olahraga dari lapangan-lapangan dunia.',s:['Sepakbola','MotoGP','Basket','Bulu Tangkis']},
    Sepakbola:{d:'Spesialis sepak bola: Timnas, liga domestik, hingga kompetisi antarbenua.',s:['Timnas','Internasional','Liga Indonesia']},
    dekilOto:{d:'Mobil, motor, test drive, dan tips merawat kendaraan sebelum bepergian.',s:['Mobil','Motor','Tips','Test Drive']},
    dekilTravel:{d:'Inspirasi destinasi, tips perjalanan, dan kabar pariwisata Nusantara.',s:['Destinasi','Tips Travel','Travel News']},
    dekilFood:{d:'Resep teruji, kabar kuliner, dan cerita di balik meja makan Indonesia.',s:['Resep','Food News','Kuliner']},
    dekilHealth:{d:'Hidup sehat, kebugaran, dan kesehatan mental dengan penjelasan yang mudah dipahami.',s:['Healthy Life','Fitness','Kesehatan Mental']},
    Wolipop:{d:'Fashion, kecantikan, dan relasi — panduan gaya untuk perempuan modern.',s:['Fashion','Beauty','Relationship']},
    dekilX:{d:'Liputan panjang dan investigasi yang menelusuri persoalan sampai ke akarnya.',s:['Liputan','Tokoh','Opini']},
    '20Dekil':{d:'Video ringkas padat informasi, tuntas dalam hitungan menit.',s:['Berita','Travel','Hiburan']},
    dekilFoto:{d:'Cerita visual: rangkaian foto pilihan dari peristiwa hari ini.',s:['Foto Berita','Foto Sport','Foto Bisnis']},
    dekilEdu:{d:'Kampus, beasiswa, dan dunia sekolah untuk pelajar serta orang tua.',s:['Perguruan Tinggi','Beasiswa','Sekolah']},
    dekilHikmah:{d:'Ibadah, akhlak, dan kisah inspiratif yang menenangkan hati.',s:['Ibadah','Akhlak','Kisah']},
    dekilProperti:{d:'Rumah subsidi, arsitektur, dan tips membeli hunian pertama.',s:['Rumah Subsidi','Arsitektur','Tips Properti']},
    dekilPop:{d:'Yang sedang viral, tren anak muda, dan demam budaya populer.',s:['Viral','Korea','Selebgram']}
  };

  const TYPE = { b:'Berita', v:'Video', f:'Foto' };

  /* i:id t:judul c:kanal k:jenis m:menit-lalu s:seed u:subkanal a:penulis
     g:tag e:ringkasan w:dilihat n:komentar b:badge */
  const A = [
    {i:1,t:'Libur Nataru di Depan Mata: Panduan Lengkap Perjalanan Aman dan Titik Antisipasi Kemacetan',c:'dekilNews',k:'b',m:38,s:900,u:'Nasional',a:'Rangga Prasetya',g:['libur nataru','transportasi','cuaca ekstrem'],e:'Puncak arus libur diprediksi 24 Desember dengan sejumlah titik penyempitan jalan menjadi perhatian.',w:128400,n:214},
    {i:2,t:'Harga Emas Kembali Menguat, Analis Soroti Sentimen Global dan Arah Rupiah',c:'dekilFinance',k:'b',m:74,s:901,u:'Moneter',a:'Dewi Anggraini',g:['harga emas','investasi','rupiah'],e:'Logam mulia kembali diburu di tengah ketidakpastian pasar dan pelemahan nilai tukar.',w:96200,n:187},
    {i:3,t:'Review Tablet Rp 3 Jutaan: Layar 120 Hz, Baterai Awet Seharian, Cocok untuk Pelajar?',c:'dekilInet',k:'b',m:120,s:902,u:'Gadget',a:'Fajar Nugroho',g:['review gadget','tablet','gadget pelajar'],e:'Diuji sepekan untuk belajar, menonton, dan pekerjaan ringan dengan hasil yang mengejutkan.',w:152300,n:156},
    {i:4,t:'Resep Nastar Lumer Anti Retak, Cocok untuk Pemula yang Baru Belajar Bikin Kue Kering',c:'dekilFood',k:'b',m:180,s:903,u:'Resep',a:'Laras Wulandari',g:['resep kue kering','nastar','resep pemula'],e:'Kunci nastar mulus ada pada adonan yang tidak overmix dan suhu oven yang stabil.',w:210500,n:302},
    {i:5,t:'Klasemen Sementara Liga Inggris: Persaingan Empat Besar Makin Ketat Jelang Akhir Tahun',c:'dekilSport',k:'b',m:240,s:904,u:'Sepakbola',a:'Yoga Pratama',g:['liga inggris','klasemen','sepak bola'],e:'Jarak poin papan atas menyempit, dua kemenangan beruntun bisa mengubah posisi.',w:187900,n:264},
    {i:6,t:'7 Destinasi Dingin di Indonesia untuk Liburan Akhir Tahun Tanpa ke Luar Negeri',c:'dekilTravel',k:'b',m:300,s:905,u:'Destinasi',a:'Nadia Putri',g:['destinasi wisata','libur akhir tahun','dataran tinggi'],e:'Kabut pagi, kebun teh, dan malam yang membutuhkan jaket tebal tanpa perlu paspor.',w:143100,n:121},
    {i:7,t:'Operator Kereta Tambah Perjalanan Tambahan untuk Libur Akhir Tahun',c:'dekilNews',k:'b',m:12,s:906,u:'Nasional',a:'Rangga Prasetya',g:['libur nataru','kereta','transportasi'],e:'Penambahan jadwal menyasar rute favorit dengan okupansi tertinggi pada musim libur.',w:88400,n:96},
    {i:8,t:'Video: Suasana Stasiun Menjelang Puncak Arus Libur Akhir Tahun',c:'dekilNews',k:'v',m:26,s:907,u:'Nasional',a:'Tim Liputan',g:['libur nataru','stasiun','video'],e:'Antrean calon penumpang mengular sejak pagi di area pemeriksaan tiket.',w:64200,n:41,b:'01:38'},
    {i:9,t:'Potret Antrean Panjang di Terminal Keberangkatan Sejak Subuh',c:'dekilNews',k:'f',m:55,s:908,u:'Daerah',a:'Tim Foto',g:['terminal','libur nataru','foto'],e:'Delapan bingkai merekam wajah-wajah pemudik yang menunggu giliran naik.',w:51800,n:28,b:'8 Foto'},
    {i:10,t:'Rupiah Ditutup Menguat Tipis, Ini Faktor Pendorongnya',c:'dekilFinance',k:'b',m:18,s:909,u:'Moneter',a:'Dewi Anggraini',g:['rupiah','nilai tukar','pasar'],e:'Sentimen eksternal mereda sehingga rupiah closing di zona hijau tipis.',w:73600,n:64},
    {i:11,t:'Jelang Tahun Baru, Harga Cabai dan Bawang di Pasar Tradisional Mulai Naik',c:'dekilFinance',k:'b',m:97,s:910,u:'Makro',a:'Budi Santoso',g:['harga pangan','inflasi','pasar'],e:'Pedagang menyebut pasokan dari sentra produksi berkurang akibat cuaca basah.',w:112900,n:143},
    {i:12,t:'Video: Analis Membaca Arah Pasar Modal Memasuki Awal 2027',c:'dekilFinance',k:'v',m:150,s:911,u:'Bursa',a:'Tim Video',g:['bursa','saham','video'],e:'Sektor yang dicermati dan risiko yang perlu diwaspadai investor ritel.',w:47300,n:33,b:'05:47'},
    {i:13,t:'Tips Aman Belanja Online Jelang Akhir Tahun, Jangan Klik Tautan Mencurigakan',c:'dekilInet',k:'b',m:27,s:912,u:'Cyber Security',a:'Fajar Nugroho',g:['penipuan online','keamanan','belanja online'],e:'Modus promo palsu meningkat tajam menjelang libur panjang akhir tahun.',w:134700,n:118},
    {i:14,t:'Galeri: Setup Meja Kerja Minimalis ala Pekerja Remote',c:'dekilInet',k:'f',m:200,s:913,u:'Gadget',a:'Tim Foto',g:['setup','kerja remote','foto'],e:'Enam inspirasi tata meja yang rapi tanpa mengorbankan kenyamanan.',w:38900,n:19,b:'6 Foto'},
    {i:15,t:'Konser Akhir Tahun Diprediksi Padati Kota Besar, Cek Tips Amankan Tiket dari Penipuan',c:'dekilHot',k:'b',m:25,s:914,u:'Musik',a:'Salsabila Rahman',g:['konser akhir tahun','tiket','penipuan'],e:'Promotor mengingatkan pembelian hanya lewat kanal resmi dan hindari transfer pribadi.',w:168200,n:229},
    {i:16,t:'Video: Di Balik Panggung Persiapan Konser Malam Tahun Baru',c:'dekilHot',k:'v',m:65,s:915,u:'Musik',a:'Tim Video',g:['konser','panggung','video'],e:'Gladi bersih, tata cahaya, dan pengecekan suara sebelum pintu dibuka.',w:59400,n:37,b:'03:12'},
    {i:17,t:'Gaya Panggung Penyanyi Papan Atas di Festival Musim Dingin',c:'dekilHot',k:'f',m:130,s:916,u:'Seleb',a:'Tim Foto',g:['fashion panggung','seleb','foto'],e:'Sepuluh potret kostum yang mencuri perhatian sepanjang festival.',w:82100,n:58,b:'10 Foto'},
    {i:18,t:'Jadwal Lengkap Liga Inggris Pekan Ini, Big Match Tersaji Dini Hari Nanti',c:'dekilSport',k:'b',m:45,s:917,u:'Sepakbola',a:'Yoga Pratama',g:['liga inggris','jadwal','sepak bola'],e:'Catat jam tayang dan kanal resmi agar tidak ketinggalan laga pekan ini.',w:159800,n:174},
    {i:19,t:'Video: Analisis Peluang Tim Papan Bawah Lolos dari Degradasi',c:'dekilSport',k:'v',m:110,s:918,u:'Sepakbola',a:'Tim Video',g:['degradasi','klasemen','video'],e:'Sisa jadwal dan selisih poin menentukan nasib beberapa klub.',w:44600,n:26,b:'02:05'},
    {i:20,t:'Kilas Balik Sepak Bola 2026: Dari Gelar Juara hingga Kejutan Papan Bawah',c:'Sepakbola',k:'b',m:40,s:919,u:'Internasional',a:'Yoga Pratama',g:['sepak bola','kilas balik','liga'],e:'Musim yang diwarnai kejutan dan pergeseran peta kekuatan kompetisi.',w:97500,n:88},
    {i:21,t:'Timnas Gelar Pemusatan Latihan, Pelatih Panggil 26 Nama untuk Turnamen Asia',c:'Sepakbola',k:'b',m:160,s:920,u:'Timnas',a:'Rizky Ananda',g:['timnas','pemusatan latihan','sepak bola'],e:'Komposisi skuad memadukan pemain senior dan wajah baru dari liga domestik.',w:141300,n:196},
    {i:22,t:'Mobil Listrik Makin Terjangkau, Ini Daftar Model di Bawah Rp 300 Juta',c:'dekilOto',k:'b',m:52,s:921,u:'Mobil',a:'Hendra Wijaya',g:['mobil listrik','harga mobil','ev'],e:'Pilihan bertambah seiring turunnya biaya baterai dan insentif yang berlaku.',w:176400,n:203},
    {i:23,t:'Panduan Aman Mudik Pakai Motor: Cek 6 Komponen Ini Sebelum Berangkat',c:'dekilOto',k:'b',m:105,s:922,u:'Motor',a:'Hendra Wijaya',g:['mudik','motor','tips berkendara'],e:'Rem, ban, dan rantai menjadi tiga pemeriksaan yang paling sering terlewat.',w:123800,n:132},
    {i:24,t:'Galeri: Wujud SUV Listrik Terbaru yang Meluncur di Pameran Otomotif',c:'dekilOto',k:'f',m:210,s:923,u:'Mobil',a:'Tim Foto',g:['suv listrik','pameran','foto'],e:'Sembilan sudut pandang menampilkan desain dan detail kabin.',w:68700,n:44,b:'9 Foto'},
    {i:25,t:'Musim Hujan Puncak Desember: Perlengkapan yang Wajib Dibawa Saat Bepergian',c:'dekilTravel',k:'b',m:20,s:924,u:'Tips Travel',a:'Nadia Putri',g:['cuaca ekstrem','tips travel','musim hujan'],e:'Dari jas hujan ringan hingga dry bag, daftar ringkas penyelamat perjalanan.',w:105200,n:79},
    {i:26,t:'Video: Review Kereta Wisata Panoramic, Kaca Jumbo Pemandangan Luas',c:'dekilTravel',k:'v',m:240,s:925,u:'Destinasi',a:'Tim Video',g:['kereta wisata','panoramic','video'],e:'Mencoba rute pemandangan dengan jendela besar dan kursi yang bisa diputar.',w:91600,n:67,b:'08:43'},
    {i:27,t:'5 Resep Kue Kering untuk Suguhan Tahun Baru, Renyah dan Anti Gagal',c:'dekilFood',k:'f',m:33,s:926,u:'Resep',a:'Laras Wulandari',g:['resep kue kering','tahun baru','resep'],e:'Lima resep dengan takaran yang sudah diuji ulang di dapur rumahan.',w:189300,n:241,b:'5 Foto'},
    {i:28,t:'Resep Sup Hangat untuk Malam Tahun Baru, Kuahnya Bikin Nambah',c:'dekilFood',k:'b',m:140,s:927,u:'Resep',a:'Laras Wulandari',g:['resep sup','masakan rumahan','tahun baru'],e:'Kaldu bening yang gurih dengan bahan sederhana dari pasar terdekat.',w:98400,n:112},
    {i:29,t:'Dokter Ingatkan Risiko Begadang Saat Liburan: Jaga Pola Tidur Tetap Teratur',c:'dekilHealth',k:'b',m:68,s:928,u:'Healthy Life',a:'dr. Anindya Kusuma',g:['pola tidur','begadang','kesehatan'],e:'Utang tidur sulit dibayar lunas hanya dengan satu hari istirahat.',w:117600,n:94},
    {i:30,t:'Tantangan 10 Ribu Langkah: Apa yang Terjadi pada Tubuh Setelah Sebulan?',c:'dekilHealth',k:'b',m:190,s:929,u:'Fitness',a:'dr. Anindya Kusuma',g:['10 ribu langkah','fitness','jalan kaki'],e:'Catatan perubahan kebugaran, tidur, dan suasana hati selama tiga puluh hari.',w:132900,n:158},
    {i:31,t:'Tren Gaya Busana 2027: Warna Earth Tone Diprediksi Masih Merajai',c:'Wolipop',k:'b',m:75,s:930,u:'Fashion',a:'Kirana Maharani',g:['tren fashion','earth tone','gaya'],e:'Palet hangat dinilai mudah dipadukan dan cocok untuk iklim tropis.',w:88700,n:71},
    {i:32,t:'Inspirasi Outfit Wisuda yang Elegan Tanpa Berlebihan',c:'Wolipop',k:'f',m:220,s:931,u:'Fashion',a:'Tim Foto',g:['outfit wisuda','fashion','foto'],e:'Dua belas padu padan yang tetap sopan namun fotogenik di hari kelulusan.',w:76300,n:52,b:'12 Foto'},
    {i:33,t:'Kampus Buka Jalur Prestasi 2027, Ini Berkas yang Perlu Disiapkan',c:'dekilEdu',k:'b',m:82,s:932,u:'Perguruan Tinggi',a:'Bagas Setiawan',g:['jalur prestasi','kampus','pendaftaran'],e:'Portofolio dan sertifikat menjadi penentu utama pada seleksi berkas.',w:104500,n:86},
    {i:34,t:'Menutup Tahun dengan Muhasabah, Ini Amalan yang Bisa Dikerjakan',c:'dekilHikmah',k:'b',m:125,s:933,u:'Akhlak',a:'Ustadz Faisal Amri',g:['muhasabah','akhir tahun','ibadah'],e:'Meninjau kembali perjalanan setahun dan menyusun niat yang lebih terarah.',w:69800,n:47},
    {i:35,t:'Harga Rumah Subsidi 2027 Diprediksi Stabil, Pengembang Soroti Biaya Material',c:'dekilProperti',k:'b',m:133,s:934,u:'Rumah Subsidi',a:'Maya Sari',g:['rumah subsidi','harga properti','pengembang'],e:'Kenaikan material tertahan oleh efisiensi konstruksi dan volume pembangunan.',w:113200,n:103},
    {i:36,t:'Viral Video Kucing "Menyanyi" Saat Pemiliknya Karaoke, Lucu Banget!',c:'dekilPop',k:'v',m:140,s:935,u:'Viral',a:'Tim Pop',g:['viral','kucing','video lucu'],e:'Tingkah kucing yang mengeong mengikuti nada tinggi membuat warganet gemas.',w:245100,n:317,b:'00:45'},
    {i:37,t:'Investigasi: Jejak Sampah Plastik di Sungai Kota dan Upaya Warga Membersihkannya',c:'dekilX',k:'b',m:150,s:936,u:'Liputan',a:'Tim dekilX',g:['sampah plastik','sungai','investigasi'],e:'Penelusuran sepanjang aliran sungai menemukan pola pembuangan yang berulang.',w:84900,n:129},
    {i:38,t:'Menikmati Sunrise di Puncak Bukit, Spot Foto Favorit Wisatawan',c:'dekilFoto',k:'f',m:90,s:937,u:'Foto Berita',a:'Tim Foto',g:['sunrise','foto','wisata'],e:'Delapan bingkai menangkap peralihan warna langit sebelum matahari penuh.',w:57200,n:31,b:'8 Foto'},
    {i:39,t:'Video: Suasana Pasar Tradisional Jelang Malam Tahun Baru',c:'20Dekil',k:'v',m:23,s:938,u:'Berita',a:'Tim 20Dekil',g:['pasar','tahun baru','video'],e:'Pedagang menyebut permintaan meningkat sejak sore hingga menjelang tengah malam.',w:62800,n:39,b:'01:12'},
    {i:40,t:'Cerita Perantau Pulang Kampung: Menabung Setahun demi Tiket Kereta',c:'dekilNews',k:'b',m:118,s:939,u:'Daerah',a:'Rangga Prasetya',g:['perantau','pulang kampung','libur nataru'],e:'Menyisihkan sedikit demi sedikit agar bisa berkumpul saat pergantian tahun.',w:95100,n:107},
    {i:41,t:'Beasiswa Penuh 2027 Dibuka, Ini Jadwal dan Syarat yang Perlu Dicatat',c:'dekilEdu',k:'b',m:260,s:940,u:'Beasiswa',a:'Bagas Setiawan',g:['beasiswa','pendidikan','jadwal'],e:'Seleksi administrasi dibuka lebih awal dibanding tahun sebelumnya.',w:128600,n:118},
    {i:42,t:'Jadwal dan Keutamaan Puasa Sunnah Awal Tahun, Simak Panduan Ringkasnya',c:'dekilHikmah',k:'b',m:320,s:941,u:'Ibadah',a:'Ustadz Faisal Amri',g:['puasa sunnah','ibadah','panduan'],e:'Panduan singkat beserta niat dan tata cara yang mudah diikuti.',w:73400,n:54},
    {i:43,t:'Galeri: Rumah Kayu Nangkring di Atas Batu Tengah Sungai',c:'dekilProperti',k:'f',m:280,s:942,u:'Arsitektur',a:'Tim Foto',g:['arsitektur','rumah kayu','foto'],e:'Lima sudut pandang hunian unik yang menyatu dengan aliran sungai.',w:66900,n:43,b:'5 Foto'},
    {i:44,t:'Tren Kue Ulang Tahun Unik yang Viral di Media Sosial, Bikin Gemes',c:'dekilPop',k:'b',m:175,s:943,u:'Viral',a:'Tim Pop',g:['viral','kue ulang tahun','tren'],e:'Bentuk tak biasa yang justru menjadi daya tarik utama di feed.',w:151700,n:167},
    {i:45,t:'Catatan Panjang: Menelusuri Upaya Warga Menjaga Sungai Tetap Bersih',c:'dekilX',k:'b',m:400,s:944,u:'Liputan',a:'Tim dekilX',g:['sungai','lingkungan','warga'],e:'Komunitas lokal membangun jadwal patroli dan bank sampah mandiri.',w:58300,n:76},
    {i:46,t:'Kilas Olahraga 2026: Momen-momen Paling Ikonik Tahun Ini',c:'dekilFoto',k:'f',m:145,s:945,u:'Foto Sport',a:'Tim Foto',g:['olahraga','kilas balik','foto'],e:'Sebelas bingkai yang merangkum puncak emosi sepanjang musim kompetisi.',w:79800,n:61,b:'11 Foto'},
    {i:47,t:'Video: Tips Packing Ringan untuk Liburan 3 Hari 2 Malam',c:'20Dekil',k:'v',m:58,s:946,u:'Travel',a:'Tim 20Dekil',g:['packing','liburan','video'],e:'Satu tas ransel cukup dengan teknik gulung dan pemilahan pakaian.',w:71200,n:48,b:'04:20'}
  ];

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));

  const ph = (label, color, w, h) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='" + w + "' height='" + h + "'>" +
    "<rect width='100%' height='100%' fill='" + color + "'/>" +
    "<text x='50%' y='50%' fill='rgba(255,255,255,.92)' font-family='Arial' font-size='" + Math.max(13, Math.round(w / 13)) + "' font-weight='bold' text-anchor='middle' dominant-baseline='middle'>" + label + "</text></svg>");

  const img = (seed, w, h, ch) => '<img src="https://picsum.photos/seed/dtk' + seed + '/' + w + '/' + h + '" alt="" loading="lazy" data-ph="' + esc(ch) + '" data-w="' + w + '" data-h="' + h + '">';

  const timeAgo = (m) => m < 60 ? m + ' menit yang lalu' : m < 1440 ? Math.floor(m / 60) + ' jam yang lalu' : Math.floor(m / 1440) + ' hari yang lalu';

  const meta = (c, m) => '<div class="meta"><span class="ch" style="color:' + (CH[c] || '#888') + '">' + esc(c) + '</span><span>|</span><span>' + timeAgo(m) + '</span></div>';

  const PLAY = '<svg viewBox="0 0 24 24" width="16" height="16" fill="#fff"><path d="M8 5v14l11-7z"/></svg>';
  const CAM = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="#fff" stroke-width="2"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.2"/></svg>';

  const badge = (a) => {
    if (a.k === 'v') return '<span class="play-overlay"><span>' + PLAY + '</span></span><span class="badge">' + PLAY.replace('width="16" height="16"', 'width="10" height="10"') + ' ' + esc(a.b || '') + '</span>';
    if (a.k === 'f') return '<span class="badge">' + CAM + ' ' + esc(a.b || '') + '</span>';
    return '';
  };

  const artUrl = (id) => 'artikel.html?id=' + id;
  const kanalUrl = (ch) => 'kanal.html?ch=' + encodeURIComponent(ch);
  const cariUrl = (q) => 'cari.html?q=' + encodeURIComponent(q);
  const nf = (n) => new Intl.NumberFormat('id-ID').format(n);
  const initials = (n) => String(n).trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  const hue = (n) => { let h = 0; for (const c of String(n)) h = (h * 31 + c.charCodeAt(0)) % 360; return 'hsl(' + h + ' 52% 44%)'; };
  const byId = (id) => A.find((a) => a.i === id) || A[0];

  return { CH, META, TYPE, A, esc, ph, img, timeAgo, meta, badge, artUrl, kanalUrl, cariUrl, nf, initials, hue, byId, PLAY, CAM };
})();