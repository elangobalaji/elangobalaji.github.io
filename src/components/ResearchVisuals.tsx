import React, { useEffect, useRef, useState } from 'react';

interface ResearchVisualProps {
  projectId: string;
  isDark: boolean;
}

/* 1. Operando TXM & Li2S Cathode Evolution — Interactive SoC Microscopy Scrubber */
const OperandoTxmVisual: React.FC<{ isDark: boolean }> = ({ isDark }) => {
  const [soc, setSoc] = useState<number>(35);
  const t = soc / 100; // 0 = Li2S pristine, 1 = charged S8

  const particles = [
    { cx: 88, cy: 52, r0: 14, r1: 4.5, driftX: -6, driftY: -3 },
    { cx: 122, cy: 40, r0: 11, r1: 3.5, driftX: 5, driftY: -4 },
    { cx: 116, cy: 70, r0: 16, r1: 5.5, driftX: 4, driftY: 5 },
    { cx: 74, cy: 74, r0: 9.5, r1: 3, driftX: -5, driftY: 4 },
    { cx: 146, cy: 58, r0: 12.5, r1: 4, driftX: 7, driftY: 1 },
  ];

  // Sulfur domains nucleating at higher SoC
  const sulfurNuclei = [
    { cx: 98, cy: 42, maxR: 7.5 },
    { cx: 132, cy: 62, maxR: 8.5 },
    { cx: 82, cy: 62, maxR: 6.5 },
    { cx: 112, cy: 82, maxR: 6 },
  ];

  const voltage = (1.85 + t * 1.45).toFixed(2);
  const phaseLabel =
    soc < 30 ? 'Solid Li₂S Activation' : soc < 72 ? 'Polysulfide Dissolution' : 'α-S₈ Nucleation';

  const accent = isDark ? '#fb923c' : '#C2410C';
  const inkStroke = isDark ? '#94a3b8' : '#334155';

  return (
    <div
      className={`rounded-md border p-3 mb-4 ${
        isDark ? 'bg-slate-950/70 border-slate-800' : 'bg-paper/80 border-rule'
      }`}
    >
      <div className="flex items-center justify-between text-[10px] font-mono text-muted dark:text-slate-400 mb-1.5">
        <span>TXM · TPS-32A</span>
        <span className="text-terracotta dark:text-orange-400 font-semibold">
          {voltage} V · {phaseLabel}
        </span>
      </div>

      <svg
        viewBox="0 0 220 108"
        className="w-full h-28 block select-none"
        role="img"
        aria-label="Interactive operando TXM visualization of Li2S dissolution and sulfur nucleation"
      >
        <defs>
          <radialGradient id="txm-beam" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={accent} stopOpacity={isDark ? '0.16' : '0.11'} />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </radialGradient>
          <clipPath id="txm-aperture">
            <circle cx="110" cy="54" r="46" />
          </clipPath>
        </defs>

        {/* Synchrotron X-ray beamline reticle */}
        <line
          x1="12"
          y1="54"
          x2="58"
          y2="54"
          stroke={accent}
          strokeWidth="1.2"
          strokeDasharray="3 2"
          strokeOpacity="0.6"
        />
        <polygon points="59,54 53,51 53,57" fill={accent} fillOpacity="0.75" />
        <text
          x="14"
          y="48"
          fontSize="7"
          fill={isDark ? '#94a3b8' : '#64748b'}
          fontFamily="JetBrains Mono, monospace"
        >
          X-ray
        </text>

        {/* TXM Circular Field of View */}
        <circle
          cx="110"
          cy="54"
          r="46"
          fill={isDark ? '#0f172a' : '#ffffff'}
          stroke={isDark ? '#334155' : '#cbd5e1'}
          strokeWidth="1.25"
        />
        <circle cx="110" cy="54" r="45" fill="url(#txm-beam)" />

        <g clipPath="url(#txm-aperture)">
          {/* Subtle grid */}
          <line x1="64" y1="54" x2="156" y2="54" stroke={inkStroke} strokeOpacity="0.14" strokeWidth="0.75" />
          <line x1="110" y1="8" x2="110" y2="100" stroke={inkStroke} strokeOpacity="0.14" strokeWidth="0.75" />

          {/* Polysulfide diffusion halo peaks around mid-SoC */}
          <circle
            cx="110"
            cy="56"
            r={16 + Math.sin(t * Math.PI) * 24}
            fill={accent}
            fillOpacity={(Math.sin(t * Math.PI) * 0.24).toFixed(3)}
          />

          {/* Dissolving Li2S particles */}
          {particles.map((p, i) => {
            const r = p.r0 + (p.r1 - p.r0) * t;
            const cx = p.cx + p.driftX * t;
            const cy = p.cy + p.driftY * t;
            return (
              <g key={i}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={r + 2.5}
                  fill={inkStroke}
                  fillOpacity={(0.12 * (1 - t * 0.5)).toFixed(3)}
                />
                <circle
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill={isDark ? '#64748b' : '#334155'}
                  fillOpacity={(0.75 - t * 0.48).toFixed(3)}
                  stroke={isDark ? '#cbd5e1' : '#0f172a'}
                  strokeWidth="0.75"
                  strokeOpacity={(0.7 - t * 0.45).toFixed(3)}
                />
              </g>
            );
          })}

          {/* Emerging S8 crystalline domains at high SoC */}
          {sulfurNuclei.map((s, i) => {
            const growth = Math.max(0, (t - 0.32) / 0.68);
            const r = s.maxR * growth;
            if (r < 0.4) return null;
            return (
              <circle
                key={`s-${i}`}
                cx={s.cx}
                cy={s.cy}
                r={r}
                fill={accent}
                fillOpacity={(0.25 + growth * 0.55).toFixed(3)}
                stroke={accent}
                strokeWidth="1"
              />
            );
          })}
        </g>

        {/* Scale bar */}
        <line x1="168" y1="94" x2="204" y2="94" stroke={inkStroke} strokeWidth="1.25" />
        <text
          x="186"
          y="89"
          textAnchor="middle"
          fontSize="7"
          fill={isDark ? '#94a3b8' : '#64748b'}
          fontFamily="JetBrains Mono, monospace"
        >
          500 nm
        </text>
      </svg>

      <div className="mt-1.5 flex items-center gap-2.5">
        <span className="text-[10px] font-mono text-muted dark:text-slate-400 shrink-0">
          SoC {soc}%
        </span>
        <input
          type="range"
          min={0}
          max={100}
          value={soc}
          onChange={(e) => setSoc(Number(e.target.value))}
          aria-label="Adjust state of charge for operando TXM view"
          className="flex-1 h-1.5 rounded-lg accent-terracotta dark:accent-orange-400 cursor-pointer"
        />
      </div>
    </div>
  );
};

