import type {
  MissionTelemetryPayload,
  TelemetryPayload,
  TestTelemetryPayload,
} from '../types/game';

export const MISSION_SHEET_TITLE = 'Data_Misi';
export const TEST_SHEET_TITLE = 'Data_Tes';

export const MISSION_HEADERS = [
  'ID Event',
  'Waktu',
  'ID Sesi',
  'Nama/Kode Siswa',
  'Kelas',
  'Sekolah',
  'Usia',
  'Persetujuan',
  'Misi',
  'Keputusan',
  'Percobaan Simulasi',
  'Skor Refleksi',
  'XP',
  'Durasi (detik)',
  'Jawaban Refleksi',
];

export const TEST_HEADERS = [
  'ID Event',
  'Waktu',
  'ID Sesi',
  'Nama/Kode Siswa',
  'Kelas',
  'Sekolah',
  'Usia',
  'Persetujuan',
  'Jenis Tes',
  'Skor Total',
  'Benar/Salah',
  'Jawaban 1-10',
];

export interface DriveSpreadsheetFile {
  id: string;
  name: string;
  modifiedTime?: string;
  webViewLink?: string;
}

export interface SpreadsheetMetadata {
  spreadsheetId: string;
  title: string;
  spreadsheetUrl: string;
  sheets: string[];
}

export interface SheetPreviewData {
  sheetTitle: string;
  headers: string[];
  rows: string[][];
}

export interface SheetsSyncSummary {
  addedMissions: number;
  addedTests: number;
  skippedDuplicates: number;
}

export class WorkspaceAuthError extends Error {
  constructor(message = 'Sesi Google Anda telah berakhir. Silakan masuk kembali.') {
    super(message);
    this.name = 'WorkspaceAuthError';
  }
}

export function sanitizeSheetCell(value: string | number | undefined | null): string {
  const str = String(value ?? '');
  if (/^[=+@-]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

export function missionPayloadToRow(payload: MissionTelemetryPayload): string[] {
  return [
    sanitizeSheetCell(payload.eventId),
    sanitizeSheetCell(payload.timestamp),
    sanitizeSheetCell(payload.sessionId),
    sanitizeSheetCell(payload.nama),
    sanitizeSheetCell(payload.kelasAbsen),
    sanitizeSheetCell(payload.sekolah),
    sanitizeSheetCell(payload.usia),
    sanitizeSheetCell(payload.persetujuanPenelitian),
    sanitizeSheetCell(payload.misi),
    sanitizeSheetCell(payload.keputusanDipilih),
    String(payload.jumlahPercobaanSimulasi),
    String(payload.skor),
    String(payload.xp),
    String(payload.durasi),
    sanitizeSheetCell(payload.jawabanRefleksi),
  ];
}

export function testPayloadToRow(payload: TestTelemetryPayload): string[] {
  return [
    sanitizeSheetCell(payload.eventId),
    sanitizeSheetCell(payload.waktu),
    sanitizeSheetCell(payload.sessionId),
    sanitizeSheetCell(payload.nama),
    sanitizeSheetCell(payload.kelasAbsen),
    sanitizeSheetCell(payload.sekolah),
    sanitizeSheetCell(payload.usia),
    sanitizeSheetCell(payload.persetujuanPenelitian),
    payload.jenisTes === 'pre' ? 'Pre-Test' : 'Post-Test',
    String(payload.skorTotal),
    sanitizeSheetCell(payload.benarSalah),
    sanitizeSheetCell(payload.jawabanTiapSoal.join(' | ')),
  ];
}

export function filterNewPayloads(
  payloads: TelemetryPayload[],
  existingEventIds: Set<string>,
): {
  missions: MissionTelemetryPayload[];
  tests: TestTelemetryPayload[];
  skippedDuplicates: number;
} {
  const missions: MissionTelemetryPayload[] = [];
  const tests: TestTelemetryPayload[] = [];
  const seen = new Set(existingEventIds);
  let skippedDuplicates = 0;

  for (const item of payloads) {
    if (seen.has(item.eventId)) {
      skippedDuplicates += 1;
      continue;
    }
    seen.add(item.eventId);
    if (item.kind === 'mission') {
      missions.push(item);
    } else {
      tests.push(item);
    }
  }

  return { missions, tests, skippedDuplicates };
}

export function quoteSheetName(sheetTitle: string): string {
  const escaped = sheetTitle.replace(/'/g, "''");
  return `'${escaped}'`;
}

async function workspaceFetchJson<T>(
  url: string,
  accessToken: string,
  init: RequestInit = {},
): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...(init.headers ?? {}),
    },
  });

  if (res.status === 401) {
    throw new WorkspaceAuthError();
  }

  const data = (await res.json().catch(() => ({}))) as {
    error?: { message?: string; status?: string };
  };

  if (!res.ok) {
    const apiMessage = data?.error?.message || `Permintaan Google API gagal (HTTP ${res.status}).`;
    throw new Error(apiMessage);
  }

  return data as T;
}

