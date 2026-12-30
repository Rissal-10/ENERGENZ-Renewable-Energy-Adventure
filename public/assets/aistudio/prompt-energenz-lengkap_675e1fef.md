# PROMPT: ENERGENZ – Renewable Energy Adventure

## 1. Peran
Kamu game developer, desainer game edukasi, dan penulis cerita anak. Bangun/lanjutkan game web "ENERGENZ – Renewable Energy Adventure". Screenshot terlampir adalah acuan visual utama. Jika ada file kode terlampir (index.html, styles.css, app.js, dan lainnya), lanjutkan kode itu, jangan tulis ulang dari nol.

## 2. Tujuan dan pemain
Pemain adalah anak-anak/pelajar. Game melatih literasi energi terbarukan dan system thinking lewat keputusan yang diambil pemain di setiap masalah.

Setelah bermain, pemain bisa:
- menjelaskan perubahan energi pada mikrohidro, turbin angin, panel surya, dan biomassa;
- menyebut komponen utama tiap alat;
- menjelaskan akibatnya jika satu bagian sistem bermasalah;
- menimbang pilihan berdasarkan biaya, lingkungan, dan kebutuhan warga.

Bahasa antarmuka: Indonesia yang sederhana (slogan boleh bahasa Inggris). Dialog pendek, maksimal 2 kalimat per gelembung.

## 3. Gaya visual (kode warna perkiraan dari screenshot)
- Latar navy gelap #0C1433 bertitik halus, gradasi biru di kiri atas dan ungu di kanan atas.
- Kuning #FFD23F untuk logo dan tombol utama; hijau mint #2EE6A6 untuk huruf "Z" dan status berhasil.
- Font: Lilita One (judul, tombol menu) dan Poppins (teks).
- Tombol membulat; tombol sekunder putih; tombol terkunci abu kebiruan.
- Ilustrasi realistis-hangat: pegunungan saat matahari terbit, sungai, tenda berpanel surya, api unggun.

## 4. Layar
**Halaman utama.** Header berisi logo, penghitung XP, tombol Kamus dan Buku Catatan. Judul ENERGENZ, subjudul "Renewable Energy Exploration & System Challenge", kutipan "Energy is everywhere. But how do we turn it into a better future?", tombol Mulai Ekspedisi, Cara Main, Tujuan Belajar, ENERGENZ LAB (terkunci), ilustrasi di kanan, footer "Discover the Energy. Understand the Science. Empower the Future."

**Data pemain.** Muncul setelah Mulai Ekspedisi: nama lengkap dan kelas/nomor absen, keduanya wajib. Tulis singkat bahwa data dipakai untuk pendataan hasil bermain.

**Peta ekspedisi.** Empat lokasi yang terbuka berurutan, dengan status terkunci, terbuka, atau selesai. Ada tombol "Mulai dari awal" dengan konfirmasi.

**Layar misi.** Tombol kembali ke peta, judul chapter, progress bar, area adegan, log dialog, dan panel aksi.

**Hasil akhir.** Total XP, skor tiap misi, dan ringkasan hal yang dipelajari.

## 5. Pola tiap misi
Cerita lewat dialog → temukan masalah → ambil keputusan → puzzle merakit alat → simulasi → jika gagal, tampilkan petunjuk penyebab → revisi → simulasi ulang → penjelasan sains singkat → 3 soal refleksi → catatan baru.

Setiap keputusan harus punya akibat yang terlihat di simulasi. Minimal satu keputusan per misi mengandung pilihan sulit.

### Simulasi interaktif
Pemain menggeser nilai dan langsung melihat akibatnya (angka relatif, bukan satuan teknis rumit).
- Misi 1: debit air dan beda tinggi → putaran turbin dan terang lampu; air sawah berkurang jika debit turbin terlalu besar.
- Misi 2: tinggi tiang dan lokasi turbin → putaran, daya, dan biaya.
- Misi 3: kemiringan panel, bayangan, debu, jumlah baterai → isi baterai dan lama lampu menyala.
- Misi 4: campuran kotoran dan air serta kebocoran digester → jumlah gas.
Lampu berubah halus dari redup ke terang, disertai satu kalimat yang menjelaskan sebabnya.

### Desa yang terhubung
Peta menampilkan satu desa yang makin terang tiap misi selesai. Pilihan berdampak ke misi berikutnya:
- Misi 1: jika air sawah terlalu sedikit, panen turun dan anggaran misi 2 berkurang.
- Misi 2: jika memilih tiang mahal, anggaran misi 3 lebih kecil tetapi desa mendapat listrik tambahan.
- Misi 3: pilihan panel atau baterai menentukan cadangan listrik desa di misi 4.
- Misi 4: gas untuk memasak atau listrik mengubah kondisi awal ENERGENZ LAB.
Selalu beri tahu pemain dari keputusan mana akibat itu berasal. Tidak ada pilihan yang membuat permainan buntu.

