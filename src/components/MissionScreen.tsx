import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Hammer,
  MessageSquare,
  NotebookPen,
  Sparkles,
} from 'lucide-react';
import { getMissionById } from '../data/missions';
import { calculateMissionXp } from '../game/simulation';
import type {
  MissionId,
  MissionPhase,
  MissionResult,
  NotebookEntry,
  VillageConsequences,
} from '../types/game';
import EnergenzScene3D, { type SceneCameraPreset } from './EnergenzScene3D';
import MissionPuzzle from './MissionPuzzle';
import MissionSimulation, { type LiveSimVisuals } from './MissionSimulation';
import TermText from './TermText';
import { soundEngine } from '../lib/audio';

interface MissionScreenProps {
  missionId: MissionId;
  consequences: VillageConsequences;
  onBackToMap: () => void;
  onOpenTerm: (termQuery: string) => void;
  onCompleteMission: (result: MissionResult, note: NotebookEntry) => void;
}

const PHASES: { id: MissionPhase; label: string }[] = [
  { id: 'story', label: 'Cerita' },
  { id: 'decision', label: 'Keputusan' },
  { id: 'puzzle', label: 'Rakit' },
  { id: 'simulation', label: 'Simulasi' },
  { id: 'science', label: 'Sains' },
  { id: 'reflection', label: 'Refleksi' },
  { id: 'summary', label: 'Catatan' },
];

