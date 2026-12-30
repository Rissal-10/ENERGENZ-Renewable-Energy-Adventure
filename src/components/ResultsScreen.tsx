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

export default function ResultsScreen({
  gameState,
  consequences,
  onOpenMap,
  onOpenLab,
}: ResultsScreenProps) {
  const preScore = gameState.preTest?.score ?? 0;
  const postScore = gameState.postTest?.score ?? 0;
  const delta = postScore - preScore;

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
      <div className="rounded-3xl border border-[#2EE6A6]/40 bg-[#14204A] p-6 sm:p-8 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFD23F]/20 text-[#FFD23F]">
              <Award className="h-8 w-8" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#2EE6A6]">
                Rapor Ekspedisi · Pulau ENERGENZ
              </p>
              <h1 className="font-display text-3xl sm:text-4xl text-[#FFD23F]">
                Hasil Akhir ENERGENZ
              </h1>
            </div>
          </div>

          <div className="text-right">
            <p className="text-xs font-medium text-slate-400">Total XP Terkumpul</p>
            <p className="font-mono-num text-3xl font-bold text-[#FFD23F]">{gameState.xp} XP</p>
          </div>
        </div>

        {/* Pre-Test vs Post-Test Comparison */}
        <section className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/12 bg-[#0C1433] p-5">
            <p className="text-xs font-semibold text-slate-400">Skor Pre-Test</p>
            <p className="font-mono-num mt-1 text-4xl font-bold text-white">{preScore}</p>
            <p className="mt-1 text-xs text-slate-400">Sebelum ekspedisi (0–100)</p>
          </div>

          <div className="rounded-2xl border border-[#2EE6A6]/45 bg-[#0C1433] p-5">
            <p className="text-xs font-semibold text-[#2EE6A6]">Skor Post-Test</p>
            <p className="font-mono-num mt-1 text-4xl font-bold text-[#2EE6A6]">{postScore}</p>
            <p className="mt-1 text-xs text-slate-300">Setelah 6 misi selesai (0–100)</p>
          </div>

          <div className="rounded-2xl border border-[#FFD23F]/45 bg-[#0C1433] p-5">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FFD23F]">
              <TrendingUp className="h-4 w-4" aria-hidden="true" />
              <span>Selisih Perkembangan</span>
            </p>
            <p
              className={`font-mono-num mt-1 text-4xl font-bold ${
                delta >= 0 ? 'text-[#FFD23F]' : 'text-amber-300'
              }`}
            >
              {delta >= 0 ? `+${delta}` : delta}
            </p>
            <p className="mt-1 text-xs text-slate-300">
              {delta > 0
                ? 'Pemahaman energi terbarukanmu meningkat!'
                : delta === 0
                  ? 'Pemahamanmu konsisten stabil.'
                  : 'Kamu bisa meninjau Buku Catatan Energi untuk mengulas lagi.'}
            </p>
          </div>
        </section>

        {/* Per-Mission Score Summary */}
        <section className="mt-7">
          <h2 className="font-display text-2xl text-white">Ringkasan Skor Tiap Misi</h2>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {MISSIONS.map((mission) => {
              const res = gameState.missionResults[mission.id as MissionId];
              return (
                <div
                  key={mission.id}
                  className="rounded-2xl border border-white/12 bg-[#0C1433]/85 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#FFD23F]">
                      Misi {mission.id}: {mission.energyType}
                    </h3>
                    <span className="font-mono-num text-sm font-bold text-[#2EE6A6]">
                      +{res?.xpEarned ?? 0} XP
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-300">
                    Keputusan: <strong className="text-white">{res?.decisionLabel ?? '—'}</strong>
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Refleksi benar: {res?.reflectionCorrect ?? 0}/3 · Percobaan simulasi:{' '}
                    {res?.simulationAttempts ?? 0}x
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Concept Mastery Comparison (Pre vs Post) */}
        {gameState.preTest && gameState.postTest && (
          <section className="mt-7">
            <h2 className="font-display text-2xl text-white">
              Perbandingan 10 Konsep (Pre-Test vs Post-Test)
            </h2>
            <div className="mt-3 overflow-x-auto rounded-2xl border border-white/12 bg-[#0C1433]">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="border-b border-white/10 text-slate-400">
                  <tr>
                    <th className="px-4 py-3 font-semibold">No</th>
                    <th className="px-4 py-3 font-semibold">Konsep yang Diukur</th>
                    <th className="px-4 py-3 font-semibold">Pre-Test</th>
                    <th className="px-4 py-3 font-semibold">Post-Test</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8 text-slate-200">
                  {PRE_TEST_QUESTIONS.map((q, idx) => {
                    const preOk = gameState.preTest?.correctFlags[idx];
                    const postOk = gameState.postTest?.correctFlags[idx];
                    return (
                      <tr key={q.number}>
                        <td className="px-4 py-2.5 font-mono-num text-slate-400">{q.number}</td>
                        <td className="px-4 py-2.5 font-medium text-white">{q.concept}</td>
                        <td className="px-4 py-2.5">
                          <span className={preOk ? 'text-[#2EE6A6]' : 'text-slate-400'}>
                            {preOk ? 'Benar' : 'Belum Tepat'}
                          </span>
                        </td>
                        <td className="px-4 py-2.5">
                          <span className={postOk ? 'font-semibold text-[#2EE6A6]' : 'text-amber-300'}>
                            {postOk ? 'Benar' : 'Perlu Ulas'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Key Learnings Summary */}
        <section className="mt-7 rounded-2xl border border-white/12 bg-[#0C1433]/85 p-5">
          <h2 className="font-display text-xl text-[#2EE6A6]">Ringkasan Hal yang Kamu Pelajari</h2>
          <ul className="mt-3 space-y-2 text-xs sm:text-sm text-slate-200">
            {MISSIONS.map((m) => (
              <li key={m.id} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2EE6A6]" aria-hidden="true" />
                <span>
                  <strong className="text-white">{m.energyType}:</strong> {m.notebookBase.energyChain}{' '}
                  — {m.notebookBase.keyLesson}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 border-t border-white/10 pt-3 text-xs text-slate-300">
            <strong>Status Awal ENERGENZ LAB:</strong> {consequences.labNote}
          </p>
        </section>

        <div className="mt-7 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={onOpenMap}
            className="btn-secondary-white font-display inline-flex min-h-[48px] items-center gap-2 rounded-2xl px-6 py-2.5 text-lg cursor-pointer"
          >
            <Compass className="h-5 w-5" aria-hidden="true" />
            <span>Kembali ke Peta</span>
          </button>
          <button
            type="button"
            onClick={onOpenLab}
            className="btn-mint font-display inline-flex min-h-[48px] items-center gap-2 rounded-2xl px-6 py-2.5 text-lg cursor-pointer"
          >
            <FlaskConical className="h-5 w-5" aria-hidden="true" />
            <span>Masuk ENERGENZ LAB</span>
          </button>
        </div>
      </div>
    </main>
  );
}