## 6. Isi misi
**Misi 1 – Mikrohidro (desa).** Lampu kedap-kedip karena kincir air melambat akibat aliran terhalang batu. Tantangan pertama: memindahkan batu agar debit naik. Puzzle: intake, bak pengendap, pipa pesat, turbin, generator, panel kontrol, kabel ke rumah. Konsep: energi potensial air → gerak → listrik; daya dipengaruhi debit dan beda tinggi. Pilihan sulit: mengalirkan lebih banyak air ke turbin atau menyisakan air untuk sawah dan ikan.

**Misi 2 – Angin (sekolah).** Kipas dan lampu perpustakaan sering mati karena turbin dipasang di belakang gedung sehingga anginnya lemah dan berputar-putar. Puzzle: baling-baling, poros, generator, tiang, pengontrol, baterai. Konsep: energi gerak angin → listrik; daya naik tajam saat angin lebih kencang. Pilihan sulit: tiang tinggi (angin lebih baik, biaya mahal) atau tiang rendah.

**Misi 3 – Panel surya (perkemahan).** Lampu tenda padam di malam hari karena panel tertutup bayangan dan debu sehingga baterai tidak penuh. Puzzle: panel, pengontrol pengisian, baterai, inverter, lampu. Konsep: cahaya → listrik; baterai menyimpan energi; posisi dan kemiringan panel berpengaruh. Pilihan sulit: menambah panel atau menambah baterai dengan anggaran terbatas.

**Misi 4 – Biomassa (peternakan).** Kotoran sapi dan sampah dapur menumpuk dan berbau, sementara warga kekurangan bahan bakar. Puzzle: bak pencampur, digester kedap udara, penampung gas, pipa, kompor/genset, wadah ampas untuk pupuk. Konsep: bahan organik diurai tanpa oksigen menjadi biogas. Pilihan sulit: gas dipakai untuk memasak atau untuk listrik.

## 7. Poin dan umpan balik
100 XP per misi selesai, bonus 20 XP jika simulasi berhasil pada percobaan pertama, 10 XP per jawaban refleksi yang benar. Gagal tidak mengurangi XP. Umpan balik menjelaskan penyebab, bukan hanya "salah".

## 7A. Pre-test dan post-test
Urutan: data pemain → pre-test → peta → misi 1–4 → post-test → hasil akhir.
- Masing-masing 10 soal pilihan ganda, nomor yang sama mengukur konsep yang sama.
- Urutan opsi diacak. Tanpa XP, tanpa batas waktu, wajib dijawab semua.
- Jangan tampilkan jawaban benar atau skor saat pre-test. Setelah post-test, tampilkan skor keduanya dan selisihnya.
- Pre-test hanya sekali per pemain.
- Kunci ditandai (*).

### Pre-test
1. Mikrohidro memanfaatkan energi dari: a) air yang mengalir dan jatuh* b) panas tanah c) air mendidih d) cahaya bulan
2. Bagian yang mengubah gerak putar menjadi listrik: a) pipa b) generator* c) bendung d) sakelar
3. Jika aliran ke kincir terhalang batu: a) lampu makin terang b) tidak ada perubahan c) lampu bisa meredup* d) air berubah jadi listrik
4. Turbin angin paling baik dipasang di: a) belakang gedung tinggi b) tempat terbuka berangin* c) dalam ruangan d) bawah pohon rindang
5. Panel surya mengubah: a) cahaya menjadi listrik* b) angin menjadi panas c) listrik menjadi air d) suara menjadi cahaya
6. Agar lampu surya menyala di malam hari, diperlukan: a) kincir b) baterai* c) pipa d) kompor
7. Panel yang tertutup bayangan akan: a) menghasilkan listrik lebih banyak b) tetap sama c) menghasilkan listrik lebih sedikit* d) menghasilkan gas
8. Bahan yang bisa menjadi biogas: a) pecahan kaca b) kotoran sapi* c) batu d) kaleng
9. Jika tempat pembuatan biogas bocor: a) gas yang tertampung berkurang* b) gas bertambah c) listrik surya naik d) tidak berpengaruh
10. Air sungai dipakai turbin dan sawah. Keputusan yang tepat: a) semua untuk turbin b) semua dibuang c) dibagi sesuai kebutuhan keduanya* d) menutup sungai

