import type {
  GameState,
  MissionResult,
  PlayerProfile,
  TelemetryPayload,
  TestSubmission,
} from '../types/game';

const STATE_KEY = 'energenz_state_v1';
const QUEUE_KEY = 'energenz_sheets_queue_v1';
const SENT_IDS_KEY = 'energenz_sheets_sent_ids_v1';
const WEBHOOK_URL_KEY = 'energenz_sheets_webapp_url_v1';
const RESEARCH_MODE_KEY = 'energenz_research_mode_v1';
const GRAPHICS_MODE_KEY = 'energenz_graphics_mode_v1';
const LOCAL_ARCHIVE_KEY = 'energenz_local_archive_v1';

export function getSavedGraphicsMode(): '3d' | '2d' {
  try {
    return localStorage.getItem(GRAPHICS_MODE_KEY) === '2d' ? '2d' : '3d';
  } catch {
    return '3d';
  }
}

export function setSavedGraphicsMode(mode: '3d' | '2d'): void {
  try {
    localStorage.setItem(GRAPHICS_MODE_KEY, mode);
  } catch {
    // ignore
  }
}

export function createInitialGameState(): GameState {
  return {
    player: null,
    xp: 0,
    soundEnabled: true,
    graphicsMode: getSavedGraphicsMode(),
    tutorialSeen: false,
    preTest: null,
    postTest: null,
    missionResults: {},
    decisions: {},
    notebook: [],
  };
}

export function generateSessionId(): string {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 8);
  return `EGZ_${ts}_${rand}`.toUpperCase();
}

export function loadGameState(): GameState {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return createInitialGameState();
    const parsed = JSON.parse(raw) as Partial<GameState>;
    const normalizedPlayer = parsed.player
      ? {
          sessionId: parsed.player.sessionId || generateSessionId(),
          name: parsed.player.name || 'Anonim',
          classNumber: parsed.player.classNumber || '',
          school: parsed.player.school || '',
          age: parsed.player.age || '',
          researchConsent: Boolean(parsed.player.researchConsent),
          startedAt: parsed.player.startedAt || new Date().toISOString(),
        }
      : null;
    return {
      ...createInitialGameState(),
      ...parsed,
      graphicsMode: parsed.graphicsMode === '2d' ? '2d' : '3d',
      player: normalizedPlayer,
      missionResults: parsed.missionResults ?? {},
      decisions: parsed.decisions ?? {},
      notebook: Array.isArray(parsed.notebook) ? parsed.notebook : [],
    };
  } catch {
    return createInitialGameState();
  }
}

export function saveGameState(state: GameState): void {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
    setSavedGraphicsMode(state.graphicsMode);
  } catch {
    // Storage quota or restricted mode; keep running safely in memory
  }
}

export function clearPlayerProgress(): GameState {
  try {
    localStorage.removeItem(STATE_KEY);
  } catch {
    // Ignore storage errors
  }
  return createInitialGameState();
}

export function getResearchMode(): boolean {
  try {
    return localStorage.getItem(RESEARCH_MODE_KEY) === '1';
  } catch {
    return false;
  }
}

export function setResearchMode(enabled: boolean): void {
  try {
    if (enabled) {
      localStorage.setItem(RESEARCH_MODE_KEY, '1');
    } else {
      localStorage.removeItem(RESEARCH_MODE_KEY);
    }
  } catch {
    // ignore
  }
}

export function getSheetsWebhookUrl(): string {
  try {
    const saved = localStorage.getItem(WEBHOOK_URL_KEY);
    if (saved) return saved;
  } catch {
    // ignore
  }
  const envUrl = import.meta.env.VITE_SHEETS_WEBAPP_URL;
  return typeof envUrl === 'string' ? envUrl : '';
}

export function setSheetsWebhookUrl(url: string): void {
  try {
    const clean = url.trim();
    if (!clean) {
      localStorage.removeItem(WEBHOOK_URL_KEY);
    } else {
      localStorage.setItem(WEBHOOK_URL_KEY, clean);
    }
  } catch {
    // ignore
  }
}

