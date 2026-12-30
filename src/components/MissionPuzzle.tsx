import { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, GripVertical, Hand, RotateCcw, Zap } from 'lucide-react';
import type { PuzzlePart } from '../types/game';
import { soundEngine } from '../lib/audio';

interface MissionPuzzleProps {
  missionId: number;
  intro: string;
  parts: PuzzlePart[];
  onSolved: () => void;
}

interface SlotPos {
  x: number; // 0..100 percentage inside blueprint viewBox
  y: number;
}

// Spatial layout on the 100x100 engineering schematic for 5, 6, or 7 components
function getBlueprintSlots(count: number): SlotPos[] {
  if (count === 7) {
    // S-curve water-to-home flow (Misi 1 Mikrohidro: 4 top L->R, 3 bottom R->L)
    return [
      { x: 13, y: 27 },
      { x: 38, y: 27 },
      { x: 63, y: 27 },
      { x: 87, y: 27 },
      { x: 75, y: 74 },
      { x: 48, y: 74 },
      { x: 20, y: 74 },
    ];
  }
  if (count === 6) {
    // 3 top L->R, 3 bottom R->L (Misi 3 Wind & Misi 4 Biogas)
    return [
      { x: 18, y: 27 },
      { x: 50, y: 27 },
      { x: 82, y: 27 },
      { x: 82, y: 74 },
      { x: 50, y: 74 },
      { x: 18, y: 74 },
    ];
  }
  // 5 components: 3 top L->R, 2 bottom R->L (Misi 2 Surya, Misi 5 Gabungan, Misi 6 Summit)
  return [
    { x: 18, y: 28 },
    { x: 50, y: 28 },
    { x: 82, y: 28 },
    { x: 68, y: 74 },
    { x: 32, y: 74 },
  ];
}

function getCableStyle(missionId: number, segIdx: number): { color: string; label: string } {
  if (missionId === 1) {
    return segIdx < 3
      ? { color: '#38BDF8', label: 'Aliran Air' }
      : { color: '#FFD23F', label: 'Kabel Listrik' };
  }
  if (missionId === 4) {
    return segIdx < 4
      ? { color: '#2EE6A6', label: 'Saluran Biogas' }
      : { color: '#A3E635', label: 'Pupuk Organik' };
  }
  return { color: '#FFD23F', label: 'Kabel Daya' };
}

