import { useState } from 'react';
import { Award, CheckCircle2, Compass, FlaskConical, TrendingUp } from 'lucide-react';
import { MISSIONS } from '../data/missions';
import { PRE_TEST_QUESTIONS } from '../data/tests';
import type { GameState, MissionId, VillageConsequences } from '../types/game';

interface ResultsScreenProps {
  gameState: GameState;
  consequences: VillageConsequences;
  onOpenMap: () => void;
  onOpenLab: () => void;
}

type ResultsTab = 'missions' | 'concepts' | 'learnings';

export default function ResultsScreen({
  gameState,
  consequences,
  onOpenMap,
  onOpenLab,
}: ResultsScreenProps) {
  const [tab, setTab] = useState<ResultsTab>('missions');
  const preScore = gameState.preTest?.score ?? 0;
  const postScore = gameState.postTest?.score ?? 0;
  const delta = postScore - preScore;

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 py-4 sm:px-6">
      <div className="rounded-3xl border border-[#2EE6A6]/40 bg-[#14204A] p-5 sm:p-6 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFD23F]/20 text-[#FFD23F]">
              <Award className="h-7 w-7" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#2EE6A6]">
                Rapor Ekspedisi · Pulau ENERGENZ
              </p>
              <h1 className="font-display text-2xl sm:text-3xl text-[#FFD23F]">
                Hasil Akhir ENERGENZ
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-[11px] font-medium text-slate-400">Total XP</p>
              <p className="font-mono-num text-2xl font-bold text-[#FFD23F]">{gameState.xp} XP</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onOpenMap}
                className="btn-secondary-white font-display inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 py-2 text-sm cursor-pointer"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>Peta</span>
              </button>
              <button
                type="button"
                onClick={onOpenLab}
                className="btn-mint font-display inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 py-2 text-sm cursor-pointer"
              >
                <FlaskConical className="h-4 w-4" aria-hidden="true" />
                <span>LAB</span>
              </button>
            </div>
          </div>
        </div>

        {/* Pre-Test vs Post-Test Comparison */}
        <section className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/12 bg-[#0C1433] p-3.5">
            <p className="text-xs font-semibold text-slate-400">Skor Pre-Test</p>
            <p className="font-mono-num mt-0.5 text-3xl font-bold text-white">{preScore}</p>
            <p className="text-[11px] text-slate-400">Sebelum ekspedisi (0–100)</p>
          </div>

          <div className="rounded-2xl border border-[#2EE6A6]/45 bg-[#0C1433] p-3.5">
            <p className="text-xs font-semibold text-[#2EE6A6]">Skor Post-Test</p>
            <p className="font-mono-num mt-0.5 text-3xl font-bold text-[#2EE6A6]">{postScore}</p>
            <p className="text-[11px] text-slate-300">Setelah 6 misi selesai (0–100)</p>
          </div>

          <div className="rounded-2xl border border-[#FFD23F]/45 bg-[#0C1433] p-3.5">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FFD23F]">
              <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Selisih Perkembangan</span>
            </p>
            <p
              className={`font-mono-num mt-0.5 text-3xl font-bold ${
                delta >= 0 ? 'text-[#FFD23F]' : 'text-amber-300'
              }`}
            >
              {delta >= 0 ? `+${delta}` : delta}
            </p>
            <p className="text-[11px] text-slate-300">
              {delta > 0
                ? 'Pemahaman energi terbarukanmu meningkat!'
                : delta === 0
                  ? 'Pemahamanmu konsisten stabil.'
                  : 'Tinjau Buku Catatan Energi untuk mengulas lagi.'}
            </p>
          </div>
        </section>

        {/* Tab Bar to browse details without scrolling */}
        <div
          role="tablist"
          aria-label="Detail hasil akhir"
          className="mt-4 flex flex-wrap gap-1.5 rounded-2xl border border-white/12 bg-[#0C1433] p-1"
        >
          {[
            { id: 'missions' as ResultsTab, label: 'Skor 6 Misi' },
            { id: 'concepts' as ResultsTab, label: '10 Konsep (Pre vs Post)' },
            { id: 'learnings' as ResultsTab, label: 'Ringkasan Belajar' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`chip-btn flex-1 rounded-xl border px-3 py-2 text-xs font-bold cursor-pointer ${
                tab === item.id
                  ? 'on'
                  : 'border-transparent text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Tab 1: 6 Mission Cards */}
        {tab === 'missions' && (
          <section className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {MISSIONS.map((mission) => {
              const res = gameState.missionResults[mission.id as MissionId];
              return (
                <div
                  key={mission.id}
                  className="rounded-2xl border border-white/12 bg-[#0C1433]/85 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-xs sm:text-sm font-bold text-[#FFD23F]">
                      Misi {mission.id}: {mission.energyType}
                    </h2>
                    <span className="font-mono-num text-xs font-bold text-[#2EE6A6]">
                      +{res?.xpEarned ?? 0} XP
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-300">
                    Keputusan: <strong className="text-white">{res?.decisionLabel ?? '—'}</strong>
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Refleksi: {res?.reflectionCorrect ?? 0}/3 · Simulasi:{' '}
                    {res?.simulationAttempts ?? 0}x
                  </p>
                </div>
              );
            })}
          </section>
        )}

        {/* Tab 2: 10 Concepts in compact 2-column grid (zero horizontal or vertical scroll) */}
        {tab === 'concepts' && (
          <section className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {PRE_TEST_QUESTIONS.map((q, idx) => {
              const preOk = gameState.preTest?.correctFlags[idx];
              const postOk = gameState.postTest?.correctFlags[idx];
              return (
                <div
                  key={q.number}
                  className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0C1433]/90 px-3 py-2 text-xs"
                >
                  <div className="min-w-0 truncate">
                    <span className="font-mono-num mr-1.5 text-slate-400">{q.number}.</span>
                    <span className="font-medium text-white">{q.concept}</span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 text-[11px] font-semibold">
                    <span className={preOk ? 'text-[#2EE6A6]' : 'text-slate-400'}>
                      Pre: {preOk ? '✓' : '×'}
                    </span>
                    <span className={postOk ? 'text-[#2EE6A6]' : 'text-amber-300'}>
                      Post: {postOk ? '✓' : '×'}
                    </span>
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {/* Tab 3: Key Learnings */}
        {tab === 'learnings' && (
          <section className="mt-4 space-y-2.5">
            <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {MISSIONS.map((m) => (
                <li
                  key={m.id}
                  className="flex items-start gap-2 rounded-xl border border-white/10 bg-[#0C1433]/85 p-3 text-xs leading-relaxed text-slate-200"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#2EE6A6]"
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="text-white">{m.energyType}:</strong>{' '}
                    {m.notebookBase.energyChain} — {m.notebookBase.keyLesson}
                  </span>
                </li>
              ))}
            </ul>
            <p className="rounded-xl border border-white/10 bg-[#0C1433]/70 px-3.5 py-2 text-xs text-slate-300">
              <strong className="text-[#FFD23F]">Status Awal ENERGENZ LAB:</strong>{' '}
              {consequences.labNote}
            </p>
          </section>
        )}
      </div>
    </main>
  );
}