export function buildTeacherClassLink(
  webhookUrl: string,
  researchMode: boolean,
  lightweight2d = false,
): string {
  const base =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : 'https://energenz.app/';
  const params = new URLSearchParams();
  const cleanUrl = webhookUrl.trim();
  if (cleanUrl) {
    params.set('sheets', cleanUrl);
  }
  if (researchMode) {
    params.set('research', '1');
  }
  if (lightweight2d) {
    params.set('mode', '2d');
  }
  const query = params.toString();
  return query ? `${base}?${query}` : base;
}

/**
 * Reads optional teacher-configured query params (?sheets=...&research=1&mode=2d)
 * on startup, persists them into localStorage, and cleans them from the URL.
 */
export function applyTeacherLinkParamsFromUrl(): {
  appliedSheets: boolean;
  researchMode: boolean;
  requested2d: boolean;
} {
  if (typeof window === 'undefined') {
    return { appliedSheets: false, researchMode: getResearchMode(), requested2d: false };
  }

  const params = new URLSearchParams(window.location.search);
  let appliedSheets = false;
  let touchedUrl = false;

  const sheetsParam = params.get('sheets');
  if (sheetsParam) {
    try {
      const parsed = new URL(sheetsParam.trim());
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        setSheetsWebhookUrl(parsed.toString());
        appliedSheets = true;
      }
    } catch {
      // Ignore malformed URL parameter
    }
    params.delete('sheets');
    touchedUrl = true;
  }

  const researchParam = params.get('research');
  if (researchParam === '1' || researchParam === 'true') {
    setResearchMode(true);
    params.delete('research');
    touchedUrl = true;
  } else if (researchParam === '0' || researchParam === 'false') {
    setResearchMode(false);
    params.delete('research');
    touchedUrl = true;
  }

  const modeParam = params.get('mode');
  const requested2d = modeParam === '2d';
  if (modeParam === '2d' || modeParam === '3d') {
    setSavedGraphicsMode(modeParam);
    params.delete('mode');
    touchedUrl = true;
  } else if (modeParam) {
    params.delete('mode');
    touchedUrl = true;
  }

  if (touchedUrl) {
    try {
      const remaining = params.toString();
      const nextUrl = `${window.location.pathname}${remaining ? `?${remaining}` : ''}${window.location.hash}`;
      window.history.replaceState(null, '', nextUrl);
    } catch {
      // Ignore history restrictions in sandboxed frames
    }
  }

  return {
    appliedSheets,
    researchMode: getResearchMode(),
    requested2d,
  };
}

