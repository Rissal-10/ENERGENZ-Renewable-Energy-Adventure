import type { MissionConfig, MissionId } from '../types/game';

export const MISSIONS: MissionConfig[] = [
  {
    id: 1,
    slug: 'mikrohidro',
    title: 'Energi di Lapangan – Tantangan Basecamp Rinjani',
    shortLabel: 'Basecamp Rinjani',
    locationName: 'Basecamp Rinjani',
    energyType: 'Mikrohidro',
    shortGoal:
      'Singkirkan batu penghalang sungai dan rakit mikrohidro agar lampu basecamp terang tanpa mengeringkan sawah.',
    problemHeadline:
      'Lampu Basecamp Rinjani kedap-kedip karena kincir air melambat akibat aliran sungai terhalang batu.',
    hasBoulderChallenge: true,
    dialogues: [
      {
        speaker: 'Pak Raka',
        role: 'Penjaga Basecamp',
        text: 'Selamat datang di Basecamp Rinjani! Semalam lampu kedap-kedip karena kincir air mendadak melambat.',
      },
      {
        speaker: 'Rani',
        role: 'Insinyur Muda',
        text: 'Lihat pintu air di hulu itu! Batu besar menghalangi aliran sungai menuju saluran mikrohidro.',
        requiresBoulderClear: true,
      },
      {
        speaker: 'Pak Raka',
        role: 'Penjaga Basecamp',
        text: 'Mantap, air mengalir lancar lagi! Sekarang putuskan pembagian air sungai lalu rakit komponen mikrohidro dengan tepat.',
      },
    ],
    decisionPrompt:
      'Air sungai dipakai untuk turbin basecamp sekaligus sawah dan ikan warga. Bagaimana keputusanmu?',
    decisions: [
      {
        id: 'm1_fair_split',
        title: 'Bagi Air Adil untuk Turbin, Sawah, dan Ikan',
        shortTag: 'Seimbang & Ramah Alam',
        description:
          'Sebagian debit air masuk ke turbin, sisanya tetap mengalir menjaga sawah dan ekosistem ikan.',
        tradeoffNote: 'Listrik basecamp stabil, panen warga subur, dan kondisi alam pulau terjaga.',
        simEffectLabel: 'Batas aman air sawah mudah terjaga selama beda tinggi dimanfaatkan baik.',
        nextMissionEffect:
          'Panen warga aman → anggaran Misi 2 penuh (100 poin) dan kondisi sungai tetap sehat di Misi 5–6.',
      },
      {
        id: 'm1_max_turbine',
        title: 'Alirkan Hampir Semua Air ke Turbin',
        shortTag: 'Fokus Daya Maksimal',
        description:
          'Buka pintu air sebesar mungkin agar kincir berputar sangat cepat untuk listrik berlimpah.',
        tradeoffNote: 'Daya turbin naik cepat, tetapi air ke sawah dan ikan menyusut drastis.',
        simEffectLabel: 'Putaran turbin cepat, namun debit sawah cepat turun ke zona kering.',
        nextMissionEffect:
          'Panen warga turun → anggaran Misi 2 menjadi 80 poin dan debit cadangan di Misi 5 lebih tipis (tetap bisa diselesaikan).',
      },
    ],
    puzzleIntro:
      'Susun 7 komponen pembangkit mikrohidro secara berurutan dari sungai hingga kabel listrik.',
    puzzleParts: [
      {
        id: 'intake',
        name: 'Intake',
        shortRole: 'Pintu masuk yang mengambil sebagian air dari sungai.',
        wrongHint: 'Sistem mikrohidro selalu dimulai dari Intake (pintu masuk air sungai).',
      },
      {
        id: 'bak_pengendap',
        name: 'Bak Pengendap',
        shortRole: 'Menyaring pasir dan lumpur agar tidak merusak turbin.',
        wrongHint: 'Setelah Intake, kotoran dan pasir disaring terlebih dahulu di Bak Pengendap.',
      },
      {
        id: 'pipa_pesat',
        name: 'Pipa Pesat',
        shortRole: 'Menyalurkan air jatuh dari tempat tinggi agar bertekanan kuat.',
        wrongHint: 'Air bersih dari Bak Pengendap mengalir turun lewat Pipa Pesat.',
      },
      {
        id: 'turbin',
        name: 'Turbin',
        shortRole: 'Berputar didorong derasnya aliran air dari pipa pesat.',
        wrongHint: 'Tekanan air dari Pipa Pesat langsung memutar sudu Turbin.',
      },
      {
        id: 'generator',
        name: 'Generator',
        shortRole: 'Mengubah gerak putar turbin menjadi energi listrik.',
        wrongHint: 'Putaran poros Turbin dihubungkan ke Generator untuk menghasilkan listrik.',
      },
      {
        id: 'panel_kontrol',
        name: 'Panel Kontrol',
        shortRole: 'Mengatur kestabilan tegangan dan keamanan arus listrik.',
        wrongHint: 'Listrik dari Generator perlu distabilkan dulu oleh Panel Kontrol.',
      },
      {
        id: 'kabel',
        name: 'Kabel',
        shortRole: 'Menyalurkan listrik aman menuju lampu-lampu basecamp.',
        wrongHint: 'Tahap terakhir adalah menyalurkan listrik lewat Kabel ke lampu.',
      },
    ],
    scienceTitle: 'Cara Kerja Pembangkit Mikrohidro',
    energyFlowSteps: ['Energi Potensial Air', 'Energi Gerak (Turbin)', 'Energi Listrik (Generator)'],
    sciencePoints: [
      'Air yang jatuh dari tempat tinggi lewat pipa pesat mendorong turbin sehingga berputar.',
      'Besarnya listrik ditentukan oleh debit air dan beda tinggi jatuhnya air.',
      'Membagi air sungai dengan adil menjaga sawah dan ikan sambil tetap menerangi warga.',
    ],
    reflections: [
      {
        id: 'm1_r1',
        question: 'Apa urutan perubahan energi pada pembangkit mikrohidro?',
        options: [
          {
            id: 'a',
            text: 'Energi potensial air → energi gerak → energi listrik',
            isCorrect: true,
            feedback:
              'Tepat! Air dari tempat tinggi memutar turbin, lalu generator mengubah putaran menjadi listrik.',
          },
          {
            id: 'b',
            text: 'Cahaya matahari → panas → angin',
            isCorrect: false,
            feedback:
              'Mikrohidro digerakkan oleh aliran air yang jatuh, bukan cahaya matahari atau angin.',
          },
          {
            id: 'c',
            text: 'Listrik → batu sungai → air',
            isCorrect: false,
            feedback: 'Listrik adalah hasil akhir pembangkit, bukan sumber awal penggerak air.',
          },
        ],
      },
      {
        id: 'm1_r2',
        question: 'Mengapa lampu basecamp meredup saat batu besar menghalangi aliran sungai?',
        options: [
          {
            id: 'a',
            text: 'Debit air mengecil sehingga turbin berputar pelan dan listrik berkurang',
            isCorrect: true,
            feedback:
              'Benar! Debit air yang menyempit mengurangi dorongan ke turbin sehingga daya turun.',
          },
          {
            id: 'b',
            text: 'Batu menyerap cahaya dari lampu di dalam tenda',
            isCorrect: false,
            feedback: 'Batu menghambat laju air di saluran, bukan menyerap cahaya lampu.',
          },
          {
            id: 'c',
            text: 'Generator berubah menjadi pipa air',
            isCorrect: false,
            feedback: 'Generator tetap normal, hanya saja putarannya melemah karena air tertahan.',
          },
        ],
      },
      {
        id: 'm1_r3',
        question: 'Apa akibatnya jika hampir semua air sungai dialirkan hanya untuk turbin?',
        options: [
          {
            id: 'a',
            text: 'Sawah warga kekurangan air dan ikan di sungai terganggu',
            isCorrect: true,
            feedback:
              'Hebat! Dalam berpikir sistem, kebutuhan listrik dan alam sekitar harus seimbang.',
          },
          {
            id: 'b',
            text: 'Sawah otomatis makin subur tanpa air',
            isCorrect: false,
            feedback: 'Padi membutuhkan aliran irigasi yang cukup agar panen tidak gagal.',
          },
          {
            id: 'c',
            text: 'Tidak berdampak apa pun pada desa',
            isCorrect: false,
            feedback: 'Sungai dipakai bersama untuk listrik, sawah, dan kehidupan ikan.',
          },
        ],
      },
    ],
    notebookBase: {
      title: 'Mikrohidro Basecamp Rinjani',
      energyChain: 'Potensial Air → Gerak Turbin → Listrik',
      keyLesson:
        'Debit air dan beda tinggi menentukan listrik; aliran sungai wajib dibagi adil untuk turbin, sawah, dan ikan.',
    },
  },
  {
    id: 2,
    slug: 'surya',
    title: 'Sun Power – Revolusi Atap Sekolah',
    shortLabel: 'Atap Sekolah',
    locationName: 'Sekolah Desa',
    energyType: 'Panel Surya',
    shortGoal:
      'Pilih posisi atap terbaik, bersihkan debu dan bayangan, lalu atur panel surya dan baterai agar sekolah tidak padam.',
    problemHeadline:
      'Listrik sekolah sering padam saat jam belajar karena panel di atap tertutup bayangan pohon dan berdebu tebal.',
    dialogues: [
      {
        speaker: 'Bu Sari',
        role: 'Guru IPA',
        text: 'Halo Penjelajah! Listrik ruang kelas sering padam saat jam belajar padahal matahari sangat terik.',
      },
      {
        speaker: 'Rani',
        role: 'Insinyur Muda',
        text: 'Panel surya di atap tertutup bayangan pohon rindang dan debu tebal! Akibatnya baterai jarang terisi penuh.',
      },
      {
        speaker: 'Bu Sari',
        role: 'Guru IPA',
        text: 'Kita akan pindahkan panel ke sisi atap terbuka. Dengan dana yang ada, apakah kita tambah panel atau tambah baterai?',
      },
    ],
    decisionPrompt:
      'Anggaran atap sekolah terbatas. Komponen apa yang akan kamu prioritaskan untuk ditambah?',
    decisions: [
      {
        id: 'm2_more_battery',
        title: 'Tambah Kapasitas Baterai Sekolah',
        shortTag: 'Cadangan Kuat Saat Mendung',
        description:
          'Memperbesar penyimpanan energi agar kelas tetap terang saat awan mendung atau sore hari.',
        tradeoffNote: 'Lama nyala lampu panjang dan memberi cadangan energi kuat saat Misi 5.',
        simEffectLabel: 'Kapasitas baterai besar; pastikan panel bersih dan miring tepat agar penuh.',
        nextMissionEffect:
          'Cadangan baterai sekolah kuat (+15 daya darurat di Misi 5) dan anggaran Misi 3 tetap longgar.',
      },
      {
        id: 'm2_more_panel',
        title: 'Tambah Panel Surya di Atap Terbuka',
        shortTag: 'Pengisian Siang Sangat Cepat',
        description:
          'Memperluas permukaan penangkap cahaya matahari agar pengisian daya di jam sekolah super cepat.',
        tradeoffNote: 'Daya siang melimpah, tetapi cadangan baterai saat cuaca mendung lebih terbatas.',
        simEffectLabel: 'Energi masuk naik tajam; tetap butuh baterai memadai agar awet menyala.',
        nextMissionEffect:
          'Biaya panel sedikit lebih tinggi → anggaran Misi 3 menjadi 85 poin, namun daya siang pulau makin besar.',
      },
    ],
    puzzleIntro:
      'Susun 5 komponen sistem panel surya atap sekolah dari penangkap cahaya sampai beban listrik.',
    puzzleParts: [
      {
        id: 'panel_surya',
        name: 'Panel Surya',
        shortRole: 'Mengubah cahaya matahari langsung menjadi listrik searah (DC).',
        wrongHint: 'Rangkaian tenaga surya selalu dimulai dari Panel Surya yang menerima cahaya.',
      },
      {
        id: 'pengontrol_pengisian',
        name: 'Pengontrol Pengisian',
        shortRole: 'Mengatur arus masuk agar baterai aman dan tidak kelebihan muatan.',
        wrongHint: 'Listrik dari Panel Surya harus melalui Pengontrol Pengisian dulu sebelum baterai.',
      },
      {
        id: 'baterai_surya',
        name: 'Baterai',
        shortRole: 'Menyimpan listrik agar kelas tetap terang saat mendung atau sore.',
        wrongHint: 'Setelah diatur Pengontrol Pengisian, energi listrik disimpan di dalam Baterai.',
      },
      {
        id: 'inverter',
        name: 'Inverter',
        shortRole: 'Mengubah listrik DC baterai menjadi arus AC untuk lampu dan proyektor.',
        wrongHint: 'Listrik dari Baterai melewati Inverter agar cocok bagi peralatan sekolah.',
      },
      {
        id: 'beban_sekolah',
        name: 'Beban (Lampu & Kelas)',
        shortRole: 'Peralatan listrik ruang kelas yang memanfaatkan energi surya.',
        wrongHint: 'Bagian paling akhir dari rangkaian adalah Beban (lampu dan peralatan kelas).',
      },
    ],
    scienceTitle: 'Cara Kerja Sistem Panel Surya',
    energyFlowSteps: ['Cahaya Matahari', 'Panel Surya (DC)', 'Baterai & Inverter', 'Beban Menyala'],
    sciencePoints: [
      'Panel surya mengubah energi cahaya matahari menjadi energi listrik tanpa bagian berputar.',
      'Bayangan pohon, debu tebal, dan sudut kemiringan yang kurang tepat menurunkan listrik drastis.',
      'Baterai menyimpan energi siang hari agar lampu tetap menyala saat mendung atau malam.',
    ],
    reflections: [
      {
        id: 'm2_r1',
        question: 'Apa perubahan energi yang terjadi pada panel surya?',
        options: [
          {
            id: 'a',
            text: 'Energi cahaya matahari menjadi energi listrik',
            isCorrect: true,
            feedback: 'Tepat! Sel surya mengubah cahaya matahari langsung menjadi arus listrik.',
          },
          {
            id: 'b',
            text: 'Energi angin menjadi air hujan',
            isCorrect: false,
            feedback: 'Panel surya bekerja dari cahaya matahari, bukan hembusan angin.',
          },
          {
            id: 'c',
            text: 'Energi suara menjadi cahaya',
            isCorrect: false,
            feedback: 'Panel surya menangkap energi cahaya, bukan suara di ruang kelas.',
          },
        ],
      },
      {
        id: 'm2_r2',
        question: 'Mengapa panel yang tertutup bayangan pohon dan debu membuat listrik cepat habis?',
        options: [
          {
            id: 'a',
            text: 'Cahaya matahari terhalang sehingga daya listrik kecil dan baterai tidak penuh',
            isCorrect: true,
            feedback:
              'Benar! Bayangan dan debu mengurangi sinar yang mencapai sel surya secara drastis.',
          },
          {
            id: 'b',
            text: 'Debu membuat panel menghasilkan listrik terlalu banyak',
            isCorrect: false,
            feedback: 'Debu menutupi permukaan kaca sehingga cahaya terpantul dan terhalang.',
          },
          {
            id: 'c',
            text: 'Bayangan membuat inverter berubah menjadi baterai',
            isCorrect: false,
            feedback: 'Inverter tetap sama, hanya energi yang masuk ke baterai menjadi sedikit.',
          },
        ],
      },
      {
        id: 'm2_r3',
        question: 'Apa fungsi baterai pada sistem panel surya di atap sekolah?',
        options: [
          {
            id: 'a',
            text: 'Menyimpan energi listrik agar lampu tetap menyala saat mendung atau malam',
            isCorrect: true,
            feedback:
              'Betul! Baterai menjaga pasokan listrik tetap tersedia saat matahari berkurang.',
          },
          {
            id: 'b',
            text: 'Menyapu debu di atas genteng secara otomatis',
            isCorrect: false,
            feedback: 'Baterai berfungsi menyimpan energi listrik, bukan membersihkan debu.',
          },
          {
            id: 'c',
            text: 'Menghalangi cahaya agar tidak mengenai panel',
            isCorrect: false,
            feedback: 'Panel justru butuh cahaya maksimal supaya baterai terisi penuh.',
          },
        ],
      },
    ],
    notebookBase: {
      title: 'Panel Surya Atap Sekolah',
      energyChain: 'Cahaya Matahari → Panel Surya → Baterai → Inverter → Beban',
      keyLesson:
        'Bebaskan panel dari bayangan dan debu, atur kemiringan tepat, lalu seimbangkan jumlah panel dan baterai.',
    },
  },
  {
    id: 3,
    slug: 'angin',
    title: 'Wind Hunter – Tangkap Energi yang Tak Terlihat',
    shortLabel: 'Desa Pesisir',
    locationName: 'Desa Pesisir',
    energyType: 'Turbin Angin',
    shortGoal:
      'Ukur kecepatan angin di pesisir, pilih lokasi dan tinggi tiang turbin agar pendingin ikan menyala sesuai anggaran.',
    problemHeadline:
      'Desa pesisir butuh listrik stabil untuk ruang pendingin ikan, tetapi angin di belakang bangunan sangat lemah.',
    dialogues: [
      {
        speaker: 'Pak Darma',
        role: 'Ketua Nelayan',
        text: 'Pendingin ikan kami sering mati sehingga hasil tangkapan cepat rusak. Padahal angin pantai cukup kencang!',
      },
      {
        speaker: 'Rani',
        role: 'Insinyur Muda',
        text: 'Daya turbin angin naik tajam saat angin lebih kencang! Ayo ukur angin di tiga titik pesisir sebelum memasang.',
      },
      {
        speaker: 'Pak Darma',
        role: 'Ketua Nelayan',
        text: 'Ujung dermaga paling berangin tapi agak sempit bagi perahu berlabuh. Bukit pesisir lebih aman walau anginnya sedikit lebih pelan.',
      },
    ],
    decisionPrompt:
      'Setelah melihat kondisi pesisir, di mana kamu memilih memasang turbin angin desa?',
    decisions: [
      {
        id: 'm3_safe_hill',
        title: 'Bukit Pesisir Aman (Tidak Mengganggu Dermaga)',
        shortTag: 'Aman bagi Nelayan',
        description:
          'Memasang turbin di tanjung terbuka yang bebas bangunan tanpa menghalangi jalur perahu berlabuh.',
        tradeoffNote: 'Angin sedikit lebih lemah dibanding ujung dermaga, tetapi warga nelayan sangat puas.',
        simEffectLabel: 'Perlu tinggi tiang yang pas agar daya pendingin ikan tetap tercukupi.',
        nextMissionEffect:
          'Nelayan puas → kepuasan warga naik (+10) di Misi 6 Summit dan dermaga tetap aman.',
      },
      {
        id: 'm3_windy_dock',
        title: 'Ujung Dermaga Paling Berangin',
        shortTag: 'Angin Super Kencang',
        description:
          'Menangkap angin laut terkuat di ujung dermaga demi daya listrik sebesar mungkin.',
        tradeoffNote: 'Daya listrik melimpah dan cepat, tetapi ruang berlabuh perahu nelayan terganggu.',
        simEffectLabel: 'Daya listrik naik tajam bahkan pada tiang sedang.',
        nextMissionEffect:
          'Surplus daya angin kuat (+12 di Misi 5), namun kepuasan warga pesisir di Misi 6 sedikit turun (-6).',
      },
    ],
    puzzleIntro:
      'Susun 6 komponen utama turbin angin dari penangkap hembusan angin hingga baterai penyimpanan.',
    puzzleParts: [
      {
        id: 'baling_baling',
        name: 'Baling-baling',
        shortRole: 'Menangkap energi gerak angin agar poros mulai berputar.',
        wrongHint: 'Bagian pertama yang langsung menangkap hembusan angin adalah Baling-baling.',
      },
      {
        id: 'poros',
        name: 'Poros',
        shortRole: 'Meneruskan putaran baling-baling ke dalam generator.',
        wrongHint: 'Putaran Baling-baling diteruskan terlebih dahulu oleh Poros.',
      },
      {
        id: 'generator_angin',
        name: 'Generator',
        shortRole: 'Mengubah gerak putar poros menjadi arus listrik.',
        wrongHint: 'Poros memutar Generator agar menghasilkan energi listrik.',
      },
      {
        id: 'tiang',
        name: 'Tiang',
        shortRole: 'Menopang turbin di ketinggian bebas hambatan bangunan.',
        wrongHint: 'Turbin perlu ditopang tinggi oleh Tiang agar mendapat angin kencang dan stabil.',
      },
      {
        id: 'pengontrol_angin',
        name: 'Pengontrol',
        shortRole: 'Menjaga tegangan listrik dari angin yang berubah-ubah agar aman.',
        wrongHint: 'Arus listrik dari generator diatur dulu oleh Pengontrol sebelum ke baterai.',
      },
      {
        id: 'baterai_angin',
        name: 'Baterai',
        shortRole: 'Menyimpan listrik supaya pendingin ikan tetap hidup saat angin reda.',
        wrongHint: 'Komponen terakhir adalah Baterai untuk menyimpan cadangan listrik pesisir.',
      },
    ],
    scienceTitle: 'Cara Kerja Turbin Angin Pesisir',
    energyFlowSteps: ['Energi Gerak Angin', 'Putaran Baling-baling & Poros', 'Listrik (Generator)'],
    sciencePoints: [
      'Gedung dan pepohonan memicu turbulensi yang melemahkan aliran angin.',
      'Saat kecepatan angin naik sedikit saja, daya listrik meningkat sangat tajam (sebanding pangkat tiga kecepatan angin).',
      'Memilih lokasi turbin harus menimbang kekuatan angin, biaya tiang, dan ruang aktivitas warga.',
    ],
    reflections: [
      {
        id: 'm3_r1',
        question: 'Mengapa turbin angin di belakang bangunan pesisir jarang berputar?',
        options: [
          {
            id: 'a',
            text: 'Bangunan menghalangi angin sehingga aliran melemah dan berputar tidak teratur',
            isCorrect: true,
            feedback:
              'Tepat! Hambatan bangunan menimbulkan turbulensi yang mengurangi tenaga dorong angin.',
          },
          {
            id: 'b',
            text: 'Warna cat bangunan menyerap semua listrik di kabel',
            isCorrect: false,
            feedback: 'Cat bangunan tidak memengaruhi listrik; yang berpengaruh adalah aliran angin.',
          },
          {
            id: 'c',
            text: 'Baling-baling hanya mau berputar di dalam ruangan tertutup',
            isCorrect: false,
            feedback: 'Di dalam ruangan justru tidak ada angin bebas untuk memutar baling-baling.',
          },
        ],
      },
      {
        id: 'm3_r2',
        question: 'Bagaimana perubahan daya listrik jika kecepatan angin meningkat lebih kencang?',
        options: [
          {
            id: 'a',
            text: 'Daya listrik naik tajam',
            isCorrect: true,
            feedback:
              'Betul! Kenaikan kecepatan angin menggandakan energi gerak yang masuk ke baling-baling.',
          },
          {
            id: 'b',
            text: 'Daya listrik selalu tetap sama',
            isCorrect: false,
            feedback: 'Daya turbin sangat peka terhadap kecepatan angin di ketinggian tiang.',
          },
          {
            id: 'c',
            text: 'Listrik berubah menjadi air laut',
            isCorrect: false,
            feedback: 'Turbin angin mengubah gerak udara menjadi energi listrik.',
          },
        ],
      },
      {
        id: 'm3_r3',
        question: 'Mengapa penempatan turbin angin di pesisir perlu mempertimbangkan nelayan?',
        options: [
          {
            id: 'a',
            text: 'Agar pasokan listrik tercapai tanpa mengganggu tempat perahu berlabuh',
            isCorrect: true,
            feedback:
              'Benar sekali! Solusi energi yang baik selalu memperhatikan kebutuhan dan keamanan warga.',
          },
          {
            id: 'b',
            text: 'Supaya ikan ikut memutar tiang turbin',
            isCorrect: false,
            feedback: 'Turbin diputar oleh angin di udara, bukan oleh ikan di laut.',
          },
          {
            id: 'c',
            text: 'Karena nelayan tidak membutuhkan pendingin ikan',
            isCorrect: false,
            feedback: 'Nelayan sangat butuh listrik pendingin ikan sekaligus dermaga yang aman.',
          },
        ],
      },
    ],
    notebookBase: {
      title: 'Turbin Angin Desa Pesisir',
      energyChain: 'Gerak Angin → Baling-baling & Poros → Generator → Baterai',
      keyLesson:
        'Daya angin naik tajam di tempat terbuka dan tinggi; pilih lokasi dengan menimbang daya, biaya, dan aktivitas warga.',
    },
  },
  {
    id: 4,
    slug: 'biomassa',
    title: 'Waste to Power – Energi Tersembunyi',
    shortLabel: 'Peternakan',
    locationName: 'Peternakan Warga',
    energyType: 'Biomassa (Biogas)',
    shortGoal:
      'Olah kotoran sapi dan sampah dapur di digester kedap udara menjadi biogas bersih dan pupuk organik.',
    problemHeadline:
      'Kotoran sapi dan sampah dapur menumpuk serta berbau, padahal bisa menjadi bahan bakar biogas.',
    dialogues: [
      {
        speaker: 'Pak Tono',
        role: 'Peternak Sapi',
        text: 'Kotoran sapi dan sampah dapur makin menumpuk di sekitar kandang. Baunya mulai mengganggu warga sekitar.',
      },
      {
        speaker: 'Rani',
        role: 'Insinyur Muda',
        text: 'Limbah organik itu bisa diurai mikroba di ruang kedap udara menjadi biogas! Ampasnya pun menjadi pupuk subur.',
      },
      {
        speaker: 'Pak Tono',
        role: 'Peternak Sapi',
        text: 'Hebat! Sebelum merakit, tentukan dulu apakah biogas kita utamakan untuk kompor memasak atau genset listrik.',
      },
    ],
    decisionPrompt:
      'Biogas hasil olahan limbah ternak siap disalurkan. Untuk kebutuhan apa biogas ini diprioritaskan?',
    decisions: [
      {
        id: 'm4_cooking',
        title: 'Biogas untuk Kompor Memasak Warga',
        shortTag: 'Hemat Biaya Dapur',
        description:
          'Menyalurkan biogas ke dapur warga untuk menggantikan kayu bakar dengan api biru bersih.',
        tradeoffNote: 'Warga hemat biaya bahan bakar → anggaran pulau di Misi 6 dan LAB bertambah.',
        simEffectLabel: 'Api kompor menyala biru stabil jika campuran seimbang dan digester rapat.',
        nextMissionEffect:
          'Warga hemat biaya → bonus anggaran pulau +20 poin untuk Misi 6 Summit dan ENERGENZ LAB.',
      },
      {
        id: 'm4_electricity',
        title: 'Biogas untuk Genset Listrik Cadangan',
        shortTag: 'Pasokan 24 Jam Anti Cuaca',
        description:
          'Menggerakkan genset listrik yang tidak bergantung matahari, hujan, ataupun angin.',
        tradeoffNote: 'Memperkuat cadangan listrik pulau saat menghadapi krisis cuaca di Misi 5.',
        simEffectLabel: 'Genset menyalakan lampu stabil saat tekanan biogas tinggi dan tanpa bocor.',
        nextMissionEffect:
          'Tambahan cadangan listrik biomassa (+18 daya) siap menopang krisis di Misi 5 dan ENERGENZ LAB.',
      },
    ],
    puzzleIntro:
      'Susun 6 komponen instalasi biogas dari pencampuran bahan organik hingga kompor/genset dan pupuk.',
    puzzleParts: [
      {
        id: 'bak_pencampur',
        name: 'Bak Pencampur',
        shortRole: 'Mencampur kotoran sapi, sampah dapur, dan air hingga merata.',
        wrongHint: 'Proses dimulai di Bak Pencampur untuk mengaduk limbah organik dengan air.',
      },
      {
        id: 'digester',
        name: 'Digester Kedap Udara',
        shortRole: 'Ruang tertutup tanpa oksigen tempat mikroba menghasilkan biogas.',
        wrongHint: 'Campuran organik dialirkan ke Digester Kedap Udara agar mikroba bekerja.',
      },
      {
        id: 'penampung_gas',
        name: 'Penampung Gas',
        shortRole: 'Menampung biogas yang terkumpul di bagian atas digester.',
        wrongHint: 'Gas yang terbentuk dikumpulkan terlebih dahulu di Penampung Gas.',
      },
      {
        id: 'pipa_gas',
        name: 'Pipa',
        shortRole: 'Menyalurkan biogas secara rapat dan aman ke tujuan.',
        wrongHint: 'Dari Penampung Gas, gas dialirkan melalui Pipa yang kedap.',
      },
      {
        id: 'kompor_genset',
        name: 'Kompor / Genset',
        shortRole: 'Memanfaatkan biogas menjadi panas memasak atau tenaga listrik.',
        wrongHint: 'Pipa menyalurkan gas langsung ke Kompor atau Genset.',
      },
      {
        id: 'wadah_pupuk',
        name: 'Wadah Pupuk',
        shortRole: 'Menampung ampas organik kaya nutrisi untuk pupuk tanaman.',
        wrongHint: 'Sisa olahan keluar ke Wadah Pupuk agar menjadi pupuk alami yang bermanfaat.',
      },
    ],
    scienceTitle: 'Cara Kerja Pembangkit Biomassa (Biogas)',
    energyFlowSteps: ['Limbah Organik + Air', 'Penguraian Tanpa Oksigen', 'Biogas & Pupuk'],
    sciencePoints: [
      'Mikroba mengurai kotoran ternak dan sisa dapur tanpa oksigen (anaerob) menjadi biogas.',
      'Campuran bahan organik dan air yang seimbang membuat produksi gas optimal.',
      'Digester dan pipa tidak boleh bocor agar gas tidak terbuang dan tetap aman.',
    ],
    reflections: [
      {
        id: 'm4_r1',
        question: 'Bagaimana biogas bisa terbentuk di dalam digester?',
        options: [
          {
            id: 'a',
            text: 'Bahan organik diurai mikroba di ruang tertutup tanpa oksigen',
            isCorrect: true,
            feedback: 'Benar! Fermentasi anaerob tanpa oksigen mengubah limbah menjadi biogas.',
          },
          {
            id: 'b',
            text: 'Limbah dijemur di ruang terbuka hingga kering kerontang',
            isCorrect: false,
            feedback: 'Di ruang terbuka oksigen masuk dan gas menguap sehingga biogas tidak tertampung.',
          },
          {
            id: 'c',
            text: 'Kaleng dan kaca direndam dalam air dingin',
            isCorrect: false,
            feedback: 'Hanya bahan organik (seperti kotoran sapi dan sisa dapur) yang bisa diurai mikroba.',
          },
        ],
      },
      {
        id: 'm4_r2',
        question: 'Apa akibatnya jika digester atau pipa biogas mengalami kebocoran?',
        options: [
          {
            id: 'a',
            text: 'Gas yang tertampung berkurang dan berisiko bahaya jika dekat api',
            isCorrect: true,
            feedback:
              'Tepat! Tutup saluran gas segera dan minta orang dewasa memperbaiki kebocoran.',
          },
          {
            id: 'b',
            text: 'Produksi gas bertambah menjadi dua kali lipat',
            isCorrect: false,
            feedback: 'Lubang membuat gas keluar dan udara masuk sehingga tekanan gas anjlok.',
          },
          {
            id: 'c',
            text: 'Tidak ada pengaruh sama sekali pada kompor',
            isCorrect: false,
            feedback: 'Tekanan gas turun membuat api kompor melemah atau mati.',
          },
        ],
      },
      {
        id: 'm4_r3',
        question: 'Apa manfaat lain dari instalasi biogas selain menghasilkan energi?',
        options: [
          {
            id: 'a',
            text: 'Mengurangi bau limbah dan menghasilkan pupuk organik dari ampasnya',
            isCorrect: true,
            feedback: 'Hebat! Limbah tertangani bersih dan petani memperoleh pupuk alami gratis.',
          },
          {
            id: 'b',
            text: 'Membuat sungai desa menjadi kering',
            isCorrect: false,
            feedback: 'Biogas justru mencegah kotoran mencemari aliran sungai desa.',
          },
          {
            id: 'c',
            text: 'Menghasilkan plastik dan besi baru',
            isCorrect: false,
            feedback: 'Ampas biogas berupa lumpur organik subur untuk tanaman.',
          },
        ],
      },
    ],
    notebookBase: {
      title: 'Biomassa & Biogas Peternakan',
      energyChain: 'Limbah Organik → Fermentasi Tanpa Oksigen → Biogas & Pupuk',
      keyLesson:
        'Campuran kotoran-air yang seimbang dan digester kedap udara menghasilkan biogas melimpah plus pupuk organik.',
    },
  },
  {
    id: 5,
    slug: 'gabungan',
    title: 'System Under Pressure – Saat Sistem Diuji',
    shortLabel: 'Krisis Jaringan',
    locationName: 'Pusat Jaringan Pulau',
    energyType: 'Sistem Gabungan',
    shortGoal:
      'Diagnosis gangguan bertahap (debit turun, panel berdebu, kabel putus), atur prioritas beban, dan jaga pasokan pulau.',
    problemHeadline:
      'Kemarau, mendung, dan lonjakan pemakaian datang bersamaan! Pasokan listrik pulau anjlok dan tiga gangguan muncul bertahap.',
    dialogues: [
      {
        speaker: 'Rani',
        role: 'Insinyur Muda',
        text: 'Darurat energi! Kemarau membuat sungai surut, awan mendung menutupi atap, dan pemakaian listrik melonjak tajam.',
      },
      {
        speaker: 'Dokter Maya',
        role: 'Kepala Puskesmas',
        text: 'Puskesmas butuh listrik untuk lemari vaksin! Di saat bersamaan sekolah, pendingin ikan, dan rumah warga juga menyala.',
      },
      {
        speaker: 'Rani',
        role: 'Insinyur Muda',
        text: 'Kita harus menentukan siapa yang didahulukan saat daya tipis, lalu mendiagnosis setiap kerusakan sebelum memperbaikinya!',
      },
    ],
    decisionPrompt:
      'Saat pasokan pulau tertekan oleh kemarau dan mendung, fasilitas mana yang kamu dahulukan sebagai prioritas utama?',
    decisions: [
      {
        id: 'm5_prio_puskesmas',
        title: 'Dahulukan Puskesmas (Layanan Kesehatan)',
        shortTag: 'Keselamatan Warga',
        description:
          'Menjamin listrik lemari vaksin dan ruang perawatan tidak pernah padam saat krisis.',
        tradeoffNote: 'Kesehatan warga aman sepenuhnya, fasilitas lain berbagi sisa daya secara bergilir.',
        simEffectLabel: 'Beban kritis terkendali (kebutuhan darurat 35 daya aman duluan).',
        nextMissionEffect: 'Kepercayaan warga terhadap sistem darurat meningkat (+8 kepuasan di Misi 6).',
      },
      {
        id: 'm5_prio_sekolah',
        title: 'Dahulukan Sekolah (Kegiatan Belajar)',
        shortTag: 'Pendidikan Aktif',
        description:
          'Menjaga lampu dan perangkat belajar di sekolah tetap menyala sepanjang hari.',
        tradeoffNote: 'Kegiatan belajar lancar, tetapi cadangan untuk puskesmas dan nelayan harus ekstra cepat dipulihkan.',
        simEffectLabel: 'Beban ruang kelas terpenuhi, perlu segera memperbaiki gangguan agar puskesmas aman.',
        nextMissionEffect: 'Sekolah aktif penuh, namun warga meminta sistem lebih tangguh di Misi 6.',
      },
      {
        id: 'm5_prio_pendingin',
        title: 'Dahulukan Pendingin Ikan (Ekonomi Nelayan)',
        shortTag: 'Jaga Hasil Tangkapan',
        description:
          'Menjaga suhu ruang pendingin agar hasil tangkapan ikan nelayan tidak membusuk.',
        tradeoffNote: 'Ekonomi desa terselamatkan (+10 anggaran di Misi 6), tetapi layanan lain menunggu pemulihan.',
        simEffectLabel: 'Pendingin ikan aman, segera diagnosis 3 kerusakan agar seluruh pulau kembali normal.',
        nextMissionEffect: 'Hasil ikan terjual baik → tambahan anggaran +10 poin untuk Misi 6 Summit.',
      },
      {
        id: 'm5_prio_rumah',
        title: 'Dahulukan Rumah Warga (Penerangan Merata)',
        shortTag: 'Kenyamanan Warga',
        description:
          'Menjaga penerangan rumah-rumah warga tetap menyala bersama di sore hari.',
        tradeoffNote: 'Warga merasa tenang, tetapi beban rumah besar sehingga pasokan harus cepat ditambah.',
        simEffectLabel: 'Beban rumah tinggi; wajib mengaktifkan cadangan dan memperbaiki seluruh kerusakan.',
        nextMissionEffect: 'Warga tenang, namun kebutuhan beban besar mendorong diversifikasi sumber di Misi 6.',
      },
    ],
    puzzleIntro:
      'Susun 5 urutan koneksi jaringan cadangan dan prioritas beban agar sistem pulau tahan krisis.',
    puzzleParts: [
      {
        id: 'sumber_gabungan',
        name: '4 Sumber Energi Pulau',
        shortRole: 'Menggabungkan mikrohidro, surya, angin, dan biogas dalam satu jaringan.',
        wrongHint: 'Jaringan gabungan dimulai dari mengumpulkan pasokan 4 Sumber Energi Pulau.',
      },
      {
        id: 'panel_cadangan',
        name: 'Panel Kontrol & Cadangan',
        shortRole: 'Mengalihkan cadangan baterai dan membagi arus ke jalur prioritas.',
        wrongHint: 'Semua sumber terhubung dulu ke Panel Kontrol & Cadangan agar bisa diatur.',
      },
      {
        id: 'jalur_puskesmas',
        name: 'Jalur Prioritas Puskesmas',
        shortRole: 'Menerima pasokan pertama agar layanan kesehatan tidak padam.',
        wrongHint: 'Dari Panel Kontrol, jalur keselamatan pertama selalu ke Jalur Prioritas Puskesmas.',
      },
      {
        id: 'jalur_sekolah_ikan',
        name: 'Jalur Sekolah & Pendingin Ikan',
        shortRole: 'Mendukung pendidikan dan penyimpanan hasil tangkapan nelayan.',
        wrongHint: 'Setelah layanan darurat aman, arus mengalir ke Jalur Sekolah & Pendingin Ikan.',
      },
      {
        id: 'jalur_rumah',
        name: 'Jalur Rumah Warga',
        shortRole: 'Menerangi rumah penduduk ketika pasokan utama dan cadangan mencukupi.',
        wrongHint: 'Tahap akhir distribusi beban adalah Jalur Rumah Warga secara merata.',
      },
    ],
    scienceTitle: 'Berpikir Sistem Saat Jaringan Diuji',
    energyFlowSteps: ['Deteksi Gangguan', 'Diagnosis Penyebab', 'Perbaiki & Alihkan Cadangan'],
    sciencePoints: [
      'Satu gangguan seperti kabel putus atau panel berdebu bisa memengaruhi pasokan seluruh pulau.',
      'Mendiagnosis akar penyebab sebelum bertindak mencegah perbaikan yang salah sasaran.',
      'Keputusan di misi sebelumnya menentukan seberapa kuat cadangan baterai dan pasokan saat krisis.',
    ],
    reflections: [
      {
        id: 'm5_r1',
        question: 'Mengapa kita perlu mendiagnosis penyebab masalah terlebih dahulu sebelum memperbaiki alat?',
        options: [
          {
            id: 'a',
            text: 'Agar tindakan perbaikan tepat sasaran pada komponen yang bermasalah',
            isCorrect: true,
            feedback:
              'Tepat! Misalnya jika kabel putus, membersihkan panel saja tidak akan mengalirkan listrik.',
          },
          {
            id: 'b',
            text: 'Supaya semua alat bisa dimatikan selamanya',
            isCorrect: false,
            feedback: 'Diagnosis bertujuan memulihkan sistem secepat dan setepat mungkin.',
          },
          {
            id: 'c',
            text: 'Karena cuaca akan otomatis cerah jika kita menebak acak',
            isCorrect: false,
            feedback: 'Kita tidak bisa mengubah cuaca, tetapi kita bisa memperbaiki alat dan mengatur cadangan.',
          },
        ],
      },
      {
        id: 'm5_r2',
        question: 'Mengapa menggabungkan beberapa sumber energi lebih aman saat kemarau dan mendung?',
        options: [
          {
            id: 'a',
            text: 'Saat satu sumber melemah, sumber lain dan baterai cadangan tetap menopang pasokan',
            isCorrect: true,
            feedback:
              'Benar sekali! Diversifikasi sumber energi membuat sistem pulau jauh lebih tangguh.',
          },
          {
            id: 'b',
            text: 'Karena semua sumber pasti mati pada waktu bersamaan',
            isCorrect: false,
            feedback: 'Justru kelebihan gabungan energi adalah angin dan biogas tetap aktif saat mendung atau kemarau.',
          },
          {
            id: 'c',
            text: 'Agar tidak perlu menggunakan kabel sama sekali',
            isCorrect: false,
            feedback: 'Jaringan tetap membutuhkan kabel dan panel kontrol untuk menyalurkan listrik.',
          },
        ],
      },
      {
        id: 'm5_r3',
        question: 'Ketika pasokan listrik darurat terbatas, mengapa pengaturan prioritas beban sangat penting?',
        options: [
          {
            id: 'a',
            text: 'Agar layanan paling penting seperti puskesmas tetap menyala sambil pemulihan berjalan',
            isCorrect: true,
            feedback:
              'Hebat! Mengatur prioritas melindungi keselamatan warga sambil teknisi memulihkan sistem.',
          },
          {
            id: 'b',
            text: 'Supaya beban pemakaian bertambah dua kali lipat',
            isCorrect: false,
            feedback: 'Saat krisis, beban justru diatur hemat agar pasokan cukup bagi kebutuhan utama.',
          },
          {
            id: 'c',
            text: 'Agar baterai cepat habis tanpa arah',
            isCorrect: false,
            feedback: 'Prioritas beban memastikan energi baterai dipakai pada tempat yang paling mendesak.',
          },
        ],
      },
    ],
    notebookBase: {
      title: 'Manajemen Krisis Sistem Gabungan',
      energyChain: 'Diagnosis Gangguan → Perbaikan Tepat → Prioritas Beban & Cadangan',
      keyLesson:
        'Sistem energi saling terhubung; diagnosis penyebab sebelum memperbaiki dan gunakan jaringan multisumber agar tahan krisis.',
    },
  },
  {
    id: 6,
    slug: 'summit',
    title: 'Energy Decision Summit – Rancang Masa Depan Energi',
    shortLabel: 'Summit Pulau',
    locationName: 'Balai Pulau ENERGENZ',
    energyType: 'Rencana Energi Pulau',
    shortGoal:
      'Tempatkan sumber energi di lokasi cocok, simulasikan Musim Hujan & Kemarau, lalu pilih alasan rencana energimu.',
    problemHeadline:
      'Dewan Pulau ENERGENZ mengundangmu menyusun rencana energi jangka panjang dengan anggaran terbatas.',
    dialogues: [
      {
        speaker: 'Ibu Bupati',
        role: 'Ketua Dewan Pulau',
        text: 'Selamat datang di Energy Decision Summit! Semua pelajaranmu dari Misi 1 sampai 5 akan diuji di sini.',
      },
      {
        speaker: 'Rani',
        role: 'Insinyur Muda',
        text: 'Rencanamu harus mampu menyalakan pulau di Musim Hujan maupun Musim Kemarau sesuai anggaran, ramah lingkungan, dan diterima warga.',
      },
      {
        speaker: 'Ibu Bupati',
        role: 'Ketua Dewan Pulau',
        text: 'Ingat, tidak ada satu jawaban tunggal yang pasti benar. Yang terpenting adalah alasan ilmiah di balik keputusanmu!',
      },
    ],
    decisionPrompt:
      'Pilih prinsip utama yang menjadi alasan rencana energi masa depan pulau versimu:',
    decisions: [
      {
        id: 'm6_reason_balanced',
        title: 'Seimbang Antar 4 Sumber (Tahan Segala Musim)',
        shortTag: 'Ketahanan Sistem',
        description:
          'Menggabungkan mikrohidro, surya, angin, dan biogas agar pulau aman di musim hujan maupun kemarau.',
        tradeoffNote: 'Sangat tangguh di segala cuaca; butuh penataan anggaran yang cermat di tiap sektor.',
        simEffectLabel: 'Bonus stabilitas pasokan antar musim dan kepuasan warga merata.',
        nextMissionEffect: 'Rencana pulau seimbang membuka ENERGENZ LAB dengan kesiapan penuh.',
      },
      {
        id: 'm6_reason_eco',
        title: 'Prioritas Ramah Lingkungan & Kelestarian Alam',
        shortTag: 'Jejak Alam Minimal',
        description:
          'Menjaga debit sungai tetap alami dan memaksimalkan panel surya atap serta pengolahan limbah biogas.',
        tradeoffNote: 'Dampak lingkungan sangat bersih; perlu baterai & biogas cukup saat hujan berkepanjangan.',
        simEffectLabel: 'Skor kelestarian lingkungan sangat tinggi dan warga menyukai pulau yang hijau.',
        nextMissionEffect: 'Pulau menjadi percontohan energi hijau saat masuk ke ENERGENZ LAB.',
      },
      {
        id: 'm6_reason_budget',
        title: 'Efisiensi Biaya & Kemandirian Warga',
        shortTag: 'Hemat Anggaran',
        description:
          'Memilih kombinasi paling hemat biaya yang tetap mencukupi listrik warga di dua musim.',
        tradeoffNote: 'Sisa dana bisa dipakai perawatan rutin; cadangan daya tidak terlalu besar jika beban naik.',
        simEffectLabel: 'Batas anggaran lebih mudah dipenuhi dan biaya perawatan jangka panjang ringan.',
        nextMissionEffect: 'Sisa anggaran mendukung eksperimen lanjutan di ENERGENZ LAB.',
      },
    ],
    puzzleIntro:
      'Cocokkan 5 penempatan sumber dan pengatur energi pada lokasi pulau yang paling tepat secara berurutan.',
    puzzleParts: [
      {
        id: 'loc_sungai',
        name: 'Lereng Sungai → Mikrohidro',
        shortRole: 'Memanfaatkan beda tinggi sungai pegunungan dengan debit terbagi adil.',
        wrongHint: 'Mulailah dari potensi air di Lereng Sungai → Mikrohidro.',
      },
      {
        id: 'loc_atap',
        name: 'Atap Sekolah & Rumah → Panel Surya',
        shortRole: 'Memanfaatkan ruang atap terbuka tanpa menebang pepohonan.',
        wrongHint: 'Selanjutnya pasang di area cerah tanpa lahan baru: Atap Sekolah & Rumah → Panel Surya.',
      },
      {
        id: 'loc_pesisir',
        name: 'Tanjung Pesisir → Turbin Angin',
        shortRole: 'Menangkap angin laut kencang di ruang terbuka aman dari dermaga.',
        wrongHint: 'Untuk tenaga angin, tempatkan di Tanjung Pesisir → Turbin Angin.',
      },
      {
        id: 'loc_kandang',
        name: 'Sentra Peternakan → Biogas',
        shortRole: 'Mengolah limbah ternak dan dapur langsung di dekat sumbernya.',
        wrongHint: 'Biomassa paling efektif ditempatkan di Sentra Peternakan → Biogas.',
      },
      {
        id: 'loc_grid',
        name: 'Pusat Jaringan → Baterai & Panel Kontrol',
        shortRole: 'Menyatukan keempat sumber agar saling menopang di musim hujan dan kemarau.',
        wrongHint: 'Terakhir, seluruh sumber dihubungkan ke Pusat Jaringan → Baterai & Panel Kontrol.',
      },
    ],
    scienceTitle: 'Merancang Masa Depan Energi Terbarukan',
    energyFlowSteps: ['Potensi Lokal Pulau', 'Bauran 4 Sumber', 'Hujan & Kemarau Aman', 'Warga & Alam Sejahtera'],
    sciencePoints: [
      'Setiap lokasi punya potensi berbeda: air di lereng, matahari di atap, angin di pesisir, biogas di peternakan.',
      'Rencana energi yang baik selalu diuji lintas musim (hujan dan kemarau) agar tidak bergantung satu sumber.',
      'Keputusan energi menimbang empat hal bersama: pasokan listrik, biaya, dampak lingkungan, dan kepuasan warga.',
    ],
    reflections: [
      {
        id: 'm6_r1',
        question: 'Mengapa rencana energi pulau harus diuji pada Musim Hujan dan Musim Kemarau sekaligus?',
        options: [
          {
            id: 'a',
            text: 'Karena kekuatan air, matahari, dan angin berubah mengikuti musim',
            isCorrect: true,
            feedback:
              'Benar! Saat kemarau sungai surut tapi matahari kuat; saat hujan matahari berkurang tapi sungai dan angin kuat.',
          },
          {
            id: 'b',
            text: 'Karena semua sumber energi selalu menghasilkan daya sama di tiap musim',
            isCorrect: false,
            feedback: 'Setiap sumber terbarukan dipengaruhi alam, kecuali biogas yang stabil dari limbah organik.',
          },
          {
            id: 'c',
            text: 'Agar warga hanya memakai listrik di musim hujan saja',
            isCorrect: false,
            feedback: 'Warga membutuhkan listrik yang andal sepanjang tahun di semua musim.',
          },
        ],
      },
      {
        id: 'm6_r2',
        question: 'Faktor apa saja yang perlu ditimbang saat memilih komposisi sumber energi dengan dana terbatas?',
        options: [
          {
            id: 'a',
            text: 'Potensi alam setempat, kebutuhan pasokan, biaya, dampak lingkungan, dan kepuasan warga',
            isCorrect: true,
            feedback:
              'Sempurna! Itulah inti berpikir sistem dalam merancang masa depan energi berkelanjutan.',
          },
          {
            id: 'b',
            text: 'Hanya memilih alat yang paling mahal tanpa melihat lokasi',
            isCorrect: false,
            feedback: 'Alat mahal tidak efektif jika dipasang di lokasi yang tidak cocok dengan potensi alamnya.',
          },
          {
            id: 'c',
            text: 'Meniru pulau lain tanpa memeriksa sungai, angin, dan dana sendiri',
            isCorrect: false,
            feedback: 'Setiap wilayah memiliki kondisi alam dan kebutuhan warga yang unik.',
          },
        ],
      },
      {
        id: 'm6_r3',
        question: 'Mengapa di Energy Decision Summit tidak ada satu jawaban tunggal yang pasti benar?',
        options: [
          {
            id: 'a',
            text: 'Karena ada beberapa kombinasi seimbang yang berhasil, masing-masing dengan pertimbangan biaya dan lingkungan',
            isCorrect: true,
            feedback:
              'Tepat sekali! Selama kebutuhan warga terpenuhi dan alasan ilmiahnya kuat, beberapa rancangan bisa sama-sama baik.',
          },
          {
            id: 'b',
            text: 'Karena pilihan apa pun pasti salah',
            isCorrect: false,
            feedback: 'Justru ada banyak cara kreatif dan ilmiah untuk menyusun bauran energi yang sukses.',
          },
          {
            id: 'c',
            text: 'Karena listrik tidak dibutuhkan oleh pulau',
            isCorrect: false,
            feedback: 'Pulau membutuhkan pasokan listrik yang cukup, terjangkau, dan ramah lingkungan.',
          },
        ],
      },
    ],
    notebookBase: {
      title: 'Rencana Energi Pulau ENERGENZ',
      energyChain: 'Potensi Lokal + Bauran 4 Sumber → Tahan Hujan & Kemarau',
      keyLesson:
        'Rancangan energi terbaik memadukan potensi lokal, keseimbangan biaya, kelestarian lingkungan, dan kepuasan warga.',
    },
  },
];

export function getMissionById(id: MissionId): MissionConfig {
  return MISSIONS.find((m) => m.id === id) ?? MISSIONS[0];
}