/* 2. Electrocatalytic Dynamics — Activation Barrier & Electric Field Toggle */
const ElectrocatalysisVisual: React.FC<{ isDark: boolean }> = ({ isDark }) => {
  const [catalyzed, setCatalyzed] = useState<boolean>(true);

  const accent = isDark ? '#fb923c' : '#C2410C';
  const mutedLine = isDark ? 'rgba(148,163,184,0.38)' : 'rgba(15,23,42,0.22)';
  const labelColor = isDark ? '#94a3b8' : '#64748b';

  const highBarrierPath = 'M 20,86 C 62,86 78,18 112,18 C 146,18 162,74 202,74';
  const lowBarrierPath = 'M 20,86 C 62,86 80,48 112,48 C 144,48 162,74 202,74';

  return (
    <div
      className={`rounded-md border p-3 mb-4 ${
        isDark ? 'bg-slate-950/70 border-slate-800' : 'bg-paper/80 border-rule'
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <span className="text-[10px] font-mono text-muted dark:text-slate-400">
          Operando XAS · Activation Barrier
        </span>
        <button
          type="button"
          onClick={() => setCatalyzed((v) => !v)}
          className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold border transition-colors ${
            catalyzed
              ? isDark
                ? 'bg-orange-500/15 border-orange-400/70 text-orange-300'
                : 'bg-orange-50 border-terracotta/60 text-terracotta'
              : isDark
              ? 'bg-slate-800 border-slate-700 text-slate-300'
              : 'bg-white border-rule text-ink-soft'
          }`}
        >
          {catalyzed ? 'Catalyst + E-Field: ON' : 'Uncatalyzed Baseline'}
        </button>
      </div>

      <svg
        viewBox="0 0 220 108"
        className="w-full h-28 block select-none"
        role="img"
        aria-label="Interactive electrocatalytic activation barrier diagram for Li2S redox"
      >
        {/* Subtle horizontal energy reference */}
        <line x1="16" y1="86" x2="206" y2="86" stroke={mutedLine} strokeWidth="0.75" />

        {/* Baseline high-barrier curve */}
        <path
          d={highBarrierPath}
          fill="none"
          stroke={catalyzed ? mutedLine : accent}
          strokeWidth={catalyzed ? '1.25' : '2.2'}
          strokeDasharray={catalyzed ? '4 3' : undefined}
        />

        {/* Catalyzed lower-barrier curve */}
        <path
          d={lowBarrierPath}
          fill="none"
          stroke={catalyzed ? accent : mutedLine}
          strokeWidth={catalyzed ? '2.2' : '1.15'}
          strokeDasharray={catalyzed ? undefined : '3 3'}
        />

        {/* Delta Ea vertical arrow */}
        <line
          x1="112"
          y1="21"
          x2="112"
          y2="45"
          stroke={catalyzed ? accent : labelColor}
          strokeWidth="1.2"
          strokeDasharray="2 1.5"
        />
        <text
          x="120"
          y="36"
          fontSize="7.5"
          fontFamily="JetBrains Mono, monospace"
          fill={catalyzed ? accent : labelColor}
          fontWeight="600"
        >
          {catalyzed ? '−ΔEₐ Reduced' : 'High Eₐ'}
        </text>

        {/* Active transition state node */}
        <circle
          cx="112"
          cy={catalyzed ? 48 : 18}
          r="6.5"
          fill={accent}
          fillOpacity="0.22"
          className="transition-all duration-300"
        />
        <circle
          cx="112"
          cy={catalyzed ? 48 : 18}
          r="3.2"
          fill={accent}
          className="transition-all duration-300"
        />

        {/* Species labels */}
        <text x="20" y="99" fontSize="7.5" fill={labelColor} fontFamily="JetBrains Mono, monospace">
          Li₂S
        </text>
        <text
          x="112"
          y="99"
          textAnchor="middle"
          fontSize="7.5"
          fill={catalyzed ? accent : labelColor}
          fontFamily="JetBrains Mono, monospace"
        >
          {catalyzed ? 'Mⁿ⁺···Li₂Sₓ (Field-Modulated)' : 'Polysulfide Barrier'}
        </text>
        <text
          x="202"
          y="99"
          textAnchor="end"
          fontSize="7.5"
          fill={labelColor}
          fontFamily="JetBrains Mono, monospace"
        >
          S₈ + 2Li⁺
        </text>
      </svg>

      <div className="mt-1.5 flex items-center justify-between text-[10px] font-mono text-muted dark:text-slate-400">
        <span>Overpotential: {catalyzed ? '0.18 V' : '0.84 V'}</span>
        <span>Valence Shift: {catalyzed ? 'Active (TLS-16A)' : 'Static'}</span>
      </div>
    </div>
  );
};