function getSentIds(): Set<string> {
  try {
    const raw = localStorage.getItem(SENT_IDS_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? new Set(arr.map(String)) : new Set();
  } catch {
    return new Set();
  }
}

function markEventSent(eventId: string): void {
  const sent = getSentIds();
  sent.add(eventId);
  try {
    localStorage.setItem(SENT_IDS_KEY, JSON.stringify(Array.from(sent).slice(-400)));
  } catch {
    // ignore
  }
}

export function getArchivedPayloads(): TelemetryPayload[] {
  try {
    const raw = localStorage.getItem(LOCAL_ARCHIVE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as TelemetryPayload[]) : [];
  } catch {
    return [];
  }
}

function archiveTelemetryPayload(payload: TelemetryPayload): void {
  try {
    const list = getArchivedPayloads();
    const existingIdx = list.findIndex((item) => item.eventId === payload.eventId);
    if (existingIdx >= 0) {
      list[existingIdx] = payload;
    } else {
      list.push(payload);
    }
    localStorage.setItem(LOCAL_ARCHIVE_KEY, JSON.stringify(list.slice(-1000)));
  } catch {
    // ignore
  }
}

function escapeCsvCell(value: string | number): string {
  let str = String(value ?? '');
  if (/^[=+@]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function generateTelemetryCsv(records: TelemetryPayload[]): string {
  const headers = [
    'Tipe',
    'Waktu',
    'ID Sesi',
    'Nama/Kode Siswa',
    'Kelas',
    'Sekolah',
    'Usia',
    'Persetujuan Penelitian',
    'Misi / Jenis Tes',
    'Keputusan / Benar-Salah',
    'Percobaan Simulasi',
    'Skor',
    'XP',
    'Durasi (detik)',
    'Detail Jawaban',
  ];

  const rows = records.map((rec) => {
    if (rec.kind === 'mission') {
      return [
        'Misi',
        rec.timestamp,
        rec.sessionId,
        rec.nama,
        rec.kelasAbsen,
        rec.sekolah,
        rec.usia,
        rec.persetujuanPenelitian,
        rec.misi,
        rec.keputusanDipilih,
        rec.jumlahPercobaanSimulasi,
        rec.skor,
        rec.xp,
        rec.durasi,
        rec.jawabanRefleksi,
      ];
    }
    return [
      'Tes',
      rec.waktu,
      rec.sessionId,
      rec.nama,
      rec.kelasAbsen,
      rec.sekolah,
      rec.usia,
      rec.persetujuanPenelitian,
      rec.jenisTes === 'pre' ? 'Pre-Test' : 'Post-Test',
      rec.benarSalah,
      '-',
      rec.skorTotal,
      '-',
      '-',
      rec.jawabanTiapSoal.join(' | '),
    ];
  });

  const lines = [headers, ...rows].map((row) => row.map(escapeCsvCell).join(','));
  return `\uFEFF${lines.join('\r\n')}`;
}

export function downloadTelemetryCsv(): { count: number } {
  const records = getArchivedPayloads();
  const csv = generateTelemetryCsv(records);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateTag = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `energenz-rekap-data-${dateTag}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return { count: records.length };
}

export function getQueuedPayloads(): TelemetryPayload[] {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as TelemetryPayload[]) : [];
  } catch {
    return [];
  }
}

function saveQueue(items: TelemetryPayload[]): void {
  try {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
}

export function buildMissionTelemetry(
  player: PlayerProfile,
  missionName: string,
  result: MissionResult,
): TelemetryPayload {
  return {
    kind: 'mission',
    eventId: `${player.sessionId}_MISI_${result.missionId}`,
    sessionId: player.sessionId,
    timestamp: result.completedAt,
    nama: player.name,
    kelasAbsen: player.classNumber,
    sekolah: player.school || '-',
    usia: player.age || '-',
    persetujuanPenelitian: player.researchConsent ? 'Setuju' : 'Belum/Lewati',
    misi: missionName,
    jumlahPercobaanSimulasi: result.simulationAttempts,
    keputusanDipilih: result.decisionLabel,
    jawabanRefleksi: result.reflectionAnswers.join(' | '),
    skor: result.reflectionCorrect,
    xp: result.xpEarned,
    durasi: result.durationSeconds,
  };
}

export function buildTestTelemetry(
  player: PlayerProfile,
  submission: TestSubmission,
  orderedAnswers: string[],
): TelemetryPayload {
  return {
    kind: 'test',
    eventId: `${player.sessionId}_TES_${submission.testType.toUpperCase()}`,
    sessionId: player.sessionId,
    nama: player.name,
    kelasAbsen: player.classNumber,
    sekolah: player.school || '-',
    usia: player.age || '-',
    persetujuanPenelitian: player.researchConsent ? 'Setuju' : 'Belum/Lewati',
    jenisTes: submission.testType,
    jawabanTiapSoal: orderedAnswers,
    benarSalah: submission.correctFlags.map((f) => (f ? 'Benar' : 'Salah')).join(', '),
    skorTotal: submission.score,
    waktu: submission.completedAt,
  };
}

async function postTelemetryPayload(
  webhookUrl: string,
  payload: TelemetryPayload | { kind: 'ping' },
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch('/api/sheets-proxy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ webhookUrl, payload }),
    });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    if (res.ok && data.ok) {
      return { ok: true };
    }
    return {
      ok: false,
      error: data.error || `Gagal mengirim data (HTTP ${res.status}).`,
    };
  } catch {
    return { ok: false, error: 'Tidak dapat menghubungi server lokal / koneksi terputus.' };
  }
}

export async function testSheetsWebhook(
  webhookUrl: string,
): Promise<{ ok: boolean; message: string }> {
  const clean = webhookUrl.trim();
  if (!clean) {
    return { ok: false, message: 'Masukkan URL Web App Google Apps Script terlebih dahulu.' };
  }
  const result = await postTelemetryPayload(clean, { kind: 'ping' });
  if (result.ok) {
    return {
      ok: true,
      message:
        'Koneksi berhasil! Google Apps Script aktif dan siap menerima data Pre-Test, Misi, & Post-Test.',
    };
  }
  return {
    ok: false,
    message: result.error || 'Koneksi ke Google Apps Script gagal.',
  };
}

/**
 * Queues an event (deduplicated by eventId), stores it in the persistent local CSV archive,
 * and immediately attempts delivery if online and a Google Apps Script Web App URL is configured.
 */
export async function enqueueAndSendTelemetry(
  payload: TelemetryPayload,
): Promise<{ sent: boolean; pendingCount: number }> {
  archiveTelemetryPayload(payload);

  const sentIds = getSentIds();
  if (sentIds.has(payload.eventId)) {
    return { sent: true, pendingCount: getQueuedPayloads().length };
  }

  const queue = getQueuedPayloads();
  if (!queue.some((item) => item.eventId === payload.eventId)) {
    queue.push(payload);
    saveQueue(queue);
  }

  const flushRes = await flushTelemetryQueue();
  return {
    sent: getSentIds().has(payload.eventId),
    pendingCount: flushRes.pendingCount,
  };
}

export async function flushTelemetryQueue(): Promise<{
  delivered: number;
  pendingCount: number;
  lastError?: string;
}> {
  const webhookUrl = getSheetsWebhookUrl();
  const queue = getQueuedPayloads();
  if (!webhookUrl || queue.length === 0 || (typeof navigator !== 'undefined' && !navigator.onLine)) {
    return { delivered: 0, pendingCount: queue.length };
  }

  const sentIds = getSentIds();
  const remaining: TelemetryPayload[] = [];
  let delivered = 0;
  let lastError: string | undefined;

  for (const item of queue) {
    if (sentIds.has(item.eventId)) {
      continue;
    }
    const res = await postTelemetryPayload(webhookUrl, item);
    if (res.ok) {
      markEventSent(item.eventId);
      delivered += 1;
    } else {
      lastError = res.error;
      remaining.push(item);
    }
  }

  saveQueue(remaining);
  return { delivered, pendingCount: remaining.length, lastError };
}

/**
 * Re-queues all locally archived mission/test payloads (safely deduplicated by eventId on Google Sheets)
 * and attempts immediate delivery. Useful after fixing Apps Script deployment permissions.
 */
export async function resyncArchivedToSheets(): Promise<{
  delivered: number;
  pendingCount: number;
  lastError?: string;
}> {
  const archived = getArchivedPayloads();
  if (archived.length === 0) {
    return { delivered: 0, pendingCount: getQueuedPayloads().length };
  }
  try {
    localStorage.removeItem(SENT_IDS_KEY);
  } catch {
    // ignore
  }
  const queue = getQueuedPayloads();
  const seen = new Set(queue.map((q) => q.eventId));
  for (const rec of archived) {
    if (!seen.has(rec.eventId)) {
      queue.push(rec);
      seen.add(rec.eventId);
    }
  }
  saveQueue(queue);
  return flushTelemetryQueue();
}
