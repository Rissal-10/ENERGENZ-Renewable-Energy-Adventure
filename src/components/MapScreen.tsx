import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  Activity,
  Award,
  CheckCircle2,
  ClipboardList,
  Compass,
  Droplets,
  Flame,
  FlaskConical,
  Globe,
  Lock,
  RotateCcw,
  Sun,
  Wind,
} from 'lucide-react';
import { MISSIONS } from '../data/missions';
import { GraphicsModeContext } from '../lib/graphicsMode';
import type { GameState, MissionId, VillageConsequences } from '../types/game';
import EnergenzScene3D, { type MapMarkerProjection } from './EnergenzScene3D';

interface MapScreenProps {
  gameState: GameState;
  consequences: VillageConsequences;
  onSelectMission: (id: MissionId) => void;
  onOpenPostTest: () => void;
  onOpenResults: () => void;
  onOpenLab: () => void;
  onResetGame: () => void;
}

const MISSION_ICONS: Record<MissionId, typeof Droplets> = {
  1: Droplets,
  2: Sun,
  3: Wind,
  4: Flame,
  5: Activity,
  6: Globe,
};

// Matched coordinates for 2D illustrated mode (anchor = exact landmark on SVG, pin = floating button)
const HOTSPOT_COORDS: Record<
  MissionId,
  {
    x: number;
    y: number;
    anchorX: number;
    anchorY: number;
    mobileLabel: string;
    desktopLabel: string;
  }
> = {
  1: { x: 24, y: 42, anchorX: 25.6, anchorY: 70, mobileLabel: 'Mikrohidro', desktopLabel: 'Basecamp Rinjani' },
  2: { x: 46, y: 26, anchorX: 45.3, anchorY: 60, mobileLabel: 'Surya', desktopLabel: 'Atap Sekolah' },
  3: { x: 78, y: 18, anchorX: 80.5, anchorY: 38, mobileLabel: 'Angin', desktopLabel: 'Desa Pesisir' },
  4: { x: 82, y: 60, anchorX: 83.4, anchorY: 81, mobileLabel: 'Biogas', desktopLabel: 'Peternakan' },
  5: { x: 61, y: 58, anchorX: 65, anchorY: 74, mobileLabel: 'Krisis', desktopLabel: 'Krisis Jaringan' },
  6: { x: 18, y: 80, anchorX: 35, anchorY: 85, mobileLabel: 'Summit', desktopLabel: 'Summit Pulau' },
};

const ALL_MISSION_IDS: MissionId[] = [1, 2, 3, 4, 5, 6];