export default function MissionScreen({
  missionId,
  consequences,
  onBackToMap,
  onOpenTerm,
  onCompleteMission,
}: MissionScreenProps) {
  const mission = useMemo(() => getMissionById(missionId), [missionId]);
  const startTimeRef = useRef<number>(Date.now());

  const [phase, setPhase] = useState<MissionPhase>('story');
  const [dialogueIdx, setDialogueIdx] = useState(0);
  const [activeFeedIdx, setActiveFeedIdx] = useState(0);

  // Mission 1 interactive boulder challenge
  const [boulderCleared, setBoulderCleared] = useState(!mission.hasBoulderChallenge);

  // Decision chosen
  const [decisionId, setDecisionId] = useState<string>(mission.decisions[0].id);

  // Simulation outcome & live 3D visual bindings
  const [simAttempts, setSimAttempts] = useState(1);
  const [liveVisuals, setLiveVisuals] = useState<LiveSimVisuals>({
    turbineRpm: missionId === 1 ? 18 : 60,
    villageLightLevel: missionId === 1 || missionId === 5 ? 25 : 65,
    riceWaterLevel: 78,
    windTowerHeight: 45,
    windAtOpenHill: missionId !== 3,
    windRotorSpeed: missionId === 3 ? 15 : 60,
    schoolLightLevel: missionId === 2 ? 22 : 65,
    solarTilt: missionId === 2 ? 50 : 25,
    solarShade: missionId === 2 ? 65 : 10,
    solarDust: missionId === 2 || missionId === 5 ? 65 : 8,
    batteryCharge: missionId === 2 ? 25 : 80,
    tentLightLevel: missionId === 2 ? 25 : 85,
    biogasVolume: missionId === 4 ? 22 : 70,
    biogasLeaky: missionId === 4,
    biogasLightLevel: missionId === 4 ? 20 : 75,
    weather: missionId === 5 ? 'mendung' : 'cerah',
    puskesmasLit: missionId !== 5,
  });

  // Reflection answers
  const [reflectionPicks, setReflectionPicks] = useState<
    Record<string, { text: string; isCorrect: boolean; feedback: string }>
  >({});

  const handleVisualChange = useCallback((v: LiveSimVisuals) => {
    setLiveVisuals((prev) => ({ ...prev, ...v }));
  }, []);

  const phaseIndex = PHASES.findIndex((p) => p.id === phase);
  const progressPct = Math.round(((phaseIndex + 1) / PHASES.length) * 100);
  const currentDialogue = mission.dialogues[dialogueIdx];
  const seenDialogues = mission.dialogues.slice(0, dialogueIdx + 1);
  const chosenDecision =
    mission.decisions.find((d) => d.id === decisionId) ?? mission.decisions[0];

  const reflectionCorrectCount = mission.reflections.filter(
    (q) => reflectionPicks[q.id]?.isCorrect,
  ).length;
  const allReflectionsAnswered = mission.reflections.every((q) => Boolean(reflectionPicks[q.id]));
  const xpBreakdown = calculateMissionXp(simAttempts, reflectionCorrectCount);

  const cameraPreset: SceneCameraPreset = `mission${missionId}` as SceneCameraPreset;

  const incomingNote =
    missionId === 2
      ? consequences.mission2BudgetNote
      : missionId === 3
        ? consequences.mission3Note
        : missionId === 4
          ? consequences.mission4Note
          : missionId === 5
            ? consequences.mission5Note
            : missionId === 6
              ? consequences.summitNote
              : null;

  // Live milestone log items shown in #log right alongside character dialogues
  const milestoneLogs = useMemo(() => {
    const items: { speaker: string; role: string; text: string; accent?: 'mint' | 'yellow' }[] = [];
    if (mission.hasBoulderChallenge && boulderCleared) {
      items.push({
        speaker: 'Sistem Sungai',
        role: 'Tantangan 1 Selesai',
        text: 'Batu penghalang berhasil dipindahkan! Aliran air mengalir bebas dan kincir mulai berputar.',
        accent: 'mint',
      });
    }
    if (phaseIndex >= 2) {
      items.push({
        speaker: 'Keputusanmu',
        role: 'Berpikir Sistem',
        text: `${chosenDecision.title} — ${chosenDecision.nextMissionEffect}`,
        accent: 'yellow',
      });
    }
    if (phaseIndex >= 3) {
      items.push({
        speaker: 'Tim Ekspedisi',
        role: 'Rakit Selesai',
        text: 'Semua komponen sistem berhasil dirakit dengan urutan tepat! Sekarang uji pengaturannya di simulasi.',
        accent: 'mint',
      });
    }
    if (phaseIndex >= 4) {
      items.push({
        speaker: 'Hasil Simulasi',
        role: `Berhasil (${simAttempts}x percobaan)`,
        text: `Sistem energi ${mission.energyType} bekerja stabil di ${mission.locationName}!`,
        accent: 'mint',
      });
    }
    return items;
  }, [
    mission.hasBoulderChallenge,
    mission.energyType,
    mission.locationName,
    boulderCleared,
    phaseIndex,
    chosenDecision.title,
    chosenDecision.nextMissionEffect,
    simAttempts,
  ]);

  const feedItems = useMemo(() => {
    const dlgEntries = seenDialogues.map((line) => ({
      speaker: line.speaker,
      role: line.role,
      text: line.text,
      accent: 'dialogue' as const,
      isTermRich: true,
    }));
    const msEntries = milestoneLogs.map((m) => ({
      speaker: m.speaker,
      role: m.role,
      text: m.text,
      accent: m.accent ?? ('mint' as const),
      isTermRich: false,
    }));
    return [...dlgEntries, ...msEntries];
  }, [seenDialogues, milestoneLogs]);

  useEffect(() => {
    setActiveFeedIdx(Math.max(0, feedItems.length - 1));
  }, [feedItems.length]);

  const activeFeedItem = feedItems[Math.min(activeFeedIdx, feedItems.length - 1)] ?? feedItems[0];

  const handleFinishMission = () => {
    soundEngine.playSuccess();
    const durationSeconds = Math.max(5, Math.round((Date.now() - startTimeRef.current) / 1000));
    const result: MissionResult = {
      missionId,
      completed: true,
      decisionId: chosenDecision.id,
      decisionLabel: chosenDecision.title,
      simulationAttempts: simAttempts,
      firstTryBonus: simAttempts <= 1,
      reflectionAnswers: mission.reflections.map((q) => reflectionPicks[q.id]?.text ?? ''),
      reflectionCorrect: reflectionCorrectCount,
      xpEarned: xpBreakdown.totalXp,
      durationSeconds,
      completedAt: new Date().toISOString(),
    };
    const note: NotebookEntry = {
      missionId,
      title: mission.notebookBase.title,
      energyChain: mission.notebookBase.energyChain,
      components: mission.puzzleParts.map((p) => p.name),
      keyLesson: mission.notebookBase.keyLesson,
      decisionSummary: `${chosenDecision.title} — ${chosenDecision.nextMissionEffect}`,
    };
    onCompleteMission(result, note);
  };

  return (
    <main id="game" className="mx-auto w-full max-w-6xl flex-1 px-4 py-3 sm:px-6">
      {/* Topbar matching original #game .topbar (#backMap + #chTitle) */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <button
          type="button"
          id="backMap"
          onClick={() => {
            soundEngine.playClick();
            onBackToMap();
          }}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs sm:text-sm font-semibold text-slate-200 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Peta</span>
        </button>

        <div id="chTitle" className="ch-title text-right">
          <small className="block text-[11px] font-semibold text-[#2EE6A6]">
            Chapter {missionId} · {mission.energyType} · Tahap {phaseIndex + 1}/{PHASES.length}
          </small>
          <h1 className="font-display text-lg sm:text-2xl text-[#FFD23F] leading-tight">
            {mission.title}
          </h1>
        </div>
      </div>

      {/* Progress Bar (.prog > #progBar) */}
      <div className="prog mt-2">
        <div
          className="h-2 w-full overflow-hidden rounded-full bg-[#14204A]"
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            id="progBar"
            className="h-full rounded-full bg-[#2EE6A6] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <div className="mt-1 flex justify-between text-[11px] font-medium text-slate-400">
          {PHASES.map((p, i) => (
            <span
              key={p.id}
              className={
                i === phaseIndex
                  ? 'font-bold text-[#FFD23F]'
                  : i < phaseIndex
                    ? 'text-[#2EE6A6]'
                    : ''
              }
            >
              {p.label}
            </span>
          ))}
        </div>
      </div>

      {/* 2-column .stage: Left = Live 3D #scene, Right = Paginated zero-scroll .chat #log */}
      <div className="stage mt-3 grid grid-cols-1 gap-3.5 lg:grid-cols-12">
        <section id="scene" className="scene lg:col-span-7">
          <EnergenzScene3D
            preset={cameraPreset}
            boulderCleared={boulderCleared}
            turbineRpm={liveVisuals.turbineRpm}
            villageLightLevel={liveVisuals.villageLightLevel}
            riceWaterLevel={liveVisuals.riceWaterLevel}
            windTowerHeight={liveVisuals.windTowerHeight}
            windAtOpenHill={liveVisuals.windAtOpenHill}
            windRotorSpeed={liveVisuals.windRotorSpeed}
            schoolLightLevel={liveVisuals.schoolLightLevel}
            solarTilt={liveVisuals.solarTilt}
            solarShade={liveVisuals.solarShade}
            solarDust={liveVisuals.solarDust}
            batteryCharge={liveVisuals.batteryCharge}
            tentLightLevel={liveVisuals.tentLightLevel}
            biogasVolume={liveVisuals.biogasVolume}
            biogasLeaky={liveVisuals.biogasLeaky}
            biogasLightLevel={liveVisuals.biogasLightLevel}
            weather={liveVisuals.weather}
            puskesmasLit={liveVisuals.puskesmasLit}
            className="h-[235px] sm:h-[270px] lg:h-[295px] w-full shadow-2xl"
          />
        </section>

        {/* Zero-Scroll Story & Character Dialogue Card (.chat #log) */}
        <section
          id="log"
          aria-label="Log cerita dan dialog misi"
          className="chat flex h-[235px] sm:h-[270px] lg:h-[295px] flex-col justify-between rounded-2xl border border-white/15 bg-[#14204A]/95 p-3.5 shadow-xl lg:col-span-5"
        >
          <div>
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FFD23F]">
                <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Cerita · {mission.locationName}</span>
              </span>
              <span className="font-mono-num text-[11px] text-[#2EE6A6]">
                {Math.min(activeFeedIdx + 1, feedItems.length)} / {feedItems.length}
              </span>
            </div>

            {/* Compact Problem Context Banner */}
            <div className="mt-2.5 rounded-xl border border-white/10 bg-[#0C1433]/90 px-3 py-2 text-[11px] leading-snug text-slate-200">
              <span className="font-bold text-[#2EE6A6]">Situasi: </span>
              <TermText text={mission.problemHeadline} onOpenTerm={onOpenTerm} />
              {incomingNote && (
                <p className="mt-1 text-[11px] text-[#FFD23F]/95">
                  <strong>Dampak sebelumnya:</strong> {incomingNote}
                </p>
              )}
            </div>
          </div>

          {/* Active Dialogue / Milestone Bubble */}
          {activeFeedItem && (
            <div
              className={`my-2 flex-1 flex flex-col justify-center rounded-2xl border px-3.5 py-2.5 ${
                activeFeedItem.accent === 'mint'
                  ? 'border-[#2EE6A6]/50 bg-[#2EE6A6]/12 text-slate-100'
                  : activeFeedItem.accent === 'yellow'
                    ? 'border-[#FFD23F]/50 bg-[#FFD23F]/10 text-slate-100'
                    : 'border-[#FFD23F]/65 bg-[#0C1433] shadow-md'
              }`}
            >
              <div className="flex items-center justify-between text-[11px]">
                <span
                  className={`font-bold ${
                    activeFeedItem.accent === 'mint' ? 'text-[#2EE6A6]' : 'text-[#FFD23F]'
                  }`}
                >
                  {activeFeedItem.speaker}
                </span>
                <span className="text-slate-400">{activeFeedItem.role}</span>
              </div>
              <p className="mt-1 text-xs sm:text-sm leading-relaxed text-white">
                {activeFeedItem.isTermRich ? (
                  <>
                    &ldquo;
                    <TermText text={activeFeedItem.text} onOpenTerm={onOpenTerm} />
                    &rdquo;
                  </>
                ) : (
                  activeFeedItem.text
                )}
              </p>
            </div>
          )}

          {/* Zero-scroll Prev / Next Message Stepper */}
          <div className="flex items-center justify-between border-t border-white/10 pt-2">
            <button
              type="button"
              disabled={activeFeedIdx <= 0}
              onClick={() => setActiveFeedIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#0C1433] px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-[#FFD23F] disabled:opacity-40 cursor-pointer"
            >
              <ArrowLeft className="h-3 w-3" aria-hidden="true" />
              <span>Sebelumnya</span>
            </button>
            <div className="flex items-center gap-1">
              {feedItems.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveFeedIdx(idx)}
                  aria-label={`Lihat pesan ${idx + 1}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === activeFeedIdx ? 'w-5 bg-[#FFD23F]' : 'w-2 bg-white/25 hover:bg-white/45'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              disabled={activeFeedIdx >= feedItems.length - 1}
              onClick={() => setActiveFeedIdx((i) => Math.min(feedItems.length - 1, i + 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#0C1433] px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-[#FFD23F] disabled:opacity-40 cursor-pointer"
            >
              <span>Berikutnya</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
        </section>
      </div>

      {/* Interactive workspace below .stage */}
      <section
        id="act"
        className="act mt-3 rounded-3xl border border-white/15 bg-[#14204A] p-4 sm:p-5 shadow-2xl"
      >
        {/* PHASE 1: STORY & FIRST CHALLENGE */}
        {phase === 'story' && (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#2EE6A6]">
                Tahap 1 · Temukan Sumber Masalahnya
              </p>
              {currentDialogue.requiresBoulderClear && !boulderCleared ? (
                <div className="rounded-2xl border border-[#2EE6A6]/45 bg-[#2EE6A6]/10 p-3.5">
                  <p className="text-xs sm:text-sm font-semibold text-white">
                    Tantangan Pertama: Singkirkan batu besar yang menyumbat pintu air sungai!
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playBoulderClear();
                      setBoulderCleared(true);
                      setLiveVisuals((prev) => ({
                        ...prev,
                        turbineRpm: 56,
                        villageLightLevel: 55,
                      }));
                    }}
                    className="btn-mint font-display mt-3 inline-flex min-h-[46px] items-center gap-2 rounded-xl px-5 py-2.5 text-base cursor-pointer"
                  >
                    <Hammer className="h-4 w-4" aria-hidden="true" />
                    <span>Pindahkan Batu Penghalang</span>
                  </button>
                </div>
              ) : (
                <p className="text-sm text-slate-200">
                  {dialogueIdx < mission.dialogues.length - 1
                    ? 'Baca dialog di atas, lalu tekan Lanjut Dialog untuk informasi berikutnya.'
                    : 'Masalah sudah jelas! Sekarang ambil keputusan terbaik untuk warga desa.'}
                </p>
              )}
            </div>

            <div className="flex shrink-0 justify-end">
              {dialogueIdx < mission.dialogues.length - 1 ? (
                <button
                  type="button"
                  disabled={Boolean(currentDialogue.requiresBoulderClear && !boulderCleared)}
                  onClick={() => {
                    soundEngine.playClick();
                    setDialogueIdx((i) => i + 1);
                  }}
                  className={`font-display inline-flex min-h-[48px] items-center gap-2 rounded-2xl px-6 py-2.5 text-lg ${
                    currentDialogue.requiresBoulderClear && !boulderCleared
                      ? 'btn-locked'
                      : 'btn-primary-yellow cursor-pointer'
                  }`}
                >
                  <span>Lanjut Dialog</span>
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setPhase('decision');
                  }}
                  className="btn-primary-yellow font-display inline-flex min-h-[48px] items-center gap-2 rounded-2xl px-6 py-2.5 text-lg cursor-pointer"
                >
                  <span>Ambil Keputusan</span>
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* PHASE 2: HARD SYSTEM-THINKING DECISION (.opt.sel mint highlight!) */}
        {phase === 'decision' && (
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#2EE6A6]">
                Tahap 2 · Pilihan Berpikir Sistem
              </p>
              <h2 className="font-display mt-1 text-2xl text-[#FFD23F]">Tentukan Keputusanmu</h2>
              <p className="mt-1 text-sm text-slate-200">{mission.decisionPrompt}</p>
            </div>

            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
              {mission.decisions.map((opt) => {
                const selected = decisionId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setDecisionId(opt.id);
                    }}
                    className={`opt rounded-2xl border-2 p-4 text-left transition-all cursor-pointer ${
                      selected
                        ? 'sel shadow-lg'
                        : 'border-white/15 bg-[#0C1433]/85 text-slate-100 hover:border-[#FFD23F]/60'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`text-base font-bold ${
                          selected ? 'text-[#0C1433]' : 'text-white'
                        }`}
                      >
                        {opt.title}
                      </span>
                      <span
                        className={`rounded-lg px-2 py-0.5 text-xs font-bold ${
                          selected
                            ? 'bg-[#0C1433] text-[#2EE6A6]'
                            : 'bg-[#2EE6A6]/15 text-[#2EE6A6]'
                        }`}
                      >
                        {opt.shortTag}
                      </span>
                    </div>
                    <p
                      className={`mt-1.5 text-xs sm:text-sm ${
                        selected ? 'text-[#14204A]' : 'text-slate-200'
                      }`}
                    >
                      {opt.description}
                    </p>
                    <p
                      className={`mt-2 text-xs ${
                        selected ? 'text-[#0C1433] font-medium' : 'text-amber-200'
                      }`}
                    >
                      <strong>Pertimbangan:</strong> {opt.tradeoffNote}
                    </p>
                    <p
                      className={`mt-1 text-xs ${
                        selected ? 'text-[#14204A]' : 'text-slate-300'
                      }`}
                    >
                      <strong>Akibat ke Misi Berikutnya:</strong> {opt.nextMissionEffect}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setPhase('puzzle');
                }}
                className="btn-primary-yellow font-display inline-flex min-h-[50px] items-center justify-center gap-2 rounded-2xl px-7 py-3 text-xl cursor-pointer"
              >
                <span>Kunci Keputusan &amp; Rakit Alat</span>
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* PHASE 3: ASSEMBLY PUZZLE (.chip-btn.on) */}
        {phase === 'puzzle' && (
          <MissionPuzzle
            missionId={missionId}
            intro={mission.puzzleIntro}
            parts={mission.puzzleParts}
            onSolved={() => setPhase('simulation')}
          />
        )}

        {/* PHASE 4: INTERACTIVE SIMULATION */}
        {phase === 'simulation' && (
          <MissionSimulation
            missionId={missionId}
            decisionId={decisionId}
            boulderCleared={boulderCleared}
            consequences={consequences}
            onVisualChange={handleVisualChange}
            onSimulationPassed={(attempts) => {
              setSimAttempts(attempts);
              setPhase('science');
            }}
          />
        )}

        {/* PHASE 5: BRIEF SCIENCE EXPLANATION */}
        {phase === 'science' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#2EE6A6]">
                  Tahap 5 · Penjelasan Sains Singkat
                </p>
                <h2 className="font-display mt-1 text-2xl text-[#FFD23F]">
                  {mission.scienceTitle}
                </h2>
              </div>
            </div>

            {/* Energy Transformation Chain */}
            <div className="rounded-2xl border border-[#2EE6A6]/35 bg-[#0C1433] p-4">
              <p className="text-xs font-semibold text-slate-400">Alur Perubahan Energi:</p>
              <div className="mt-2.5 flex flex-wrap items-center gap-2 text-sm font-bold text-white">
                {mission.energyFlowSteps.map((step, idx) => (
                  <span key={step} className="inline-flex items-center gap-2">
                    <span className="chip-btn on rounded-xl px-3 py-1.5 text-xs sm:text-sm">
                      {step}
                    </span>
                    {idx < mission.energyFlowSteps.length - 1 && (
                      <span className="text-[#FFD23F]" aria-hidden="true">
                        →
                      </span>
                    )}
                  </span>
                ))}
              </div>
            </div>

            <ul className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
              {mission.sciencePoints.map((pt, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 rounded-xl bg-[#0C1433]/85 p-3.5 text-xs sm:text-sm leading-relaxed text-slate-100 border border-white/10"
                >
                  <Sparkles
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#FFD23F]"
                    aria-hidden="true"
                  />
                  <span>
                    <TermText text={pt} onOpenTerm={onOpenTerm} />
                  </span>
                </li>
              ))}
            </ul>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setPhase('reflection');
                }}
                className="btn-primary-yellow font-display inline-flex min-h-[50px] items-center justify-center gap-2 rounded-2xl px-7 py-3 text-xl cursor-pointer"
              >
                <span>Lanjut ke 3 Soal Refleksi</span>
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* PHASE 6: 3 REFLECTION QUESTIONS (.opt.sel) */}
        {phase === 'reflection' && (
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#2EE6A6]">
                Tahap 6 · Refleksi Misi · +10 XP tiap jawaban benar · Salah tidak mengurangi XP
              </p>
              <h2 className="font-display mt-1 text-2xl text-[#FFD23F]">
                Uji Pemahamanmu (3 Soal)
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {mission.reflections.map((q, qIdx) => {
                const picked = reflectionPicks[q.id];
                return (
                  <div
                    key={q.id}
                    className="flex flex-col justify-between rounded-2xl border border-white/12 bg-[#0C1433]/85 p-4"
                  >
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {qIdx + 1}. {q.question}
                      </p>
                      <div className="mt-3 space-y-2">
                        {q.options.map((opt) => {
                          const isSelected = picked?.text === opt.text;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              disabled={Boolean(picked)}
                              onClick={() => {
                                if (opt.isCorrect) soundEngine.playSnap();
                                else soundEngine.playHint();
                                setReflectionPicks((prev) => ({
                                  ...prev,
                                  [q.id]: {
                                    text: opt.text,
                                    isCorrect: opt.isCorrect,
                                    feedback: opt.feedback,
                                  },
                                }));
                              }}
                              className={`opt w-full min-h-[42px] rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                                isSelected
                                  ? opt.isCorrect
                                    ? 'sel font-bold'
                                    : 'border-amber-400 bg-amber-950/70 text-amber-100 font-semibold'
                                  : picked
                                    ? 'border-white/5 bg-[#14204A]/40 text-slate-400'
                                    : 'border-white/15 bg-[#14204A] text-slate-200 hover:border-[#FFD23F] cursor-pointer'
                              }`}
                            >
                              {opt.text}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    {picked && (
                      <p
                        className={`mt-3 rounded-lg p-2.5 text-xs leading-relaxed ${
                          picked.isCorrect
                            ? 'bg-[#2EE6A6]/15 text-[#2EE6A6]'
                            : 'bg-amber-950/70 text-amber-100'
                        }`}
                      >
                        {picked.isCorrect ? 'Benar (+10 XP): ' : 'Penjelasan Penyebab: '}
                        {picked.feedback}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                disabled={!allReflectionsAnswered}
                onClick={() => {
                  soundEngine.playSuccess();
                  setPhase('summary');
                }}
                className={`font-display inline-flex min-h-[50px] items-center justify-center gap-2 rounded-2xl px-7 py-3 text-xl ${
                  allReflectionsAnswered ? 'btn-primary-yellow cursor-pointer' : 'btn-locked'
                }`}
              >
                <span>Simpan Catatan Baru</span>
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* PHASE 7: NEW NOTEBOOK ENTRY & XP RECAP */}
        {phase === 'summary' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#2EE6A6]/20 text-[#2EE6A6]">
                  <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#2EE6A6]">Chapter {missionId} Selesai!</p>
                  <h2 className="font-display text-2xl sm:text-3xl text-[#FFD23F]">
                    +{xpBreakdown.totalXp} XP Diperoleh
                  </h2>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-xl bg-[#0C1433] px-3.5 py-2.5 border border-white/10">
                  <p className="text-[11px] text-slate-400">Misi Selesai</p>
                  <p className="font-mono-num mt-0.5 text-base font-bold text-[#FFD23F]">
                    +{xpBreakdown.baseXp}
                  </p>
                </div>
                <div className="rounded-xl bg-[#0C1433] px-3.5 py-2.5 border border-white/10">
                  <p className="text-[11px] text-slate-400">Bonus 1x Coba</p>
                  <p className="font-mono-num mt-0.5 text-base font-bold text-[#2EE6A6]">
                    +{xpBreakdown.firstTryBonus}
                  </p>
                </div>
                <div className="rounded-xl bg-[#0C1433] px-3.5 py-2.5 border border-white/10">
                  <p className="text-[11px] text-slate-400">
                    Refleksi ({reflectionCorrectCount}/3)
                  </p>
                  <p className="font-mono-num mt-0.5 text-base font-bold text-white">
                    +{xpBreakdown.reflectionXp}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#2EE6A6]/40 bg-[#0C1433] p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-[#2EE6A6]">
                <NotebookPen className="h-4 w-4" aria-hidden="true" />
                <span>Ditambahkan ke Buku Catatan Energi</span>
              </div>
              <h3 className="mt-1.5 text-base font-bold text-white">
                {mission.notebookBase.title}
              </h3>
              <p className="mt-1 text-xs font-semibold text-[#FFD23F]">
                {mission.notebookBase.energyChain}
              </p>
              <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-200">
                {mission.notebookBase.keyLesson}
              </p>
              <p className="mt-2 border-t border-white/10 pt-2 text-xs text-slate-300">
                <strong>Keputusanmu:</strong> {chosenDecision.title} (
                {chosenDecision.nextMissionEffect})
              </p>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleFinishMission}
                className="btn-primary-yellow font-display min-h-[52px] rounded-2xl px-8 py-3 text-xl cursor-pointer"
              >
                Kembali ke Peta Desa
              </button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