/** Crisp mini technical SVG illustration for each physical energy component */
function ComponentVisualIcon({ partId }: { partId: string }) {
  const id = partId.toLowerCase();

  if (id.includes('intake') || id.includes('sungai')) {
    return (
      <svg viewBox="0 0 36 36" className="h-7 w-7 shrink-0" aria-hidden="true">
        <rect x="4" y="8" width="28" height="20" rx="5" fill="#0EA5E9" fillOpacity="0.22" stroke="#38BDF8" strokeWidth="2" />
        <path d="M7 20c3-3 6 3 9 0s6 3 9 0 4 1 4 1" stroke="#38BDF8" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M12 10v16M24 10v16" stroke="#FFD23F" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (id.includes('bak_pengendap') || id.includes('bak_pencampur')) {
    return (
      <svg viewBox="0 0 36 36" className="h-7 w-7 shrink-0" aria-hidden="true">
        <path d="M6 12h24v15a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3V12z" fill="#1E293B" stroke="#38BDF8" strokeWidth="2" />
        <path d="M8 20h20v6H8z" fill="#38BDF8" fillOpacity="0.4" />
        <circle cx="13" cy="24" r="1.5" fill="#FFD23F" />
        <circle cx="20" cy="25" r="1.5" fill="#FFD23F" />
        <circle cx="25" cy="23" r="1.5" fill="#FFD23F" />
      </svg>
    );
  }
  if (id.includes('pipa')) {
    return (
      <svg viewBox="0 0 36 36" className="h-7 w-7 shrink-0" aria-hidden="true">
        <path d="M6 10l24 16" stroke="#38BDF8" strokeWidth="7" strokeLinecap="round" />
        <path d="M6 10l24 16" stroke="#0C1433" strokeWidth="3" strokeDasharray="3 4" strokeLinecap="round" />
      </svg>
    );
  }
  if (id.includes('turbin') || id.includes('baling') || id.includes('pesisir')) {
    return (
      <svg viewBox="0 0 36 36" className="h-7 w-7 shrink-0" aria-hidden="true">
        <circle cx="18" cy="18" r="4" fill="#FFD23F" />
        <path d="M18 4l3 10h-6l3-10zM31 24l-10-3 3-5 7 8zM5 24l7-8 3 5-10 3z" fill="#2EE6A6" />
      </svg>
    );
  }
  if (id.includes('poros') || id.includes('tiang')) {
    return (
      <svg viewBox="0 0 36 36" className="h-7 w-7 shrink-0" aria-hidden="true">
        <rect x="15" y="5" width="6" height="24" rx="2" fill="#94A3B8" stroke="#E2E8F0" strokeWidth="1.5" />
        <rect x="9" y="27" width="18" height="4" rx="1.5" fill="#FFD23F" />
      </svg>
    );
  }
  if (id.includes('generator')) {
    return (
      <svg viewBox="0 0 36 36" className="h-7 w-7 shrink-0" aria-hidden="true">
        <rect x="6" y="9" width="24" height="18" rx="4" fill="#1E3A8A" stroke="#FFD23F" strokeWidth="2" />
        <path d="M19 12l-5 7h4l-1 5 5-7h-4l1-5z" fill="#FFD23F" />
      </svg>
    );
  }
  if (id.includes('panel_surya') || id.includes('atap')) {
    return (
      <svg viewBox="0 0 36 36" className="h-7 w-7 shrink-0" aria-hidden="true">
        <polygon points="8,11 30,11 26,26 4,26" fill="#1D4ED8" stroke="#38BDF8" strokeWidth="2" />
        <path d="M15 11l-4 15M23 11l-4 15M6 18.5h22" stroke="#93C5FD" strokeWidth="1.3" />
      </svg>
    );
  }
  if (id.includes('baterai') || id.includes('cadangan') || id.includes('grid')) {
    return (
      <svg viewBox="0 0 36 36" className="h-7 w-7 shrink-0" aria-hidden="true">
        <rect x="6" y="10" width="22" height="16" rx="3" fill="#0F172A" stroke="#2EE6A6" strokeWidth="2" />
        <rect x="28" y="14" width="3" height="8" rx="1" fill="#2EE6A6" />
        <rect x="9" y="13" width="5" height="10" rx="1" fill="#2EE6A6" />
        <rect x="16" y="13" width="5" height="10" rx="1" fill="#2EE6A6" />
      </svg>
    );
  }
  if (id.includes('digester') || id.includes('penampung') || id.includes('kandang')) {
    return (
      <svg viewBox="0 0 36 36" className="h-7 w-7 shrink-0" aria-hidden="true">
        <path d="M7 22a11 11 0 0 1 22 0v6H7v-6z" fill="#065F46" stroke="#2EE6A6" strokeWidth="2" />
        <path d="M13 21c1-3 4-3 5 0s4 3 5 0" stroke="#FFD23F" strokeWidth="2" fill="none" strokeLinecap="round" />
      </svg>
    );
  }
  if (id.includes('kompor') || id.includes('pupuk')) {
    return (
      <svg viewBox="0 0 36 36" className="h-7 w-7 shrink-0" aria-hidden="true">
        <path d="M18 7c4 5 7 9 7 13a7 7 0 0 1-14 0c0-4 3-8 7-13z" fill="#38BDF8" stroke="#FFD23F" strokeWidth="1.8" />
        <circle cx="18" cy="22" r="3" fill="#FFD23F" />
      </svg>
    );
  }
  // Default: control panel / inverter / cable / building load
  return (
    <svg viewBox="0 0 36 36" className="h-7 w-7 shrink-0" aria-hidden="true">
      <rect x="7" y="8" width="22" height="20" rx="4" fill="#1E293B" stroke="#FFD23F" strokeWidth="2" />
      <circle cx="14" cy="15" r="2.2" fill="#2EE6A6" />
      <circle cx="22" cy="15" r="2.2" fill="#FFD23F" />
      <path d="M11 22h14" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export default function MissionPuzzle({
  missionId,
  intro,
  parts,
  onSolved,
}: MissionPuzzleProps) {
  // Map of blueprint slot index -> placed part.id (allows dragging/placing into ANY matching slot!)
  const [placedMap, setPlacedMap] = useState<Record<number, string>>({});
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [hoverSlot, setHoverSlot] = useState<number | null>(null);
  const [wrongSlot, setWrongSlot] = useState<number | null>(null);
  const [hint, setHint] = useState<string | null>(null);

  const slots = useMemo(() => getBlueprintSlots(parts.length), [parts.length]);

  // Deterministic scramble so parts aren't already in order
  const scrambledParts = useMemo(() => {
    const arr = [...parts];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = (i * 3 + missionId * 2) % (i + 1);
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    if (arr.length > 1 && arr[0].id === parts[0].id) {
      const tmp = arr[0];
      arr[0] = arr[arr.length - 1];
      arr[arr.length - 1] = tmp;
    }
    return arr;
  }, [parts, missionId]);

  const placedIds = Object.values(placedMap);
  const placedCount = placedIds.length;
  const isComplete = placedCount === parts.length;
  const remaining = scrambledParts.filter((p) => !placedIds.includes(p.id));
  const nextEmptySlotIdx = parts.findIndex((_, idx) => !placedMap[idx]);

  const attemptSnapToSlot = (slotIdx: number, partId: string) => {
    if (isComplete || placedMap[slotIdx]) return;
    const expectedPart = parts[slotIdx];
    if (partId === expectedPart.id) {
      soundEngine.playSnap();
      const updated = { ...placedMap, [slotIdx]: partId };
      setPlacedMap(updated);
      setSelectedPartId(null);
      setHint(null);
      setWrongSlot(null);
      if (Object.keys(updated).length === parts.length) {
        soundEngine.playSuccess();
      }
    } else {
      soundEngine.playHint();
      setWrongSlot(slotIdx);
      setHint(expectedPart.wrongHint);
      window.setTimeout(() => setWrongSlot(null), 900);
    }
  };

  // Count how many adjacent cable connections are live
  const energizedCables = slots.slice(0, -1).filter((_, i) => Boolean(placedMap[i] && placedMap[i + 1])).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-display text-xl sm:text-2xl text-[#FFD23F]">
            Rakit Skema Alat ({placedCount}/{parts.length} Komponen · {energizedCables}/{parts.length - 1} Kabel)
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-300">{intro}</p>
        </div>
        {placedCount > 0 && !isComplete && (
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setPlacedMap({});
              setSelectedPartId(null);
              setHint(null);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#0C1433] px-2.5 py-1.5 text-xs text-slate-300 hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Ulangi</span>
          </button>
        )}
      </div>

      {/* Interactive Visual Blueprint Board with Animated Connecting Pipes/Cables */}
      <div
        id="puzzleBlueprint"
        aria-label="Papan skema visual perakitan sistem energi"
        className="relative overflow-hidden rounded-2xl border-2 border-[#2EE6A6]/35 bg-[#09102A] shadow-inner"
        style={{
          backgroundImage:
            'radial-gradient(rgba(46, 230, 166, 0.14) 1px, transparent 1px)',
          backgroundSize: '18px 18px',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0C1433]/90 px-3.5 py-2 text-[11px] font-semibold">
          <span className="inline-flex items-center gap-1.5 text-[#2EE6A6]">
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              Seret komponen ke slot nomor yang cocok, atau ketuk komponen lalu ketuk slot tujuan!
            </span>
          </span>
          {selectedPartId && (
            <span className="inline-flex items-center gap-1 rounded-md bg-[#FFD23F] px-2 py-0.5 text-[#0C1433] font-bold">
              <Hand className="h-3 w-3" aria-hidden="true" />
              Dipilih: {parts.find((p) => p.id === selectedPartId)?.name} — Ketuk slot di skema
            </span>
          )}
        </div>

        {/* Visual Schematic Area */}
        <div className="relative h-[250px] sm:h-[270px] w-full">
          {/* Background SVG Cables/Pipes connecting Slot i -> Slot i+1 */}
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            {slots.slice(0, -1).map((from, idx) => {
              const to = slots[idx + 1];
              const live = Boolean(placedMap[idx] && placedMap[idx + 1]);
              const partial = Boolean(placedMap[idx] || placedMap[idx + 1]);
              const cable = getCableStyle(missionId, idx);
              return (
                <g key={`cable-${idx}`}>
                  {/* Base conduit */}
                  <line
                    x1={from.x}
                    y1={from.y}
                    x2={to.x}
                    y2={to.y}
                    stroke={live ? cable.color : partial ? 'rgba(255,210,63,0.45)' : 'rgba(148,163,184,0.28)'}
                    strokeWidth={live ? 1.8 : 1.1}
                    strokeDasharray={live ? undefined : '2.2 1.8'}
                    strokeLinecap="round"
                  />
                  {/* Animated glowing energy pulse along connected cables */}
                  {live && (
                    <line
                      x1={from.x}
                      y1={from.y}
                      x2={to.x}
                      y2={to.y}
                      stroke="#FFFFFF"
                      strokeOpacity="0.85"
                      strokeWidth={0.9}
                      strokeDasharray="2 5"
                      strokeLinecap="round"
                    >
                      <animate
                        attributeName="stroke-dashoffset"
                        from="14"
                        to="0"
                        dur="1.1s"
                        repeatCount="indefinite"
                      />
                    </line>
                  )}
                </g>
              );
            })}
          </svg>

          {/* Interactive Blueprint Slots */}
          {parts.map((part, idx) => {
            const pos = slots[idx];
            const placedId = placedMap[idx];
            const isPlaced = Boolean(placedId);
            const isNextHint = idx === nextEmptySlotIdx;
            const isHover = hoverSlot === idx;
            const isWrong = wrongSlot === idx;

            return (
              <button
                key={part.id}
                type="button"
                data-slot-index={idx}
                disabled={isPlaced}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (!isPlaced) setHoverSlot(idx);
                }}
                onDragLeave={() => setHoverSlot(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  setHoverSlot(null);
                  const id = e.dataTransfer.getData('text/plain') || draggedId;
                  if (id) attemptSnapToSlot(idx, id);
                  setDraggedId(null);
                }}
                onClick={() => {
                  if (isPlaced) return;
                  if (selectedPartId) {
                    attemptSnapToSlot(idx, selectedPartId);
                  } else {
                    soundEngine.playClick();
                    setHint(`Slot ${idx + 1}: Pilih atau seret komponen yang tepat dari baki di bawah.`);
                  }
                }}
                style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                aria-label={`Slot ${idx + 1}: ${isPlaced ? `${part.name} terpasang` : 'kosong, letakkan komponen di sini'}`}
                className={`absolute -translate-x-1/2 -translate-y-1/2 flex w-[92px] sm:w-[138px] flex-col items-center justify-center rounded-2xl border-2 px-1.5 py-1.5 sm:px-2.5 sm:py-2 text-center transition-all ${
                  isPlaced
                    ? 'border-[#2EE6A6] bg-[#0F244A] text-white shadow-[0_0_16px_rgba(46,230,166,0.3)]'
                    : isWrong
                      ? 'border-rose-400 bg-rose-950/90 text-rose-100 scale-105'
                      : isHover
                        ? 'border-[#FFD23F] bg-[#FFD23F]/25 text-[#FFD23F] scale-105 cursor-pointer'
                        : selectedPartId
                          ? 'border-[#FFD23F] border-dashed bg-[#14204A]/95 text-[#FFD23F] hover:bg-[#FFD23F]/20 cursor-pointer'
                          : isNextHint
                            ? 'border-[#FFD23F]/80 border-dashed bg-[#14204A]/90 text-[#FFD23F] cursor-pointer'
                            : 'border-white/25 border-dashed bg-[#0C1433]/90 text-slate-300 cursor-pointer'
                }`}
              >
                {isPlaced ? (
                  <>
                    <div className="flex items-center gap-1">
                      <ComponentVisualIcon partId={part.id} />
                    </div>
                    <span className="mt-0.5 line-clamp-2 text-[10px] sm:text-xs font-bold leading-tight text-[#2EE6A6]">
                      {idx + 1}. {part.name}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="font-mono-num flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-xs font-bold">
                      {idx + 1}
                    </span>
                    <span className="mt-1 text-[10px] sm:text-[11px] font-semibold leading-tight opacity-90">
                      {selectedPartId ? 'Tempel Sini' : isNextHint ? 'Slot Berikutnya' : 'Kosong'}
                    </span>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {hint && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-amber-400/50 bg-amber-950/60 p-3.5 text-xs sm:text-sm text-amber-100"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FFD23F]" aria-hidden="true" />
          <span>
            <strong>Petunjuk Rakit:</strong> {hint}
          </span>
        </div>
      )}

      {/* Draggable & Tappable Visual Components Tray */}
      {!isComplete ? (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {remaining.map((part) => {
            const isSelected = selectedPartId === part.id;
            return (
              <button
                key={part.id}
                type="button"
                draggable
                onDragStart={(e) => {
                  setDraggedId(part.id);
                  setSelectedPartId(part.id);
                  e.dataTransfer.setData('text/plain', part.id);
                }}
                onDragEnd={() => {
                  setDraggedId(null);
                  setHoverSlot(null);
                }}
                onClick={() => {
                  soundEngine.playClick();
                  // If tapping an already-selected component, quick-snap attempt to next empty slot
                  if (isSelected && nextEmptySlotIdx >= 0) {
                    attemptSnapToSlot(nextEmptySlotIdx, part.id);
                  } else {
                    setSelectedPartId(part.id);
                    setHint(null);
                  }
                }}
                className={`flex min-h-[58px] items-center gap-2.5 rounded-xl border-2 p-2.5 text-left transition-all cursor-grab active:cursor-grabbing ${
                  isSelected
                    ? 'border-[#FFD23F] bg-[#FFD23F]/15 shadow-md'
                    : 'border-white/15 bg-[#0C1433] hover:border-[#2EE6A6]/70 hover:bg-[#1B2A5E]'
                }`}
              >
                <GripVertical
                  className="h-4 w-4 shrink-0 text-slate-400"
                  aria-hidden="true"
                />
                <ComponentVisualIcon partId={part.id} />
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm font-bold text-white leading-tight">{part.name}</p>
                  <p className="mt-0.5 text-[11px] text-slate-300 leading-snug">{part.shortRole}</p>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-[#2EE6A6]/50 bg-[#2EE6A6]/12 p-4">
          <div className="flex items-center gap-2 text-[#2EE6A6] font-bold text-sm">
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            <span>Rangkaian Terhubung Sempurna! Semua komponen dan kabel aktif.</span>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-slate-200">
            Sekarang ayo uji sistem rakitanmu di simulasi interaktif!
          </p>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onSolved();
            }}
            className="btn-primary-yellow font-display mt-3.5 min-h-[46px] rounded-xl px-6 py-2.5 text-lg cursor-pointer"
          >
            Lanjut ke Simulasi Interaktif
          </button>
        </div>
      )}
    </div>
  );
}
