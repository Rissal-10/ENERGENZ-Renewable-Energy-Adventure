import type { TestOption, TestQuestion } from '../types/game';

export const PRE_TEST_QUESTIONS: TestQuestion[] = [
  {
    number: 1,
    concept: 'Sumber Energi Mikrohidro',
    prompt: 'Mikrohidro memanfaatkan energi dari:',
    options: [
      { id: 'pre1a', text: 'air yang mengalir dan jatuh', isCorrect: true },
      { id: 'pre1b', text: 'panas tanah', isCorrect: false },
      { id: 'pre1c', text: 'air mendidih', isCorrect: false },
      { id: 'pre1d', text: 'cahaya bulan', isCorrect: false },
    ],
  },
  {
    number: 2,
    concept: 'Fungsi Generator',
    prompt: 'Bagian yang mengubah gerak putar menjadi listrik:',
    options: [
      { id: 'pre2a', text: 'pipa', isCorrect: false },
      { id: 'pre2b', text: 'generator', isCorrect: true },
      { id: 'pre2c', text: 'bendung', isCorrect: false },
      { id: 'pre2d', text: 'sakelar', isCorrect: false },
    ],
  },
  {
    number: 3,
    concept: 'Gangguan Aliran Mikrohidro',
    prompt: 'Jika aliran ke kincir terhalang batu:',
    options: [
      { id: 'pre3a', text: 'lampu makin terang', isCorrect: false },
      { id: 'pre3b', text: 'tidak ada perubahan', isCorrect: false },
      { id: 'pre3c', text: 'lampu bisa meredup', isCorrect: true },
      { id: 'pre3d', text: 'air berubah jadi listrik', isCorrect: false },
    ],
  },
  {
    number: 4,
    concept: 'Lokasi Turbin Angin',
    prompt: 'Turbin angin paling baik dipasang di:',
    options: [
      { id: 'pre4a', text: 'belakang gedung tinggi', isCorrect: false },
      { id: 'pre4b', text: 'tempat terbuka berangin', isCorrect: true },
      { id: 'pre4c', text: 'dalam ruangan', isCorrect: false },
      { id: 'pre4d', text: 'bawah pohon rindang', isCorrect: false },
    ],
  },
  {
    number: 5,
    concept: 'Perubahan Energi Panel Surya',
    prompt: 'Panel surya mengubah:',
    options: [
      { id: 'pre5a', text: 'cahaya menjadi listrik', isCorrect: true },
      { id: 'pre5b', text: 'angin menjadi panas', isCorrect: false },
      { id: 'pre5c', text: 'listrik menjadi air', isCorrect: false },
      { id: 'pre5d', text: 'suara menjadi cahaya', isCorrect: false },
    ],
  },
  {
    number: 6,
    concept: 'Penyimpanan Energi Baterai',
    prompt: 'Agar lampu surya menyala di malam hari, diperlukan:',
    options: [
      { id: 'pre6a', text: 'kincir', isCorrect: false },
      { id: 'pre6b', text: 'baterai', isCorrect: true },
      { id: 'pre6c', text: 'pipa', isCorrect: false },
      { id: 'pre6d', text: 'kompor', isCorrect: false },
    ],
  },
  {
    number: 7,
    concept: 'Hambatan Panel Surya',
    prompt: 'Panel yang tertutup bayangan akan:',
    options: [
      { id: 'pre7a', text: 'menghasilkan listrik lebih banyak', isCorrect: false },
      { id: 'pre7b', text: 'tetap sama', isCorrect: false },
      { id: 'pre7c', text: 'menghasilkan listrik lebih sedikit', isCorrect: true },
      { id: 'pre7d', text: 'menghasilkan gas', isCorrect: false },
    ],
  },
  {
    number: 8,
    concept: 'Bahan & Proses Biogas',
    prompt: 'Bahan yang bisa menjadi biogas:',
    options: [
      { id: 'pre8a', text: 'pecahan kaca', isCorrect: false },
      { id: 'pre8b', text: 'kotoran sapi', isCorrect: true },
      { id: 'pre8c', text: 'batu', isCorrect: false },
      { id: 'pre8d', text: 'kaleng', isCorrect: false },
    ],
  },
  {
    number: 9,
    concept: 'Kebocoran Sistem Biogas',
    prompt: 'Jika tempat pembuatan biogas bocor:',
    options: [
      { id: 'pre9a', text: 'gas yang tertampung berkurang', isCorrect: true },
      { id: 'pre9b', text: 'gas bertambah', isCorrect: false },
      { id: 'pre9c', text: 'listrik surya naik', isCorrect: false },
      { id: 'pre9d', text: 'tidak berpengaruh', isCorrect: false },
    ],
  },
  {
    number: 10,
    concept: 'Keputusan Berpikir Sistem',
    prompt: 'Air sungai dipakai turbin dan sawah. Keputusan yang tepat:',
    options: [
      { id: 'pre10a', text: 'semua untuk turbin', isCorrect: false },
      { id: 'pre10b', text: 'semua dibuang', isCorrect: false },
      { id: 'pre10c', text: 'dibagi sesuai kebutuhan keduanya', isCorrect: true },
      { id: 'pre10d', text: 'menutup sungai', isCorrect: false },
    ],
  },
];