export async function listUserSpreadsheets(accessToken: string): Promise<DriveSpreadsheetFile[]> {
  const query = encodeURIComponent(
    "mimeType='application/vnd.google-apps.spreadsheet' and trashed=false",
  );
  const fields = encodeURIComponent('files(id,name,modifiedTime,webViewLink)');
  const url = `https://www.googleapis.com/drive/v3/files?q=${query}&fields=${fields}&orderBy=modifiedTime%20desc&pageSize=20`;

  const data = await workspaceFetchJson<{ files?: DriveSpreadsheetFile[] }>(url, accessToken);
  return Array.isArray(data.files) ? data.files : [];
}

export async function getSpreadsheetMetadata(
  accessToken: string,
  spreadsheetId: string,
): Promise<SpreadsheetMetadata> {
  const fields = encodeURIComponent(
    'spreadsheetId,properties.title,spreadsheetUrl,sheets.properties.title',
  );
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}?fields=${fields}`;

  const data = await workspaceFetchJson<{
    spreadsheetId: string;
    spreadsheetUrl?: string;
    properties?: { title?: string };
    sheets?: { properties?: { title?: string } }[];
  }>(url, accessToken);

  const sheets = (data.sheets ?? [])
    .map((s) => s.properties?.title)
    .filter((t): t is string => Boolean(t));

  return {
    spreadsheetId: data.spreadsheetId,
    title: data.properties?.title || 'Spreadsheet Tanpa Judul',
    spreadsheetUrl:
      data.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${data.spreadsheetId}/edit`,
    sheets,
  };
}

