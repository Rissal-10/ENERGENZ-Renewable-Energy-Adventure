/**
 * ENERGENZ – Renewable Energy Adventure
 * Google Apps Script (Web App) untuk Pengambilan Data ke Google Sheets
 *
 * Cara Pemasangan:
 * 1. Buka Google Sheets baru (pastikan akses spreadsheet hanya untuk pengelola/guru).
 * 2. Klik menu Extensions -> Apps Script.
 * 3. Hapus kode bawaan, tempel seluruh kode di file ini, lalu klik Save.
 * 4. Klik Deploy -> New deployment -> pilih jenis "Web app".
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Klik Deploy, salin Web App URL, lalu tempel di menu "Pengaturan Data Guru"
 *    pada aplikasi ENERGENZ (atau setel di VITE_SHEETS_WEBAPP_URL).
 */

const SHEET_MISI = 'Misi';
const SHEET_TES = 'Tes';

const HEADER_MISI = [
  'event_id',
  'ID Sesi',
  'Tanggal dan Jam',
  'Nama / Kode Siswa',
  'Kelas',
  'Sekolah',
  'Usia (Tahun)',
  'Persetujuan Penelitian',
  'Misi',
  'Jumlah Percobaan Simulasi',
  'Keputusan yang Dipilih',
  'Jawaban Refleksi',
  'Skor Refleksi',
  'XP Diperoleh',
  'Durasi (detik)',
];

const HEADER_TES = [
  'event_id',
  'ID Sesi',
  'Nama / Kode Siswa',
  'Kelas',
  'Sekolah',
  'Usia (Tahun)',
  'Persetujuan Penelitian',
  'Jenis Tes',
  'Soal 1',
  'Soal 2',
  'Soal 3',
  'Soal 4',
  'Soal 5',
  'Soal 6',
  'Soal 7',
  'Soal 8',
  'Soal 9',
  'Soal 10',
  'Benar / Salah',
  'Skor Total (0-100)',
  'Waktu',
];

function ensureSheet(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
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
  for (let i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === String(eventId)) {
      return true;
    }
  }
  return false;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const body = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.getActiveSpreadsheet();

    if (body.kind === 'mission') {
      const sheet = ensureSheet(ss, SHEET_MISI, HEADER_MISI);
      if (isDuplicateEvent(sheet, body.eventId)) {
        return jsonResponse({ ok: true, duplicate: true });
      }
      sheet.appendRow([
        body.eventId || '',
        body.sessionId || '',
        body.timestamp || new Date().toISOString(),
        body.nama || '',
        body.kelasAbsen || '',
        body.sekolah || '',
        body.usia || '',
        body.persetujuanPenelitian || '',
        body.misi || '',
        Number(body.jumlahPercobaanSimulasi || 1),
        body.keputusanDipilih || '',
        body.jawabanRefleksi || '',
        Number(body.skor || 0),
        Number(body.xp || 0),
        Number(body.durasi || 0),
      ]);
      return jsonResponse({ ok: true, saved: 'Misi' });
    }

    if (body.kind === 'test') {
      const sheet = ensureSheet(ss, SHEET_TES, HEADER_TES);
      if (isDuplicateEvent(sheet, body.eventId)) {
        return jsonResponse({ ok: true, duplicate: true });
      }
      const answers = Array.isArray(body.jawabanTiapSoal) ? body.jawabanTiapSoal : [];
      const row = [
        body.eventId || '',
        body.sessionId || '',
        body.nama || '',
        body.kelasAbsen || '',
        body.sekolah || '',
        body.usia || '',
        body.persetujuanPenelitian || '',
        body.jenisTes || '',
      ];
      for (let i = 0; i < 10; i++) {
        row.push(answers[i] || '');
      }
      row.push(body.benarSalah || '');
      row.push(Number(body.skorTotal || 0));
      row.push(body.waktu || new Date().toISOString());
      sheet.appendRow(row);
      return jsonResponse({ ok: true, saved: 'Tes' });
    }

    return jsonResponse({ ok: false, error: 'Tipe payload tidak dikenal.' });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON,
  );
}
