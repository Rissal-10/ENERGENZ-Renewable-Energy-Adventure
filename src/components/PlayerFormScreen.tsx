import { useState, type FormEvent } from 'react';
import type { PlayerProfile } from '../types/game';

export interface PlayerIdentityInput {
  name: string;
  classNumber: string;
  school: string;
  age: string;
  researchConsent: boolean;
}

interface PlayerFormScreenProps {
  initialPlayer?: PlayerProfile | null;
  isModal?: boolean;
  researchMode?: boolean;
  onSubmit: (data: PlayerIdentityInput) => void;
  onSkip: () => void;
}

export default function PlayerFormScreen({
  initialPlayer,
  isModal = false,
  researchMode = false,
  onSubmit,
  onSkip,
}: PlayerFormScreenProps) {
  const enforceResearch = researchMode && !isModal;
  const isAnon = !initialPlayer || initialPlayer.name === 'Anonim';
  const [name, setName] = useState(isAnon ? '' : initialPlayer.name);
  const [classNumber, setClassNumber] = useState(initialPlayer?.classNumber ?? '');
  const [school, setSchool] = useState(initialPlayer?.school ?? '');
  const [age, setAge] = useState(initialPlayer?.age ?? '');
  const [researchConsent, setResearchConsent] = useState(initialPlayer?.researchConsent ?? false);
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanClass = classNumber.trim();
    const cleanSchool = school.trim();
    const cleanAge = age.trim();

    if (!cleanName) {
      setError(
        enforceResearch
          ? 'Isi nama atau kode siswa terlebih dahulu sebelum memulai ekspedisi.'
          : 'Isi nama atau kode siswa terlebih dahulu, atau pilih "Lewati dulu".',
      );
      return;
    }
    if (enforceResearch && !cleanClass) {
      setError('Mode Penelitian aktif: isi Kelas terlebih dahulu agar data tercatat rapi.');
      return;
    }
    if (cleanAge) {
      const parsedAge = Number(cleanAge);
      if (!Number.isInteger(parsedAge) || parsedAge < 5 || parsedAge > 99) {
        setError('Usia cukup diisi dengan angka tahun yang wajar (contoh: 15).');
        return;
      }
    }
    if (enforceResearch && !researchConsent) {
      setError('Mode Penelitian aktif: centang kotak persetujuan penelitian sebelum menyimpan.');
      return;
    }

    setError('');
    onSubmit({
      name: cleanName,
      classNumber: cleanClass,
      school: cleanSchool,
      age: cleanAge,
      researchConsent,
    });
  };

  const card = (
    <div
      id="identityCard"
      className="w-full max-w-[540px] rounded-[28px] border-2 border-[#0C1433] bg-white p-5 sm:p-6 text-[#0C1433] shadow-2xl"
    >
      <h1
        id="identity-form-title"
        className="font-display text-2xl sm:text-3xl leading-tight tracking-tight text-[#0C1433]"
      >
        Identitas Siswa
      </h1>
      <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#475569]">
        Data ini dicatat di Buku Catatan untuk penelitian. Cukup pakai kode atau inisial, tidak
        harus nama lengkap.
      </p>

      {enforceResearch && (
        <div
          id="researchModeNotice"
          className="mt-2.5 rounded-2xl border-2 border-[#0C1433] bg-[#ECFDF5] px-3.5 py-2 text-xs font-semibold text-[#065F46]"
        >
          Mode Penelitian Kelas aktif — wajib mengisi kode/inisial siswa, kelas, dan centang
          persetujuan sebelum mulai.
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-3">
        <div>
          <label
            htmlFor="player-name"
            className="block text-xs sm:text-sm font-bold text-[#0C1433]"
          >
            Nama atau kode siswa
          </label>
          <input
            id="player-name"
            name="playerName"
            type="text"
            maxLength={80}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError('');
            }}
            placeholder="Misalnya: S-01 atau inisial"
            className="mt-1 w-full rounded-xl border-2 border-[#0C1433] bg-white px-3.5 py-2.5 text-sm sm:text-base text-[#0C1433] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FFD23F]"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="player-class"
              className="block text-xs sm:text-sm font-bold text-[#0C1433]"
            >
              Kelas
            </label>
            <input
              id="player-class"
              name="playerClass"
              type="text"
              maxLength={40}
              value={classNumber}
              onChange={(e) => {
                setClassNumber(e.target.value);
                if (error) setError('');
              }}
              placeholder="Misalnya: X IPA 2"
              className="mt-1 w-full rounded-xl border-2 border-[#0C1433] bg-white px-3.5 py-2.5 text-sm sm:text-base text-[#0C1433] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FFD23F]"
            />
          </div>

          <div>
            <label
              htmlFor="player-age"
              className="block text-xs sm:text-sm font-bold text-[#0C1433]"
            >
              Usia
            </label>
            <input
              id="player-age"
              name="playerAge"
              type="text"
              inputMode="numeric"
              maxLength={3}
              value={age}
              onChange={(e) => {
                setAge(e.target.value.replace(/[^0-9]/g, ''));
                if (error) setError('');
              }}
              placeholder="Tahun"
              className="mt-1 w-full rounded-xl border-2 border-[#0C1433] bg-white px-3.5 py-2.5 text-sm sm:text-base text-[#0C1433] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FFD23F]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="player-school"
            className="block text-xs sm:text-sm font-bold text-[#0C1433]"
          >
            Sekolah
          </label>
          <input
            id="player-school"
            name="playerSchool"
            type="text"
            maxLength={100}
            value={school}
            onChange={(e) => {
              setSchool(e.target.value);
              if (error) setError('');
            }}
            placeholder="Nama sekolah"
            className="mt-1 w-full rounded-xl border-2 border-[#0C1433] bg-white px-3.5 py-2.5 text-sm sm:text-base text-[#0C1433] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FFD23F]"
          />
        </div>

        <label
          htmlFor="research-consent"
          className="flex cursor-pointer items-start gap-2.5 pt-0.5 text-xs sm:text-sm font-semibold leading-snug text-[#0C1433]"
        >
          <input
            id="research-consent"
            name="researchConsent"
            type="checkbox"
            checked={researchConsent}
            onChange={(e) => setResearchConsent(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-slate-400 accent-[#0C1433]"
          />
          <span>
            Saya setuju data ini dipakai untuk penelitian, dan tahu bahwa data bisa diubah atau
            dihapus kapan saja.
          </span>
        </label>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs sm:text-sm font-semibold text-rose-700"
          >
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            id="saveIdentityBtn"
            className="font-display inline-flex min-h-[46px] items-center justify-center rounded-2xl border-2 border-[#0C1433] bg-[#FFD23F] px-7 py-2 text-lg text-[#0C1433] shadow-[0_4px_0_#0C1433] transition-all hover:brightness-105 cursor-pointer"
          >
            Simpan
          </button>
          {!enforceResearch && (
            <button
              type="button"
              id="skipIdentityBtn"
              onClick={onSkip}
              className="font-display inline-flex min-h-[46px] items-center justify-center rounded-2xl border-2 border-[#0C1433] bg-white px-6 py-2 text-lg text-[#0C1433] shadow-[0_4px_0_#0C1433] transition-all hover:bg-slate-50 cursor-pointer"
            >
              {isModal ? 'Batal' : 'Lewati dulu'}
            </button>
          )}
        </div>
      </form>
    </div>
  );

  if (isModal) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="identity-form-title"
        className="fixed inset-0 z-[60] flex items-center justify-center bg-[#070C20]/80 p-4"
      >
        {card}
      </div>
    );
  }

  return (
    <main className="mx-auto flex w-full flex-1 flex-col items-center justify-center px-4 py-4">
      {card}
    </main>
  );
}
