import React, { useMemo, useState } from 'react';
import { Activity, RotateCcw } from 'lucide-react';

interface XasEdgeSimulatorProps {
  isDark: boolean;
}

interface SpeciesProfile {
  id: string;
  label: string;
  formula: string;
  edgeEnergy: number; // S K-edge absorption position (eV)
  preEdgePeak?: { center: number; amplitude: number; width: number };
  whiteLineAmp: number;
  whiteLineWidth: number;
  note: string;
}

const SPECIES_PROFILES: SpeciesProfile[] = [
  {
    id: 's8',
    label: 'Elemental Sulfur',
    formula: 'α-S₈',
    edgeEnergy: 2472.0,
    whiteLineAmp: 1.55,
    whiteLineWidth: 1.35,
    note: 'Sharp S 1s → S–S σ* white-line peak at 2472.0 eV.',
  },
  {
    id: 'polysulfide',
    label: 'Polysulfide',
    formula: 'Li₂Sₓ',
    edgeEnergy: 2472.1,
    preEdgePeak: { center: 2470.3, amplitude: 0.78, width: 0.95 },
    whiteLineAmp: 1.12,
    whiteLineWidth: 1.5,
    note: 'Distinct terminal-sulfur pre-edge fingerprint at 2470.3 eV.',
  },
  {
    id: 'li2s',
    label: 'Lithium Sulfide',
    formula: 'Li₂S',
    edgeEnergy: 2473.5,
    whiteLineAmp: 1.32,
    whiteLineWidth: 1.75,
    note: 'Shifted absorption edge at 2473.5 eV with crystalline post-edge features.',
  },
];

const E_MIN = 2466;
const E_MAX = 2492;

function evaluateMu(energy: number, species: SpeciesProfile): number {
  const de = energy - species.edgeEnergy;
  // Arctan edge step representing core 1s ionization threshold
  const step = 0.5 + Math.atan(de / 0.85) / Math.PI;

  // White-line 1s -> unoccupied antibonding transition
  const wl =
    species.whiteLineAmp *
    Math.exp(-0.5 * Math.pow(de / species.whiteLineWidth, 2));

  // Optional terminal-S pre-edge resonance (key signature in operando Li-S XAS)
  const preEdge = species.preEdgePeak
    ? species.preEdgePeak.amplitude *
      Math.exp(
        -0.5 *
          Math.pow(
            (energy - species.preEdgePeak.center) / species.preEdgePeak.width,
            2
          )
      )
    : 0;

  // Post-edge EXAFS interference oscillation above threshold
  const exafs =
    de > 1.8
      ? 0.16 *
        Math.exp(-(de - 1.8) / 14) *
        Math.sin((de - 1.8) * 0.95)
      : 0;

  // Secondary multiple-scattering bump around +6.5 eV
  const msBump = 0.24 * Math.exp(-0.5 * Math.pow((de - 6.8) / 2.2, 2));

  return Math.max(0.02, 0.05 + step * 0.92 + wl + preEdge + msBump + exafs);
}