export default function MapScreen({
  gameState,
  consequences,
  onSelectMission,
  onOpenPostTest,
  onOpenResults,
  onOpenLab,
  onResetGame,
}: MapScreenProps) {
  const graphicsMode = useContext(GraphicsModeContext);
  const [confirmReset, setConfirmReset] = useState(false);

  // Direct DOM refs so 3D camera projection updates pins & SVG lines at 60fps without React re-renders
  const pinRefs = useRef<Partial<Record<MissionId, HTMLButtonElement | null>>>({});
  const routeLineRefs = useRef<(SVGLineElement | null)[]>([]);
  const stemLineRefs = useRef<Partial<Record<MissionId, SVGLineElement | null>>>({});
  const beaconRefs = useRef<Partial<Record<MissionId, HTMLSpanElement | null>>>({});

  const applyMarkerPositions = useCallback((markers: MapMarkerProjection[]) => {
    const byId = new Map<MissionId, MapMarkerProjection>();
    for (const m of markers) {
      byId.set(m.id, m);

      const btn = pinRefs.current[m.id];
      if (btn) {
        btn.style.left = `${m.x.toFixed(2)}%`;
        btn.style.top = `${m.y.toFixed(2)}%`;
        btn.style.visibility = m.visible ? 'visible' : 'hidden';
      }

      const stem = stemLineRefs.current[m.id];
      if (stem) {
        stem.setAttribute('x1', m.x.toFixed(2));
        stem.setAttribute('y1', m.y.toFixed(2));
        stem.setAttribute('x2', m.anchorX.toFixed(2));
        stem.setAttribute('y2', m.anchorY.toFixed(2));
        stem.style.display = m.visible ? '' : 'none';
      }

      const beacon = beaconRefs.current[m.id];
      if (beacon) {
        beacon.style.left = `${m.anchorX.toFixed(2)}%`;
        beacon.style.top = `${m.anchorY.toFixed(2)}%`;
        beacon.style.visibility = m.visible ? 'visible' : 'hidden';
      }
    }

    for (let i = 0; i < 5; i++) {
      const from = byId.get((i + 1) as MissionId);
      const to = byId.get((i + 2) as MissionId);
      const line = routeLineRefs.current[i];
      if (line && from && to) {
        line.setAttribute('x1', from.anchorX.toFixed(2));
        line.setAttribute('y1', from.anchorY.toFixed(2));
        line.setAttribute('x2', to.anchorX.toFixed(2));
        line.setAttribute('y2', to.anchorY.toFixed(2));
        line.style.display = from.visible && to.visible ? '' : 'none';
      }
    }
  }, []);

  // When switching to 2D mode, snap markers & lines directly onto the 2D illustrated landmarks
  useEffect(() => {
    if (graphicsMode !== '2d') return;
    applyMarkerPositions(
      ALL_MISSION_IDS.map((id) => ({
        id,
        x: HOTSPOT_COORDS[id].x,
        y: HOTSPOT_COORDS[id].y,
        anchorX: HOTSPOT_COORDS[id].anchorX,
        anchorY: HOTSPOT_COORDS[id].anchorY,
        visible: true,
      })),
    );
  }, [graphicsMode, applyMarkerPositions]);

  const completedIds = ALL_MISSION_IDS.filter(
    (id) => gameState.missionResults[id]?.completed,
  );
  const completedCount = completedIds.length;
  const allMissionsDone = completedCount === 6;

  const isMissionUnlocked = (id: MissionId) => {
    if (id === 1) return true;
    return Boolean(gameState.missionResults[(id - 1) as MissionId]?.completed);
  };

  return (
    <main id="map" className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 sm:px-6 lg:py-7">
      {/* Topbar: no personal student data exposed on main game screen */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="ch-title">
          <small className="block text-xs font-semibold uppercase tracking-wider text-[#2EE6A6]">
            Peta Ekspedisi · Pulau ENERGENZ
          </small>
          <h1 className="font-display mt-0.5 text-3xl sm:text-4xl text-[#FFD23F]">Pilih misimu</h1>
        </div>

        <p className="text-xs sm:text-sm font-semibold text-slate-300">
          Pulau Terang:{' '}
          <span className="font-mono-num text-[#2EE6A6] font-bold">{completedCount}/6</span>
        </p>
      </div>

      {/* Interactive 3D Island Map with 6 sequential non-crossing connected nodes */}
      <section
        id="mapWrap"
        aria-label="Peta 3D Pulau ENERGENZ dengan 6 lokasi misi berurutan"
        className="island-wrap relative mt-5 overflow-hidden rounded-3xl border border-white/15 bg-[#111B44] shadow-2xl"
      >
        <EnergenzScene3D
          preset="map"
          completedCount={completedCount}
          boulderCleared={Boolean(gameState.missionResults[1]?.completed)}
          solarDust={gameState.missionResults[2]?.completed ? 4 : 55}
          solarShade={gameState.missionResults[2]?.completed ? 5 : 55}
          windAtOpenHill={Boolean(gameState.missionResults[3]?.completed)}
          biogasVolume={gameState.missionResults[4]?.completed ? 85 : 30}
          biogasLeaky={!gameState.missionResults[4]?.completed}
          puskesmasLit={Boolean(gameState.missionResults[5]?.completed)}
          onProjectMapMarkers={applyMarkerPositions}
          className="h-[340px] sm:h-[420px] lg:h-[450px] w-full rounded-none border-0"
        />

        {/* 3D-Tracked Sequential Route Lines (1->2->3->4->5->6) + Vertical Leader Stems & Ground Dots */}
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          {/* Sequential expedition path connecting exact 3D ground landmarks */}
          {ALL_MISSION_IDS.slice(0, 5).map((fromId, idx) => {
            const toId = (fromId + 1) as MissionId;
            const a = HOTSPOT_COORDS[fromId];
            const b = HOTSPOT_COORDS[toId];
            const done = Boolean(gameState.missionResults[fromId]?.completed);
            const active = isMissionUnlocked(toId);
            return (
              <line
                key={`seg-${fromId}-${toId}`}
                ref={(el) => {
                  routeLineRefs.current[idx] = el;
                }}
                x1={a.anchorX}
                y1={a.anchorY}
                x2={b.anchorX}
                y2={b.anchorY}
                stroke={done ? '#2EE6A6' : active ? '#FFD23F' : 'rgba(255,255,255,0.5)'}
                strokeWidth={done ? 3.2 : 2.4}
                strokeDasharray={done ? undefined : '8 6'}
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            );
          })}

          {/* Vertical leader stems pointing each mission button down to its exact 3D landmark */}
          {ALL_MISSION_IDS.map((id) => {
            const meta = HOTSPOT_COORDS[id];
            const unlocked = isMissionUnlocked(id);
            const done = Boolean(gameState.missionResults[id]?.completed);
            const accent = done ? '#2EE6A6' : unlocked ? '#FFD23F' : 'rgba(226,232,240,0.6)';
            return (
              <line
                key={`stem-${id}`}
                ref={(el) => {
                  stemLineRefs.current[id] = el;
                }}
                x1={meta.x}
                y1={meta.y}
                x2={meta.anchorX}
                y2={meta.anchorY}
                stroke={accent}
                strokeWidth={2.2}
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            );
          })}
        </svg>

        {/* Circular 3D landmark ground beacons (always perfectly round at any aspect ratio) */}
        <div className="pointer-events-none absolute inset-0">
          {ALL_MISSION_IDS.map((id) => {
            const meta = HOTSPOT_COORDS[id];
            const unlocked = isMissionUnlocked(id);
            const done = Boolean(gameState.missionResults[id]?.completed);
            return (
              <span
                key={`beacon-${id}`}
                ref={(el) => {
                  beaconRefs.current[id] = el;
                }}
                style={{ left: `${meta.anchorX}%`, top: `${meta.anchorY}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-4 w-4 items-center justify-center rounded-full border-2 ${
                  done
                    ? 'border-[#2EE6A6] bg-[#2EE6A6]/30 shadow-[0_0_10px_rgba(46,230,166,0.75)]'
                    : unlocked
                      ? 'border-[#FFD23F] bg-[#FFD23F]/35 shadow-[0_0_12px_rgba(255,210,63,0.85)]'
                      : 'border-white/55 bg-[#0C1433]/75'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    done ? 'bg-[#2EE6A6]' : unlocked ? 'bg-[#FFD23F]' : 'bg-slate-200/80'
                  }`}
                />
              </span>
            );
          })}
        </div>

        {/* Overlay 6 hotspot pins dynamically locked to 3D landmarks */}
        <div className="pointer-events-none absolute inset-0">
          {MISSIONS.map((mission) => {
            const unlocked = isMissionUnlocked(mission.id);
            const done = Boolean(gameState.missionResults[mission.id]?.completed);
            const Icon = MISSION_ICONS[mission.id];
            const meta = HOTSPOT_COORDS[mission.id];

            return (
              <button
                key={mission.id}
                ref={(el) => {
                  pinRefs.current[mission.id] = el;
                }}
                type="button"
                disabled={!unlocked}
                onClick={() => onSelectMission(mission.id)}
                style={{ left: `${meta.x}%`, top: `${meta.y}%` }}
                aria-label={`Chapter ${mission.id}: ${mission.locationName} (${
                  done ? 'Selesai' : unlocked ? 'Terbuka' : 'Terkunci'
                })`}
                className={`hot pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 rounded-2xl border-2 px-2 py-1 sm:px-3 sm:py-1.5 text-left shadow-xl ${
                  done
                    ? 'done border-[#2EE6A6] bg-[#0C1433]/92 text-white cursor-pointer'
                    : unlocked
                      ? 'border-[#FFD23F] bg-[#FFD23F] text-[#0C1433] cursor-pointer'
                      : 'border-white/25 bg-[#0C1433]/88 text-slate-300'
                }`}
              >
                <span
                  className={`flex h-6 w-6 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-xl ${
                    done
                      ? 'bg-[#2EE6A6] text-[#0C1433]'
                      : unlocked
                        ? 'bg-[#0C1433] text-[#FFD23F]'
                        : 'bg-white/10 text-slate-300'
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                  ) : unlocked ? (
                    <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                  ) : (
                    <Lock className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                  )}
                </span>
                <span className="leading-tight">
                  <span className="block text-[9px] sm:text-[10px] font-bold uppercase opacity-80">
                    Misi {mission.id}
                  </span>
                  <span className="block sm:hidden text-[10px] font-extrabold whitespace-nowrap">
                    {meta.mobileLabel}
                  </span>
                  <span className="hidden sm:block text-xs font-extrabold whitespace-nowrap">
                    {meta.desktopLabel}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 6 Mission Chapter Cards Grid (#mapGrid) */}
      <section id="mapGrid" className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {MISSIONS.map((mission) => {
          const unlocked = isMissionUnlocked(mission.id);
          const result = gameState.missionResults[mission.id];
          const done = Boolean(result?.completed);
          const Icon = MISSION_ICONS[mission.id];

          return (
            <div
              key={mission.id}
              className={`flex flex-col justify-between rounded-2xl border p-4 transition-colors ${
                done
                  ? 'border-[#2EE6A6]/50 bg-[#14204A]'
                  : unlocked
                    ? 'border-[#FFD23F]/65 bg-[#1B2A5E]'
                    : 'border-white/10 bg-[#121C40]/80 opacity-85'
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    done
                      ? 'bg-[#2EE6A6]/20 text-[#2EE6A6]'
                      : unlocked
                        ? 'bg-[#FFD23F]/20 text-[#FFD23F]'
                        : 'bg-slate-700/60 text-slate-400'
                  }`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                    <span className="text-slate-300">
                      Chapter {mission.id} · {mission.locationName}
                    </span>
                    <span aria-hidden="true" className="text-white/25">
                      /
                    </span>
                    {done ? (
                      <span className="inline-flex items-center gap-1 text-[#2EE6A6]">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Selesai (+{result?.xpEarned} XP)
                      </span>
                    ) : unlocked ? (
                      <span className="inline-flex items-center gap-1 text-[#FFD23F]">
                        <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                        Terbuka
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-slate-400">
                        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                        Terkunci
                      </span>
                    )}
                  </div>
                  <h2 className="mt-1 text-sm sm:text-base font-bold text-white leading-snug">
                    {mission.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    {mission.shortGoal}
                  </p>
                </div>
              </div>

              <div className="mt-3.5 flex justify-end">
                <button
                  type="button"
                  disabled={!unlocked}
                  onClick={() => onSelectMission(mission.id)}
                  className={`min-h-[40px] rounded-xl px-4 py-2 text-xs sm:text-sm font-bold whitespace-nowrap ${
                    done
                      ? 'btn-secondary-white cursor-pointer'
                      : unlocked
                        ? 'btn-primary-yellow cursor-pointer'
                        : 'btn-locked'
                  }`}
                >
                  {done ? 'Main Ulang' : unlocked ? 'Buka Misi' : 'Terkunci'}
                </button>
              </div>
            </div>
          );
        })}
      </section>

      {/* Connected Village Impact Trail */}
      {consequences.impactTrail.length > 0 && (
        <section className="mt-5 rounded-2xl border border-white/15 bg-[#14204A] p-4 sm:p-5">
          <h2 className="font-display text-xl text-[#FFD23F]">
            Dampak Keputusan di Pulau yang Terhubung
          </h2>
          <ul className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {consequences.impactTrail.map((item) => (
              <li
                key={item.sourceMission}
                className="rounded-xl bg-[#0C1433]/85 px-4 py-3 text-xs sm:text-sm leading-relaxed text-slate-200 border border-white/10"
              >
                {item.text}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Lab & Post-Test Grid (#labGrid) */}
      <section id="labGrid" className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <div
          className={`flex flex-col justify-between rounded-2xl border p-4 sm:p-5 ${
            allMissionsDone
              ? 'border-[#2EE6A6]/60 bg-[#14204A]'
              : 'border-white/10 bg-[#121C40]/80 opacity-80'
          }`}
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2EE6A6]">
              Laboratorium Sistem Energi
            </p>
            <h2 className="font-display mt-1 text-2xl text-white">ENERGENZ LAB</h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-300">
              {allMissionsDone
                ? 'Bongkar komponen alat, coba rumus fisika sederhana, dan jalankan simulasi bebas sistem energi!'
                : 'Selesaikan semua 6 misi di atas untuk membuka laboratorium bongkar komponen & simulasi bebas.'}
            </p>
          </div>
          <div className="mt-4">
            <button
              type="button"
              disabled={!allMissionsDone}
              onClick={onOpenLab}
              className={`font-display inline-flex min-h-[46px] items-center gap-2 rounded-2xl px-5 py-2.5 text-base ${
                allMissionsDone ? 'btn-mint cursor-pointer' : 'btn-locked'
              }`}
            >
              {allMissionsDone ? (
                <FlaskConical className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Lock className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{allMissionsDone ? 'Buka ENERGENZ LAB' : 'ENERGENZ LAB (terkunci)'}</span>
            </button>
          </div>
        </div>

        <div
          className={`flex flex-col justify-between rounded-2xl border p-4 sm:p-5 ${
            allMissionsDone
              ? 'border-[#FFD23F]/60 bg-[#14204A]'
              : 'border-white/10 bg-[#121C40]/80 opacity-80'
          }`}
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#FFD23F]">
              Evaluasi Akhir
            </p>
            <h2 className="font-display mt-1 text-2xl text-white">
              {gameState.postTest ? 'Hasil Akhir Ekspedisi' : 'Post-Test Pemahaman'}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-300">
              {!allMissionsDone
                ? 'Terbuka setelah kamu menyelesaikan keenam misi pulau untuk membandingkan skor Pre-Test & Post-Test.'
                : gameState.postTest
                  ? 'Kamu sudah menyelesaikan Post-Test. Lihat perbandingan Pre-Test vs Post-Test dan ringkasan belajarmu.'
                  : 'Kerjakan 10 soal Post-Test untuk melihat perkembangan pemahamanmu setelah menyelesaikan 6 misi!'}
            </p>
          </div>
          <div className="mt-4">
            {!gameState.postTest ? (
              <button
                type="button"
                disabled={!allMissionsDone}
                onClick={onOpenPostTest}
                className={`font-display inline-flex min-h-[46px] items-center gap-2 rounded-2xl px-5 py-2.5 text-base ${
                  allMissionsDone ? 'btn-primary-yellow cursor-pointer' : 'btn-locked'
                }`}
              >
                <ClipboardList className="h-5 w-5" aria-hidden="true" />
                <span>{allMissionsDone ? 'Kerjakan Post-Test' : 'Post-Test (terkunci)'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenResults}
                className="btn-primary-yellow font-display inline-flex min-h-[46px] items-center gap-2 rounded-2xl px-5 py-2.5 text-base cursor-pointer"
              >
                <Award className="h-5 w-5" aria-hidden="true" />
                <span>Lihat Hasil Akhir</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Bottom "Mulai dari awal" with confirmation */}
      <div className="linkrow mt-6 flex justify-center">
        <button
          type="button"
          id="resetBtn"
          onClick={() => setConfirmReset(true)}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-medium text-slate-300 hover:bg-rose-950/60 hover:text-rose-100 transition-colors cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Mulai dari awal</span>
        </button>
      </div>

      <p className="mt-3 text-center text-xs sm:text-sm text-slate-400">
        Selesaikan urutan misi 1 sampai 6. Chapter berikutnya terbuka setelah yang sebelumnya selesai.
      </p>

      {/* Confirmation Modal for Resetting Shared Device */}
      {confirmReset && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
        >
          <div className="w-full max-w-md rounded-3xl border border-white/15 bg-[#14204A] p-6 shadow-2xl">
            <h2 id="reset-dialog-title" className="font-display text-2xl text-[#FFD23F]">
              Mulai dari Awal?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-200">
              Identitas pemain sebelumnya, skor XP, dan progres di perangkat ini akan dihapus agar
              pemain baru bisa bermain dari awal. Data yang sudah dikirim tetap aman.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="btn-secondary-white rounded-xl px-4 py-2.5 text-sm font-semibold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmReset(false);
                  onResetGame();
                }}
                className="rounded-xl bg-rose-500 px-4 py-2.5 text-sm font-bold text-white hover:bg-rose-400 transition-colors cursor-pointer"
              >
                Ya, Hapus &amp; Mulai Baru
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
