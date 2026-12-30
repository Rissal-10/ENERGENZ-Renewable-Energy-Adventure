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
  const [mapView, setMapView] = useState<'map' | 'list'>('map');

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
    <main id="map" className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-between px-4 py-3 sm:px-6 lg:py-4">
      {/* Topbar: view switcher eliminates vertical scrolling */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="ch-title">
          <small className="block text-[11px] font-semibold uppercase tracking-wider text-[#2EE6A6]">
            Peta Ekspedisi · Pulau ENERGENZ · Pulau Terang{' '}
            <span className="font-mono-num text-[#FFD23F]">{completedCount}/6</span>
          </small>
          <h1 className="font-display text-2xl sm:text-3xl text-[#FFD23F] leading-tight">
            Pilih misimu
          </h1>
        </div>

        <div
          role="tablist"
          aria-label="Tampilan peta ekspedisi"
          className="flex items-center gap-1 rounded-2xl border border-white/15 bg-[#14204A] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mapView === 'map'}
            onClick={() => setMapView('map')}
            className={`chip-btn rounded-xl border px-3.5 py-1.5 text-xs font-bold cursor-pointer ${
              mapView === 'map'
                ? 'on'
                : 'border-transparent text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            Peta 3D
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mapView === 'list'}
            onClick={() => setMapView('list')}
            className={`chip-btn rounded-xl border px-3.5 py-1.5 text-xs font-bold cursor-pointer ${
              mapView === 'list'
                ? 'on'
                : 'border-transparent text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            Daftar 6 Misi
          </button>
        </div>
      </div>

      {/* VIEW 1: Interactive 3D Island Map with 6 sequential connected nodes */}
      {mapView === 'map' && (
        <section
          id="mapWrap"
          aria-label="Peta 3D Pulau ENERGENZ dengan 6 lokasi misi berurutan"
          className="island-wrap relative mt-3 overflow-hidden rounded-3xl border border-white/15 bg-[#111B44] shadow-2xl"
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
            className="h-[340px] sm:h-[410px] lg:h-[465px] w-full rounded-none border-0"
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
      )}

      {/* VIEW 2: Compact 6 Mission Chapter Cards Grid (#mapGrid) */}
      {mapView === 'list' && (
        <div className="mt-3 space-y-3">
          <section id="mapGrid" className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {MISSIONS.map((mission) => {
              const unlocked = isMissionUnlocked(mission.id);
              const result = gameState.missionResults[mission.id];
              const done = Boolean(result?.completed);
              const Icon = MISSION_ICONS[mission.id];

              return (
                <div
                  key={mission.id}
                  className={`flex flex-col justify-between rounded-2xl border p-3.5 transition-colors ${
                    done
                      ? 'border-[#2EE6A6]/50 bg-[#14204A]'
                      : unlocked
                        ? 'border-[#FFD23F]/65 bg-[#1B2A5E]'
                        : 'border-white/10 bg-[#121C40]'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <div
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        done
                          ? 'bg-[#2EE6A6]/20 text-[#2EE6A6]'
                          : unlocked
                            ? 'bg-[#FFD23F]/20 text-[#FFD23F]'
                            : 'bg-slate-700/60 text-slate-400'
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1 text-[11px] font-semibold">
                        <span className="text-slate-300">
                          Misi {mission.id} · {mission.locationName}
                        </span>
                        <span aria-hidden="true" className="text-white/25">
                          /
                        </span>
                        {done ? (
                          <span className="inline-flex items-center gap-0.5 text-[#2EE6A6]">
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            +{result?.xpEarned} XP
                          </span>
                        ) : unlocked ? (
                          <span className="inline-flex items-center gap-0.5 text-[#FFD23F]">
                            <Compass className="h-3 w-3" aria-hidden="true" />
                            Terbuka
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-0.5 text-slate-400">
                            <Lock className="h-3 w-3" aria-hidden="true" />
                            Terkunci
                          </span>
                        )}
                      </div>
                      <h2 className="mt-0.5 text-sm font-bold text-white leading-snug">
                        {mission.title}
                      </h2>
                      <p className="mt-1 line-clamp-2 text-xs leading-snug text-slate-300">
                        {mission.shortGoal}
                      </p>
                    </div>
                  </div>

                  <div className="mt-2.5 flex justify-end">
                    <button
                      type="button"
                      disabled={!unlocked}
                      onClick={() => onSelectMission(mission.id)}
                      className={`min-h-[36px] rounded-xl px-3.5 py-1.5 text-xs font-bold whitespace-nowrap ${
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

          {consequences.impactTrail.length > 0 && (
            <section className="rounded-2xl border border-white/15 bg-[#14204A] px-4 py-2.5">
              <p className="text-xs font-bold text-[#FFD23F]">
                Dampak Terhubung:{' '}
                <span className="font-normal text-slate-200">
                  {consequences.impactTrail.map((i) => i.text).join(' • ')}
                </span>
              </p>
            </section>
          )}
        </div>
      )}

      {/* Compact Single-Row Action Dock (#labGrid + Reset) — always visible without scrolling */}
      <section
        id="labGrid"
        className="mt-3 grid grid-cols-1 items-center gap-2.5 sm:grid-cols-12"
      >
        <div
          className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 sm:col-span-5 ${
            allMissionsDone
              ? 'border-[#2EE6A6]/60 bg-[#14204A]'
              : 'border-white/10 bg-[#121C40]/85 opacity-85'
          }`}
        >
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#2EE6A6]">
              Laboratorium Energi
            </p>
            <h2 className="font-display text-lg text-white leading-tight">ENERGENZ LAB</h2>
          </div>
          <button
            type="button"
            disabled={!allMissionsDone}
            onClick={onOpenLab}
            className={`font-display inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl px-4 py-1.5 text-sm ${
              allMissionsDone ? 'btn-mint cursor-pointer' : 'btn-locked'
            }`}
          >
            {allMissionsDone ? (
              <FlaskConical className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{allMissionsDone ? 'Buka LAB' : 'Terkunci'}</span>
          </button>
        </div>

        <div
          className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 sm:col-span-5 ${
            allMissionsDone
              ? 'border-[#FFD23F]/60 bg-[#14204A]'
              : 'border-white/10 bg-[#121C40]/85 opacity-85'
          }`}
        >
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#FFD23F]">
              Evaluasi Akhir
            </p>
            <h2 className="font-display text-lg text-white leading-tight">
              {gameState.postTest ? 'Hasil Akhir' : 'Post-Test'}
            </h2>
          </div>
          {!gameState.postTest ? (
            <button
              type="button"
              disabled={!allMissionsDone}
              onClick={onOpenPostTest}
              className={`font-display inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl px-4 py-1.5 text-sm ${
                allMissionsDone ? 'btn-primary-yellow cursor-pointer' : 'btn-locked'
              }`}
            >
              <ClipboardList className="h-4 w-4" aria-hidden="true" />
              <span>{allMissionsDone ? 'Kerjakan' : 'Terkunci'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenResults}
              className="btn-primary-yellow font-display inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl px-4 py-1.5 text-sm cursor-pointer"
            >
              <Award className="h-4 w-4" aria-hidden="true" />
              <span>Lihat Hasil</span>
            </button>
          )}
        </div>

        <div className="flex items-center justify-center sm:col-span-2 sm:justify-end">
          <button
            type="button"
            id="resetBtn"
            onClick={() => setConfirmReset(true)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/12 bg-[#14204A]/80 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-rose-950/60 hover:text-rose-100 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Mulai Ulang</span>
          </button>
        </div>
      </section>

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