/* 3. ML for Battery Safety — Interactive EIS Nyquist & SOH Early-Warning Predictor */
const MlSafetyVisual: React.FC<{ isDark: boolean }> = ({ isDark }) => {
  const [cycles, setCycles] = useState<number>(120);
  const wear = (cycles - 10) / 390; // 0 .. 1

  const soh = Math.max(68, Math.round(99 - wear * 28 - wear * wear * 4));
  const rct = (14 + wear * 42 + wear * wear * 18).toFixed(1);
  const riskLabel =
    wear < 0.45 ? 'Nominal Health' : wear < 0.78 ? 'Elevated Rct' : 'Thermal Risk Alert';
  const riskColor =
    wear < 0.45
      ? isDark
        ? '#34d399'
        : '#059669'
      : wear < 0.78
      ? isDark
        ? '#fb923c'
        : '#C2410C'
      : isDark
      ? '#f87171'
      : '#dc2626';

  // Build Nyquist semicircle + 45° Warburg diffusion tail
  const startX = 28 + wear * 10;
  const baseY = 86;
  const semiR = 18 + wear * 32;
  let nyquistPath = '';
  for (let i = 0; i <= 28; i++) {
    const theta = Math.PI - (i / 28) * Math.PI;
    const x = startX + semiR + Math.cos(theta) * semiR;
    const y = baseY - Math.sin(theta) * (semiR * 0.88);
    nyquistPath += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
  }
  const tailStartX = startX + semiR * 2;
  const tailEndX = Math.min(206, tailStartX + 34);
  const tailEndY = Math.max(18, baseY - (tailEndX - tailStartX) * 0.85);
  nyquistPath += ` L${tailEndX.toFixed(1)},${tailEndY.toFixed(1)}`;

  const axisStroke = isDark ? '#475569' : '#cbd5e1';
  const labelColor = isDark ? '#94a3b8' : '#64748b';

  return (
    <div
      className={`rounded-md border p-3 mb-4 ${
        isDark ? 'bg-slate-950/70 border-slate-800' : 'bg-paper/80 border-rule'
      }`}
    >
      <div className="flex items-center justify-between text-[10px] font-mono mb-1.5">
        <span className="text-muted dark:text-slate-400">EIS + ML SOH Predictor</span>
        <span
          className={`font-semibold ${
            wear < 0.45
              ? 'text-emerald-600 dark:text-emerald-400'
              : wear < 0.78
              ? 'text-terracotta dark:text-orange-400'
              : 'text-red-600 dark:text-red-400'
          }`}
        >
          SOH {soh}% · {riskLabel}
        </span>
      </div>

      <svg
        viewBox="0 0 220 108"
        className="w-full h-28 block select-none"
        role="img"
        aria-label="Interactive Nyquist impedance spectrum showing impedance growth with cycle aging"
      >
        {/* Reference fresh-cell semicircle */}
        <path
          d="M 28,86 A 18,16 0 0,1 64,86 L 94,60"
          fill="none"
          stroke={isDark ? 'rgba(148,163,184,0.28)' : 'rgba(15,23,42,0.16)'}
          strokeDasharray="3 2"
          strokeWidth="1.1"
        />

        {/* Axes */}
        <line x1="20" y1="86" x2="208" y2="86" stroke={axisStroke} strokeWidth="1" />
        <line x1="20" y1="14" x2="20" y2="86" stroke={axisStroke} strokeWidth="1" />

        {/* Live aged Nyquist curve */}
        <path
          d={nyquistPath}
          fill="none"
          stroke={riskColor}
          strokeWidth="2.1"
          strokeLinecap="round"
        />

        {/* Rct apex marker */}
        <circle cx={startX + semiR} cy={baseY - semiR * 0.88} r="3.4" fill={riskColor} />
        <text
          x={Math.min(165, startX + semiR + 6)}
          y={Math.max(20, baseY - semiR * 0.88 - 3)}
          fontSize="7.5"
          fill={riskColor}
          fontFamily="JetBrains Mono, monospace"
          fontWeight="600"
        >
          Rct {rct} Ω
        </text>

        <text x="115" y="100" textAnchor="middle" fontSize="7.5" fill={labelColor} fontFamily="JetBrains Mono, monospace">
          Z&apos; (Real Impedance, Ω)
        </text>
        <text
          x="10"
          y="50"
          textAnchor="middle"
          fontSize="7.5"
          fill={labelColor}
          fontFamily="JetBrains Mono, monospace"
          transform="rotate(-90 10 50)"
        >
          −Z&quot;
        </text>
      </svg>

      <div className="mt-1.5 flex items-center gap-2.5">
        <span className="text-[10px] font-mono text-muted dark:text-slate-400 shrink-0">
          Cycle {cycles}
        </span>
        <input
          type="range"
          min={10}
          max={400}
          step={5}
          value={cycles}
          onChange={(e) => setCycles(Number(e.target.value))}
          aria-label="Simulate battery cycle aging for EIS and ML safety prediction"
          className="flex-1 h-1.5 rounded-lg accent-terracotta dark:accent-orange-400 cursor-pointer"
        />
      </div>
    </div>
  );
};

