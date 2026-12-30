import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, ClipboardCheck } from 'lucide-react';
import { POST_TEST_QUESTIONS, PRE_TEST_QUESTIONS, shuffleOptions } from '../data/tests';
import { gradeTest } from '../game/simulation';
import type { TestSubmission } from '../types/game';

interface QuizScreenProps {
  testType: 'pre' | 'post';
  sessionId: string;
  playerName: string;
  onComplete: (submission: TestSubmission, orderedAnswers: string[]) => void;
}

export default function QuizScreen({
  testType,
  sessionId,
  onComplete,
}: QuizScreenProps) {
  const questions = testType === 'pre' ? PRE_TEST_QUESTIONS : POST_TEST_QUESTIONS;
  const [activeIdx, setActiveIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [error, setError] = useState('');
  const [preFinished, setPreFinished] = useState(false);
  const [pendingPayload, setPendingPayload] = useState<{
    submission: TestSubmission;
    orderedAnswers: string[];
  } | null>(null);

  const shuffledMap = useMemo(() => {
    const map: Record<number, (typeof questions)[0]['options']> = {};
    for (const q of questions) {
      map[q.number] = shuffleOptions(q.options, `${sessionId}_${testType}_q${q.number}`);
    }
    return map;
  }, [questions, sessionId, testType]);

  const answeredCount = Object.keys(answers).length;
  const progressPct = Math.round((answeredCount / questions.length) * 100);
  const currentQ = questions[activeIdx] ?? questions[0];
  const currentOpts = shuffledMap[currentQ.number] ?? currentQ.options;
  const selected = answers[currentQ.number];

  const handleSelect = (questionNum: number, optionText: string) => {
    setAnswers((prev) => ({ ...prev, [questionNum]: optionText }));
    if (error) setError('');
  };

  const handleSubmit = () => {
    const missing = questions.filter((q) => !answers[q.number]).map((q) => q.number);
    if (missing.length > 0) {
      const firstMissingIdx = questions.findIndex((q) => q.number === missing[0]);
      if (firstMissingIdx >= 0) setActiveIdx(firstMissingIdx);
      setError(`Masih ada soal yang belum dijawab: nomor ${missing.join(', ')}.`);
      return;
    }

    const graded = gradeTest(questions, answers);
    const submission: TestSubmission = {
      testType,
      answers,
      correctFlags: graded.correctFlags,
      score: graded.score,
      completedAt: new Date().toISOString(),
    };

    if (testType === 'pre') {
      // Never show score or answers after Pre-test!
      setPendingPayload({ submission, orderedAnswers: graded.orderedAnswers });
      setPreFinished(true);
    } else {
      onComplete(submission, graded.orderedAnswers);
    }
  };

  if (preFinished && pendingPayload) {
    return (
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-4 py-6">
        <div className="rounded-3xl border border-[#2EE6A6]/35 bg-[#14204A] p-7 text-center shadow-2xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#2EE6A6]/15 text-[#2EE6A6]">
            <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
          </div>
          <h1 className="font-display mt-4 text-3xl text-[#FFD23F]">Pre-Test Selesai!</h1>
          <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-slate-200">
            Terima kasih, <strong>Penjelajah</strong>! Jawaban awalmu sudah dicatat. Skor pre-test
            disimpan dan baru akan dibandingkan setelah kamu menyelesaikan semua misi dan post-test.
          </p>
          <button
            type="button"
            onClick={() => onComplete(pendingPayload.submission, pendingPayload.orderedAnswers)}
            className="btn-primary-yellow font-display mt-6 inline-flex min-h-[50px] items-center justify-center rounded-2xl px-8 py-2.5 text-xl cursor-pointer"
          >
            Buka Peta Ekspedisi
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-4 py-4 sm:px-6">
      <div className="rounded-3xl border border-white/15 bg-[#14204A] p-5 sm:p-7 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#2EE6A6]">
              {testType === 'pre'
                ? 'Langkah Awal · Tanpa XP · Tanpa Batas Waktu'
                : 'Evaluasi Akhir · Tanpa XP · Tanpa Batas Waktu'}
            </p>
            <h1 className="font-display mt-0.5 text-2xl sm:text-3xl text-[#FFD23F]">
              {testType === 'pre' ? 'Pre-Test Penjelajah' : 'Post-Test Penjelajah'}
            </h1>
          </div>
          <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-200 font-mono-num">
            <ClipboardCheck className="h-5 w-5 text-[#2EE6A6]" aria-hidden="true" />
            <span>
              {answeredCount} / {questions.length} terjawab
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div
          className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#0C1433]"
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-[#2EE6A6] transition-all duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Numbered question selector pills (no vertical scrolling needed) */}
        <div
          aria-label="Navigasi nomor soal"
          className="mt-3.5 flex flex-wrap items-center gap-1.5"
        >
          {questions.map((q, idx) => {
            const isCurrent = idx === activeIdx;
            const isAnswered = Boolean(answers[q.number]);
            return (
              <button
                key={q.number}
                type="button"
                onClick={() => setActiveIdx(idx)}
                aria-label={`Soal nomor ${q.number}${isAnswered ? ' (sudah dijawab)' : ''}`}
                aria-current={isCurrent ? 'step' : undefined}
                className={`font-mono-num flex h-8 w-8 items-center justify-center rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                  isCurrent
                    ? 'border-[#FFD23F] bg-[#FFD23F] text-[#0C1433]'
                    : isAnswered
                      ? 'border-[#2EE6A6]/60 bg-[#2EE6A6]/20 text-[#2EE6A6]'
                      : 'border-white/15 bg-[#0C1433] text-slate-300 hover:border-white/40'
                }`}
              >
                {q.number}
              </button>
            );
          })}
        </div>

        {/* Active Single Question Card */}
        <fieldset className="mt-4 rounded-2xl border border-white/12 bg-[#0C1433]/90 p-4 sm:p-5">
          <legend className="px-1 text-xs font-bold uppercase tracking-wider text-[#2EE6A6]">
            Soal {currentQ.number} dari {questions.length}
          </legend>
          <p className="mt-1 text-base sm:text-lg font-semibold leading-snug text-white">
            {currentQ.number}. {currentQ.prompt}
          </p>
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {currentOpts.map((opt) => {
              const isPicked = selected === opt.text;
              return (
                <label
                  key={opt.id}
                  className={`flex min-h-[54px] cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition-colors ${
                    isPicked
                      ? 'border-[#FFD23F] bg-[#FFD23F]/18 text-white font-semibold'
                      : 'border-white/15 bg-[#14204A] text-slate-200 hover:border-white/35'
                  }`}
                >
                  <input
                    type="radio"
                    name={`quiz_q_${currentQ.number}`}
                    value={opt.text}
                    checked={isPicked}
                    onChange={() => handleSelect(currentQ.number, opt.text)}
                    className="h-4 w-4 shrink-0 accent-[#FFD23F]"
                  />
                  <span>{opt.text}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {error && (
          <div
            role="alert"
            className="mt-3.5 rounded-xl border border-rose-400/50 bg-rose-950/75 px-4 py-2.5 text-xs sm:text-sm font-medium text-rose-100"
          >
            {error}
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={activeIdx === 0}
            onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold ${
              activeIdx === 0 ? 'btn-locked' : 'btn-secondary-white cursor-pointer'
            }`}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Sebelumnya</span>
          </button>

          <div className="flex items-center gap-2.5">
            {activeIdx < questions.length - 1 ? (
              <button
                type="button"
                onClick={() => setActiveIdx((i) => Math.min(questions.length - 1, i + 1))}
                className="btn-primary-yellow font-display inline-flex min-h-[46px] items-center gap-1.5 rounded-2xl px-6 py-2 text-base sm:text-lg cursor-pointer"
              >
                <span>Soal Berikutnya</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                className="btn-mint font-display inline-flex min-h-[46px] items-center gap-2 rounded-2xl px-7 py-2 text-base sm:text-lg cursor-pointer"
              >
                <span>{testType === 'pre' ? 'Kirim Jawaban Pre-Test' : 'Lihat Hasil Akhir'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
