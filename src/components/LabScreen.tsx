import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Brain,
  Building2,
  Calculator,
  CheckCircle2,
  CloudRain,
  Cpu,
  Droplets,
  Flame,
  Home,
  Hospital,
  Send,
  Sliders,
  Sun,
  ThermometerSun,
  Wind,
  XCircle,
} from 'lucide-react';
import { MISSIONS } from '../data/missions';
import {
  evaluateLabGrid,
  LAB_UNIT_COSTS,
  type LabAllocation,
} from '../game/simulation';
import type { VillageConsequences, WeatherCondition } from '../types/game';
import EnergenzScene3D from './EnergenzScene3D';
import { soundEngine } from '../lib/audio';

interface LabScreenProps {
  consequences: VillageConsequences;
  onBackToMap: () => void;
}

type LabTab = 'simulasi' | 'bongkar' | 'rumus';

const WEATHER_OPTIONS: { id: WeatherCondition; label: string; icon: typeof Sun }[] = [
  { id: 'cerah', label: 'Cerah', icon: Sun },
  { id: 'mendung', label: 'Mendung', icon: CloudRain },
  { id: 'kemarau', label: 'Kemarau', icon: ThermometerSun },
];

const BREAKDOWN_SYSTEMS = [
  { id: 1 as const, label: 'Mikrohidro', icon: Droplets },
  { id: 2 as const, label: 'Panel Surya', icon: Sun },
  { id: 3 as const, label: 'Turbin Angin', icon: Wind },
  { id: 4 as const, label: 'Biogas', icon: Flame },
];

