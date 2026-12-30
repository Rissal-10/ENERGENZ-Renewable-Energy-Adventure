import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterNewPayloads,
  missionPayloadToRow,
  quoteSheetName,
  sanitizeSheetCell,
  testPayloadToRow,
} from './googleSheets';
import type { TelemetryPayload } from '../types/game';

test('sanitizeSheetCell escapes spreadsheet formula prefixes', () => {
  assert.equal(sanitizeSheetCell('=SUM(A1:A5)'), "'=SUM(A1:A5)");
  assert.equal(sanitizeSheetCell('+123'), "'+123");
  assert.equal(sanitizeSheetCell('S-01'), 'S-01');
});

test('quoteSheetName escapes embedded single quotes safely', () => {
  assert.equal(quoteSheetName('Data_Misi'), "'Data_Misi'");
  assert.equal(quoteSheetName("Guru's Sheet"), "'Guru''s Sheet'");
});

test('filterNewPayloads skips already synced event IDs and separates mission vs test rows', () => {
  const payloads: TelemetryPayload[] = [
    {
      kind: 'mission',
      eventId: 'EGZ_1_MISI_1',
      sessionId: 'EGZ_1',
      timestamp: '2026-12-30T00:00:00Z',
      nama: 'S-01',
      kelasAbsen: 'X IPA 1',
      sekolah: 'SMA 1',
      usia: '16',
      persetujuanPenelitian: 'Setuju',
      misi: 'Misi 1',
      jumlahPercobaanSimulasi: 2,
      keputusanDipilih: 'Bagi Merata',
      jawabanRefleksi: 'A | B | C',
      skor: 3,
      xp: 150,
      durasi: 95,
    },
    {
      kind: 'test',
      eventId: 'EGZ_1_TES_PRE',
      sessionId: 'EGZ_1',
      nama: 'S-01',
      kelasAbsen: 'X IPA 1',
      sekolah: 'SMA 1',
      usia: '16',
      persetujuanPenelitian: 'Setuju',
      jenisTes: 'pre',
      jawabanTiapSoal: ['A', 'B'],
      benarSalah: 'Benar, Salah',
      skorTotal: 70,
      waktu: '2026-12-30T00:00:00Z',
    },
  ];

  const existing = new Set(['EGZ_1_MISI_1']);
  const filtered = filterNewPayloads(payloads, existing);
  assert.equal(filtered.missions.length, 0);
  assert.equal(filtered.tests.length, 1);
  assert.equal(filtered.skippedDuplicates, 1);

  const missionRow = missionPayloadToRow(payloads[0] as Extract<TelemetryPayload, { kind: 'mission' }>);
  assert.equal(missionRow[0], 'EGZ_1_MISI_1');
  assert.equal(missionRow[12], '150');

  const testRow = testPayloadToRow(payloads[1] as Extract<TelemetryPayload, { kind: 'test' }>);
  assert.equal(testRow[8], 'Pre-Test');
  assert.equal(testRow[9], '70');
});
