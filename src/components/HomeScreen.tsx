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
    <main className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col justify-between overflow-hidden px-4 py-4 sm:px-6 lg:py-6">
      {/* Subtle drifting ambient energy glows scoped inside <main> */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-0 overflow-hidden"
      >
        <div className="home-ambient-a home-orb-gold absolute -left-24 top-6 h-72 w-72 rounded-full opacity-28" />
        <div className="home-ambient-b home-orb-mint absolute right-[12%] -bottom-16 h-80 w-80 rounded-full opacity-26" />
        <div className="home-ambient-a home-orb-sky absolute right-[36%] top-2 h-56 w-56 rounded-full opacity-22" />
      </div>

      <div className="relative z-10 my-auto grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-9">
        {/* Left Hero Column — matches original #home .hero */}
        <section className="flex flex-col justify-center lg:col-span-5">
          <h1 className="home-enter font-display text-5xl sm:text-6xl lg:text-[64px] leading-none tracking-wide text-balance">
            <span className="text-[#FFD23F]">ENERGEN</span>
            <span className="home-z-float inline-block text-[#2EE6A6]">Z</span>
          </h1>

          <p className="home-enter home-enter-d1 mt-2.5 text-base sm:text-lg font-semibold text-white">
            Renewable Energy Exploration &amp; System Challenge
          </p>

          <p className="home-enter home-enter-d2 mt-2 max-w-md text-sm sm:text-[15px] italic leading-relaxed text-slate-300">
            &ldquo;Energy is everywhere. But how do we turn it into a better future?&rdquo;
          </p>

          {/* Original 4-button vertical menu stack (.menu) */}
          <div className="mt-6 flex flex-col gap-2.5 sm:max-w-[320px]">
            <div className="home-enter home-enter-d3">
              <button
                type="button"
                id="bStart"
                data-start="true"
                onClick={onStartExpedition}
                className="group home-cta-sheen btn-primary-yellow font-display inline-flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-2xl px-6 py-2.5 text-xl tracking-wide cursor-pointer"
              >
                <Compass
                  className="h-5 w-5 transition-transform duration-300 ease-out group-hover:rotate-45"
                  aria-hidden="true"
                />
                <span>{hasStarted ? 'Lanjutkan Ekspedisi' : 'Mulai Ekspedisi'}</span>
              </button>
            </div>

            <div className="home-enter home-enter-d4">
              <button
                type="button"
                id="bHow"
                onClick={onOpenHowToPlay}
                className="group btn-secondary-white font-display inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl px-5 py-2 text-lg cursor-pointer"
              >
                <HelpCircle
                  className="h-4 w-4 text-[#0C1433] transition-transform duration-200 ease-out group-hover:scale-115 group-hover:-rotate-12"
                  aria-hidden="true"
                />
                <span>Cara Main</span>
              </button>
            </div>

            <div className="home-enter home-enter-d5">
              <button
                type="button"
                id="bGoal"
                onClick={onOpenObjectives}
                className="group btn-secondary-white font-display inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl px-5 py-2 text-lg cursor-pointer"
              >
                <Target
                  className="h-4 w-4 text-[#0C1433] transition-transform duration-200 ease-out group-hover:scale-115 group-hover:rotate-12"
                  aria-hidden="true"
                />
                <span>Tujuan Belajar</span>
              </button>
            </div>

            <div className="home-enter home-enter-d6">
              <button
                type="button"
                id="bLab"
                onClick={onOpenLab}
                disabled={!labUnlocked}
                aria-disabled={!labUnlocked}
                className={`group font-display inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl px-5 py-2 text-lg ${
                  labUnlocked ? 'home-cta-sheen btn-mint cursor-pointer' : 'btn-locked'
                }`}
              >
                {labUnlocked ? (
                  <FlaskConical
                    className="h-5 w-5 transition-transform duration-200 ease-out group-hover:scale-115 group-hover:-rotate-12"
                    aria-hidden="true"
                  />
                ) : (
                  <Lock className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{labUnlocked ? 'ENERGENZ LAB' : 'ENERGENZ LAB (terkunci)'}</span>
              </button>
            </div>
          </div>
        </section>

        {/* Right Interactive 3D Sunrise Mountain Valley Showcase (.heroart) */}
        <section
          id="heroArt"
          aria-label="Ilustrasi 3D Desa Energi Terbarukan"
          className="home-frame-enter flex flex-col lg:col-span-7"
        >
          <div className="home-showcase-float">
            <EnergenzScene3D
              preset="hero"
              completedCount={Math.max(1, completedCount)}
              boulderCleared={true}
              turbineRpm={65}
              windRotorSpeed={60}
              tentLightLevel={90}
              biogasVolume={72}
              className="h-[320px] sm:h-[380px] lg:h-[430px] w-full shadow-2xl"
            />
          </div>
        </section>
      </div>

      {/* Footer Slogan with subtle gliding energy highlight */}
      <footer className="home-enter home-enter-d7 relative z-10 mt-4 pt-3 text-center text-xs sm:text-sm font-medium text-slate-300">
        <div
          aria-hidden="true"
          className="relative mb-3 h-px w-full overflow-hidden bg-white/12"
        >
          <div className="home-footer-glide h-full w-1/3 bg-gradient-to-r from-transparent via-[#2EE6A6]/70 to-transparent" />
        </div>
        Discover the Energy. Understand the Science. Empower the Future.
      </footer>
    </main>
  );
}
