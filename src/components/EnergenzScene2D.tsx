import type { Scene3DStateProps } from './EnergenzScene3D';

interface EnergenzScene2DProps extends Scene3DStateProps {
  fallbackReason?: '3d-unavailable';
}

export default function EnergenzScene2D({
  preset,
  completedCount = 0,
  boulderCleared = true,
  turbineRpm = 62,
  villageLightLevel,
  riceWaterLevel = 76,
  windTowerHeight = 65,
  windAtOpenHill = true,
  windRotorSpeed = 62,
  schoolLightLevel,
  solarTilt = 25,
  solarShade = 10,
  solarDust = 8,
  batteryCharge = 80,
  tentLightLevel,
  biogasVolume = 70,
  biogasLeaky = false,
  biogasLightLevel,
  weather = 'cerah',
  puskesmasLit = true,
  className = '',
  fallbackReason,
}: EnergenzScene2DProps) {
  const baseGlow = Math.min(1, Math.max(0.15, (completedCount / 6) * 0.85 + 0.15));
  const houseGlow =
    villageLightLevel !== undefined ? Math.max(0.08, villageLightLevel / 100) : baseGlow;
  const schoolGlow =
    schoolLightLevel !== undefined ? Math.max(0.08, schoolLightLevel / 100) : baseGlow;
  const tentGlow = tentLightLevel !== undefined ? Math.max(0.08, tentLightLevel / 100) : 0.85;
  const bioGlow =
    biogasLightLevel !== undefined ? Math.max(0.08, biogasLightLevel / 100) : baseGlow;

  const skyTop =
    weather === 'mendung' ? '#1e293b' : weather === 'kemarau' ? '#451a2b' : '#132057';
  const skyMid =
    weather === 'mendung' ? '#334155' : weather === 'kemarau' ? '#9a3412' : '#312e81';
  const skyBottom =
    weather === 'mendung' ? '#64748b' : weather === 'kemarau' ? '#fb923c' : '#f59e0b';

  const waterSpinDur = turbineRpm > 4 ? Math.max(0.55, 6 - (turbineRpm / 100) * 5.2) : 0;
  const windSpinDur = windRotorSpeed > 4 ? Math.max(0.45, 5.6 - (windRotorSpeed / 100) * 4.9) : 0;

  // Dynamic viewBox zoom per preset for focused educational framing
  const viewBoxByPreset: Record<Scene3DStateProps['preset'], string> = {
    hero: '0 0 640 360',
    map: '0 0 640 360',
    mission1: '0 68 330 270',
    mission2: '160 88 330 250',
    mission3: '320 45 315 275',
    mission4: '315 110 320 245',
    mission5: '0 20 640 340',
    mission6: '0 20 640 340',
    lab: '0 20 640 340',
  };
  const viewBox = viewBoxByPreset[preset] ?? '0 0 640 360';

  const windBaseX = windAtOpenHill ? 515 : 418;
  const windBaseY = windAtOpenHill ? 186 : 212;
  const towerH = 44 + (windTowerHeight / 100) * 56;
  const rotorY = windBaseY - towerH;

  const shadeOffset = (solarShade / 100) * 44;
  const domeHeight = 24 + (biogasVolume / 100) * 28;
  const riceDry = riceWaterLevel < 35;

  const windowColor = (glow: number) =>
    glow > 0.55 ? '#FFD23F' : glow > 0.28 ? '#f59e0b' : '#334155';

  return (
    <div
      id="scene2d"
      data-testid="scene-2d-container"
      className={`relative overflow-hidden rounded-2xl border border-white/15 bg-[#0f1b47] select-none ${className}`}
    >
      <svg
        viewBox={viewBox}
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full block"
        role="img"
        aria-label="Ilustrasi 2D interaktif Desa Energi ENERGENZ"
      >
        <defs>
          <linearGradient id="e2d-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={skyTop} />
            <stop offset="56%" stopColor={skyMid} />
            <stop offset="100%" stopColor={skyBottom} />
          </linearGradient>
          <radialGradient id="e2d-sun" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff7d6" />
            <stop offset="45%" stopColor="#FFD23F" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#fb923c" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="e2d-river" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#0284c7" />
          </linearGradient>
          <linearGradient id="e2d-hill-far" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e3a5f" />
            <stop offset="100%" stopColor="#0f2544" />
          </linearGradient>
          <linearGradient id="e2d-hill-near" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#14532d" />
            <stop offset="100%" stopColor="#0f3d2e" />
          </linearGradient>
        </defs>

        {/* Sky */}
        <rect x="0" y="0" width="640" height="360" fill="url(#e2d-sky)" />

        {/* Sunrise sun */}
        <circle
          cx="188"
          cy="128"
          r={weather === 'mendung' ? 38 : weather === 'kemarau' ? 68 : 54}
          fill="url(#e2d-sun)"
          opacity={weather === 'mendung' ? 0.35 : 0.95}
        />
        <circle
          cx="188"
          cy="128"
          r={weather === 'mendung' ? 14 : 20}
          fill="#fffbeb"
          opacity={weather === 'mendung' ? 0.45 : 0.95}
        />

        {/* Clouds */}
        <g opacity={weather === 'mendung' ? 0.88 : weather === 'kemarau' ? 0.28 : 0.55}>
          <g fill={weather === 'mendung' ? '#94a3b8' : '#fde68a'}>
            <ellipse cx="110" cy="64" rx="34" ry="11" />
            <ellipse cx="132" cy="59" rx="22" ry="9" />
            <ellipse cx="448" cy="70" rx="44" ry="13" />
            <ellipse cx="476" cy="65" rx="28" ry="10" />
            {weather === 'mendung' && <ellipse cx="290" cy="54" rx="58" ry="16" />}
          </g>
        </g>

        {/* Far Rinjani Mountains */}
        <path
          d="M0 215 L88 122 L176 184 L268 106 L372 188 L478 134 L574 176 L640 144 L640 360 L0 360 Z"
          fill="url(#e2d-hill-far)"
        />
        {/* Warm sunrise rim highlights on mountain peaks */}
        <path
          d="M88 122 L114 148 L72 148 Z M268 106 L296 136 L248 136 Z M478 134 L500 156 L462 156 Z"
          fill="#fbbf24"
          opacity={weather === 'mendung' ? 0.12 : 0.28}
        />

        {/* Mid hills & coastal plateau */}
        <path
          d="M0 228 Q145 190 290 222 T640 202 L640 360 L0 360 Z"
          fill="url(#e2d-hill-near)"
        />
        {/* Warm foreground meadow */}
        <path
          d="M0 278 Q210 250 420 272 T640 264 L640 360 L0 360 Z"
          fill="#154d38"
        />

        {/* === MISSION 1 ZONE (Left): River, Boulder, Microhydro Waterwheel & Rice Paddies === */}
        <g id="e2d-mikrohidro">
          {/* River channel */}
          <path
            d="M126 178 C118 214, 152 240, 128 282 C110 314, 92 336, 78 360 L146 360 C162 328, 178 298, 176 266 C174 234, 146 212, 150 178 Z"
            fill="url(#e2d-river)"
          />
          {/* Animated river ripples */}
          <path
            d="M138 190 C134 218, 158 244, 140 282 C126 312, 114 334, 108 354"
            fill="none"
            stroke="#bae6fd"
            strokeWidth="3"
            strokeDasharray="10 12"
            strokeLinecap="round"
            opacity="0.78"
          >
            <animate
              attributeName="stroke-dashoffset"
              from="44"
              to="0"
              dur={boulderCleared ? '1.3s' : '3.8s'}
              repeatCount="indefinite"
            />
          </path>

          {/* Rice paddies beside river */}
          <g transform="translate(18, 266)">
            <rect
              x="0"
              y="0"
              width="78"
              height="24"
              rx="6"
              fill={riceDry ? '#78623d' : '#16a34a'}
              stroke="#0f2f21"
              strokeWidth="2"
            />
            <rect
              x="6"
              y="28"
              width="82"
              height="26"
              rx="6"
              fill={riceDry ? '#8c7248' : '#22c55e'}
              stroke="#0f2f21"
              strokeWidth="2"
            />
            {!riceDry && (
              <>
                <line x1="12" y1="12" x2="66" y2="12" stroke="#38bdf8" strokeWidth="2.5" opacity="0.6" />
                <line x1="18" y1="41" x2="74" y2="41" stroke="#38bdf8" strokeWidth="2.5" opacity="0.6" />
              </>
            )}
          </g>

          {/* Boulder blocking river if not cleared */}
          <g
            transform={`translate(${boulderCleared ? 78 : 138}, 220)`}
            style={{ transition: 'transform 0.6s ease' }}
          >
            <path
              d="M-16 8 L-12 -10 L4 -14 L18 -4 L14 12 L-8 14 Z"
              fill="#64748b"
              stroke="#334155"
              strokeWidth="2"
            />
            <path d="M-8 -8 L4 -11 L10 -3" fill="none" stroke="#94a3b8" strokeWidth="2" />
          </g>

          {/* Microhydro powerhouse & spinning waterwheel */}
          <g transform="translate(164, 246)">
            <rect x="6" y="-12" width="38" height="30" rx="4" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.5" />
            <polygon points="2,-12 25,-28 48,-12" fill="#b45309" />
            <rect
              x="19"
              y="-3"
              width="12"
              height="12"
              rx="2"
              fill={windowColor(houseGlow)}
            />
            {/* Waterwheel */}
            <g transform="translate(0, 6)">
              <circle cx="0" cy="0" r="18" fill="none" stroke="#fbbf24" strokeWidth="3.5" />
              <g>
                {waterSpinDur > 0 && (
                  <animateTransform
                    attributeName="transform"
                    type="rotate"
                    from="0 0 0"
                    to="360 0 0"
                    dur={`${waterSpinDur.toFixed(2)}s`}
                    repeatCount="indefinite"
                  />
                )}
                <line x1="-18" y1="0" x2="18" y2="0" stroke="#f59e0b" strokeWidth="3" />
                <line x1="0" y1="-18" x2="0" y2="18" stroke="#f59e0b" strokeWidth="3" />
                <line x1="-13" y1="-13" x2="13" y2="13" stroke="#fcd34d" strokeWidth="2.5" />
                <line x1="-13" y1="13" x2="13" y2="-13" stroke="#fcd34d" strokeWidth="2.5" />
              </g>
              <circle cx="0" cy="0" r="4.5" fill="#e2e8f0" />
            </g>
          </g>
        </g>

        {/* === MISSION 2 & HERO ZONE (Center): School / Solar Tent, Solar Panel, Battery & Campfire === */}
        <g id="e2d-surya">
          {/* School / Village main hall */}
          <g transform="translate(242, 232)">
            <rect x="0" y="0" width="96" height="54" rx="5" fill="#e2e8f0" stroke="#1e293b" strokeWidth="2" />
            <polygon points="-8,0 48,-28 104,0" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2" />
            {/* Glowing school windows */}
            <rect x="12" y="14" width="18" height="16" rx="2" fill={windowColor(schoolGlow)} stroke="#334155" strokeWidth="1.5" />
            <rect x="40" y="14" width="18" height="16" rx="2" fill={windowColor(schoolGlow)} stroke="#334155" strokeWidth="1.5" />
            <rect x="68" y="14" width="18" height="16" rx="2" fill={windowColor(schoolGlow)} stroke="#334155" strokeWidth="1.5" />
            <rect x="42" y="36" width="14" height="18" rx="1.5" fill="#7c2d12" />

            {/* Rooftop solar array tilted dynamically */}
            <g transform={`translate(48, -16) rotate(${Math.round((solarTilt - 25) * 0.45)})`}>
              <rect x="-32" y="-12" width="64" height="20" rx="3" fill="#1d4ed8" stroke="#e2e8f0" strokeWidth="2" />
              <line x1="-11" y1="-12" x2="-11" y2="8" stroke="#93c5fd" strokeWidth="1" />
              <line x1="11" y1="-12" x2="11" y2="8" stroke="#93c5fd" strokeWidth="1" />
              <line x1="-32" y1="-2" x2="32" y2="-2" stroke="#93c5fd" strokeWidth="1" />
              {/* Dust overlay */}
              {solarDust > 5 && (
                <rect
                  x="-32"
                  y="-12"
                  width="64"
                  height="20"
                  rx="3"
                  fill="#b45309"
                  opacity={Math.min(0.75, (solarDust / 100) * 0.8)}
                />
              )}
            </g>

            {/* Battery storage indicator next to school */}
            <g transform="translate(104, 22)">
              <rect x="0" y="0" width="22" height="32" rx="4" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.5" />
              <rect x="6" y="-4" width="10" height="4" rx="1" fill="#94a3b8" />
              {[0, 1, 2, 3].map((bar) => {
                const lit = batteryCharge >= (bar + 1) * 22;
                return (
                  <rect
                    key={bar}
                    x="4"
                    y={24 - bar * 6.5}
                    width="14"
                    height="4.5"
                    rx="1"
                    fill={lit ? '#2EE6A6' : '#334155'}
                  />
                );
              })}
            </g>
          </g>

          {/* Shade tree that moves closer when solarShade increases */}
          <g
            transform={`translate(${394 - shadeOffset}, 236)`}
            style={{ transition: 'transform 0.45s ease' }}
          >
            <rect x="-5" y="12" width="10" height="34" rx="2" fill="#78350f" />
            <circle cx="0" cy="-2" r="22" fill="#15803d" />
            <circle cx="-12" cy="8" r="15" fill="#166534" />
            <circle cx="12" cy="6" r="16" fill="#16a34a" />
          </g>

          {/* Explorer solar tent & warm campfire in foreground */}
          <g transform="translate(220, 304)">
            <polygon points="-28,28 0,-12 28,28" fill="#f97316" stroke="#7c2d12" strokeWidth="2" />
            <polygon points="-8,28 0,4 8,28" fill={windowColor(tentGlow)} />
            {/* Mini solar pad on tent */}
            <polygon points="2,-6 18,12 10,16 -4,-2" fill="#1d4ed8" stroke="#93c5fd" strokeWidth="1" />
            {/* Campfire */}
            <g transform="translate(46, 22)">
              <line x1="-10" y1="6" x2="10" y2="2" stroke="#78350f" strokeWidth="3.5" strokeLinecap="round" />
              <line x1="-8" y1="2" x2="10" y2="7" stroke="#92400e" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M0 3 C-8 -2, -5 -12, 0 -18 C5 -12, 8 -2, 0 3 Z" fill="#f97316">
                <animate
                  attributeName="d"
                  values="M0 3 C-8 -2, -5 -12, 0 -18 C5 -12, 8 -2, 0 3 Z;M0 3 C-7 -4, -3 -15, 1 -20 C7 -12, 8 -3, 0 3 Z;M0 3 C-8 -2, -5 -12, 0 -18 C5 -12, 8 -2, 0 3 Z"
                  dur="1.1s"
                  repeatCount="indefinite"
                />
              </path>
              <path d="M0 3 C-4 -1, -3 -8, 0 -11 C3 -8, 4 -1, 0 3 Z" fill="#FFD23F" />
            </g>
          </g>
        </g>

        {/* === MISSION 3 ZONE (Right Hill): Coastal Wind Turbine === */}
        <g id="e2d-angin">
          <g
            transform={`translate(${windBaseX}, ${windBaseY})`}
            style={{ transition: 'transform 0.55s ease' }}
          >
            {/* Tower mast */}
            <polygon
              points={`-6,0 6,0 2.8,${-towerH} -2.8,${-towerH}`}
              fill="#f1f5f9"
              stroke="#64748b"
              strokeWidth="1.5"
            />
            {/* Rotor head & spinning blades */}
            <g transform={`translate(0, ${-towerH})`}>
              <g>
                {windSpinDur > 0 && (
                  <animateTransform
                    attributeName="transform"
                    type="rotate"
                    from="0 0 0"
                    to="360 0 0"
                    dur={`${windSpinDur.toFixed(2)}s`}
                    repeatCount="indefinite"
                  />
                )}
                <path d="M0 0 L-4 -42 L2 -44 L4 0 Z" fill="#ffffff" stroke="#94a3b8" strokeWidth="1" />
                <path
                  d="M0 0 L-4 -42 L2 -44 L4 0 Z"
                  fill="#ffffff"
                  stroke="#94a3b8"
                  strokeWidth="1"
                  transform="rotate(120)"
                />
                <path
                  d="M0 0 L-4 -42 L2 -44 L4 0 Z"
                  fill="#ffffff"
                  stroke="#94a3b8"
                  strokeWidth="1"
                  transform="rotate(240)"
                />
              </g>
              <circle cx="0" cy="0" r="5" fill="#2EE6A6" stroke="#0C1433" strokeWidth="1.5" />
            </g>
          </g>
          {/* Subtle wind streaks */}
          <g stroke="#bae6fd" strokeWidth="1.8" strokeLinecap="round" opacity="0.55">
            <line x1={windBaseX - 65} y1={rotorY - 12} x2={windBaseX - 24} y2={rotorY - 12} />
            <line x1={windBaseX - 52} y1={rotorY + 14} x2={windBaseX - 18} y2={rotorY + 14} />
          </g>
        </g>

        {/* === MISSION 4 ZONE (Bottom Right): Biogas Digester Dome, Farm & Puskesmas === */}
        <g id="e2d-biomassa">
          {/* Puskesmas Clinic */}
          <g transform="translate(412, 272)">
            <rect x="0" y="0" width="58" height="38" rx="4" fill="#f8fafc" stroke="#1e293b" strokeWidth="1.8" />
            <polygon points="-5,0 29,-16 63,0" fill="#0d9488" />
            {/* Medical cross */}
            <rect x="26" y="-11" width="6" height="2" fill="#ffffff" />
            <rect x="28" y="-13" width="2" height="6" fill="#ffffff" />
            <rect
              x="8"
              y="10"
              width="14"
              height="12"
              rx="2"
              fill={puskesmasLit ? '#FFD23F' : '#334155'}
            />
            <rect
              x="36"
              y="10"
              width="14"
              height="12"
              rx="2"
              fill={puskesmasLit ? '#FFD23F' : '#334155'}
            />
          </g>

          {/* Biogas digester dome */}
          <g transform="translate(534, 304)">
            <ellipse cx="0" cy="4" rx="42" ry="12" fill="#0f2f21" opacity="0.6" />
            {/* Expanding dome */}
            <path
              d={`M-34 4 C-34 ${-domeHeight}, 34 ${-domeHeight}, 34 4 Z`}
              fill="#0d9488"
              stroke="#2EE6A6"
              strokeWidth="2"
            />
            <rect x="-36" y="0" width="72" height="12" rx="4" fill="#334155" stroke="#94a3b8" strokeWidth="1.5" />
            {/* Gas pipe to stove/lamp */}
            <path d="M34 -6 L56 -6 L56 8" fill="none" stroke="#2EE6A6" strokeWidth="3" />
            {/* Blue biogas flame */}
            <path
              d="M56 6 C50 1, 52 -8, 56 -13 C60 -8, 62 1, 56 6 Z"
              fill="#38bdf8"
              opacity={bioGlow}
            />
            {/* Leak puff warning if biogasLeaky */}
            {biogasLeaky && (
              <g opacity="0.85">
                <circle cx="-12" cy={-domeHeight - 6} r="7" fill="#fb7185" />
                <circle cx="0" cy={-domeHeight - 16} r="9" fill="#fda4af" />
                <circle cx="10" cy={-domeHeight - 8} r="6" fill="#fb7185" />
              </g>
            )}
          </g>
        </g>

        {/* Village power lines connecting zones */}
        <path
          d="M202 252 Q224 242 242 248 M344 252 Q384 242 412 280 M515 186 Q470 232 468 274"
          fill="none"
          stroke="#FFD23F"
          strokeWidth="1.8"
          strokeDasharray="6 6"
          opacity={0.45 + houseGlow * 0.5}
        />
      </svg>

      {/* Subtle bottom-right badge */}
      <div className="pointer-events-none absolute bottom-2.5 right-2.5 rounded-lg border border-white/15 bg-[#0C1433]/85 px-2.5 py-1 text-[11px] font-semibold text-[#2EE6A6]">
        {fallbackReason === '3d-unavailable'
          ? 'Ilustrasi 2D Ringan (Otomatis)'
          : 'Mode Ringan 2D Aktif'}
      </div>
    </div>
  );
}
