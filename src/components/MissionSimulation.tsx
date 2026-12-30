import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  CloudRain,
  Droplets,
  Flame,
  Lightbulb,
  Play,
  RefreshCw,
  ShieldCheck,
  Sun,
  ThermometerSun,
  Wind,
  Wrench,
} from 'lucide-react';
import {
  evaluateMission1,
  evaluateMission2,
  evaluateMission3,
  evaluateMission4,
  evaluateMission5,
  evaluateMission6,
  type WindSpot,
} from '../game/simulation';
import type { MissionId, VillageConsequences, WeatherCondition } from '../types/game';
import { soundEngine } from '../lib/audio';

export interface LiveSimVisuals {
  turbineRpm?: number;
  villageLightLevel?: number;
  riceWaterLevel?: number;
  windTowerHeight?: number;
  windAtOpenHill?: boolean;
  windRotorSpeed?: number;
  schoolLightLevel?: number;
  solarTilt?: number;
  solarShade?: number;
  solarDust?: number;
  batteryCharge?: number;
  tentLightLevel?: number;
  biogasVolume?: number;
  biogasLeaky?: boolean;
  biogasLightLevel?: number;
  weather?: WeatherCondition;
  puskesmasLit?: boolean;
}

interface MissionSimulationProps {
  missionId: MissionId;
  decisionId: string;
  boulderCleared: boolean;
  consequences: VillageConsequences;
  onVisualChange: (visuals: LiveSimVisuals) => void;
  onSimulationPassed: (attempts: number) => void;
}

interface IncidentConfig {
  id: 'river' | 'solar' | 'cable';
  title: string;
  symptom: string;
  diagnosisPrompt: string;
  options: { id: string; text: string; isCorrect: boolean; feedback: string }[];
  fixLabel: string;
}

const M5_INCIDENTS: IncidentConfig[] = [
  {
    id: 'river',
    title: 'Kejadian 1: Daya Mikrohidro Anjlok',
    symptom: 'Putaran kincir sungai melambat drastis saat musim kemarau datang.',
    diagnosisPrompt: 'Apa penyebab utama daya mikrohidro turun?',
    options: [
      {
        id: 'a',
        text: 'Debit air sungai menyusut akibat kemarau',
        isCorrect: true,
        feedback: 'Diagnosis tepat! Sekarang atur pintu air & aktifkan penyeimbang aliran.',
      },
      {
        id: 'b',
        text: 'Warna pipa pesat pudar terkena panas',
        isCorrect: false,
        feedback: 'Warna pipa tidak mengubah daya listrik; periksa ketersediaan debit air sungai.',
      },
    ],
    fixLabel: 'Atasi Debit Turun & Seimbangkan Aliran',
  },
  {
    id: 'solar',
    title: 'Kejadian 2: Daya Panel Surya Drop',
    symptom: 'Langit mendung ditambah lapisan debu kemarau membuat pengisian baterai berhenti.',
    diagnosisPrompt: 'Apa penyebab utama listrik surya sangat rendah?',
    options: [
      {
        id: 'a',
        text: 'Permukaan panel tertutup debu tebal saat cahaya matahari sudah lemah',
        isCorrect: true,
        feedback: 'Diagnosis tepat! Membersihkan debu memulihkan tangkapan cahaya yang tersisa.',
      },
      {
        id: 'b',
        text: 'Baterai lupa dicat warna kuning',
        isCorrect: false,
        feedback: 'Baterai tidak dipengaruhi warna cat; permukaan kaca panel yang kotor menghalangi sinar.',
      },
    ],
    fixLabel: 'Bersihkan Panel Surya dengan Aman',
  },
  {
    id: 'cable',
    title: 'Kejadian 3: Sebagian Pulau Mendadak Gelap',
    symptom: 'Turbin angin dan biogas menyala penuh, tetapi listrik tidak sampai ke puskesmas dan sekolah.',
    diagnosisPrompt: 'Apa penyebab utama listrik tidak mengalir meski pembangkit aktif?',
    options: [
      {
        id: 'a',
        text: 'Kabel distribusi utama jaringan putus akibat angin kencang',
        isCorrect: true,
        feedback: 'Diagnosis tepat! Sambungkan kembali kabel distribusi agar arus mengalir lancar.',
      },
      {
        id: 'b',
        text: 'Ikan di pesisir berhenti berenang',
        isCorrect: false,
        feedback: 'Ikan tidak memengaruhi jaringan listrik; cek jalur kabel dari pembangkit ke beban.',
      },
    ],
    fixLabel: 'Sambung & Amankan Kabel Putus',
  },
];