/* 4. Anode-Free Lithium — Baseline Dendrites vs. Anion-Trapping Gel Polymer */
const AnodeFreeVisual: React.FC<{ isDark: boolean }> = ({ isDark }) => {
  const [engineered, setEngineered] = useState<boolean>(true);
  const accent = isDark ? '#fb923c' : '#C2410C';
  const safeGreen = isDark ? '#34d399' : '#059669';
  const labelColor = isDark ? '#94a3b8' : '#64748b';

  return (
    <div
      className={`rounded-md border p-3 mb-4 ${
        isDark ? 'bg-slate-950/70 border-slate-800' : 'bg-paper/80 border-rule'
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <span className="text-[10px] font-mono text-muted dark:text-slate-400">
          Anode-Free Cu | Interface
        </span>
        <button
          type="button"
          onClick={() => setEngineered((v) => !v)}
          className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold border transition-colors ${
            engineered
              ? isDark
                ? 'bg-emerald-500/15 border-emerald-400/70 text-emerald-300'
                : 'bg-emerald-50 border-emerald-600/50 text-emerald-700'
              : isDark
              ? 'bg-orange-500/15 border-orange-400/70 text-orange-300'
              : 'bg-orange-50 border-terracotta/60 text-terracotta'
          }`}
        >
          {engineered ? 'Gel Polymer Interphase' : 'Unmodified Liquid'}
        </button>
      </div>

      <svg
        viewBox="0 0 220 108"
        className="w-full h-28 block select-none"
        role="img"
        aria-label="Interactive comparison of anode-free lithium plating morphology"
      >
        {/* Electrolyte region */}
        <rect
          x="14"
          y="10"
          width="192"
          height="74"
          rx="4"
          fill={isDark ? 'rgba(30,41,59,0.55)' : 'rgba(241,245,249,0.75)'}
          stroke={isDark ? '#334155' : '#e2e8f0'}
          strokeWidth="1"
        />

        {/* Copper current collector base */}
        <rect x="14" y="84" width="192" height="14" rx="2" fill={isDark ? '#9a3412' : '#c2410c'} fillOpacity="0.85" />
        <text
          x="110"
          y="94"
          textAnchor="middle"
          fontSize="7.5"
          fill="#ffffff"
          fontFamily="JetBrains Mono, monospace"
          fontWeight="600"
        >
          Cu Current Collector (Zero-Excess Li)
        </text>

        {engineered ? (
          <>
            {/* Uniform dense Li plating layer */}
            <rect
              x="16"
              y="62"
              width="188"
              height="22"
              fill={safeGreen}
              fillOpacity={isDark ? '0.32' : '0.26'}
              stroke={safeGreen}
              strokeWidth="1.2"
            />
            {/* Anion-trapping gel network */}
            {[36, 72, 110, 148, 184].map((x, idx) => (
              <g key={x}>
                <circle cx={x} cy={26 + (idx % 2) * 8} r="4.2" fill={safeGreen} fillOpacity="0.22" stroke={safeGreen} strokeWidth="0.9" />
                <line x1={x} y1={35 + (idx % 2) * 6} x2={x} y2="57" stroke={safeGreen} strokeWidth="1.1" strokeDasharray="2 2" />
                <polygon points={`${x},59 ${x - 2.5},54 ${x + 2.5},54`} fill={safeGreen} />
              </g>
            ))}
            <text x="110" y="76" textAnchor="middle" fontSize="7.5" fill={isDark ? '#a7f3d0' : '#065f46'} fontFamily="JetBrains Mono, monospace" fontWeight="600">
              Dense Planar Li Plating (Dendrite-Free)
            </text>
          </>
        ) : (
          <>
            {/* Irregular mossy Li dendrites + dead Li islands */}
            <path
              d="M 16,84 L 16,74 L 34,70 L 42,46 L 49,68 L 72,72 L 88,30 L 96,54 L 106,38 L 114,72 L 138,68 L 154,26 L 162,56 L 178,66 L 204,74 L 204,84 Z"
              fill={accent}
              fillOpacity={isDark ? '0.35' : '0.28'}
              stroke={accent}
              strokeWidth="1.35"
              strokeLinejoin="round"
            />
            {/* Isolated dead Li chunks */}
            <circle cx="64" cy="40" r="4" fill={isDark ? '#64748b' : '#475569'} fillOpacity="0.7" />
            <circle cx="132" cy="34" r="5" fill={isDark ? '#64748b' : '#475569'} fillOpacity="0.7" />
            <text x="110" y="22" textAnchor="middle" fontSize="7.5" fill={accent} fontFamily="JetBrains Mono, monospace" fontWeight="600">
              Mossy Dendrites &amp; Dead Li Isolation
            </text>
          </>
        )}
      </svg>

      <div className="mt-1.5 flex items-center justify-between text-[10px] font-mono text-muted dark:text-slate-400">
        <span>Coulombic Eff.: {engineered ? '99.4%' : '92.1%'}</span>
        <span className="truncate">{engineered ? 'Uniform Li⁺ Flux' : 'SEI Fracture'}</span>
      </div>
    </div>
  );
};

