import type { DictionaryTerm } from '../types/game';

export const LEARNING_OBJECTIVES: string[] = [
  'Menjelaskan perubahan energi pada pembangkit mikrohidro, turbin angin, panel surya, dan biomassa.',
  'Menyebutkan komponen utama tiap alat energi terbarukan beserta fungsinya.',
  'Menjelaskan akibat yang terjadi jika salah satu bagian dalam sistem energi bermasalah.',
  'Menimbang keputusan energi berdasarkan biaya, dampak lingkungan, dan kebutuhan warga desa.',
];

export const HOW_TO_PLAY_STEPS = [
  {
    step: 1,
    title: 'Ikuti Cerita & Ambil Keputusan',
    description:
      'Baca dialog warga desa, temukan masalah energinya, lalu pilih keputusan terbaik dengan menimbang warga, biaya, dan alam.',
  },
  {
    step: 2,
    title: 'Rakit Alat & Uji di Simulasi 3D',
    description:
      'Susun komponen pembangkit sesuai urutan kerja. Geser pengatur simulasi sampai lampu desa menyala terang dengan aman!',
  },
  {
    step: 3,
    title: 'Jawab Refleksi & Buka ENERGENZ LAB',
    description:
      'Kumpulkan XP dari misi dan refleksi, kumpulkan catatan di Buku Catatan Energi, lalu rancang jaringan listrik desa di ENERGENZ LAB.',
  },
];

export const DICTIONARY_TERMS: DictionaryTerm[] = [
  {
    term: 'Mikrohidro',
    category: 'Mikrohidro',
    definition: 'Pembangkit listrik berskala kecil yang memanfaatkan aliran dan jatuhnya air sungai.',
    example: 'Sungai di desa pegunungan yang dialirkan memutar kincir untuk menerangi 30 rumah.',
  },
  {
    term: 'Debit Air',
    category: 'Mikrohidro',
    definition: 'Banyaknya air yang mengalir melewati saluran dalam waktu tertentu.',
    example: 'Saat batu besar menghalangi pintu air, debit air mengecil dan turbin melambat.',
  },
  {
    term: 'Pipa Pesat',
    category: 'Mikrohidro',
    definition: 'Pipa kuat yang mengalirkan air dari tempat tinggi ke turbin agar tekanannya besar.',
    example: 'Air yang turun lewat pipa miring mendorong sudu turbin jauh lebih kuat.',
  },
  {
    term: 'Generator',
    category: 'Sistem Energi',
    definition: 'Alat yang mengubah energi gerak putar menjadi energi listrik.',
    example: 'Diputar oleh turbin air, baling-baling angin, atau genset biogas.',
  },
  {
    term: 'Turbin Angin',
    category: 'Angin',
    definition: 'Alat berbaling-baling yang menangkap energi gerak angin untuk menghasilkan listrik.',
    example: 'Dipasang di bukit terbuka atau tiang tinggi agar angin tidak terhalang gedung.',
  },
  {
    term: 'Turbulensi',
    category: 'Angin',
    definition: 'Aliran angin yang berputar-putar tidak teratur karena terhalang bangunan atau pohon.',
    example: 'Turbin di belakang gedung sekolah sering berhenti karena anginnya terpecah.',
  },
  {
    term: 'Panel Surya',
    category: 'Panel Surya',
    definition: 'Lempengan sel surya yang mengubah cahaya matahari langsung menjadi listrik.',
    example: 'Dipasang miring di atap tenda atau rumah tanpa bayangan pohon.',
  },
  {
    term: 'Baterai',
    category: 'Panel Surya',
    definition: 'Penyimpan energi listrik agar dapat dipakai saat matahari terbenam atau angin pelan.',
    example: 'Menyalakan lampu tenda perkemahan sepanjang malam.',
  },
  {
    term: 'Inverter',
    category: 'Panel Surya',
    definition: 'Alat yang mengubah listrik searah (DC) dari baterai menjadi listrik yang sesuai untuk lampu dan peralatan.',
    example: 'Menghubungkan baterai surya dengan lampu dan kipas sekolah.',
  },
  {
    term: 'Biogas',
    category: 'Biomassa',
    definition: 'Gas bahan bakar ramah lingkungan yang dihasilkan dari penguraian limbah organik.',
    example: 'Kotoran sapi dan sisa dapur yang diolah menjadi api kompor biru bersih.',
  },
  {
    term: 'Digester Kedap Udara',
    category: 'Biomassa',
    definition: 'Wadah tertutup rapat tanpa oksigen tempat mikroba mengurai limbah menjadi biogas.',
    example: 'Jika kubah digester bocor, gas keluar dan hasil biogas berkurang.',
  },
  {
    term: 'Berpikir Sistem (System Thinking)',
    category: 'Sistem Energi',
    definition: 'Cara melihat bagaimana satu bagian dan keputusan memengaruhi bagian lain di alam dan masyarakat.',
    example: 'Membagi air sungai secara adil supaya listrik menyala dan panen sawah tetap subur.',
  },
];