export const POST_TEST_QUESTIONS: TestQuestion[] = [
  {
    number: 1,
    concept: 'Sumber Energi Mikrohidro',
    prompt: 'Sumber tenaga pembangkit mikrohidro adalah:',
    options: [
      { id: 'post1a', text: 'aliran air dari tempat lebih tinggi', isCorrect: true },
      { id: 'post1b', text: 'asap dapur', isCorrect: false },
      { id: 'post1c', text: 'air dalam botol tertutup', isCorrect: false },
      { id: 'post1d', text: 'pasir sungai', isCorrect: false },
    ],
  },
  {
    number: 2,
    concept: 'Fungsi Generator',
    prompt: 'Turbin sudah berputar tetapi tidak ada listrik. Yang perlu diperiksa:',
    options: [
      { id: 'post2a', text: 'warna pipa', isCorrect: false },
      { id: 'post2b', text: 'generator dan kabelnya', isCorrect: true },
      { id: 'post2c', text: 'jumlah ikan', isCorrect: false },
      { id: 'post2d', text: 'bentuk atap', isCorrect: false },
    ],
  },
  {
    number: 3,
    concept: 'Gangguan Aliran Mikrohidro',
    prompt: 'Saat musim kemarau debit sungai turun. Akibatnya:',
    options: [
      { id: 'post3a', text: 'daya listrik bisa turun', isCorrect: true },
      { id: 'post3b', text: 'daya pasti naik', isCorrect: false },
      { id: 'post3c', text: 'generator jadi panel surya', isCorrect: false },
      { id: 'post3d', text: 'tidak berpengaruh', isCorrect: false },
    ],
  },
  {
    number: 4,
    concept: 'Lokasi Turbin Angin',
    prompt: 'Turbin di halaman sekolah jarang berputar. Penyebab paling mungkin:',
    options: [
      { id: 'post4a', text: 'lampu terlalu banyak warna', isCorrect: false },
      { id: 'post4b', text: 'angin terhalang bangunan', isCorrect: true },
      { id: 'post4c', text: 'baterai berwarna hitam', isCorrect: false },
      { id: 'post4d', text: 'siswa memakai seragam', isCorrect: false },
    ],
  },
  {
    number: 5,
    concept: 'Perubahan Energi Panel Surya',
    prompt: 'Urutan perubahan energi panel surya:',
    options: [
      { id: 'post5a', text: 'cahaya → listrik', isCorrect: true },
      { id: 'post5b', text: 'listrik → cahaya matahari', isCorrect: false },
      { id: 'post5c', text: 'gerak → cahaya matahari', isCorrect: false },
      { id: 'post5d', text: 'gas → angin', isCorrect: false },
    ],
  },
  {
    number: 6,
    concept: 'Penyimpanan Energi Baterai',
    prompt: 'Lampu surya cepat padam di malam hari. Salah satu penyebabnya:',
    options: [
      { id: 'post6a', text: 'baterai tidak terisi penuh', isCorrect: true },
      { id: 'post6b', text: 'sungai terlalu deras', isCorrect: false },
      { id: 'post6c', text: 'digester terlalu besar', isCorrect: false },
      { id: 'post6d', text: 'angin terlalu pelan', isCorrect: false },
    ],
  },
  {
    number: 7,
    concept: 'Hambatan Panel Surya',
    prompt: 'Panel berdebu tebal sebaiknya:',
    options: [
      { id: 'post7a', text: 'ditutup kain', isCorrect: false },
      { id: 'post7b', text: 'dibersihkan dengan aman', isCorrect: true },
      { id: 'post7c', text: 'dicat', isCorrect: false },
      { id: 'post7d', text: 'dipindah ke bawah pohon', isCorrect: false },
    ],
  },
  {
    number: 8,
    concept: 'Bahan & Proses Biogas',
    prompt: 'Gas pada biogas muncul karena bahan organik:',
    options: [
      { id: 'post8a', text: 'diurai mikroba tanpa oksigen', isCorrect: true },
      { id: 'post8b', text: 'dijemur sampai kering', isCorrect: false },
      { id: 'post8c', text: 'dicampur batu', isCorrect: false },
      { id: 'post8d', text: 'dibekukan', isCorrect: false },
    ],
  },
  {
    number: 9,
    concept: 'Kebocoran Sistem Biogas',
    prompt: 'Pipa gas biogas berlubang. Tindakan tepat:',
    options: [
      { id: 'post9a', text: 'menyalakan api di dekat lubang', isCorrect: false },
      { id: 'post9b', text: 'membiarkannya', isCorrect: false },
      { id: 'post9c', text: 'menutup aliran gas dan minta orang dewasa memperbaiki', isCorrect: true },
      { id: 'post9d', text: 'menambah kotoran', isCorrect: false },
    ],
  },
  {
    number: 10,
    concept: 'Keputusan Berpikir Sistem',
    prompt: 'Desa punya dana terbatas. Cara terbaik memilih sumber energi:',
    options: [
      { id: 'post10a', text: 'pilih yang paling mahal', isCorrect: false },
      { id: 'post10b', text: 'sesuaikan potensi alam, kebutuhan, biaya, dan lingkungan', isCorrect: true },
      { id: 'post10c', text: 'pilih yang warnanya menarik', isCorrect: false },
      { id: 'post10d', text: 'tiru desa lain tanpa memeriksa', isCorrect: false },
    ],
  },
];

/**
 * Deterministic Fisher-Yates shuffle seeded by sessionId + question number
 * so option order is randomized per player yet stable while answering.
 */
export function shuffleOptions(options: TestOption[], seedStr: string): TestOption[] {
  let hash = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    hash ^= seedStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const copy = [...options];
  for (let i = copy.length - 1; i > 0; i--) {
    hash ^= hash << 13;
    hash ^= hash >>> 17;
    hash ^= hash << 5;
    const j = Math.abs(hash) % (i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}