export default function MissionSimulation({
  missionId,
  decisionId,
  boulderCleared,
  consequences,
  onVisualChange,
  onSimulationPassed,
}: MissionSimulationProps) {
  // Mission 1 (Mikrohidro)
  const [m1Debit, setM1Debit] = useState(decisionId === 'm1_max_turbine' ? 88 : 50);
  const [m1Head, setM1Head] = useState(45);

  // Mission 2 (Sun Power - Surya)
  const [m2Tilt, setM2Tilt] = useState(50);
  const [m2Shade, setM2Shade] = useState(65);
  const [m2Dust, setM2Dust] = useState(60);
  const [m2Batteries, setM2Batteries] = useState(2);

  // Mission 3 (Wind Hunter - Angin)
  const [m3Height, setM3Height] = useState(45);
  const [m3Location, setM3Location] = useState<WindSpot>('belakang_bangunan');

  // Mission 4 (Biomassa)
  const [m4Mix, setM4Mix] = useState(20);
  const [m4Seal, setM4Seal] = useState(45);

  // Mission 5 (System Under Pressure)
  const [m5Weather, setM5Weather] = useState<'ringan' | 'ekstrem'>('ekstrem');
  const [m5ReserveActive, setM5ReserveActive] = useState(false);
  const [m5LoadSaving, setM5LoadSaving] = useState(5);
  const [m5Diagnosed, setM5Diagnosed] = useState<Record<string, boolean>>({});
  const [m5DiagFeedback, setM5DiagFeedback] = useState<Record<string, { ok: boolean; msg: string }>>({});
  const [m5Fixed, setM5Fixed] = useState({ river: false, solar: false, cable: false });

  // Mission 6 (Energy Decision Summit)
  const [m6Mix, setM6Mix] = useState({ mikrohidro: 2, surya: 1, angin: 1, biomassa: 0 });
  const [m6Season, setM6Season] = useState<'hujan' | 'kemarau'>('kemarau');

  const [attempts, setAttempts] = useState(0);
  const [lastCheck, setLastCheck] = useState<{
    passed: boolean;
    statusLabel: string;
    causeSentence: string;
    hintSentence: string | null;
  } | null>(null);

  const eval1 = evaluateMission1({
    debit: m1Debit,
    headHeight: m1Head,
    decisionId,
    boulderCleared,
  });

  const eval2 = evaluateMission2({
    tilt: m2Tilt,
    shade: m2Shade,
    dust: m2Dust,
    batteries: m2Batteries,
    decisionId,
    budget: consequences.mission2Budget,
  });

  const eval3 = evaluateMission3({
    towerHeight: m3Height,
    location: m3Location,
    decisionId,
    budget: consequences.mission3Budget,
  });

  const eval4 = evaluateMission4({
    mixBalance: m4Mix,
    sealQuality: m4Seal,
    decisionId,
  });

  const eval5 = evaluateMission5({
    riverFixed: m5Fixed.river,
    solarCleaned: m5Fixed.solar,
    cableRepaired: m5Fixed.cable,
    reserveActive: m5ReserveActive,
    loadSaving: m5LoadSaving,
    weatherSeverity: m5Weather,
    decisionId,
    bonusReservePower: consequences.mission5ReservePower,
  });

  const eval6 = evaluateMission6({
    ...m6Mix,
    season: m6Season,
    decisionId,
    budget: consequences.summitBudget,
    ecoBonus: consequences.summitEcoBonus,
    harborBonus: consequences.harborSatisfactionBonus,
  });

  const currentEval =
    missionId === 1
      ? eval1
      : missionId === 2
        ? eval2
        : missionId === 3
          ? eval3
          : missionId === 4
            ? eval4
            : missionId === 5
              ? eval5
              : eval6;

  // Sync live simulation parameters to the 3D scene
  useEffect(() => {
    if (missionId === 1) {
      onVisualChange({
        turbineRpm: eval1.turbineRpm,
        villageLightLevel: eval1.lightLevel,
        riceWaterLevel: eval1.riceWaterLevel,
        weather: 'cerah',
      });
    } else if (missionId === 2) {
      onVisualChange({
        solarTilt: m2Tilt,
        solarShade: m2Shade,
        solarDust: m2Dust,
        batteryCharge: eval2.batteryCharge,
        tentLightLevel: eval2.lightLevel,
        schoolLightLevel: eval2.lightLevel,
        weather: 'cerah',
      });
    } else if (missionId === 3) {
      onVisualChange({
        windTowerHeight: m3Height,
        windAtOpenHill: m3Location !== 'belakang_bangunan',
        windRotorSpeed: eval3.rotorSpeed,
        schoolLightLevel: eval3.lightLevel,
        weather: 'cerah',
      });
    } else if (missionId === 4) {
      onVisualChange({
        biogasVolume: eval4.gasVolume,
        biogasLeaky: m4Seal < 80,
        biogasLightLevel: eval4.lightLevel,
        weather: 'cerah',
      });
    } else if (missionId === 5) {
      onVisualChange({
        weather: m5Weather === 'ekstrem' ? 'mendung' : 'kemarau',
        turbineRpm: m5Fixed.river ? 65 : 20,
        solarDust: m5Fixed.solar ? 5 : 75,
        villageLightLevel: eval5.lightLevel,
        schoolLightLevel: eval5.lightLevel,
        puskesmasLit: eval5.lightLevel >= 65,
      });
    } else {
      onVisualChange({
        weather: m6Season === 'hujan' ? 'mendung' : 'kemarau',
        turbineRpm: m6Mix.mikrohidro * 25,
        windRotorSpeed: m6Mix.angin * 25,
        batteryCharge: m6Mix.surya * 25,
        biogasVolume: m6Mix.biomassa * 25,
        villageLightLevel: eval6.lightLevel,
        schoolLightLevel: eval6.lightLevel,
        puskesmasLit: eval6.lightLevel >= 80,
      });
    }
  }, [
    missionId,
    eval1.turbineRpm,
    eval1.lightLevel,
    eval1.riceWaterLevel,
    m2Tilt,
    m2Shade,
    m2Dust,
    eval2.batteryCharge,
    eval2.lightLevel,
    m3Height,
    m3Location,
    eval3.rotorSpeed,
    eval3.lightLevel,
    eval4.gasVolume,
    eval4.lightLevel,
    m4Seal,
    m5Weather,
    m5Fixed.river,
    m5Fixed.solar,
    eval5.lightLevel,
    m6Season,
    m6Mix.mikrohidro,
    m6Mix.surya,
    m6Mix.angin,
    m6Mix.biomassa,
    eval6.lightLevel,
    onVisualChange,
  ]);

  const handleRunTest = () => {
    const nextAttempt = attempts + 1;
    setAttempts(nextAttempt);
    setLastCheck({
      passed: currentEval.passed,
      statusLabel: currentEval.statusLabel,
      causeSentence: currentEval.causeSentence,
      hintSentence: currentEval.hintSentence,
    });
    if (currentEval.passed) {
      soundEngine.playSuccess();
    } else {
      soundEngine.playHint();
    }
  };

  const lightOpacity = 0.18 + (currentEval.lightLevel / 100) * 0.82;

  const updateM6 = (key: keyof typeof m6Mix, delta: number) => {
    soundEngine.playClick();
    setM6Mix((prev) => ({
      ...prev,
      [key]: Math.max(0, Math.min(4, prev[key] + delta)),
    }));
    setLastCheck(null);
  };

  // Progressive visibility for Mission 5 incidents (1st always shown, 2nd after 1st fixed, 3rd after 2nd fixed)
  const visibleIncidents = M5_INCIDENTS.filter((inc, idx) => {
    if (idx === 0) return true;
    if (idx === 1) return m5Fixed.river;
    return m5Fixed.solar;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-xl sm:text-2xl text-[#FFD23F]">
          Simulasi Interaktif 3D
        </h2>
        <span className="font-mono-num text-xs font-semibold text-slate-300">
          Percobaan ke-{attempts}{' '}
          {attempts === 0 ? '· Bonus +20 XP jika lulus pertama kali' : ''}
        </span>
      </div>

      {/* Live Brightness / Output Readout + 1-Sentence Cause Explanation */}
      <div className="flex items-center gap-4 rounded-2xl border border-white/15 bg-[#0C1433]/90 p-3.5">
        <div
          aria-label={`Tingkat daya sistem ${currentEval.lightLevel}%`}
          className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/15 transition-all duration-300"
          style={{
            backgroundColor: `rgba(255, 210, 63, ${lightOpacity * 0.35})`,
            boxShadow: `0 0 ${Math.round(currentEval.lightLevel * 0.32)}px rgba(255, 210, 63, ${lightOpacity * 0.65})`,
          }}
        >
          <Lightbulb
            className="h-7 w-7 transition-colors duration-300"
            style={{
              color: currentEval.lightLevel >= 65 ? '#FFD23F' : '#94A3B8',
            }}
            aria-hidden="true"
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold">
            <span className="text-slate-300">
              {missionId === 4 && decisionId === 'm4_cooking'
                ? 'Nyala Api Kompor Biogas'
                : missionId === 3
                  ? 'Daya Pendingin Ikan Pesisir'
                  : missionId === 5
                    ? 'Pasokan vs Kebutuhan Pulau'
                    : missionId === 6
                      ? 'Ketangguhan Rencana Pulau'
                      : 'Terang Lampu'}
            </span>
            <span className="font-mono-num text-[#FFD23F]">{currentEval.lightLevel}%</span>
          </div>
          <p className="mt-1 text-xs sm:text-sm leading-relaxed text-slate-100">
            {currentEval.causeSentence}
          </p>
        </div>
      </div>

      {/* Mission-Specific Interactive Controls */}
      <div className="space-y-3.5 rounded-2xl border border-white/10 bg-[#0C1433]/75 p-4">
        {/* MISSION 1: MIKROHIDRO */}
        {missionId === 1 && (
          <>
            <div>
              <div className="flex justify-between text-xs sm:text-sm font-semibold">
                <label htmlFor="m1-debit" className="text-white">
                  Debit Air ke Turbin
                </label>
                <span className="font-mono-num text-[#FFD23F]">{m1Debit} / 100</span>
              </div>
              <input
                id="m1-debit"
                type="range"
                min={15}
                max={100}
                value={m1Debit}
                onChange={(e) => {
                  setM1Debit(Number(e.target.value));
                  setLastCheck(null);
                }}
                className="energenz-slider mt-2 w-full"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs sm:text-sm font-semibold">
                <label htmlFor="m1-head" className="text-white">
                  Beda Tinggi Pipa Pesat
                </label>
                <span className="font-mono-num text-[#FFD23F]">{m1Head} / 100</span>
              </div>
              <input
                id="m1-head"
                type="range"
                min={15}
                max={100}
                value={m1Head}
                onChange={(e) => {
                  setM1Head(Number(e.target.value));
                  setLastCheck(null);
                }}
                className="energenz-slider mt-2 w-full"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
              <div className="rounded-xl bg-[#14204A] p-2.5">
                <span className="text-slate-400">Putaran Turbin</span>
                <p className="font-mono-num mt-0.5 text-base font-bold text-white">
                  {eval1.turbineRpm}%
                </p>
              </div>
              <div className="rounded-xl bg-[#14204A] p-2.5">
                <span className="text-slate-400">Air Sawah &amp; Ikan</span>
                <p
                  className={`font-mono-num mt-0.5 text-base font-bold ${
                    eval1.riceWaterLevel < 35 ? 'text-rose-400' : 'text-[#2EE6A6]'
                  }`}
                >
                  {eval1.riceWaterLevel}% {eval1.riceWaterLevel < 35 ? '(Kering!)' : '(Aman)'}
                </p>
              </div>
            </div>
          </>
        )}

        {/* MISSION 2: SUN POWER (SURYA) */}
        {missionId === 2 && (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <div className="flex justify-between text-xs font-semibold">
                  <label htmlFor="m2-tilt" className="text-white">
                    Kemiringan Panel Atap
                  </label>
                  <span className="font-mono-num text-[#FFD23F]">{m2Tilt}°</span>
                </div>
                <input
                  id="m2-tilt"
                  type="range"
                  min={0}
                  max={60}
                  value={m2Tilt}
                  onChange={(e) => {
                    setM2Tilt(Number(e.target.value));
                    setLastCheck(null);
                  }}
                  className="energenz-slider mt-1.5 w-full"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold">
                  <label htmlFor="m2-shade" className="text-white">
                    Bayangan Pohon
                  </label>
                  <span className="font-mono-num text-[#FFD23F]">{m2Shade}%</span>
                </div>
                <input
                  id="m2-shade"
                  type="range"
                  min={0}
                  max={90}
                  value={m2Shade}
                  onChange={(e) => {
                    setM2Shade(Number(e.target.value));
                    setLastCheck(null);
                  }}
                  className="energenz-slider mt-1.5 w-full"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold">
                  <label htmlFor="m2-dust" className="text-white">
                    Debu di Permukaan Panel
                  </label>
                  <span className="font-mono-num text-[#FFD23F]">{m2Dust}%</span>
                </div>
                <input
                  id="m2-dust"
                  type="range"
                  min={0}
                  max={90}
                  value={m2Dust}
                  onChange={(e) => {
                    setM2Dust(Number(e.target.value));
                    setLastCheck(null);
                  }}
                  className="energenz-slider mt-1.5 w-full"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold">
                  <label htmlFor="m2-batt" className="text-white">
                    Jumlah Baterai
                  </label>
                  <span className="font-mono-num text-[#FFD23F]">{m2Batteries} unit</span>
                </div>
                <input
                  id="m2-batt"
                  type="range"
                  min={1}
                  max={4}
                  value={m2Batteries}
                  onChange={(e) => {
                    setM2Batteries(Number(e.target.value));
                    setLastCheck(null);
                  }}
                  className="energenz-slider mt-1.5 w-full"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1 text-xs">
              <div className="rounded-xl bg-[#14204A] p-2.5">
                <span className="text-slate-400">Isi Baterai</span>
                <p className="font-mono-num mt-0.5 text-sm font-bold text-[#2EE6A6]">
                  {eval2.batteryCharge}%
                </p>
              </div>
              <div className="rounded-xl bg-[#14204A] p-2.5">
                <span className="text-slate-400">Lama Menyala</span>
                <p className="font-mono-num mt-0.5 text-sm font-bold text-[#FFD23F]">
                  {eval2.lampHours} jam
                </p>
              </div>
              <div className="rounded-xl bg-[#14204A] p-2.5">
                <span className="text-slate-400">Biaya / Dana</span>
                <p
                  className={`font-mono-num mt-0.5 text-sm font-bold ${
                    eval2.withinBudget ? 'text-[#2EE6A6]' : 'text-rose-400'
                  }`}
                >
                  {eval2.cost} / {consequences.mission2Budget}
                </p>
              </div>
            </div>
          </>
        )}

        {/* MISSION 3: WIND HUNTER (ANGIN) */}
        {missionId === 3 && (
          <>
            <div>
              <span className="block text-xs sm:text-sm font-semibold text-white">
                Ukur &amp; Pilih Titik Lokasi Turbin Pesisir
              </span>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {[
                  { id: 'belakang_bangunan' as WindSpot, label: 'Belakang Bangunan', note: 'Terhalang (lemah)' },
                  { id: 'bukit_pesisir' as WindSpot, label: 'Bukit Pesisir', note: 'Aman & terbuka' },
                  { id: 'ujung_dermaga' as WindSpot, label: 'Ujung Dermaga', note: 'Sangat berangin' },
                ].map((spot) => (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setM3Location(spot.id);
                      setLastCheck(null);
                    }}
                    className={`min-h-[48px] rounded-xl border px-3 py-2 text-left text-xs font-semibold cursor-pointer ${
                      m3Location === spot.id
                        ? 'border-[#2EE6A6] bg-[#2EE6A6]/15 text-[#2EE6A6]'
                        : 'border-white/15 bg-[#14204A] text-slate-300'
                    }`}
                  >
                    <span className="block font-bold">{spot.label}</span>
                    <span className="block text-[11px] opacity-80">{spot.note}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs sm:text-sm font-semibold">
                <label htmlFor="m3-height" className="text-white">
                  Tinggi Tiang Turbin
                </label>
                <span className="font-mono-num text-[#FFD23F]">{m3Height} / 100</span>
              </div>
              <input
                id="m3-height"
                type="range"
                min={20}
                max={100}
                value={m3Height}
                onChange={(e) => {
                  setM3Height(Number(e.target.value));
                  setLastCheck(null);
                }}
                className="energenz-slider mt-2 w-full"
              />
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1 text-xs">
              <div className="rounded-xl bg-[#14204A] p-2.5">
                <span className="text-slate-400">Putaran</span>
                <p className="font-mono-num mt-0.5 text-sm font-bold text-white">
                  {eval3.rotorSpeed}%
                </p>
              </div>
              <div className="rounded-xl bg-[#14204A] p-2.5">
                <span className="text-slate-400">Daya Listrik</span>
                <p className="font-mono-num mt-0.5 text-sm font-bold text-[#FFD23F]">
                  {eval3.powerOutput}%
                </p>
              </div>
              <div className="rounded-xl bg-[#14204A] p-2.5">
                <span className="text-slate-400">Biaya / Dana</span>
                <p
                  className={`font-mono-num mt-0.5 text-sm font-bold ${
                    eval3.withinBudget ? 'text-[#2EE6A6]' : 'text-rose-400'
                  }`}
                >
                  {eval3.cost} / {consequences.mission3Budget}
                </p>
              </div>
            </div>
          </>
        )}

        {/* MISSION 4: BIOMASSA */}
        {missionId === 4 && (
          <>
            <div>
              <div className="flex justify-between text-xs sm:text-sm font-semibold">
                <label htmlFor="m4-mix" className="text-white">
                  Campuran Kotoran &amp; Air (50% = Seimbang 1:1)
                </label>
                <span className="font-mono-num text-[#FFD23F]">{m4Mix}%</span>
              </div>
              <input
                id="m4-mix"
                type="range"
                min={10}
                max={90}
                value={m4Mix}
                onChange={(e) => {
                  setM4Mix(Number(e.target.value));
                  setLastCheck(null);
                }}
                className="energenz-slider mt-2 w-full"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs sm:text-sm font-semibold">
                <label htmlFor="m4-seal" className="text-white">
                  Kerapatan Digester (Kedap Udara)
                </label>
                <span className="font-mono-num text-[#FFD23F]">{m4Seal}%</span>
              </div>
              <input
                id="m4-seal"
                type="range"
                min={20}
                max={100}
                value={m4Seal}
                onChange={(e) => {
                  setM4Seal(Number(e.target.value));
                  setLastCheck(null);
                }}
                className="energenz-slider mt-2 w-full"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
              <div className="rounded-xl bg-[#14204A] p-2.5">
                <span className="text-slate-400">Jumlah Biogas</span>
                <p className="font-mono-num mt-0.5 text-base font-bold text-[#2EE6A6]">
                  {eval4.gasVolume}%
                </p>
              </div>
              <div className="rounded-xl bg-[#14204A] p-2.5">
                <span className="text-slate-400">Kebocoran Gas</span>
                <p
                  className={`font-mono-num mt-0.5 text-base font-bold ${
                    eval4.leakLoss > 20 ? 'text-rose-400' : 'text-[#2EE6A6]'
                  }`}
                >
                  {eval4.leakLoss}% {eval4.leakLoss > 20 ? '(Bocor!)' : '(Rapat)'}
                </p>
              </div>
            </div>
          </>
        )}

        {/* MISSION 5: SYSTEM UNDER PRESSURE (PROGRESSIVE INCIDENTS + DIAGNOSIS + SUPPLY/DEMAND) */}
        {missionId === 5 && (
          <div className="space-y-4">
            {/* Supply vs Demand Summary */}
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="rounded-xl bg-[#14204A] p-2.5">
                <span className="text-slate-400">Pasokan Aktif</span>
                <p className="font-mono-num mt-0.5 text-base font-bold text-[#2EE6A6]">
                  {eval5.supply}
                </p>
              </div>
              <div className="rounded-xl bg-[#14204A] p-2.5">
                <span className="text-slate-400">Kebutuhan Beban</span>
                <p className="font-mono-num mt-0.5 text-base font-bold text-[#FFD23F]">
                  {eval5.demand}
                </p>
              </div>
              <div className="rounded-xl bg-[#14204A] p-2.5">
                <span className="text-slate-400">Gangguan Selesai</span>
                <p className="font-mono-num mt-0.5 text-base font-bold text-white">
                  {eval5.incidentsFixedCount}/3
                </p>
              </div>
            </div>

            {/* Progressive Incident Diagnosis & Repair Cards */}
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#FFD23F]">
                Kejadian Bertahap — Diagnosis Penyebab Sebelum Memperbaiki
              </p>
              {visibleIncidents.map((inc) => {
                const isFixed = m5Fixed[inc.id];
                const isDiagnosed = Boolean(m5Diagnosed[inc.id]);
                const fb = m5DiagFeedback[inc.id];
                return (
                  <div
                    key={inc.id}
                    className={`rounded-2xl border p-3.5 ${
                      isFixed
                        ? 'border-[#2EE6A6]/50 bg-[#2EE6A6]/10'
                        : 'border-amber-400/40 bg-[#14204A]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs sm:text-sm font-bold text-white">{inc.title}</span>
                      <span
                        className={`text-[11px] font-bold ${
                          isFixed ? 'text-[#2EE6A6]' : 'text-[#FFD23F]'
                        }`}
                      >
                        {isFixed ? 'Pulih' : isDiagnosed ? 'Siap Diperbaiki' : 'Perlu Diagnosis'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-300">{inc.symptom}</p>

                    {!isFixed && !isDiagnosed && (
                      <div className="mt-2.5 space-y-2">
                        <p className="text-xs font-semibold text-[#FFD23F]">{inc.diagnosisPrompt}</p>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {inc.options.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => {
                                if (opt.isCorrect) {
                                  soundEngine.playSnap();
                                  setM5Diagnosed((p) => ({ ...p, [inc.id]: true }));
                                } else {
                                  soundEngine.playHint();
                                }
                                setM5DiagFeedback((p) => ({
                                  ...p,
                                  [inc.id]: { ok: opt.isCorrect, msg: opt.feedback },
                                }));
                              }}
                              className="min-h-[40px] rounded-xl border border-white/15 bg-[#0C1433] px-3 py-2 text-left text-xs text-slate-100 hover:border-[#FFD23F] cursor-pointer"
                            >
                              {opt.text}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {fb && !isFixed && (
                      <p
                        className={`mt-2 text-xs ${
                          fb.ok ? 'text-[#2EE6A6]' : 'text-amber-200'
                        }`}
                      >
                        {fb.msg}
                      </p>
                    )}

                    {!isFixed && isDiagnosed && (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playSuccess();
                          setM5Fixed((p) => ({ ...p, [inc.id]: true }));
                          setLastCheck(null);
                        }}
                        className="btn-mint mt-2.5 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold cursor-pointer"
                      >
                        <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{inc.fixLabel}</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Weather, Backup, and Load Controls */}
            <div className="grid grid-cols-1 gap-3 border-t border-white/10 pt-3 sm:grid-cols-2">
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-white">
                  Tekanan Cuaca &amp; Cadangan
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setM5ReserveActive((v) => !v);
                      setLastCheck(null);
                    }}
                    className={`min-h-[40px] rounded-xl border px-3 py-1.5 text-xs font-bold cursor-pointer ${
                      m5ReserveActive
                        ? 'border-[#2EE6A6] bg-[#2EE6A6]/20 text-[#2EE6A6]'
                        : 'border-white/20 bg-[#14204A] text-slate-200'
                    }`}
                  >
                    <ShieldCheck className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
                    {m5ReserveActive ? 'Cadangan Antar Sumber: AKTIF' : 'Aktifkan Cadangan Sumber'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setM5Weather((w) => (w === 'ekstrem' ? 'ringan' : 'ekstrem'));
                      setLastCheck(null);
                    }}
                    className="min-h-[40px] rounded-xl border border-white/15 bg-[#14204A] px-3 py-1.5 text-xs font-semibold text-slate-200 cursor-pointer"
                  >
                    Cuaca: {m5Weather === 'ekstrem' ? 'Kemarau + Mendung Ekstrem' : 'Kemarau Ringan'}
                  </button>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold">
                  <label htmlFor="m5-load" className="text-white">
                    Penghematan Beban Non-Darurat
                  </label>
                  <span className="font-mono-num text-[#FFD23F]">{m5LoadSaving}%</span>
                </div>
                <input
                  id="m5-load"
                  type="range"
                  min={0}
                  max={30}
                  value={m5LoadSaving}
                  onChange={(e) => {
                    setM5LoadSaving(Number(e.target.value));
                    setLastCheck(null);
                  }}
                  className="energenz-slider mt-2 w-full"
                />
              </div>
            </div>
          </div>
        )}

        {/* MISSION 6: ENERGY DECISION SUMMIT (4-SOURCE PLAN + HUJAN/KEMARAU) */}
        {missionId === 6 && (
          <div className="space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-semibold text-white">
                Uji Rencana di 2 Musim Pulau
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setM6Season('hujan');
                  }}
                  className={`chip-btn inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold cursor-pointer ${
                    m6Season === 'hujan'
                      ? 'on'
                      : 'border-white/15 bg-[#14204A] text-slate-200'
                  }`}
                >
                  <CloudRain className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Musim Hujan ({eval6.rainSupply}/{eval6.demand})</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setM6Season('kemarau');
                  }}
                  className={`chip-btn inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold cursor-pointer ${
                    m6Season === 'kemarau'
                      ? 'on'
                      : 'border-white/15 bg-[#14204A] text-slate-200'
                  }`}
                >
                  <ThermometerSun className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Musim Kemarau ({eval6.drySupply}/{eval6.demand})</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {[
                { key: 'mikrohidro' as const, label: 'Mikrohidro (24/unit)', icon: Droplets },
                { key: 'surya' as const, label: 'Panel Surya (20/unit)', icon: Sun },
                { key: 'angin' as const, label: 'Turbin Angin (22/unit)', icon: Wind },
                { key: 'biomassa' as const, label: 'Biogas (21/unit)', icon: Flame },
              ].map((src) => {
                const Icon = src.icon;
                const qty = m6Mix[src.key];
                return (
                  <div
                    key={src.key}
                    className="flex items-center justify-between rounded-xl border border-white/12 bg-[#14204A] px-3 py-2.5"
                  >
                    <div className="flex items-center gap-2 text-xs font-bold text-white">
                      <Icon className="h-4 w-4 text-[#FFD23F]" aria-hidden="true" />
                      <span>{src.label}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label={`Kurangi ${src.label}`}
                        onClick={() => updateM6(src.key, -1)}
                        disabled={qty <= 0}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-[#0C1433] text-sm font-bold text-white disabled:opacity-40 cursor-pointer"
                      >
                        −
                      </button>
                      <span className="font-mono-num w-5 text-center text-sm font-bold text-[#FFD23F]">
                        {qty}
                      </span>
                      <button
                        type="button"
                        aria-label={`Tambah ${src.label}`}
                        onClick={() => updateM6(src.key, 1)}
                        disabled={qty >= 4}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-[#0C1433] text-sm font-bold text-white disabled:opacity-40 cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1 text-xs sm:grid-cols-4">
              <div className="rounded-xl bg-[#14204A] p-2.5">
                <span className="text-slate-400">Biaya / Dana</span>
                <p
                  className={`font-mono-num mt-0.5 text-sm font-bold ${
                    eval6.withinBudget ? 'text-[#2EE6A6]' : 'text-rose-400'
                  }`}
                >
                  {eval6.totalCost} / {consequences.summitBudget}
                </p>
              </div>
              <div className="rounded-xl bg-[#14204A] p-2.5">
                <span className="text-slate-400">Hujan / Kemarau</span>
                <p className="font-mono-num mt-0.5 text-sm font-bold text-[#FFD23F]">
                  {eval6.rainSupply} / {eval6.drySupply}
                </p>
              </div>
              <div className="rounded-xl bg-[#14204A] p-2.5">
                <span className="text-slate-400">Kelestarian Alam</span>
                <p className="font-mono-num mt-0.5 text-sm font-bold text-[#2EE6A6]">
                  {eval6.ecoScore}%
                </p>
              </div>
              <div className="rounded-xl bg-[#14204A] p-2.5">
                <span className="text-slate-400">Kepuasan Warga</span>
                <p className="font-mono-num mt-0.5 text-sm font-bold text-white">
                  {eval6.citizenSatisfaction}%
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Simulation Verification Feedback & Revision Flow */}
      {lastCheck && !lastCheck.passed && (
        <div
          role="alert"
          className="rounded-2xl border border-amber-400/50 bg-amber-950/60 p-4 text-xs sm:text-sm text-amber-100"
        >
          <div className="flex items-center gap-2 font-bold text-[#FFD23F]">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Belum Berhasil · {lastCheck.statusLabel}</span>
          </div>
          <p className="mt-1.5 leading-relaxed">{lastCheck.hintSentence}</p>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setLastCheck(null);
            }}
            className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#0C1433] cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Revisi Pengaturan</span>
          </button>
        </div>
      )}

      {lastCheck && lastCheck.passed ? (
        <div className="rounded-2xl border border-[#2EE6A6]/60 bg-[#2EE6A6]/15 p-4">
          <div className="flex items-center gap-2 font-bold text-[#2EE6A6]">
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            <span>Simulasi Berhasil! · {lastCheck.statusLabel}</span>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-slate-100">{lastCheck.causeSentence}</p>
          {attempts === 1 && (
            <p className="mt-1 text-xs font-semibold text-[#FFD23F]">
              Luar biasa! Kamu berhasil pada percobaan pertama (+20 XP bonus).
            </p>
          )}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onSimulationPassed(attempts);
            }}
            className="btn-primary-yellow font-display mt-3.5 min-h-[48px] rounded-xl px-6 py-2.5 text-lg cursor-pointer"
          >
            Lihat Penjelasan Sains
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleRunTest}
          className="btn-primary-yellow font-display inline-flex w-full min-h-[50px] items-center justify-center gap-2 rounded-2xl px-6 py-3 text-xl cursor-pointer"
        >
          <Play className="h-5 w-5" aria-hidden="true" />
          <span>{attempts === 0 ? 'Jalankan & Uji Simulasi' : 'Simulasi Ulang'}</span>
        </button>
      )}
    </div>
  );
}