export async function readSheetPreview(
  accessToken: string,
  spreadsheetId: string,
  sheetTitle: string,
): Promise<SheetPreviewData> {
  const range = encodeURIComponent(`${quoteSheetName(sheetTitle)}!A1:P50`);
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${range}`;

  const data = await workspaceFetchJson<{ values?: string[][] }>(url, accessToken);
  const values = Array.isArray(data.values) ? data.values : [];
  const headers = values[0] ?? [];
  const rows = values.slice(1);

  return {
    sheetTitle,
    headers,
    rows,
  };
}

export async function createEnergenzSpreadsheet(
  accessToken: string,
  title: string,
): Promise<SpreadsheetMetadata> {
  const created = await workspaceFetchJson<{
    spreadsheetId: string;
    spreadsheetUrl?: string;
    properties?: { title?: string };
  }>('https://sheets.googleapis.com/v4/spreadsheets', accessToken, {
    method: 'POST',
    body: JSON.stringify({
      properties: { title },
      sheets: [
        { properties: { title: MISSION_SHEET_TITLE } },
        { properties: { title: TEST_SHEET_TITLE } },
      ],
    }),
  });

  const spreadsheetId = created.spreadsheetId;

  // Populate initial column headers on both newly created tabs
  await workspaceFetchJson(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values:batchUpdate`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        valueInputOption: 'USER_ENTERED',
        data: [
          {
            range: `${quoteSheetName(MISSION_SHEET_TITLE)}!A1:O1`,
            values: [MISSION_HEADERS],
          },
          {
            range: `${quoteSheetName(TEST_SHEET_TITLE)}!A1:L1`,
            values: [TEST_HEADERS],
          },
        ],
      }),
    },
  );

  return {
    spreadsheetId,
    title: created.properties?.title || title,
    spreadsheetUrl:
      created.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`,
    sheets: [MISSION_SHEET_TITLE, TEST_SHEET_TITLE],
  };
}

async function ensureResearchTabs(
  accessToken: string,
  spreadsheetId: string,
  existingSheets: string[],
): Promise<void> {
  const requests: { addSheet: { properties: { title: string } } }[] = [];
  const missingMission = !existingSheets.includes(MISSION_SHEET_TITLE);
  const missingTest = !existingSheets.includes(TEST_SHEET_TITLE);

  if (missingMission) {
    requests.push({ addSheet: { properties: { title: MISSION_SHEET_TITLE } } });
  }
  if (missingTest) {
    requests.push({ addSheet: { properties: { title: TEST_SHEET_TITLE } } });
  }

  if (requests.length > 0) {
    await workspaceFetchJson(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}:batchUpdate`,
      accessToken,
      {
        method: 'POST',
        body: JSON.stringify({ requests }),
      },
    );
  }

  const headerUpdates: { range: string; values: string[][] }[] = [];
  if (missingMission) {
    headerUpdates.push({
      range: `${quoteSheetName(MISSION_SHEET_TITLE)}!A1:O1`,
      values: [MISSION_HEADERS],
    });
  }
  if (missingTest) {
    headerUpdates.push({
      range: `${quoteSheetName(TEST_SHEET_TITLE)}!A1:L1`,
      values: [TEST_HEADERS],
    });
  }

  if (headerUpdates.length > 0) {
    await workspaceFetchJson(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values:batchUpdate`,
      accessToken,
      {
        method: 'POST',
        body: JSON.stringify({
          valueInputOption: 'USER_ENTERED',
          data: headerUpdates,
        }),
      },
    );
  }
}

async function readExistingEventIds(
  accessToken: string,
  spreadsheetId: string,
  sheetTitle: string,
): Promise<Set<string>> {
  const range = encodeURIComponent(`${quoteSheetName(sheetTitle)}!A2:A2000`);
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${range}`;
  const data = await workspaceFetchJson<{ values?: string[][] }>(url, accessToken);
  const ids = new Set<string>();
  for (const row of data.values ?? []) {
    if (row[0]) ids.add(String(row[0]).trim());
  }
  return ids;
}

export async function syncPayloadsToGoogleSheet(
  accessToken: string,
  spreadsheetId: string,
  payloads: TelemetryPayload[],
): Promise<SheetsSyncSummary> {
  if (payloads.length === 0) {
    return { addedMissions: 0, addedTests: 0, skippedDuplicates: 0 };
  }

  const meta = await getSpreadsheetMetadata(accessToken, spreadsheetId);
  await ensureResearchTabs(accessToken, spreadsheetId, meta.sheets);

  const [existingMissionIds, existingTestIds] = await Promise.all([
    readExistingEventIds(accessToken, spreadsheetId, MISSION_SHEET_TITLE),
    readExistingEventIds(accessToken, spreadsheetId, TEST_SHEET_TITLE),
  ]);

  const combinedExisting = new Set<string>([...existingMissionIds, ...existingTestIds]);
  const { missions, tests, skippedDuplicates } = filterNewPayloads(payloads, combinedExisting);

  if (missions.length > 0) {
    const range = encodeURIComponent(`${quoteSheetName(MISSION_SHEET_TITLE)}!A1`);
    await workspaceFetchJson(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${range}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
      accessToken,
      {
        method: 'POST',
        body: JSON.stringify({
          values: missions.map(missionPayloadToRow),
        }),
      },
    );
  }

  if (tests.length > 0) {
    const range = encodeURIComponent(`${quoteSheetName(TEST_SHEET_TITLE)}!A1`);
    await workspaceFetchJson(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${range}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
      accessToken,
      {
        method: 'POST',
        body: JSON.stringify({
          values: tests.map(testPayloadToRow),
        }),
      },
    );
  }

  return {
    addedMissions: missions.length,
    addedTests: tests.length,
    skippedDuplicates,
  };
}
