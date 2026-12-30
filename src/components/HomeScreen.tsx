import { Compass, FlaskConical, HelpCircle, Lock, Target } from 'lucide-react';
import EnergenzScene3D from './EnergenzScene3D';

interface HomeScreenProps {
  hasStarted: boolean;
  completedCount: number;
  labUnlocked: boolean;
  onStartExpedition: () => void;
  onOpenHowToPlay: () => void;
  onOpenObjectives: () => void;
  onOpenLab: () => void;
}

export default function HomeScreen({
  hasStarted,
  completedCount,
  labUnlocked,
  onStartExpedition,
  onOpenHowToPlay,
  onOpenObjectives,
  onOpenLab,
}: HomeScreenProps) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-between px-4 py-6 sm:px-6 lg:py-10">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left Hero Column — matches original #home .hero */}
        <section className="flex flex-col justify-center lg:col-span-5">
          <h1 className="font-display text-5xl sm:text-6xl lg:text-[68px] leading-none tracking-wide text-balance">
            <span className="text-[#FFD23F]">ENERGEN</span>
            <span className="text-[#2EE6A6]">Z</span>
          </h1>

          <p className="mt-3 text-base sm:text-lg font-semibold text-white">
            Renewable Energy Exploration &amp; System Challenge
          </p>

          <p className="mt-2.5 max-w-md text-sm sm:text-[15px] italic leading-relaxed text-slate-300">
            &ldquo;Energy is everywhere. But how do we turn it into a better future?&rdquo;
          </p>

          {/* Original 4-button vertical menu stack (.menu) */}
          <div className="mt-7 flex flex-col gap-3 sm:max-w-[320px]">
            <button
              type="button"
              id="bStart"
              data-start="true"
              onClick={onStartExpedition}
              className="btn-primary-yellow font-display inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-2xl px-6 py-3 text-xl tracking-wide cursor-pointer"
            >
              <Compass className="h-5 w-5" aria-hidden="true" />
              <span>{hasStarted ? 'Lanjutkan Ekspedisi' : 'Mulai Ekspedisi'}</span>
            </button>

            <button
              type="button"
              id="bHow"
              onClick={onOpenHowToPlay}
              className="btn-secondary-white font-display inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl px-5 py-2.5 text-lg cursor-pointer"
            >
              <HelpCircle className="h-4 w-4 text-[#0C1433]" aria-hidden="true" />
              <span>Cara Main</span>
            </button>

            <button
              type="button"
              id="bGoal"
              onClick={onOpenObjectives}
              className="btn-secondary-white font-display inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl px-5 py-2.5 text-lg cursor-pointer"
            >
              <Target className="h-4 w-4 text-[#0C1433]" aria-hidden="true" />
              <span>Tujuan Belajar</span>
            </button>

            <button
              type="button"
              id="bLab"
              onClick={onOpenLab}
              disabled={!labUnlocked}
              aria-disabled={!labUnlocked}
              className={`font-display inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl px-5 py-2.5 text-lg ${
                labUnlocked ? 'btn-mint cursor-pointer' : 'btn-locked'
              }`}
            >
              {labUnlocked ? (
                <FlaskConical className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Lock className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{labUnlocked ? 'ENERGENZ LAB' : 'ENERGENZ LAB (terkunci)'}</span>
            </button>
          </div>
        </section>

        {/* Right Interactive 3D Sunrise Mountain Valley Showcase (.heroart) */}
        <section
          id="heroArt"
          aria-label="Ilustrasi 3D Desa Energi Terbarukan"
          className="flex flex-col lg:col-span-7"
        >
          <EnergenzScene3D
            preset="hero"
            completedCount={Math.max(1, completedCount)}
            boulderCleared={true}
            turbineRpm={65}
            windRotorSpeed={60}
            tentLightLevel={90}
            biogasVolume={72}
            className="h-[340px] sm:h-[420px] lg:h-[470px] w-full shadow-2xl"
          />
        </section>
      </div>

      {/* Footer Slogan */}
      <footer className="mt-8 border-t border-white/10 pt-5 text-center text-xs sm:text-sm font-medium text-slate-300">
        Discover the Energy. Understand the Science. Empower the Future.
      </footer>
    </main>
  );
}