export const GOOGLE_APPS_SCRIPT_SNIPPET = `const SHEET_MISI = 'Misi';
const SHEET_TES = 'Tes';

const HEADER_MISI = [
  'event_id', 'ID Sesi', 'Tanggal dan Jam', 'Nama / Kode Siswa', 'Kelas',
  'Sekolah', 'Usia (Tahun)', 'Persetujuan Penelitian',
  'Misi', 'Jumlah Percobaan Simulasi', 'Keputusan yang Dipilih',
  'Jawaban Refleksi', 'Skor Refleksi', 'XP Diperoleh', 'Durasi (detik)'
];

const HEADER_TES = [
  'event_id', 'ID Sesi', 'Nama / Kode Siswa', 'Kelas',
  'Sekolah', 'Usia (Tahun)', 'Persetujuan Penelitian', 'Jenis Tes',
  'Soal 1', 'Soal 2', 'Soal 3', 'Soal 4', 'Soal 5',
  'Soal 6', 'Soal 7', 'Soal 8', 'Soal 9', 'Soal 10',
  'Benar / Salah', 'Skor Total (0-100)', 'Waktu'
];

function ensureSheet(ss, name, headers) {
  let sheet = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  }
  return sheet;
}

function isDuplicateEvent(sheet, eventId) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return false;
  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  return ids.some(r => String(r[0]) === String(eventId));
}

// Jalankan fungsi tesIzin ini SEKALI dari tombol Run di editor Apps Script
// untuk menyetujui izin Google Sheets dan membuat tab Misi & Tes otomatis.
function tesIzin() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ensureSheet(ss, SHEET_MISI, HEADER_MISI);
  ensureSheet(ss, SHEET_TES, HEADER_TES);
  Logger.log('Izin aktif! Tab Misi dan Tes siap digunakan.');
}

function doGet() {
  return json({ ok: true, status: 'ENERGENZ Sheets Web App aktif!' });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const body = JSON.parse(e.postData.contents);
    if (body.kind === 'ping') return json({ ok: true, pong: true });
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    if (body.kind === 'mission') {
      const sheet = ensureSheet(ss, SHEET_MISI, HEADER_MISI);
      if (isDuplicateEvent(sheet, body.eventId)) return json({ ok: true, duplicate: true });
      sheet.appendRow([
        body.eventId, body.sessionId, body.timestamp, body.nama, body.kelasAbsen,
        body.sekolah || '', body.usia || '', body.persetujuanPenelitian || '',
        body.misi, Number(body.jumlahPercobaanSimulasi || 1), body.keputusanDipilih,
        body.jawabanRefleksi, Number(body.skor || 0), Number(body.xp || 0), Number(body.durasi || 0)
      ]);
      return json({ ok: true, saved: 'Misi' });
    }
    if (body.kind === 'test') {
      const sheet = ensureSheet(ss, SHEET_TES, HEADER_TES);
      if (isDuplicateEvent(sheet, body.eventId)) return json({ ok: true, duplicate: true });
      const ans = Array.isArray(body.jawabanTiapSoal) ? body.jawabanTiapSoal : [];
      const row = [
        body.eventId, body.sessionId, body.nama, body.kelasAbsen,
        body.sekolah || '', body.usia || '', body.persetujuanPenelitian || '', body.jenisTes
      ];
      for (let i = 0; i < 10; i++) row.push(ans[i] || '');
      row.push(body.benarSalah || '', Number(body.skorTotal || 0), body.waktu || '');
      sheet.appendRow(row);
      return json({ ok: true, saved: 'Tes' });
    }
    return json({ ok: false, error: 'Payload tidak dikenal' });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}`;