export default function LabScreen({ consequences, onBackToMap }: LabScreenProps) {
  const [activeTab, setActiveTab] = useState<LabTab>('simulasi');
  const [weather, setWeather] = useState<WeatherCondition>('cerah');
  const [allocation, setAllocation] = useState<LabAllocation>({
    mikrohidro: 1,
    angin: 1,
    surya: 2,
    biomassa: 1,
  });

  // Tab 2: Bongkar Komponen state
  const [selectedSystemId, setSelectedSystemId] = useState<1 | 2 | 3 | 4>(1);
  const [selectedPartIdx, setSelectedPartIdx] = useState(0);

  // Tab 3: Rumus Fisika Sederhana interactive sliders
  const [hydroQ, setHydroQ] = useState(0.5); // m^3/s
  const [hydroH, setHydroH] = useState(8); // meter
  const [windV, setWindV] = useState(6); // m/s
  const [solarSun, setSolarSun] = useState(800); // W/m^2
  const [solarClean, setSolarClean] = useState(90); // % bersih

  // High-thinking AI Science Mentor state
  const [question, setQuestion] = useState('');
  const [mentorAnswer, setMentorAnswer] = useState<string | null>(null);
  const [mentorError, setMentorError] = useState<string | null>(null);
  const [askingMentor, setAskingMentor] = useState(false);

  const evalCerah = evaluateLabGrid(allocation, 'cerah', consequences);
  const evalMendung = evaluateLabGrid(allocation, 'mendung', consequences);
  const evalKemarau = evaluateLabGrid(allocation, 'kemarau', consequences);
  const activeEval =
    weather === 'cerah' ? evalCerah : weather === 'mendung' ? evalMendung : evalKemarau;

  const allWeathersPassed =
    evalCerah.allPowered && evalMendung.allPowered && evalKemarau.allPowered;

  const activeSystem = MISSIONS.find((m) => m.id === selectedSystemId) ?? MISSIONS[0];
  const activePart = activeSystem.puzzleParts[selectedPartIdx] ?? activeSystem.puzzleParts[0];

  // Simplified physics calculations for kids
  const hydroWatts = Math.round(1000 * 9.8 * hydroQ * hydroH * 0.65); // P = rho * g * Q * h * eff
  const windWatts = Math.round(0.5 * 1.225 * 4.5 * Math.pow(windV, 3) * 0.35); // P = 0.5 * rho * A * v^3 * Cp
  const solarWatts = Math.round(solarSun * 2.0 * 0.18 * (solarClean / 100)); // P = I * A * eff * clean

  const updateSource = (key: keyof LabAllocation, delta: number) => {
    soundEngine.playClick();
    setAllocation((prev) => ({
      ...prev,
      [key]: Math.max(0, Math.min(4, prev[key] + delta)),
    }));
  };

  const handleAskMentor = async (e: FormEvent) => {
    e.preventDefault();
    const q = question.trim();
    if (q.length < 2 || askingMentor) return;

    setAskingMentor(true);
    setMentorError(null);
    setMentorAnswer(null);

    const contextSummary = `Cuaca saat ini: ${weather}. Unit dipasang: Mikrohidro=${allocation.mikrohidro}, Turbin Angin=${allocation.angin}, Panel Surya=${allocation.surya}, Biomassa=${allocation.biomassa}. Biaya=${activeEval.totalCost}/${activeEval.maxBudget}. Daya total=${activeEval.totalPower}/${activeEval.demandTotal}. Puskesmas=${activeEval.poweredBuildings.puskesmas ? 'Nyala' : 'Padam'}, Rumah=${activeEval.poweredBuildings.rumah ? 'Nyala' : 'Padam'}, Sekolah=${activeEval.poweredBuildings.sekolah ? 'Nyala' : 'Padam'}. Bonus Misi 4: ${consequences.labNote}`;

    try {
      const res = await fetch('/api/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q, context: contextSummary }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMentorError(data.error || 'Gagal menghubungi Mentor Sains.');
      } else {
        setMentorAnswer(data.answer);
      }
    } catch {
      setMentorError('Tidak dapat terhubung ke server Mentor Sains. Periksa koneksimu.');
    } finally {
      setAskingMentor(false);
    }
  };

  const sources: {
    key: keyof LabAllocation;
    label: string;
    icon: typeof Droplets;
    power: number;
    cost: number;
  }[] = [
    {
      key: 'mikrohidro',
      label: 'Mikrohidro',
      icon: Droplets,
      power: activeEval.powerBySource.mikrohidro,
      cost: LAB_UNIT_COSTS.mikrohidro,
    },
    {
      key: 'angin',
      label: 'Turbin Angin',
      icon: Wind,
      power: activeEval.powerBySource.angin,
      cost: LAB_UNIT_COSTS.angin,
    },
    {
      key: 'surya',
      label: 'Panel Surya',
      icon: Sun,
      power: activeEval.powerBySource.surya,
      cost: LAB_UNIT_COSTS.surya,
    },
    {
      key: 'biomassa',
      label: 'Biomassa / Biogas',
      icon: Flame,
      power: activeEval.powerBySource.biomassa,
      cost: LAB_UNIT_COSTS.biomassa,
    },
  ];

  return (
    <main id="lab" className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            id="backMap2"
            onClick={() => {
              soundEngine.playClick();
              onBackToMap();
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs sm:text-sm font-semibold text-slate-200 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Peta</span>
          </button>

          <div className="ch-title">
            <small className="block text-xs font-semibold uppercase tracking-wider text-[#2EE6A6]">
              Laboratorium Sistem Energi
            </small>
            <h1 className="font-display text-2xl sm:text-3xl text-[#FFD23F]">ENERGENZ LAB</h1>
          </div>
        </div>

        {/* 3 Lab Mode Tabs: Simulasi Bebas, Bongkar Komponen, Rumus Fisika */}
        <div
          role="tablist"
          aria-label="Mode ENERGENZ LAB"
          className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-white/15 bg-[#14204A] p-1.5"
        >
          {[
            { id: 'simulasi' as LabTab, label: 'Simulasi Bebas', icon: Sliders },
            { id: 'bongkar' as LabTab, label: 'Bongkar Komponen', icon: Cpu },
            { id: 'rumus' as LabTab, label: 'Rumus Fisika', icon: Calculator },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  soundEngine.playClick();
                  setActiveTab(tab.id);
                }}
                className={`chip-btn inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold cursor-pointer ${
                  active
                    ? 'on'
                    : 'border-transparent text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: SIMULASI BEBAS SISTEM ENERGI */}
      {activeTab === 'simulasi' && (
        <>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-slate-300">{consequences.labNote}</p>
            <div
              role="group"
              aria-label="Pilih kondisi cuaca"
              className="flex items-center gap-1.5 rounded-2xl border border-white/15 bg-[#14204A] p-1"
            >
              {WEATHER_OPTIONS.map((w) => {
                const Icon = w.icon;
                const active = weather === w.id;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setWeather(w.id);
                    }}
                    className={`chip-btn inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold cursor-pointer ${
                      active
                        ? 'on'
                        : 'border-transparent text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{w.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div id="labBody" className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="flex flex-col gap-4 lg:col-span-6">
              <EnergenzScene3D
                preset="lab"
                weather={weather}
                completedCount={6}
                boulderCleared={true}
                turbineRpm={weather === 'kemarau' ? 28 : Math.min(100, allocation.mikrohidro * 30)}
                villageLightLevel={activeEval.poweredBuildings.rumah ? 95 : 18}
                schoolLightLevel={activeEval.poweredBuildings.sekolah ? 95 : 18}
                puskesmasLit={activeEval.poweredBuildings.puskesmas}
                windAtOpenHill={true}
                windRotorSpeed={Math.min(100, allocation.angin * 30 + (weather === 'mendung' ? 20 : 0))}
                solarShade={weather === 'mendung' ? 75 : 5}
                solarDust={5}
                batteryCharge={Math.min(100, allocation.surya * 26)}
                tentLightLevel={activeEval.poweredBuildings.rumah ? 90 : 25}
                biogasVolume={Math.min(100, allocation.biomassa * 26 + consequences.labBonusBiogas)}
                biogasLeaky={false}
                biogasLightLevel={activeEval.poweredBuildings.puskesmas ? 90 : 25}
                className="h-[300px] sm:h-[360px] w-full shadow-2xl"
              />

              <div className="grid grid-cols-3 gap-3">
                {[
                  { name: 'Puskesmas', need: 35, lit: activeEval.poweredBuildings.puskesmas, icon: Hospital },
                  { name: 'Rumah Warga', need: 30, lit: activeEval.poweredBuildings.rumah, icon: Home },
                  { name: 'Sekolah', need: 25, lit: activeEval.poweredBuildings.sekolah, icon: Building2 },
                ].map((b) => {
                  const Icon = b.icon;
                  return (
                    <div
                      key={b.name}
                      className={`rounded-2xl border p-3.5 ${
                        b.lit
                          ? 'border-[#2EE6A6]/50 bg-[#14204A]'
                          : 'border-white/10 bg-[#10183B] opacity-80'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <Icon
                          className={`h-5 w-5 ${b.lit ? 'text-[#FFD23F]' : 'text-slate-500'}`}
                          aria-hidden="true"
                        />
                        {b.lit ? (
                          <CheckCircle2 className="h-4 w-4 text-[#2EE6A6]" aria-hidden="true" />
                        ) : (
                          <XCircle className="h-4 w-4 text-rose-400" aria-hidden="true" />
                        )}
                      </div>
                      <p className="mt-2 text-xs sm:text-sm font-bold text-white">{b.name}</p>
                      <p className="text-[11px] text-slate-300">
                        Butuh {b.need} · {b.lit ? 'Menyala Terang' : 'Belum Cukup'}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="rounded-2xl border border-white/12 bg-[#14204A] p-4">
                <p className="text-xs font-semibold text-slate-300">
                  Ketangguhan Kombinasi di 3 Kondisi Cuaca:
                </p>
                <div className="mt-2.5 grid grid-cols-3 gap-2 text-xs">
                  {[
                    { label: 'Cerah', ev: evalCerah },
                    { label: 'Mendung', ev: evalMendung },
                    { label: 'Kemarau', ev: evalKemarau },
                  ].map((row) => (
                    <div
                      key={row.label}
                      className={`rounded-xl border px-3 py-2 font-semibold ${
                        row.ev.allPowered
                          ? 'border-[#2EE6A6]/50 bg-[#2EE6A6]/15 text-[#2EE6A6]'
                          : 'border-white/10 bg-[#0C1433] text-slate-300'
                      }`}
                    >
                      <span>{row.label}: </span>
                      <span className="font-mono-num">
                        {row.ev.totalPower}/{row.ev.demandTotal}
                      </span>
                    </div>
                  ))}
                </div>
                {allWeathersPassed && (
                  <p className="mt-3 rounded-xl bg-[#2EE6A6]/15 px-3 py-2 text-xs font-bold text-[#2EE6A6]">
                    Luar biasa! Jaringan energimu tangguh di cuaca Cerah, Mendung, sekaligus Kemarau!
                  </p>
                )}
              </div>
            </section>

            <section className="flex flex-col gap-4 lg:col-span-6">
              <div className="rounded-3xl border border-white/15 bg-[#14204A] p-5 shadow-2xl">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-2xl text-[#FFD23F]">Atur Bauran Energi Pulau</h2>
                  <div className="flex items-center gap-4 text-xs sm:text-sm font-mono-num font-bold">
                    <span className={activeEval.withinBudget ? 'text-[#2EE6A6]' : 'text-rose-400'}>
                      Biaya: {activeEval.totalCost}/{activeEval.maxBudget}
                    </span>
                    <span className="text-[#FFD23F]">
                      Daya: {activeEval.totalPower}/{activeEval.demandTotal}
                    </span>
                  </div>
                </div>

                <p className="mt-2 rounded-xl bg-[#0C1433]/85 p-3 text-xs sm:text-sm text-slate-200 border border-white/10">
                  {activeEval.summarySentence}
                </p>

                <div className="mt-4 space-y-2.5">
                  {sources.map((src) => {
                    const Icon = src.icon;
                    const qty = allocation[src.key];
                    return (
                      <div
                        key={src.key}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-white/12 bg-[#0C1433] p-3.5"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1B2A5E] text-[#FFD23F]">
                            <Icon className="h-5 w-5" aria-hidden="true" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-white">{src.label}</p>
                            <p className="text-xs text-slate-400 font-mono-num">
                              Biaya {src.cost}/unit · Daya saat {weather}:{' '}
                              <strong className="text-[#2EE6A6]">{src.power}</strong>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            aria-label={`Kurangi unit ${src.label}`}
                            onClick={() => updateSource(src.key, -1)}
                            disabled={qty <= 0}
                            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-[#14204A] text-lg font-bold text-white hover:bg-[#1B2A5E] disabled:opacity-40 cursor-pointer"
                          >
                            −
                          </button>
                          <span className="font-mono-num w-6 text-center text-base font-bold text-[#FFD23F]">
                            {qty}
                          </span>
                          <button
                            type="button"
                            aria-label={`Tambah unit ${src.label}`}
                            onClick={() => updateSource(src.key, 1)}
                            disabled={qty >= 4}
                            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-[#14204A] text-lg font-bold text-white hover:bg-[#1B2A5E] disabled:opacity-40 cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-3xl border border-white/15 bg-[#14204A] p-5">
                <div className="flex items-center gap-2">
                  <Brain className="h-5 w-5 text-[#2EE6A6]" aria-hidden="true" />
                  <h2 className="font-display text-xl text-white">
                    Tanya Mentor Sains (Analisis Sistem)
                  </h2>
                </div>
                <p className="mt-1 text-xs text-slate-300">
                  Punya pertanyaan sulit tentang kombinasi energi saat kemarau atau mendung? Tanyakan di
                  sini!
                </p>

                <form onSubmit={handleAskMentor} className="mt-3 flex gap-2">
                  <label htmlFor="mentor-question" className="sr-only">
                    Pertanyaan untuk Mentor Sains
                  </label>
                  <input
                    id="mentor-question"
                    type="text"
                    maxLength={300}
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="Contoh: Kenapa listrik kurang saat musim kemarau?"
                    className="flex-1 rounded-xl border border-white/20 bg-[#0C1433] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-[#2EE6A6]"
                  />
                  <button
                    type="submit"
                    disabled={askingMentor || question.trim().length < 2}
                    className="btn-mint inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold disabled:opacity-50 cursor-pointer"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>{askingMentor ? 'Berpikir...' : 'Tanya'}</span>
                  </button>
                </form>

                {mentorAnswer && (
                  <div className="mt-3 rounded-xl border border-[#2EE6A6]/35 bg-[#0C1433] p-3.5 text-xs sm:text-sm leading-relaxed text-slate-100">
                    {mentorAnswer}
                  </div>
                )}
                {mentorError && (
                  <div
                    role="alert"
                    className="mt-3 rounded-xl border border-amber-400/40 bg-amber-950/60 p-3 text-xs text-amber-100"
                  >
                    {mentorError}
                  </div>
                )}
              </div>
            </section>
          </div>
        </>
      )}

      {/* TAB 2: BONGKAR KOMPONEN ALAT */}
      {activeTab === 'bongkar' && (
        <section className="mt-5 rounded-3xl border border-white/15 bg-[#14204A] p-5 sm:p-6 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl text-[#FFD23F]">Bongkar Komponen Pembangkit</h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-300">
                Pilih jenis pembangkit lalu klik setiap bagiannya untuk melihat fungsi dan akibat jika
                komponen tersebut bermasalah.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {BREAKDOWN_SYSTEMS.map((sys) => {
                const Icon = sys.icon;
                const active = selectedSystemId === sys.id;
                return (
                  <button
                    key={sys.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedSystemId(sys.id);
                      setSelectedPartIdx(0);
                    }}
                    className={`chip-btn inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold cursor-pointer ${
                      active
                        ? 'on'
                        : 'border-white/15 bg-[#0C1433] text-slate-200 hover:border-[#FFD23F]'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{sys.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="space-y-2 lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#2EE6A6]">
                Urutan Komponen ({activeSystem.puzzleParts.length} Bagian)
              </p>
              {activeSystem.puzzleParts.map((part, idx) => {
                const selected = idx === selectedPartIdx;
                return (
                  <button
                    key={part.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedPartIdx(idx);
                    }}
                    className={`flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                      selected
                        ? 'border-[#FFD23F] bg-[#FFD23F] text-[#0C1433] shadow-lg'
                        : 'border-white/12 bg-[#0C1433] text-white hover:border-[#2EE6A6]'
                    }`}
                  >
                    <span
                      className={`font-mono-num flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                        selected ? 'bg-[#0C1433] text-[#FFD23F]' : 'bg-[#14204A] text-[#2EE6A6]'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span className="text-sm font-bold">{part.name}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-[#2EE6A6]/40 bg-[#0C1433] p-5 lg:col-span-7">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#2EE6A6]">
                  {activeSystem.energyType} · Komponen #{selectedPartIdx + 1}
                </span>
                <h3 className="font-display mt-1 text-3xl text-[#FFD23F]">{activePart.name}</h3>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-white">
                  <strong>Fungsi Utama:</strong> {activePart.shortRole}
                </p>
                <div className="mt-4 rounded-xl border border-amber-400/35 bg-amber-950/50 p-4 text-xs sm:text-sm leading-relaxed text-amber-100">
                  <strong className="block text-[#FFD23F]">Jika Komponen Ini Bermasalah:</strong>
                  <p className="mt-1">{activePart.wrongHint}</p>
                </div>
              </div>

              <div className="mt-5 border-t border-white/10 pt-4">
                <p className="text-xs font-semibold text-slate-400">Alur Perubahan Energi:</p>
                <p className="mt-1 text-sm font-bold text-[#2EE6A6]">
                  {activeSystem.notebookBase.energyChain}
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* TAB 3: RUMUS FISIKA SEDERHANA */}
      {activeTab === 'rumus' && (
        <section className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Mikrohidro Formula */}
          <div className="rounded-3xl border border-white/15 bg-[#14204A] p-5 shadow-xl">
            <div className="flex items-center gap-2 text-[#FFD23F]">
              <Droplets className="h-5 w-5" aria-hidden="true" />
              <h2 className="font-display text-2xl">Rumus Mikrohidro</h2>
            </div>
            <p className="font-mono-num mt-2 rounded-xl bg-[#0C1433] px-3 py-2 text-xs sm:text-sm font-bold text-[#2EE6A6]">
              P = ρ × g × Q × h × η
            </p>
            <p className="mt-2 text-xs text-slate-300">
              Daya air (<strong>P</strong>) naik sebanding dengan debit air (<strong>Q</strong>) dan
              beda tinggi jatuh (<strong>h</strong>).
            </p>

            <div className="mt-4 space-y-3 text-xs">
              <div>
                <div className="flex justify-between font-semibold">
                  <label htmlFor="f-hydro-q">Debit Air (Q)</label>
                  <span className="font-mono-num text-[#FFD23F]">{hydroQ.toFixed(1)} m³/s</span>
                </div>
                <input
                  id="f-hydro-q"
                  type="range"
                  min={0.1}
                  max={1.5}
                  step={0.1}
                  value={hydroQ}
                  onChange={(e) => setHydroQ(Number(e.target.value))}
                  className="energenz-slider mt-1.5 w-full"
                />
              </div>
              <div>
                <div className="flex justify-between font-semibold">
                  <label htmlFor="f-hydro-h">Beda Tinggi (h)</label>
                  <span className="font-mono-num text-[#FFD23F]">{hydroH} meter</span>
                </div>
                <input
                  id="f-hydro-h"
                  type="range"
                  min={2}
                  max={20}
                  step={1}
                  value={hydroH}
                  onChange={(e) => setHydroH(Number(e.target.value))}
                  className="energenz-slider mt-1.5 w-full"
                />
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-[#2EE6A6]/40 bg-[#0C1433] p-3.5 text-center">
              <span className="text-xs text-slate-400">Perkiraan Daya Listrik</span>
              <p className="font-mono-num mt-0.5 text-2xl font-bold text-[#FFD23F]">
                {hydroWatts.toLocaleString('id-ID')} Watt
              </p>
            </div>
          </div>

          {/* Turbin Angin Formula */}
          <div className="rounded-3xl border border-white/15 bg-[#14204A] p-5 shadow-xl">
            <div className="flex items-center gap-2 text-[#FFD23F]">
              <Wind className="h-5 w-5" aria-hidden="true" />
              <h2 className="font-display text-2xl">Rumus Turbin Angin</h2>
            </div>
            <p className="font-mono-num mt-2 rounded-xl bg-[#0C1433] px-3 py-2 text-xs sm:text-sm font-bold text-[#2EE6A6]">
              P = ½ × ρ × A × v³ × Cp
            </p>
            <p className="mt-2 text-xs text-slate-300">
              Karena kecepatan angin dipangkatkan tiga (<strong>v³</strong>), angin 2× lebih kencang
              menghasilkan daya <strong>8× lebih besar</strong>!
            </p>

            <div className="mt-4 space-y-3 text-xs">
              <div>
                <div className="flex justify-between font-semibold">
                  <label htmlFor="f-wind-v">Kecepatan Angin (v)</label>
                  <span className="font-mono-num text-[#FFD23F]">{windV} m/s</span>
                </div>
                <input
                  id="f-wind-v"
                  type="range"
                  min={2}
                  max={14}
                  step={1}
                  value={windV}
                  onChange={(e) => setWindV(Number(e.target.value))}
                  className="energenz-slider mt-1.5 w-full"
                />
              </div>
              <p className="rounded-xl bg-[#0C1433]/80 p-2.5 text-[11px] text-slate-300">
                Coba geser dari <strong>4 m/s</strong> ke <strong>8 m/s</strong> dan lihat betapa
                tajam lonjakan Watt-nya!
              </p>
            </div>

            <div className="mt-4 rounded-2xl border border-[#2EE6A6]/40 bg-[#0C1433] p-3.5 text-center">
              <span className="text-xs text-slate-400">Perkiraan Daya Turbin</span>
              <p className="font-mono-num mt-0.5 text-2xl font-bold text-[#FFD23F]">
                {windWatts.toLocaleString('id-ID')} Watt
              </p>
            </div>
          </div>

          {/* Panel Surya Formula */}
          <div className="rounded-3xl border border-white/15 bg-[#14204A] p-5 shadow-xl">
            <div className="flex items-center gap-2 text-[#FFD23F]">
              <Sun className="h-5 w-5" aria-hidden="true" />
              <h2 className="font-display text-2xl">Rumus Panel Surya</h2>
            </div>
            <p className="font-mono-num mt-2 rounded-xl bg-[#0C1433] px-3 py-2 text-xs sm:text-sm font-bold text-[#2EE6A6]">
              P = I × A × η × Kebersihan
            </p>
            <p className="mt-2 text-xs text-slate-300">
              Daya panel (<strong>P</strong>) bergantung pada intensitas sinar (<strong>I</strong>)
              dan seberapa bebas kaca dari debu serta bayangan.
            </p>

            <div className="mt-4 space-y-3 text-xs">
              <div>
                <div className="flex justify-between font-semibold">
                  <label htmlFor="f-solar-i">Intensitas Cahaya (I)</label>
                  <span className="font-mono-num text-[#FFD23F]">{solarSun} W/m²</span>
                </div>
                <input
                  id="f-solar-i"
                  type="range"
                  min={150}
                  max={1000}
                  step={50}
                  value={solarSun}
                  onChange={(e) => setSolarSun(Number(e.target.value))}
                  className="energenz-slider mt-1.5 w-full"
                />
              </div>
              <div>
                <div className="flex justify-between font-semibold">
                  <label htmlFor="f-solar-c">Kebersihan &amp; Bebas Bayangan</label>
                  <span className="font-mono-num text-[#FFD23F]">{solarClean}%</span>
                </div>
                <input
                  id="f-solar-c"
                  type="range"
                  min={20}
                  max={100}
                  step={5}
                  value={solarClean}
                  onChange={(e) => setSolarClean(Number(e.target.value))}
                  className="energenz-slider mt-1.5 w-full"
                />
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-[#2EE6A6]/40 bg-[#0C1433] p-3.5 text-center">
              <span className="text-xs text-slate-400">Perkiraan Daya Panel (2 m²)</span>
              <p className="font-mono-num mt-0.5 text-2xl font-bold text-[#FFD23F]">
                {solarWatts.toLocaleString('id-ID')} Watt
              </p>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
