import { BookOpen, Database, NotebookPen, Volume2, VolumeX } from 'lucide-react';
import type { GraphicsMode } from '../lib/graphicsMode';
import type { ScreenId } from '../types/game';

interface AppHeaderProps {
  xp: number;
  notebookCount: number;
  soundEnabled: boolean;
  graphicsMode: GraphicsMode;
  currentScreen: ScreenId;
  onGoHome: () => void;
  onOpenDictionary: () => void;
  onOpenNotebook: () => void;
  onToggleSound: () => void;
  onToggleGraphicsMode: () => void;
  onOpenTeacherModal: () => void;
}

export default function AppHeader({
  xp,
  notebookCount,
  soundEnabled,
  graphicsMode,
  currentScreen,
  onGoHome,
  onOpenDictionary,
  onOpenNotebook,
  onToggleSound,
  onToggleGraphicsMode,
  onOpenTeacherModal,
}: AppHeaderProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-30 h-[52px] sm:h-[64px] bg-[#0C1433]/88 backdrop-blur-sm">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-1 border-[#0384f3] px-2 sm:gap-4 sm:px-6">
        {/* Left: Clean ENERGENZ brand button matching original #navHome */}
        <button
          type="button"
          id="navHome"
          onClick={onGoHome}
          aria-label="Kembali ke halaman utama ENERGENZ"
          className="font-display flex items-center text-base sm:text-2xl tracking-wide whitespace-nowrap shrink-0 px-0.5 sm:px-1 py-1 hover:opacity-90 transition-opacity cursor-pointer"
        >
          <span className="text-[#FFD23F]">ENERGEN</span>
          <span className="text-[#2EE6A6]">Z</span>
        </button>

        {/* Right: Plain unboxed XP + Kamus + Buku Catatan + 3D/2D + Audio & Teacher Settings */}
        <div className="flex items-center gap-1 sm:gap-3 min-w-0">
          {/* Plain unboxed XP readout (no pill, no underline, no highlight box per prompt) */}
          <span
            id="xpReadout"
            data-testid="header-xp"
            className="inline-flex items-baseline gap-0.5 sm:gap-1 text-[11px] sm:text-sm font-semibold text-slate-100 whitespace-nowrap shrink-0 pr-0.5 sm:pr-2"
          >
            <span className="font-mono-num text-[#FFD23F] font-bold no-underline">{xp}</span>
            <span className="text-[10px] sm:text-xs font-medium text-slate-300 no-underline">XP</span>
          </span>

          <nav aria-label="Menu utama" className="flex items-center gap-0.5 sm:gap-2 min-w-0">
            <button
              type="button"
              id="btnKamus"
              onClick={onOpenDictionary}
              className="inline-flex items-center gap-1 sm:gap-1.5 rounded-xl px-1 py-1.5 sm:px-3 sm:py-1.5 text-[11px] sm:text-sm font-medium text-slate-200 hover:bg-white/10 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#FFD23F]" aria-hidden="true" />
              <span>Kamus</span>
            </button>

            <button
              type="button"
              id="btnNotes"
              onClick={onOpenNotebook}
              className="inline-flex items-center gap-1 sm:gap-1.5 rounded-xl px-1 py-1.5 sm:px-3 sm:py-1.5 text-[11px] sm:text-sm font-medium text-slate-200 hover:bg-white/10 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <NotebookPen className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#2EE6A6]" aria-hidden="true" />
              <span className="hidden sm:inline">Buku Catatan</span>
              <span className="sm:hidden">Catatan</span>
              <span className="font-mono-num text-[10px] sm:text-xs text-[#2EE6A6]">
                ({notebookCount})
              </span>
            </button>
          </nav>

          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              id="btnGraphicsMode"
              onClick={onToggleGraphicsMode}
              aria-label={
                graphicsMode === '3d'
                  ? 'Ganti ke Mode Ringan 2D untuk HP'
                  : 'Kembali ke Mode Grafis 3D'
              }
              title={
                graphicsMode === '3d'
                  ? 'Sedang Mode 3D — Klik untuk Mode Ringan 2D (hemat RAM HP)'
                  : 'Sedang Mode Ringan 2D — Klik untuk Mode 3D'
              }
              className={`inline-flex h-7 sm:h-9 items-center justify-center rounded-xl border px-1.5 sm:px-2.5 text-[10px] sm:text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                graphicsMode === '2d'
                  ? 'border-[#2EE6A6]/60 bg-[#2EE6A6]/20 text-[#2EE6A6]'
                  : 'border-white/15 bg-[#14204A]/90 text-slate-100 hover:bg-[#1B2A5E]'
              }`}
            >
              <span>{graphicsMode === '2d' ? '2D' : '3D'}</span>
              <span className="hidden lg:inline ml-1 font-medium text-slate-300">
                {graphicsMode === '2d' ? 'Ringan' : 'Penuh'}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Matikan suara' : 'Nyalakan suara'}
              title={soundEnabled ? 'Suara Nyala' : 'Suara Mati'}
              className="inline-flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-xl border border-white/15 bg-[#14204A]/90 text-slate-100 hover:bg-[#1B2A5E] transition-colors cursor-pointer"
            >
              {soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#2EE6A6]" aria-hidden="true" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-slate-400" aria-hidden="true" />
              )}
            </button>

            {currentScreen === 'home' && (
              <button
                type="button"
                id="btnTeacherData"
                onClick={onOpenTeacherModal}
                aria-label="Pengaturan Data Guru dan Google Sheets"
                title="Pengaturan Data Guru"
                className="inline-flex h-7 w-7 sm:h-9 sm:w-auto items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#14204A]/90 sm:px-3 text-xs font-medium text-slate-200 hover:bg-[#1B2A5E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Database className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#FFD23F]" aria-hidden="true" />
                <span className="hidden md:inline">Data Guru</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