### Post-test
1. Sumber tenaga pembangkit mikrohidro adalah: a) aliran air dari tempat lebih tinggi* b) asap dapur c) air dalam botol tertutup d) pasir sungai
2. Turbin sudah berputar tetapi tidak ada listrik. Yang perlu diperiksa: a) warna pipa b) generator dan kabelnya* c) jumlah ikan d) bentuk atap
3. Saat musim kemarau debit sungai turun. Akibatnya: a) daya listrik bisa turun* b) daya pasti naik c) generator jadi panel surya d) tidak berpengaruh
4. Turbin di halaman sekolah jarang berputar. Penyebab paling mungkin: a) lampu terlalu banyak warna b) angin terhalang bangunan* c) baterai berwarna hitam d) siswa memakai seragam
5. Urutan perubahan energi panel surya: a) cahaya → listrik* b) listrik → cahaya matahari c) gerak → cahaya matahari d) gas → angin
6. Lampu surya cepat padam di malam hari. Salah satu penyebabnya: a) baterai tidak terisi penuh* b) sungai terlalu deras c) digester terlalu besar d) angin terlalu pelan
7. Panel berdebu tebal sebaiknya: a) ditutup kain b) dibersihkan dengan aman* c) dicat d) dipindah ke bawah pohon
8. Gas pada biogas muncul karena bahan organik: a) diurai mikroba tanpa oksigen* b) dijemur sampai kering c) dicampur batu d) dibekukan
9. Pipa gas biogas berlubang. Tindakan tepat: a) menyalakan api di dekat lubang b) membiarkannya c) menutup aliran gas dan minta orang dewasa memperbaiki* d) menambah kotoran
10. Desa punya dana terbatas. Cara terbaik memilih sumber energi: a) pilih yang paling mahal b) sesuaikan potensi alam, kebutuhan, biaya, dan lingkungan* c) pilih yang warnanya menarik d) tiru desa lain tanpa memeriksa

## 8. Fitur pendukung
- **Cara Main:** tutorial maksimal 3 langkah, bisa dilewati.
- **Kamus:** istilah energi dengan penjelasan dan contoh sederhana.
- **Buku Catatan Energi:** panel samping yang terisi otomatis setelah tiap misi.
- **ENERGENZ LAB:** terbuka setelah 4 misi selesai. Pemain menggabungkan sumber energi untuk mencukupi listrik desa (rumah, sekolah, puskesmas) dengan anggaran terbatas, pada kondisi cerah, mendung, dan kemarau.
- Tombol suara nyala/mati.

## 9. Pengambilan data
- Kirim data ke Google Sheets lewat Google Apps Script (Web App). Buatkan kode Apps Script dan langkah pemasangannya.
- Kolom: ID sesi, tanggal dan jam, nama, kelas/absen, misi, jumlah percobaan simulasi, keputusan yang dipilih, jawaban refleksi, skor, XP, durasi.
- Lembar terpisah untuk tes: ID sesi, nama, kelas/absen, jenis tes (pre/post), jawaban tiap soal (teks opsi), benar/salah, skor total (0–100), waktu. Gunakan ID sesi yang sama untuk memasangkan hasil.
- Kirim data setiap satu misi dan setiap tes selesai.
- Jika internet putus, simpan di perangkat lalu kirim ulang. Jangan sampai ada baris ganda.
- Spreadsheet hanya bisa dibuka pengelola. Data pemain tidak ditampilkan di game dan tidak ada papan peringkat publik.
- Jangan meminta data lain (alamat, nomor HP, foto).

## 10. Teknis
- HTML, CSS, JavaScript tanpa framework. Pisahkan data cerita, logika game, dan pengiriman data.
- Progres tersimpan di browser dan aman jika penyimpanan kosong.
- Di perangkat bersama, "Mulai dari awal" menghapus identitas pemain sebelumnya.
- Responsif untuk HP dan laptop; puzzle bisa dimainkan dengan sentuhan dan mouse.
- Teks kontras, tombol cukup besar, status tidak hanya dibedakan warna.
- Perbaiki teks "XP" di header yang tampak tersorot/bergaris bawah.

## 11. Cara kerja
Kerjakan bertahap. Setelah tiap tahap, jelaskan hasilnya, cara mengetesnya, lalu tunggu persetujuanku.
1. Halaman utama, data pemain, pre-test, dan peta.
2. Misi 1 sampai bisa dimainkan penuh.
3. Pengiriman data ke Google Sheets.
4. Misi 2–4.
5. Post-test, hasil akhir, ENERGENZ LAB, dan penyempurnaan.

Setelah tahap 2 dan 3, berhenti lebih lama: saya akan menguji misi 1 ke 3–5 anak. Perbaiki berdasarkan temuannya sebelum membuat misi 2–4.

Jika ada hal yang belum jelas, tanyakan dulu, jangan mengarang.