export const XasEdgeSimulator: React.FC<XasEdgeSimulatorProps> = ({ isDark }) => {
  const [speciesId, setSpeciesId] = useState<string>('polysulfide');
  const [energy, setEnergy] = useState<number>(2472.1);

  const species = useMemo(
    () => SPECIES_PROFILES.find((s) => s.id === speciesId) || SPECIES_PROFILES[0],
    [speciesId]
  );

  // SVG chart coordinates
  const W = 380;
  const H = 132;
  const PAD_L = 34;
  const PAD_R = 14;
  const PAD_T = 14;
  const PAD_B = 24;
  const plotW = W - PAD_L - PAD_R;
  const plotH = H - PAD_T - PAD_B;
  const MU_MAX = 2.75;

  const toX = (e: number) => PAD_L + ((e - E_MIN) / (E_MAX - E_MIN)) * plotW;
  const toY = (mu: number) => PAD_T + plotH - Math.min(1, mu / MU_MAX) * plotH;

  const { curvePath, fillPath } = useMemo(() => {
    const samples = 130;
    let line = '';
    for (let i = 0; i <= samples; i++) {
      const e = E_MIN + (i / samples) * (E_MAX - E_MIN);
      const mu = evaluateMu(e, species);
      const x = toX(e);
      const y = toY(mu);
      line += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    }
    const baseY = (PAD_T + plotH).toFixed(1);
    const area = `${line} L${toX(E_MAX).toFixed(1)},${baseY} L${toX(E_MIN).toFixed(1)},${baseY} Z`;
    return { curvePath: line, fillPath: area };
  }, [species]);

  const currentMu = evaluateMu(energy, species);
  const cursorX = toX(energy);
  const cursorY = toY(currentMu);
  const edgeX = toX(species.edgeEnergy);

  const deltaFromEdge = energy - species.edgeEnergy;
  let regimeLabel = 'Pre-Edge (Low Absorption)';
  let excitationLevel = 0; // 0 = ground 1s, 1 = edge jump, 2 = continuum EXAFS

  if (species.preEdgePeak && Math.abs(energy - species.preEdgePeak.center) < 1.05) {
    regimeLabel = 'Pre-Edge Resonance (Terminal S 1s → π*)';
    excitationLevel = 1;
  } else if (deltaFromEdge < -1.1) {
    regimeLabel = 'Pre-Edge (Photons Transmitted)';
    excitationLevel = 0;
  } else if (deltaFromEdge <= 2.4) {
    regimeLabel = 'Absorption Edge Jump (1s → σ*)';
    excitationLevel = 1;
  } else {
    regimeLabel = 'Post-Edge Continuum (EXAFS Regime)';
    excitationLevel = 2;
  }

  const primaryStroke = isDark ? '#fb923c' : '#C2410C';
  const gridStroke = isDark ? 'rgba(148,163,184,0.16)' : 'rgba(15,23,42,0.08)';
  const axisText = isDark ? '#94a3b8' : '#64748b';

  return (
    <div
      className={`mt-10 rounded-xl border p-4 sm:p-5 transition-colors ${
        isDark
          ? 'bg-slate-900/75 border-slate-800'
          : 'bg-surface/90 border-rule shadow-2xs'
      }`}
    >
      {/* Compact Header & Species Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center space-x-2">
          <Activity className="w-4 h-4 text-terracotta dark:text-orange-400 shrink-0" />
          <h3 className="text-sm font-semibold text-ink dark:text-white tracking-tight">
            Interactive Synchrotron S K-Edge XAS Simulator
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {SPECIES_PROFILES.map((item) => {
            const active = item.id === species.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSpeciesId(item.id);
                  setEnergy(item.preEdgePeak ? item.preEdgePeak.center : item.edgeEnergy);
                }}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors border ${
                  active
                    ? isDark
                      ? 'bg-orange-500/15 border-orange-400/70 text-orange-300'
                      : 'bg-orange-50 border-terracotta/60 text-terracotta'
                    : isDark
                    ? 'bg-slate-800/70 border-slate-700 text-slate-300 hover:border-slate-500'
                    : 'bg-paper border-rule text-muted hover:text-ink hover:border-slate-300'
                }`}
              >
                {item.formula}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setEnergy(species.edgeEnergy)}
            title="Snap to absorption edge"
            className="p-1 rounded-md text-muted hover:text-ink dark:text-slate-400 dark:hover:text-white transition-colors"
            aria-label="Reset photon energy to absorption edge"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Split: XANES Curve + Core-Level Transition Readout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        {/* Live XANES Spectrum Plot */}
        <div className="md:col-span-8">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto block select-none"
            role="img"
            aria-label={`Simulated Sulfur K-edge XAS spectrum for ${species.label}`}
          >
            <defs>
              <linearGradient id="xas-area-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={primaryStroke} stopOpacity={isDark ? '0.26' : '0.18'} />
                <stop offset="100%" stopColor={primaryStroke} stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Horizontal grid lines */}
            {[0.5, 1.25, 2.0].map((v) => (
              <line
                key={v}
                x1={PAD_L}
                y1={toY(v)}
                x2={W - PAD_R}
                y2={toY(v)}
                stroke={gridStroke}
                strokeWidth="1"
              />
            ))}

            {/* Reference absorption edge vertical hairline */}
            <line
              x1={edgeX}
              y1={PAD_T}
              x2={edgeX}
              y2={PAD_T + plotH}
              stroke={isDark ? 'rgba(148,163,184,0.35)' : 'rgba(15,23,42,0.22)'}
              strokeDasharray="3 3"
              strokeWidth="1"
            />
            <text
              x={edgeX + 4}
              y={PAD_T + 9}
              fill={axisText}
              fontSize="8.5"
              fontFamily="JetBrains Mono, monospace"
            >
              E₀ {species.edgeEnergy.toFixed(1)} eV
            </text>

            {/* Axes */}
            <line
              x1={PAD_L}
              y1={PAD_T + plotH}
              x2={W - PAD_R}
              y2={PAD_T + plotH}
              stroke={isDark ? '#475569' : '#cbd5e1'}
              strokeWidth="1"
            />
            <line
              x1={PAD_L}
              y1={PAD_T}
              x2={PAD_L}
              y2={PAD_T + plotH}
              stroke={isDark ? '#475569' : '#cbd5e1'}
              strokeWidth="1"
            />

            {/* Spectrum area & curve */}
            <path d={fillPath} fill="url(#xas-area-fill)" />
            <path
              d={curvePath}
              fill="none"
              stroke={primaryStroke}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Active tuned photon energy indicator */}
            <line
              x1={cursorX}
              y1={PAD_T}
              x2={cursorX}
              y2={PAD_T + plotH}
              stroke={primaryStroke}
              strokeWidth="1.25"
              strokeDasharray="2 2"
            />
            <circle
              cx={cursorX}
              cy={cursorY}
              r="7.5"
              fill={primaryStroke}
              fillOpacity="0.2"
            />
            <circle
              cx={cursorX}
              cy={cursorY}
              r="3.8"
              fill={primaryStroke}
              stroke={isDark ? '#0f172a' : '#ffffff'}
              strokeWidth="1.5"
            />

            {/* X-axis ticks */}
            {[2468, 2472, 2478, 2484, 2490].map((tick) => (
              <text
                key={tick}
                x={toX(tick)}
                y={H - 6}
                textAnchor="middle"
                fill={axisText}
                fontSize="8.5"
                fontFamily="JetBrains Mono, monospace"
              >
                {tick}
              </text>
            ))}

            {/* Y-axis label */}
            <text
              x="12"
              y={PAD_T + plotH / 2}
              textAnchor="middle"
              fill={axisText}
              fontSize="8.5"
              fontFamily="JetBrains Mono, monospace"
              transform={`rotate(-90 12 ${PAD_T + plotH / 2})`}
            >
              μ(E)
            </text>
          </svg>
        </div>

        {/* Core-Level Energy Diagram + Live Numeric Readout */}
        <div
          className={`md:col-span-4 rounded-lg border p-3 space-y-2.5 ${
            isDark
              ? 'bg-slate-950/60 border-slate-800'
              : 'bg-paper border-rule'
          }`}
        >
          <div className="flex items-baseline justify-between">
            <span className="text-[11px] font-medium text-muted dark:text-slate-400">
              Photon Energy (hν)
            </span>
            <span className="font-mono text-sm font-semibold text-terracotta dark:text-orange-400 tabular-nums">
              {energy.toFixed(1)} eV
            </span>
          </div>

          <div className="flex items-baseline justify-between">
            <span className="text-[11px] font-medium text-muted dark:text-slate-400">
              Normalized μ(E)
            </span>
            <span className="font-mono text-xs font-medium text-ink dark:text-slate-200 tabular-nums">
              {currentMu.toFixed(2)} a.u.
            </span>
          </div>

          {/* Mini Quantum Transition Level Bar */}
          <div className="pt-1">
            <svg viewBox="0 0 180 48" className="w-full h-12 block" aria-hidden="true">
              {/* Continuum band */}
              <rect
                x="14"
                y="4"
                width="152"
                height="10"
                rx="2"
                fill={
                  excitationLevel === 2
                    ? isDark
                      ? 'rgba(251,146,60,0.28)'
                      : 'rgba(194,65,12,0.18)'
                    : isDark
                    ? 'rgba(148,163,184,0.12)'
                    : 'rgba(15,23,42,0.06)'
                }
              />
              <text x="16" y="11.5" fontSize="7" fill={axisText} fontFamily="JetBrains Mono, monospace">
                Continuum (EXAFS)
              </text>

              {/* Unoccupied valence level */}
              <line
                x1="14"
                y1="24"
                x2="166"
                y2="24"
                stroke={excitationLevel === 1 ? primaryStroke : isDark ? '#475569' : '#cbd5e1'}
                strokeWidth={excitationLevel === 1 ? '1.6' : '1'}
                strokeDasharray="3 2"
              />
              <text x="16" y="21.5" fontSize="7" fill={axisText} fontFamily="JetBrains Mono, monospace">
                Unoccupied σ* / π*
              </text>

              {/* Core 1s shell */}
              <line
                x1="14"
                y1="42"
                x2="166"
                y2="42"
                stroke={isDark ? '#64748b' : '#94a3b8'}
                strokeWidth="1.25"
              />
              <text x="16" y="39.5" fontSize="7" fill={axisText} fontFamily="JetBrains Mono, monospace">
                S 1s Core
              </text>

              {/* Transition arrow when excited */}
              {excitationLevel > 0 && (
                <line
                  x1="138"
                  y1="40"
                  x2="138"
                  y2={excitationLevel === 2 ? '11' : '26'}
                  stroke={primaryStroke}
                  strokeWidth="1.5"
                  strokeDasharray="2 1.5"
                />
              )}

              {/* Electron dot positioned at its current energy level */}
              <circle
                cx="138"
                cy={excitationLevel === 2 ? 9 : excitationLevel === 1 ? 24 : 42}
                r="4"
                fill={primaryStroke}
                className="transition-all duration-200"
              />
            </svg>
          </div>

          <div className="text-[11px] font-medium text-ink dark:text-slate-200 leading-snug">
            {regimeLabel}
          </div>
        </div>
      </div>

      {/* Monochromator Photon Energy Tuning Slider */}
      <div className="mt-3 pt-3 border-t border-rule dark:border-slate-800 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
        <label
          htmlFor="xas-energy-slider"
          className="text-xs font-medium text-ink-soft dark:text-slate-300 shrink-0"
        >
          Tune Beamline Monochromator:
        </label>
        <input
          id="xas-energy-slider"
          type="range"
          min={E_MIN}
          max={E_MAX}
          step={0.1}
          value={energy}
          onChange={(e) => setEnergy(parseFloat(e.target.value))}
          className="flex-1 h-1.5 rounded-lg accent-terracotta dark:accent-orange-400 cursor-pointer"
        />
        <span className="text-[11px] text-muted dark:text-slate-400 sm:max-w-xs truncate">
          {species.note}
        </span>
      </div>
    </div>
  );
};