/* 5. Scientific 3D Illustration — Interactive Pointer-Rotatable 3D Crystal Lattice */
const Lattice3DVisual: React.FC<{ isDark: boolean }> = ({ isDark }) => {
  const [shaded, setShaded] = useState<boolean>(true);
  const [angles, setAngles] = useState<{ rx: number; ry: number }>({ rx: 0.42, ry: 0.55 });
  const hoveredRef = useRef<boolean>(false);

  // Subtle idle rotation when pointer is not steering
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!hoveredRef.current) {
        setAngles((prev) => ({ rx: prev.rx, ry: prev.ry + dt * 0.45 }));
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  // Unit cell vertices (-1..1) + face-centered sulfur atoms + inner Li tetrahedral sites
  const corners: [number, number, number][] = [
    [-1, -1, -1],
    [1, -1, -1],
    [1, 1, -1],
    [-1, 1, -1],
    [-1, -1, 1],
    [1, -1, 1],
    [1, 1, 1],
    [-1, 1, 1],
  ];
  const edges: [number, number][] = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7],
  ];
  const liSites: [number, number, number][] = [
    [-0.5, -0.5, -0.5],
    [0.5, 0.5, -0.5],
    [-0.5, 0.5, 0.5],
    [0.5, -0.5, 0.5],
  ];

  const project = ([x, y, z]: [number, number, number]) => {
    const cosY = Math.cos(angles.ry);
    const sinY = Math.sin(angles.ry);
    const x1 = x * cosY - z * sinY;
    const z1 = x * sinY + z * cosY;

    const cosX = Math.cos(angles.rx);
    const sinX = Math.sin(angles.rx);
    const y2 = y * cosX - z1 * sinX;
    const z2 = y * sinX + z1 * cosX;

    const scale = 30 * (3.6 / (4.4 - z2));
    return { x: 110 + x1 * scale, y: 54 + y2 * scale, z: z2 };
  };

  const projCorners = corners.map(project);
  const allNodes = [
    ...projCorners.map((p, idx) => ({ ...p, kind: 'S' as const, id: `s-${idx}` })),
    ...liSites.map((pt, idx) => ({ ...project(pt), kind: 'Li' as const, id: `li-${idx}` })),
  ].sort((a, b) => a.z - b.z);

  const accent = isDark ? '#fb923c' : '#C2410C';
  const slateNode = isDark ? '#94a3b8' : '#334155';

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    hoveredRef.current = true;
    setAngles({ rx: 0.4 + ny * 1.4, ry: nx * 3.2 });
  };

  return (
    <div
      className={`rounded-md border p-3 mb-4 ${
        isDark ? 'bg-slate-950/70 border-slate-800' : 'bg-paper/80 border-rule'
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <span className="text-[10px] font-mono text-muted dark:text-slate-400">
          Blender Viewport · Li₂S Lattice
        </span>
        <button
          type="button"
          onClick={() => setShaded((v) => !v)}
          className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold border transition-colors ${
            isDark
              ? 'bg-slate-800 border-slate-700 text-slate-200 hover:border-orange-400'
              : 'bg-white border-rule text-ink-soft hover:border-terracotta'
          }`}
        >
          {shaded ? 'Shaded Nodes' : 'Wireframe'}
        </button>
      </div>

      <svg
        viewBox="0 0 220 108"
        onMouseMove={handleMouseMove}
        onMouseEnter={() => {
          hoveredRef.current = true;
        }}
        onMouseLeave={() => {
          hoveredRef.current = false;
        }}
        className="w-full h-28 block cursor-grab select-none"
        role="img"
        aria-label="Interactive 3D Li2S crystal lattice preview — move pointer to rotate"
      >
        {/* Lattice unit cell edges */}
        {edges.map(([i, j], idx) => {
          const a = projCorners[i];
          const b = projCorners[j];
          const avgZ = (a.z + b.z) * 0.5;
          const op = 0.25 + ((avgZ + 1.5) / 3) * 0.5;
          return (
            <line
              key={idx}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={isDark ? '#64748b' : '#475569'}
              strokeWidth="1.05"
              strokeOpacity={Math.max(0.15, Math.min(0.8, op)).toFixed(2)}
            />
          );
        })}

        {/* Depth-sorted atoms */}
        {allNodes.map((n) => {
          const depthFactor = 0.72 + ((n.z + 1.6) / 3.2) * 0.45;
          const r = (n.kind === 'S' ? 4.8 : 3.2) * depthFactor;
          const fill = n.kind === 'S' ? accent : slateNode;
          return (
            <circle
              key={n.id}
              cx={n.x}
              cy={n.y}
              r={r}
              fill={shaded ? fill : 'none'}
              fillOpacity={shaded ? Math.min(0.95, 0.55 + depthFactor * 0.35).toFixed(2) : '0'}
              stroke={fill}
              strokeWidth={shaded ? '0.8' : '1.3'}
            />
          );
        })}
      </svg>

      <div className="mt-1.5 flex items-center justify-between text-[10px] font-mono text-muted dark:text-slate-400">
        <span>Move cursor to orbit 3D cell</span>
        <span className="text-terracotta dark:text-orange-400">● S²⁻  ·  ● Li⁺</span>
      </div>
    </div>
  );
};

