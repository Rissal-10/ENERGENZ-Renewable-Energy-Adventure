import { useMemo, useState } from 'react';
import { CheckCircle2, ClipboardCheck } from 'lucide-react';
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
  playerName,
  onComplete,
}: QuizScreenProps) {
  const questions = testType === 'pre' ? PRE_TEST_QUESTIONS : POST_TEST_QUESTIONS;
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [error, setError] = useState('');
  const [preFinished, setPreFinished] = useState(false);
  const [pendingPayload, setPendingPayload] = useState<{
    submission: TestSubmission;
    orderedAnswers: string[];
  } | null>(null);

  const shuffledMap = useMemo(() => {
    const map: Record<number, typeof questions[0]['options']> = {};
    for (const q of questions) {
      map[q.number] = shuffleOptions(q.options, `${sessionId}_${testType}_q${q.number}`);
    }
    return map;
  }, [questions, sessionId, testType]);

  const answeredCount = Object.keys(answers).length;
  const progressPct = Math.round((answeredCount / questions.length) * 100);

  const handleSelect = (questionNum: number, optionText: string) => {
    setAnswers((prev) => ({ ...prev, [questionNum]: optionText }));
    if (error) setError('');
  };

  const handleSubmit = () => {
    const missing = questions.filter((q) => !answers[q.number]).map((q) => q.number);
    if (missing.length > 0) {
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
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-4 py-10">
        <div className="rounded-3xl border border-[#2EE6A6]/35 bg-[#14204A] p-8 text-center shadow-2xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#2EE6A6]/15 text-[#2EE6A6]">
            <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
          </div>
          <h1 className="font-display mt-5 text-3xl text-[#FFD23F]">Pre-Test Selesai!</h1>
          <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-200">
            Terima kasih, <strong>Penjelajah</strong>! Jawaban awalmu sudah dicatat. Skor pre-test
            disimpan dan baru akan dibandingkan setelah kamu menyelesaikan semua misi dan post-test.
          </p>
          <button
            type="button"
            onClick={() => onComplete(pendingPayload.submission, pendingPayload.orderedAnswers)}
            className="btn-primary-yellow font-display mt-7 inline-flex min-h-[52px] items-center justify-center rounded-2xl px-8 py-3 text-xl cursor-pointer"
          >
            Buka Peta Ekspedisi
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6">
      <div className="rounded-3xl border border-white/15 bg-[#14204A] p-5 sm:p-8 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#2EE6A6]">
              {testType === 'pre'
                ? 'Langkah Awal · Tanpa XP · Tanpa Batas Waktu'
                : 'Evaluasi Akhir · Tanpa XP · Tanpa Batas Waktu'}
            </p>
            <h1 className="font-display mt-1 text-3xl sm:text-4xl text-[#FFD23F]">
              {testType === 'pre' ? 'Pre-Test Penjelajah' : 'Post-Test Penjelajah'}
            </h1>
          </div>
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-200 font-mono-num">
            <ClipboardCheck className="h-5 w-5 text-[#2EE6A6]" aria-hidden="true" />
            <span>
              {answeredCount} / {questions.length} terjawab
            </span>
          </div>
        </div>

        <p className="mt-2 text-sm text-slate-300">
          {testType === 'pre'
            ? 'Jawablah 10 soal ini sesuai pengetahuanmu sekarang. Semua soal wajib dijawab.'
            : 'Jawablah 10 soal ini berdasarkan pengalamanmu di 6 misi. Setelah selesai, kamu bisa melihat peningkatan skormu!'}
        </p>

        {/* Progress Bar */}
        <div
          className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#0C1433]"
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

        {/* Questions List */}
        <div className="mt-6 space-y-6">
          {questions.map((q) => {
            const opts = shuffledMap[q.number] ?? q.options;
            const selected = answers[q.number];
            return (
              <fieldset
                key={q.number}
                className="rounded-2xl border border-white/10 bg-[#0C1433]/85 p-4 sm:p-5"
              >
                <legend className="px-1 text-sm sm:text-base font-semibold text-white">
                  {q.number}. {q.prompt}
                </legend>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {opts.map((opt) => {
                    const isPicked = selected === opt.text;
                    return (
                      <label
                        key={opt.id}
                        className={`flex min-h-[48px] cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition-colors ${
                          isPicked
                            ? 'border-[#FFD23F] bg-[#FFD23F]/15 text-white font-semibold'
                            : 'border-white/15 bg-[#14204A] text-slate-200 hover:border-white/35'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`quiz_q_${q.number}`}
                          value={opt.text}
                          checked={isPicked}
                          onChange={() => handleSelect(q.number, opt.text)}
                          className="h-4 w-4 accent-[#FFD23F]"
                        />
                        <span>{opt.text}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            );
          })}
        </div>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-rose-400/50 bg-rose-950/75 px-4 py-3 text-sm font-medium text-rose-100"
          >
            {error}
          </div>
        )}

        <div className="mt-7 flex justify-end">
          <button
            type="button"
            onClick={handleSubmit}
            className="btn-primary-yellow font-display min-h-[52px] rounded-2xl px-8 py-3 text-xl cursor-pointer"
          >
            {testType === 'pre' ? 'Kirim Jawaban Pre-Test' : 'Lihat Hasil Akhir'}
          </button>
        </div>
      </div>
    </main>
  );
}
