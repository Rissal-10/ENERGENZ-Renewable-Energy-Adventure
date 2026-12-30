import { useState } from 'react';
import {
  BookOpen,
  Check,
  CloudUpload,
  Copy,
  Download,
  Link2,
  LogOut,
  NotebookPen,
  Pencil,
  Search,
  ShieldCheck,
  Target,
  Trash2,
  UserRound,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import GoogleSheetsPanel, { GoogleSignInButton } from './GoogleSheetsPanel';
import {
  DICTIONARY_TERMS,
  GOOGLE_APPS_SCRIPT_SNIPPET,
  HOW_TO_PLAY_STEPS,
  LEARNING_OBJECTIVES,
} from '../data/reference';
import type { DictionaryTerm, NotebookEntry, PlayerProfile } from '../types/game';
import {
  buildTeacherClassLink,
  downloadTelemetryCsv,
  flushTelemetryQueue,
  getArchivedPayloads,
  getQueuedPayloads,
  getSheetsWebhookUrl,
  resyncArchivedToSheets,
  setSheetsWebhookUrl,
  testSheetsWebhook,
} from '../lib/telemetry';

export function HowToPlayModal({ onClose }: { onClose: () => void }) {
  const [stepIdx, setStepIdx] = useState(0);
  const current = HOW_TO_PLAY_STEPS[stepIdx];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="howto-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="w-full max-w-lg rounded-3xl border border-white/15 bg-[#14204A] p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold text-[#2EE6A6]">
            Cara Main · Langkah {current.step} dari {HOW_TO_PLAY_STEPS.length}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Lewati tutorial"
            className="rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            Lewati
          </button>
        </div>

        <h2 id="howto-title" className="font-display mt-3 text-2xl sm:text-3xl text-[#FFD23F]">
          {current.title}
        </h2>
        <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-200">
          {current.description}
        </p>

        <div className="mt-6 flex items-center justify-between">
          <div className="flex gap-2">
            {HOW_TO_PLAY_STEPS.map((s, idx) => (
              <button
                key={s.step}
                type="button"
                onClick={() => setStepIdx(idx)}
                aria-label={`Langkah ${s.step}`}
                className={`h-2.5 rounded-full transition-all cursor-pointer ${
                  idx === stepIdx ? 'w-8 bg-[#FFD23F]' : 'w-2.5 bg-white/25'
                }`}
              />
            ))}
          </div>

          <div className="flex gap-2.5">
            {stepIdx > 0 && (
              <button
                type="button"
                onClick={() => setStepIdx((i) => i - 1)}
                className="btn-secondary-white rounded-xl px-4 py-2 text-xs font-bold cursor-pointer"
              >
                Sebelumnya
              </button>
            )}
            {stepIdx < HOW_TO_PLAY_STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => setStepIdx((i) => i + 1)}
                className="btn-primary-yellow rounded-xl px-5 py-2 text-xs font-bold cursor-pointer"
              >
                Berikutnya
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="btn-mint rounded-xl px-5 py-2 text-xs font-bold cursor-pointer"
              >
                Siap Bermain!
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ObjectivesModal({ onClose }: { onClose: () => void }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="objectives-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="w-full max-w-xl rounded-3xl border border-white/15 bg-[#14204A] p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Target className="h-5 w-5 text-[#2EE6A6]" aria-hidden="true" />
            <h2 id="objectives-title" className="font-display text-2xl text-[#FFD23F]">
              Tujuan Belajar ENERGENZ
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Tujuan Belajar"
            className="rounded-xl p-2 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-2 text-sm text-slate-300">
          Setelah menyelesaikan petualangan energi terbarukan ini, kamu diharapkan mampu:
        </p>

        <ol className="mt-4 space-y-2.5">
          {LEARNING_OBJECTIVES.map((obj, idx) => (
            <li
              key={idx}
              className="flex items-start gap-3 rounded-2xl bg-[#0C1433]/85 p-3.5 text-sm leading-relaxed text-slate-100 border border-white/10"
            >
              <span className="font-mono-num flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#FFD23F] text-xs font-bold text-[#0C1433]">
                {idx + 1}
              </span>
              <span>{obj}</span>
            </li>
          ))}
        </ol>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="btn-primary-yellow font-display rounded-xl px-6 py-2.5 text-base cursor-pointer"
          >
            Mengerti
          </button>
        </div>
      </div>
    </div>
  );
}

export function DictionaryModal({
  initialQuery = '',
  onClose,
}: {
  initialQuery?: string;
  onClose: () => void;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<'Semua' | DictionaryTerm['category']>('Semua');
  const [page, setPage] = useState(0);

  const categories: ('Semua' | DictionaryTerm['category'])[] = [
    'Semua',
    'Mikrohidro',
    'Angin',
    'Panel Surya',
    'Biomassa',
    'Sistem Energi',
  ];

  const filtered = DICTIONARY_TERMS.filter((item) => {
    const matchCat = category === 'Semua' || item.category === category;
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      item.term.toLowerCase().includes(q) ||
      item.definition.toLowerCase().includes(q);
    return matchCat && matchQuery;
  });

  const pageSize = 4;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages - 1);
  const pageItems = filtered.slice(safePage * pageSize, safePage * pageSize + pageSize);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dictionary-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="flex w-full max-w-3xl flex-col rounded-3xl border border-white/15 bg-[#14204A] p-5 sm:p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-[#FFD23F]" aria-hidden="true" />
            <h2 id="dictionary-title" className="font-display text-2xl text-[#FFD23F]">
              Kamus Energi Terbarukan
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Kamus"
            className="rounded-xl p-2 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(0);
              }}
              placeholder="Cari istilah (contoh: turbin, biogas, baterai)..."
              aria-label="Cari istilah di kamus energi"
              className="w-full rounded-xl border border-white/15 bg-[#0C1433] py-2 pl-10 pr-4 text-sm text-white placeholder:text-slate-400 focus:border-[#FFD23F]"
            />
          </div>
          <span className="font-mono-num text-xs text-slate-400 whitespace-nowrap">
            {filtered.length} istilah
          </span>
        </div>

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setPage(0);
              }}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                category === cat
                  ? 'bg-[#FFD23F] text-[#0C1433]'
                  : 'bg-[#0C1433] text-slate-300 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {pageItems.map((item) => (
            <article
              key={item.term}
              className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0C1433]/90 p-3.5"
            >
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-sm sm:text-base font-bold text-[#FFD23F]">{item.term}</h3>
                  <span className="text-[11px] font-medium text-[#2EE6A6]">{item.category}</span>
                </div>
                <p className="mt-1 text-xs sm:text-sm leading-snug text-slate-100">
                  {item.definition}
                </p>
              </div>
              <p className="mt-2 text-[11px] text-slate-400">
                <strong className="text-slate-300">Contoh:</strong> {item.example}
              </p>
            </article>
          ))}
          {filtered.length === 0 && (
            <p className="col-span-full py-8 text-center text-sm text-slate-400">
              Istilah yang kamu cari tidak ditemukan.
            </p>
          )}
        </div>

        {totalPages > 1 && (
          <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
            <button
              type="button"
              disabled={safePage === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              className={`rounded-xl px-4 py-1.5 text-xs font-bold ${
                safePage === 0 ? 'btn-locked' : 'btn-secondary-white cursor-pointer'
              }`}
            >
              Sebelumnya
            </button>
            <span className="font-mono-num text-xs font-semibold text-slate-300">
              Halaman {safePage + 1} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages - 1}
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              className={`rounded-xl px-4 py-1.5 text-xs font-bold ${
                safePage >= totalPages - 1 ? 'btn-locked' : 'btn-primary-yellow cursor-pointer'
              }`}
            >
              Berikutnya
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function NotebookDrawer({
  player,
  entries,
  onEditIdentity,
  onClearIdentity,
  onClose,
}: {
  player: PlayerProfile | null;
  entries: NotebookEntry[];
  onEditIdentity: () => void;
  onClearIdentity: () => void;
  onClose: () => void;
}) {
  const [confirmDeleteId, setConfirmDeleteId] = useState(false);
  const sortedEntries = entries.slice().sort((a, b) => a.missionId - b.missionId);
  const [selectedNoteIdx, setSelectedNoteIdx] = useState(0);
  const activeEntry = sortedEntries[Math.min(selectedNoteIdx, Math.max(0, sortedEntries.length - 1))];

  const hasIdentity = Boolean(
    player &&
      ((player.name && player.name !== 'Anonim') ||
        player.classNumber ||
        player.school ||
        player.age),
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="notebook-title"
      className="fixed inset-0 z-50 flex justify-end bg-black/65"
    >
      <aside
        id="drawer"
        aria-label="Buku Catatan Energi"
        className="flex h-full w-full max-w-md flex-col border-l border-white/15 bg-[#14204A] p-5 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
          <div className="flex items-center gap-2">
            <NotebookPen className="h-5 w-5 text-[#2EE6A6]" aria-hidden="true" />
            <h2 id="notebook-title" className="font-display text-2xl text-[#FFD23F]">
              Buku Catatan Energi
            </h2>
          </div>
          <button
            type="button"
            id="closeDrawer"
            onClick={onClose}
            aria-label="Tutup Buku Catatan"
            className="btn-secondary-white font-display rounded-xl px-3.5 py-1.5 text-sm cursor-pointer"
          >
            Tutup
          </button>
        </div>

        <div className="mt-3.5 flex flex-1 flex-col gap-3.5">
          {/* Identitas Siswa Card recorded inside Buku Catatan */}
          <section
            id="notebookIdentityCard"
            aria-label="Identitas Siswa"
            className="rounded-2xl border border-[#FFD23F]/35 bg-[#0C1433] p-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <UserRound className="h-4 w-4 text-[#FFD23F]" aria-hidden="true" />
                <h3 className="text-sm font-bold text-[#FFD23F]">Identitas Siswa</h3>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  id="editIdentityBtn"
                  onClick={onEditIdentity}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/20 bg-[#14204A] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#1B2A5E] cursor-pointer"
                >
                  <Pencil className="h-3 w-3" aria-hidden="true" />
                  <span>{hasIdentity ? 'Ubah' : 'Isi'}</span>
                </button>
                {hasIdentity && (
                  <button
                    type="button"
                    id="clearIdentityBtn"
                    onClick={() => setConfirmDeleteId(true)}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-400/35 bg-rose-950/60 px-2.5 py-1 text-xs font-semibold text-rose-200 hover:bg-rose-900/70 cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                    <span>Hapus</span>
                  </button>
                )}
              </div>
            </div>

            {hasIdentity && player ? (
              <dl className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
                <div>
                  <dt className="text-slate-400">Nama / Kode</dt>
                  <dd className="font-semibold text-white">{player.name || '—'}</dd>
                </div>
                <div>
                  <dt className="text-slate-400">Kelas</dt>
                  <dd className="font-semibold text-white">{player.classNumber || '—'}</dd>
                </div>
                <div>
                  <dt className="text-slate-400">Sekolah</dt>
                  <dd className="font-semibold text-white">{player.school || '—'}</dd>
                </div>
                <div>
                  <dt className="text-slate-400">Usia</dt>
                  <dd className="font-semibold text-white">
                    {player.age ? `${player.age} tahun` : '—'}
                  </dd>
                </div>
                <div className="col-span-2 border-t border-white/10 pt-1.5 text-[11px] text-slate-300">
                  Persetujuan penelitian:{' '}
                  <strong className={player.researchConsent ? 'text-[#2EE6A6]' : 'text-amber-300'}>
                    {player.researchConsent ? 'Disetujui' : 'Belum dicentang'}
                  </strong>
                </div>
              </dl>
            ) : (
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                Belum ada identitas tersimpan (mode anonim). Klik <strong>Isi</strong> kapan saja
                jika ingin mencatat kode siswa untuk penelitian.
              </p>
            )}

            {confirmDeleteId && (
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-400/40 bg-rose-950/60 px-3 py-2 text-xs">
                <span className="text-rose-100">Hapus data identitas siswa?</span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(false)}
                    className="rounded-lg bg-white/15 px-2.5 py-1 font-semibold text-white hover:bg-white/25 cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    id="confirmClearIdentityBtn"
                    onClick={() => {
                      setConfirmDeleteId(false);
                      onClearIdentity();
                    }}
                    className="rounded-lg bg-rose-500 px-2.5 py-1 font-bold text-white hover:bg-rose-400 cursor-pointer"
                  >
                    Ya, Hapus
                  </button>
                </div>
              </div>
            )}
          </section>

          {sortedEntries.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#0C1433] p-5 text-center">
              <p className="text-sm font-semibold text-white">Belum ada catatan misi</p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                Buku catatan ini akan terisi otomatis setiap kali kamu menyelesaikan misi di peta
                desa!
              </p>
            </div>
          ) : (
            <div className="flex flex-1 flex-col gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {sortedEntries.map((entry, idx) => (
                  <button
                    key={entry.missionId}
                    type="button"
                    onClick={() => setSelectedNoteIdx(idx)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-bold cursor-pointer ${
                      idx === Math.min(selectedNoteIdx, sortedEntries.length - 1)
                        ? 'border-[#FFD23F] bg-[#FFD23F] text-[#0C1433]'
                        : 'border-white/15 bg-[#0C1433] text-slate-300 hover:border-white/35'
                    }`}
                  >
                    Misi {entry.missionId}
                  </button>
                ))}
              </div>

              {activeEntry && (
                <article className="rounded-2xl border border-[#2EE6A6]/30 bg-[#0C1433] p-4">
                  <p className="text-xs font-semibold text-[#2EE6A6]">
                    Misi {activeEntry.missionId}
                  </p>
                  <h3 className="mt-0.5 text-base font-bold text-[#FFD23F]">{activeEntry.title}</h3>
                  <p className="mt-1.5 text-xs font-semibold text-white">
                    {activeEntry.energyChain}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-200">
                    {activeEntry.keyLesson}
                  </p>
                  <p className="mt-2 text-[11px] text-slate-400">
                    <strong className="text-slate-300">Komponen:</strong>{' '}
                    {activeEntry.components.join(' → ')}
                  </p>
                  <p className="mt-2 border-t border-white/10 pt-2 text-[11px] text-amber-200">
                    <strong>Keputusanmu:</strong> {activeEntry.decisionSummary}
                  </p>
                </article>
              )}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

export function TeacherDataModal({
  firebaseUser,
  workspaceToken,
  isCheckingAuth,
  isSigningIn,
  authNotice,
  researchMode,
  onToggleResearchMode,
  onSignIn,
  onSignOut,
  onTokenExpired,
  onClose,
}: {
  firebaseUser: User | null;
  workspaceToken: string | null;
  isCheckingAuth: boolean;
  isSigningIn: boolean;
  authNotice: string | null;
  researchMode: boolean;
  onToggleResearchMode: (enabled: boolean) => void;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onTokenExpired: (message: string) => void;
  onClose: () => void;
}) {
  const [activeTab, setActiveTab] = useState<'sheets' | 'kelas' | 'script'>('sheets');
  const [url, setUrl] = useState(() => getSheetsWebhookUrl());
  const [include2dLink, setInclude2dLink] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');
  const [testState, setTestState] = useState<{
    status: 'idle' | 'testing' | 'ok' | 'error';
    message: string;
  }>({ status: 'idle', message: '' });
  const [copied, setCopied] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [csvNotice, setCsvNotice] = useState('');
  const [syncStatus, setSyncStatus] = useState('');
  const [pendingCount, setPendingCount] = useState(() => getQueuedPayloads().length);
  const archivedCount = getArchivedPayloads().length;

  const classLink = buildTeacherClassLink(url, researchMode, include2dLink);

  const handleSaveUrl = () => {
    setSheetsWebhookUrl(url);
    setSavedNotice('URL Google Apps Script tersimpan di perangkat ini.');
  };

  const handleTestConnection = async () => {
    setSheetsWebhookUrl(url);
    setSavedNotice('');
    setTestState({ status: 'testing', message: 'Menguji koneksi ke Google Apps Script...' });
    const res = await testSheetsWebhook(url);
    setTestState({
      status: res.ok ? 'ok' : 'error',
      message: res.message,
    });
  };

  const handleCopyClassLink = async () => {
    setSheetsWebhookUrl(url);
    try {
      await navigator.clipboard.writeText(classLink);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2400);
    } catch {
      setCopiedLink(false);
    }
  };

  const handleDownloadCsv = () => {
    const { count } = downloadTelemetryCsv();
    setCsvNotice(
      count > 0
        ? `File CSV berhasil diunduh (${count} catatan misi & tes siap dibuka di Excel/Sheets).`
        : 'File template CSV diunduh (belum ada catatan misi/tes di perangkat ini).',
    );
  };

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_SNIPPET);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleFlush = async () => {
    setSheetsWebhookUrl(url);
    setSyncStatus('Mengirim data tertunda...');
    const res = await flushTelemetryQueue();
    setPendingCount(res.pendingCount);
    setSyncStatus(
      res.delivered > 0
        ? `Berhasil mengirim ${res.delivered} catatan ke Google Sheets.`
        : res.lastError
          ? `Gagal mengirim: ${res.lastError}`
          : res.pendingCount > 0
            ? `Masih ada ${res.pendingCount} catatan tertunda (pastikan URL Web App benar & online).`
            : 'Tidak ada antrean tertunda. Data dikirim otomatis saat siswa menyelesaikan Pre-Test, Misi, atau Post-Test.',
    );
  };

  const handleResyncArchive = async () => {
    setSheetsWebhookUrl(url);
    setSyncStatus('Mengirim ulang semua arsip lokal ke Google Sheets...');
    const res = await resyncArchivedToSheets();
    setPendingCount(res.pendingCount);
    setSyncStatus(
      res.delivered > 0
        ? `Berhasil menyinkronkan ${res.delivered} catatan arsip ke Google Sheets (duplikat otomatis dicegah).`
        : res.lastError
          ? `Gagal sinkronisasi: ${res.lastError}`
          : 'Belum ada arsip catatan misi/tes di perangkat ini.',
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="teacher-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="flex w-full max-w-2xl flex-col rounded-3xl border border-white/15 bg-[#14204A] p-5 sm:p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 id="teacher-title" className="font-display text-2xl text-[#FFD23F]">
            Pengaturan Data Guru &amp; Kelas
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Pengaturan Data Guru"
            className="rounded-xl p-2 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* 3 Clean Tabs — zero vertical scrollbar inside Teacher modal */}
        <div
          role="tablist"
          aria-label="Tab pengaturan guru"
          className="mt-3.5 flex gap-1.5 rounded-2xl border border-white/12 bg-[#0C1433] p-1"
        >
          {[
            { id: 'sheets' as const, label: '1. Google Sheets' },
            { id: 'kelas' as const, label: '2. Kelas & CSV' },
            { id: 'script' as const, label: '3. Apps Script' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`chip-btn flex-1 rounded-xl border px-3 py-2 text-xs font-bold cursor-pointer ${
                activeTab === tab.id
                  ? 'on'
                  : 'border-transparent text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-4 text-xs sm:text-sm text-slate-200">
          {activeTab === 'kelas' && (
            <div className="space-y-3.5">
              <section className="rounded-2xl border border-[#2EE6A6]/35 bg-[#0C1433] p-4 space-y-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="flex items-center gap-1.5 font-bold text-[#2EE6A6]">
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      <span>Persiapan Cepat Kelas &amp; Mode Penelitian</span>
                    </h3>
                    <p className="mt-1 text-xs text-slate-300">
                      Aktifkan Mode Penelitian agar siswa wajib mengisi kode/inisial &amp; kelas
                      (tombol <em>Lewati dulu</em> disembunyikan), lalu bagikan 1 link ke seluruh
                      kelas.
                    </p>
                  </div>
                  <button
                    type="button"
                    id="toggleResearchMode"
                    role="switch"
                    aria-checked={researchMode}
                    onClick={() => onToggleResearchMode(!researchMode)}
                    className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
                      researchMode
                        ? 'border-[#2EE6A6] bg-[#2EE6A6]'
                        : 'border-white/25 bg-[#14204A]'
                    }`}
                  >
                    <span className="sr-only">Aktifkan Mode Penelitian Kelas</span>
                    <span
                      className={`inline-block h-5 w-5 rounded-full bg-[#0C1433] transition-transform ${
                        researchMode ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#14204A]/70 p-3 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-white">Link Kelas Otomatis:</span>
                    <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={include2dLink}
                        onChange={(e) => setInclude2dLink(e.target.checked)}
                        className="h-3.5 w-3.5 accent-[#2EE6A6]"
                      />
                      <span>Otomatis Mode 2D Ringan (HP lama)</span>
                    </label>
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      readOnly
                      aria-label="Link kelas untuk dibagikan ke siswa"
                      value={classLink}
                      className="flex-1 rounded-xl border border-white/15 bg-[#070C20] px-3 py-2 text-[11px] font-mono-num text-slate-200"
                    />
                    <button
                      type="button"
                      id="btnCopyClassLink"
                      onClick={handleCopyClassLink}
                      className="btn-mint inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold whitespace-nowrap cursor-pointer"
                    >
                      {copiedLink ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Link Tersalin!</span>
                        </>
                      ) : (
                        <>
                          <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Salin Link Kelas</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                  <div>
                    <p className="text-xs font-semibold text-white">Rekap Lokal (CSV Excel)</p>
                    <p className="text-[11px] text-slate-400">
                      Tersimpan di perangkat ini:{' '}
                      <strong className="font-mono-num text-[#FFD23F]">{archivedCount}</strong>{' '}
                      catatan misi &amp; tes.
                    </p>
                  </div>
                  <button
                    type="button"
                    id="btnDownloadCsv"
                    onClick={handleDownloadCsv}
                    className="btn-primary-yellow inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Unduh Rekap CSV</span>
                  </button>
                </div>
                {csvNotice && <p className="text-xs text-[#2EE6A6]">{csvNotice}</p>}
              </section>

              <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/12 bg-[#0C1433] px-4 py-3">
                <div>
                  <h3 className="text-xs font-bold text-white">Cadangan Cloud Pribadi (Firebase)</h3>
                  <p className="text-[11px] text-slate-400">
                    {firebaseUser
                      ? `Masuk sebagai: ${firebaseUser.email}`
                      : 'Opsional: simpan progres ke akun Google pribadi.'}
                  </p>
                </div>
                {firebaseUser ? (
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-[#14204A] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Keluar</span>
                  </button>
                ) : (
                  <GoogleSignInButton onClick={() => void onSignIn()} disabled={isSigningIn} />
                )}
              </section>
            </div>
          )}

          {activeTab === 'sheets' && (
            <GoogleSheetsPanel
              user={firebaseUser}
              accessToken={workspaceToken}
              isCheckingAuth={isCheckingAuth}
              isSigningIn={isSigningIn}
              authNotice={authNotice}
              onSignIn={onSignIn}
              onSignOut={onSignOut}
              onTokenExpired={onTokenExpired}
            />
          )}

          {activeTab === 'script' && (
            <section className="rounded-2xl border border-white/12 bg-[#0C1433] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-bold text-white">Alternatif Webhook Apps Script (Opsional)</h3>
                  <p className="mt-0.5 text-[11px] text-slate-300">
                    Untuk pengiriman otomatis dari perangkat siswa tanpa login Google, tempel URL
                    Web App <code>/exec</code> di bawah.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyScript}
                  className="btn-primary-yellow inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Kode Tersalin!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Salin Kode</span>
                    </>
                  )}
                </button>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <label htmlFor="sheets-url" className="sr-only">
                  Google Apps Script Web App URL
                </label>
                <input
                  id="sheets-url"
                  type="url"
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    setSavedNotice('');
                    setTestState({ status: 'idle', message: '' });
                  }}
                  placeholder="https://script.google.com/macros/s/.../exec"
                  className="flex-1 rounded-xl border border-white/20 bg-[#14204A] px-3 py-2 text-xs text-white placeholder:text-slate-400"
                />
                <button
                  type="button"
                  onClick={handleSaveUrl}
                  className="btn-primary-yellow rounded-xl px-4 py-2 text-xs font-bold whitespace-nowrap cursor-pointer"
                >
                  Simpan URL
                </button>
                <button
                  type="button"
                  id="btnTestSheets"
                  onClick={handleTestConnection}
                  disabled={testState.status === 'testing'}
                  className="btn-mint rounded-xl px-3.5 py-2 text-xs font-bold whitespace-nowrap cursor-pointer disabled:opacity-60"
                >
                  {testState.status === 'testing' ? 'Menguji...' : 'Tes Koneksi'}
                </button>
              </div>
              {savedNotice && <p className="text-xs text-[#2EE6A6]">{savedNotice}</p>}
              {testState.status !== 'idle' && (
                <p
                  role="status"
                  className={`rounded-xl border px-3 py-2 text-xs leading-relaxed ${
                    testState.status === 'ok'
                      ? 'border-[#2EE6A6]/40 bg-[#2EE6A6]/10 text-[#2EE6A6]'
                      : testState.status === 'error'
                        ? 'border-rose-400/45 bg-rose-950/60 text-rose-200'
                        : 'border-white/15 bg-white/5 text-slate-200'
                  }`}
                >
                  {testState.message}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                <span className="text-xs text-slate-300">
                  Antrean offline: <strong className="font-mono-num">{pendingCount}</strong> · Arsip
                  lokal: <strong className="font-mono-num text-[#FFD23F]">{archivedCount}</strong>
                </span>
                <div className="flex flex-wrap gap-2">
                  {archivedCount > 0 && (
                    <button
                      type="button"
                      onClick={handleResyncArchive}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-[#14204A] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1B2A5E] cursor-pointer"
                    >
                      <CloudUpload className="h-3.5 w-3.5 text-[#2EE6A6]" aria-hidden="true" />
                      <span>Kirim Ulang Arsip ({archivedCount})</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleFlush}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-[#0C1433] cursor-pointer"
                  >
                    <CloudUpload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Kirim Ulang Antrean</span>
                  </button>
                </div>
              </div>
              {syncStatus && <p className="text-xs leading-relaxed text-amber-200">{syncStatus}</p>}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