/* 6. Circular Economy — Closed-Loop E-Waste & Pharma Upcycling Flow */
const CircularEconomyVisual: React.FC<{ isDark: boolean }> = ({ isDark }) => {
  const [pathway, setPathway] = useState<'sim' | 'pharma'>('sim');

  const accent = isDark ? '#fb923c' : '#C2410C';
  const emerald = isDark ? '#34d399' : '#059669';
  const labelColor = isDark ? '#94a3b8' : '#475569';

  const stages =
    pathway === 'sim'
      ? [
          { x: 34, label: 'SIM Waste', sub: 'E-Waste' },
          { x: 110, label: 'CuO Nano', sub: 'Recovery' },
          { x: 186, label: 'Supercap', sub: 'Electrode' },
        ]
      : [
          { x: 34, label: 'Pharma Foil', sub: 'Al Waste' },
          { x: 110, label: 'Al₂O₃', sub: 'Upcycling' },
          { x: 186, label: 'Na-Ion Cap', sub: 'Storage' },
        ];

  return (
    <div
      className={`rounded-md border p-3 mb-4 ${
        isDark ? 'bg-slate-950/70 border-slate-800' : 'bg-paper/80 border-rule'
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <span className="text-[10px] font-mono text-muted dark:text-slate-400">
          Closed-Loop Upcycling
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setPathway('sim')}
            className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold border transition-colors ${
              pathway === 'sim'
                ? isDark
                  ? 'bg-orange-500/15 border-orange-400/70 text-orange-300'
                  : 'bg-orange-50 border-terracotta/60 text-terracotta'
                : isDark
                ? 'bg-slate-800 border-slate-700 text-slate-400'
                : 'bg-white border-rule text-muted'
            }`}
          >
            SIM → CuO
          </button>
          <button
            type="button"
            onClick={() => setPathway('pharma')}
            className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold border transition-colors ${
              pathway === 'pharma'
                ? isDark
                  ? 'bg-emerald-500/15 border-emerald-400/70 text-emerald-300'
                  : 'bg-emerald-50 border-emerald-600/50 text-emerald-700'
                : isDark
                ? 'bg-slate-800 border-slate-700 text-slate-400'
                : 'bg-white border-rule text-muted'
            }`}
          >
            Pharma → Al₂O₃
          </button>
        </div>
      </div>

      <svg
        viewBox="0 0 220 108"
        className="w-full h-28 block select-none"
        role="img"
        aria-label="Interactive circular economy upcycling diagram"
      >
        {/* Closed-loop return arc */}
        <path
          d="M 186,68 C 186,96 34,96 34,68"
          fill="none"
          stroke={pathway === 'sim' ? accent : emerald}
          strokeOpacity="0.4"
          strokeWidth="1.25"
          strokeDasharray="4 3"
        />
        <polygon
          points="34,68 30,74 38,74"
          fill={pathway === 'sim' ? accent : emerald}
          fillOpacity="0.65"
        />
        <text
          x="110"
          y="96"
          textAnchor="middle"
          fontSize="7"
          fill={labelColor}
          fontFamily="JetBrains Mono, monospace"
        >
          Circular Resource Recovery Loop
        </text>

        {/* Forward conversion arrows */}
        <line x1="60" y1="44" x2="82" y2="44" stroke={pathway === 'sim' ? accent : emerald} strokeWidth="1.5" />
        <polygon points="84,44 78,41 78,47" fill={pathway === 'sim' ? accent : emerald} />

        <line x1="136" y1="44" x2="158" y2="44" stroke={pathway === 'sim' ? accent : emerald} strokeWidth="1.5" />
        <polygon points="160,44 154,41 154,47" fill={pathway === 'sim' ? accent : emerald} />

        {/* Stage Nodes */}
        {stages.map((st, idx) => (
          <g key={st.label}>
            <rect
              x={st.x - 26}
              y="22"
              width="52"
              height="44"
              rx="6"
              fill={isDark ? '#0f172a' : '#ffffff'}
              stroke={
                idx === 1
                  ? pathway === 'sim'
                    ? accent
                    : emerald
                  : isDark
                  ? '#334155'
                  : '#cbd5e1'
              }
              strokeWidth={idx === 1 ? '1.6' : '1.1'}
            />
            <text
              x={st.x}
              y="41"
              textAnchor="middle"
              fontSize="8"
              fontWeight="600"
              fill={isDark ? '#f1f5f9' : '#0f172a'}
              fontFamily="Inter, sans-serif"
            >
              {st.label}
            </text>
            <text
              x={st.x}
              y="54"
              textAnchor="middle"
              fontSize="7"
              fill={idx === 1 ? (pathway === 'sim' ? accent : emerald) : labelColor}
              fontFamily="JetBrains Mono, monospace"
            >
              {st.sub}
            </text>
          </g>
        ))}
      </svg>

      <div className="mt-1.5 flex items-center justify-between text-[10px] font-mono text-muted dark:text-slate-400">
        <span>{pathway === 'sim' ? 'Journal of Alloys & Comp.' : 'Sustainable Na-Ion Upcycling'}</span>
        <span>215+ Citations</span>
      </div>
    </div>
  );
};

export const ResearchVisual: React.FC<ResearchVisualProps> = ({ projectId, isDark }) => {
  switch (projectId) {
    case 'li2s-operando-txm':
      return <OperandoTxmVisual isDark={isDark} />;
    case 'catalyst-dynamics-jacs':
      return <ElectrocatalysisVisual isDark={isDark} />;
    case 'ml-battery-safety':
      return <MlSafetyVisual isDark={isDark} />;
    case 'anode-free-lithium':
      return <AnodeFreeVisual isDark={isDark} />;
    case 'sci-3d-illustration':
      return <Lattice3DVisual isDark={isDark} />;
    case 'circular-economy-ewaste':
      return <CircularEconomyVisual isDark={isDark} />;
    default:
      return null;
  }
};
