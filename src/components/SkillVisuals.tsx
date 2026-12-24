import React, { useState } from 'react';
import { CoreCompetenciesCompact } from './CoreCompetenciesRadar';

interface SkillVisualProps {
  categoryId: string;
  isDark: boolean;
}

/* 1. Electrochemical Diagnostics — Interactive CV / GITT / Calorimetry Switcher */
const DiagnosticsVisual: React.FC<{ isDark: boolean }> = ({ isDark }) => {
  const [mode, setMode] = useState<'cv' | 'gitt' | 'calorimetry'>('cv');

  const accent = isDark ? '#fb923c' : '#C2410C';
  const secondary = isDark ? '#38bdf8' : '#0284c7';
  const axisColor = isDark ? '#475569' : '#cbd5e1';
  const labelColor = isDark ? '#94a3b8' : '#64748b';

  return (
    <div
      className={`rounded-md border p-3 mb-4 ${
        isDark ? 'bg-slate-950/70 border-slate-800' : 'bg-paper/80 border-rule'
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <span className="text-[10px] font-mono text-muted dark:text-slate-400">
          Electrochemical Mode
        </span>
        <div className="flex items-center gap-1">
          {(['cv', 'gitt', 'calorimetry'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold border transition-colors ${
                mode === m
                  ? isDark
                    ? 'bg-orange-500/15 border-orange-400/70 text-orange-300'
                    : 'bg-orange-50 border-terracotta/60 text-terracotta'
                  : isDark
                  ? 'bg-slate-800 border-slate-700 text-slate-400'
                  : 'bg-white border-rule text-muted'
              }`}
            >
              {m === 'cv' ? 'CV' : m === 'gitt' ? 'GITT' : 'Calorimetry'}
            </button>
          ))}
        </div>
      </div>

      <svg
        viewBox="0 0 220 104"
        className="w-full h-28 block select-none"
        role="img"
        aria-label="Interactive electrochemical diagnostic curves for CV, GITT, and isothermal calorimetry"
      >
        <line x1="20" y1="86" x2="206" y2="86" stroke={axisColor} strokeWidth="1" />
        <line x1="20" y1="12" x2="20" y2="86" stroke={axisColor} strokeWidth="1" />

        {mode === 'cv' && (
          <>
            {/* Zero current line */}
            <line
              x1="20"
              y1="52"
              x2="206"
              y2="52"
              stroke={axisColor}
              strokeDasharray="3 3"
              strokeWidth="0.75"
            />
            {/* Anodic oxidation peak (upper) & dual cathodic reduction peaks (lower) */}
            <path
              d="M 28,54 C 66,52 96,46 118,22 C 132,8 144,32 162,46 C 178,52 194,52 198,53 C 178,56 154,66 138,72 C 122,78 106,62 92,78 C 80,90 66,70 48,60 C 38,56 32,55 28,54 Z"
              fill={accent}
              fillOpacity={isDark ? '0.12' : '0.09'}
              stroke={accent}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <circle cx="126" cy="17" r="3" fill={accent} />
            <text x="134" y="20" fontSize="7" fill={accent} fontFamily="JetBrains Mono, monospace">
              Epa 2.38V
            </text>
            <circle cx="84" cy="82" r="3" fill={secondary} />
            <text x="32" y="81" fontSize="7" fill={secondary} fontFamily="JetBrains Mono, monospace">
              Epc 2.04V
            </text>
            <text x="114" y="99" textAnchor="middle" fontSize="7" fill={labelColor} fontFamily="JetBrains Mono, monospace">
              Potential (V vs. Li/Li⁺)
            </text>
          </>
        )}

        {mode === 'gitt' && (
          <>
            {/* Stepped GITT titration pulses with voltage relaxation curves */}
            <path
              d="M 24,26 L 34,26 L 34,42 Q 44,35 58,34 L 58,52 Q 68,45 84,44 L 84,62 Q 96,55 112,54 L 112,70 Q 124,63 142,62 L 142,78 Q 156,71 174,70 L 174,82 Q 186,78 202,77"
              fill="none"
              stroke={accent}
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Highlight ΔEs & ΔEt */}
            <line x1="84" y1="44" x2="84" y2="62" stroke={secondary} strokeWidth="1.3" />
            <text x="89" y="56" fontSize="7" fill={secondary} fontFamily="JetBrains Mono, monospace">
              ΔEt / ΔEs
            </text>
            <text x="114" y="99" textAnchor="middle" fontSize="7" fill={labelColor} fontFamily="JetBrains Mono, monospace">
              Time (h) · Diffusion Kinetics D(Li⁺)
            </text>
          </>
        )}

        {mode === 'calorimetry' && (
          <>
            {/* Voltage curve (dashed) */}
            <path
              d="M 24,24 L 68,34 C 102,42 146,44 176,58 L 200,76"
              fill="none"
              stroke={secondary}
              strokeWidth="1.25"
              strokeDasharray="3 2"
            />
            {/* Isothermal micro-calorimetry heat flow trace (solid terracotta) */}
            <path
              d="M 24,78 C 44,74 56,50 74,48 C 92,46 106,66 130,58 C 154,50 172,22 186,24 C 194,26 198,64 202,76"
              fill="none"
              stroke={accent}
              strokeWidth="1.9"
              strokeLinecap="round"
            />
            <circle cx="184" cy="24" r="3" fill={accent} />
            <text x="128" y="23" fontSize="7" fill={accent} fontFamily="JetBrains Mono, monospace">
              Exothermic dQ/dt
            </text>
            <text x="114" y="99" textAnchor="middle" fontSize="7" fill={labelColor} fontFamily="JetBrains Mono, monospace">
              Capacity · Heat Flow (mW) vs. Voltage
            </text>
          </>
        )}
      </svg>

      <div className="mt-1.5 flex items-center justify-between text-[10px] font-mono text-muted dark:text-slate-400">
        <span>
          {mode === 'cv'
            ? 'Redox Polarization Scan'
            : mode === 'gitt'
            ? 'Pulse-Rest Ion Diffusivity'
            : 'Operando Thermal Evolution'}
        </span>
        <span className="text-terracotta dark:text-orange-400 font-semibold">
          {mode === 'cv' ? '0.1 mV s⁻¹' : mode === 'gitt' ? '10⁻¹⁰ cm² s⁻¹' : '±1 µW res.'}
        </span>
      </div>
    </div>
  );
};

/* 2. In-Situ & Operando Synchrotron Characterization — HR-XRD / Raman / TXM Switcher */
const CharacterizationVisual: React.FC<{ isDark: boolean }> = ({ isDark }) => {
  const [probe, setProbe] = useState<'xrd' | 'raman' | 'beamline'>('xrd');

  const accent = isDark ? '#fb923c' : '#C2410C';
  const secondary = isDark ? '#94a3b8' : '#334155';
  const axisColor = isDark ? '#475569' : '#cbd5e1';
  const labelColor = isDark ? '#94a3b8' : '#64748b';

  return (
    <div
      className={`rounded-md border p-3 mb-4 ${
        isDark ? 'bg-slate-950/70 border-slate-800' : 'bg-paper/80 border-rule'
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <span className="text-[10px] font-mono text-muted dark:text-slate-400">
          Multimodal Probe
        </span>
        <div className="flex items-center gap-1">
          {(['xrd', 'raman', 'beamline'] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setProbe(p)}
              className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold border transition-colors ${
                probe === p
                  ? isDark
                    ? 'bg-orange-500/15 border-orange-400/70 text-orange-300'
                    : 'bg-orange-50 border-terracotta/60 text-terracotta'
                  : isDark
                  ? 'bg-slate-800 border-slate-700 text-slate-400'
                  : 'bg-white border-rule text-muted'
              }`}
            >
              {p === 'xrd' ? 'HR-XRD' : p === 'raman' ? 'Raman' : 'TXM / XAS'}
            </button>
          ))}
        </div>
      </div>

      <svg
        viewBox="0 0 220 104"
        className="w-full h-28 block select-none"
        role="img"
        aria-label="Interactive operando synchrotron characterization visualization for HR-XRD, Raman, and TXM/XAS"
      >
        {probe === 'xrd' && (
          <>
            <line x1="18" y1="84" x2="206" y2="84" stroke={axisColor} strokeWidth="1" />
            {/* Sharp Bragg peaks: α-S8 (23.1°) & Li2S (27.0°, 44.8°) */}
            <path
              d="M 20,82 L 48,82 L 52,32 L 56,82 L 74,82 L 78,16 L 82,82 L 106,82 L 109,58 L 112,82 L 146,82 L 150,28 L 154,82 L 182,82 L 185,62 L 188,82 L 204,82"
              fill="none"
              stroke={accent}
              strokeWidth="1.75"
              strokeLinejoin="round"
            />
            <text x="52" y="27" textAnchor="middle" fontSize="6.8" fill={secondary} fontFamily="JetBrains Mono, monospace">
              S₈(222)
            </text>
            <text x="78" y="12" textAnchor="middle" fontSize="7" fill={accent} fontFamily="JetBrains Mono, monospace" fontWeight="600">
              Li₂S(111)
            </text>
            <text x="150" y="23" textAnchor="middle" fontSize="6.8" fill={accent} fontFamily="JetBrains Mono, monospace">
              Li₂S(220)
            </text>
            <text x="114" y="98" textAnchor="middle" fontSize="7" fill={labelColor} fontFamily="JetBrains Mono, monospace">
              2θ Diffraction Angle (deg)
            </text>
          </>
        )}

        {probe === 'raman' && (
          <>
            <line x1="18" y1="84" x2="206" y2="84" stroke={axisColor} strokeWidth="1" />
            {/* Confocal Raman bands for S8 (153, 219, 473 cm-1) and polysulfides (398 cm-1) */}
            <path
              d="M 20,82 Q 36,80 42,42 Q 48,80 62,78 Q 72,22 78,78 Q 108,80 124,46 Q 134,80 156,78 Q 168,18 176,78 L 204,82"
              fill={accent}
              fillOpacity={isDark ? '0.12' : '0.09'}
              stroke={accent}
              strokeWidth="1.75"
            />
            <text x="72" y="18" textAnchor="middle" fontSize="6.8" fill={secondary} fontFamily="JetBrains Mono, monospace">
              219 cm⁻¹
            </text>
            <text x="124" y="40" textAnchor="middle" fontSize="6.8" fill={accent} fontFamily="JetBrains Mono, monospace" fontWeight="600">
              Li₂S₆ (398)
            </text>
            <text x="168" y="14" textAnchor="middle" fontSize="6.8" fill={accent} fontFamily="JetBrains Mono, monospace">
              S–S (473)
            </text>
            <text x="114" y="98" textAnchor="middle" fontSize="7" fill={labelColor} fontFamily="JetBrains Mono, monospace">
              Raman Shift (cm⁻¹) · Confocal Operando
            </text>
          </>
        )}

        {probe === 'beamline' && (
          <>
            {/* Synchrotron beamline optical path */}
            <rect x="14" y="34" width="38" height="34" rx="5" fill={isDark ? '#0f172a' : '#ffffff'} stroke={secondary} strokeWidth="1.1" />
            <text x="33" y="49" textAnchor="middle" fontSize="7" fill={isDark ? '#e2e8f0' : '#0f172a'} fontFamily="JetBrains Mono, monospace">
              NSRRC
            </text>
            <text x="33" y="59" textAnchor="middle" fontSize="6.5" fill={labelColor} fontFamily="JetBrains Mono, monospace">
              Ring
            </text>

            <line x1="52" y1="51" x2="78" y2="51" stroke={accent} strokeWidth="1.8" strokeDasharray="3 2" />
            <polygon points="80,51 74,48 74,54" fill={accent} />

            {/* Operando Cell at focal point */}
            <circle cx="106" cy="51" r="21" fill={accent} fillOpacity="0.12" stroke={accent} strokeWidth="1.5" />
            <text x="106" y="49" textAnchor="middle" fontSize="7" fontWeight="600" fill={accent} fontFamily="JetBrains Mono, monospace">
              Operando
            </text>
            <text x="106" y="59" textAnchor="middle" fontSize="6.5" fill={labelColor} fontFamily="JetBrains Mono, monospace">
              Cell
            </text>

            {/* Transmission TXM detector */}
            <line x1="127" y1="51" x2="156" y2="51" stroke={accent} strokeWidth="1.6" />
            <polygon points="158,51 152,48 152,54" fill={accent} />
            <rect x="160" y="36" width="46" height="30" rx="5" fill={isDark ? '#0f172a' : '#ffffff'} stroke={accent} strokeWidth="1.2" />
            <text x="183" y="54" textAnchor="middle" fontSize="7" fill={isDark ? '#f1f5f9' : '#0f172a'} fontFamily="JetBrains Mono, monospace">
              TXM / CCD
            </text>

            {/* Fluorescence XAS detector at 90 deg */}
            <line x1="106" y1="30" x2="106" y2="14" stroke={secondary} strokeWidth="1.2" strokeDasharray="2 2" />
            <text x="106" y="10" textAnchor="middle" fontSize="6.8" fill={labelColor} fontFamily="JetBrains Mono, monospace">
              XAS Lytle / SDD Detector (90°)
            </text>
            <text x="110" y="96" textAnchor="middle" fontSize="7" fill={labelColor} fontFamily="JetBrains Mono, monospace">
              Beamlines TLS-16A &amp; TPS-32A
            </text>
          </>
        )}
      </svg>

      <div className="mt-1.5 flex items-center justify-between text-[10px] font-mono text-muted dark:text-slate-400">
        <span>
          {probe === 'xrd'
            ? 'Crystalline Phase Tracking'
            : probe === 'raman'
            ? 'Polysulfide Speciation'
            : 'Simultaneous Imaging & XAS'}
        </span>
        <span className="text-terracotta dark:text-orange-400 font-semibold">Operando</span>
      </div>
    </div>
  );
};

/* 3. Electrode Synthesis & Slurry Processing — Interactive Doctor Blade Thickness Controller */
const SynthesisVisual: React.FC<{ isDark: boolean }> = ({ isDark }) => {
  const [gapUm, setGapUm] = useState<number>(140);
  const ratio = (gapUm - 50) / 200; // 0 .. 1

  const filmH = 8 + ratio * 22; // visual wet film height
  const foilY = 82;
  const bladeBottomY = foilY - filmH;
  const loading = (1.2 + ratio * 4.6).toFixed(1);

  const accent = isDark ? '#fb923c' : '#C2410C';
  const slateFill = isDark ? '#475569' : '#94a3b8';
  const labelColor = isDark ? '#94a3b8' : '#64748b';

  return (
    <div
      className={`rounded-md border p-3 mb-4 ${
        isDark ? 'bg-slate-950/70 border-slate-800' : 'bg-paper/80 border-rule'
      }`}
    >
      <div className="flex items-center justify-between text-[10px] font-mono mb-1.5">
        <span className="text-muted dark:text-slate-400">Doctor Blade Coating</span>
        <span className="text-terracotta dark:text-orange-400 font-semibold">
          {loading} mg S cm⁻²
        </span>
      </div>

      <svg
        viewBox="0 0 220 104"
        className="w-full h-28 block select-none"
        role="img"
        aria-label="Interactive doctor blade electrode slurry coating diagram"
      >
        {/* Slurry reservoir bead ahead of doctor blade */}
        <path
          d={`M 98,${foilY} Q 112,${Math.max(18, bladeBottomY - 22)} 132,${foilY} Z`}
          fill={accent}
          fillOpacity={isDark ? '0.42' : '0.32'}
        />

        {/* Cast uniform composite electrode film trailing behind blade */}
        <rect
          x="16"
          y={bladeBottomY}
          width="82"
          height={filmH}
          fill={accent}
          fillOpacity={isDark ? '0.32' : '0.24'}
          stroke={accent}
          strokeWidth="1.15"
        />

        {/* Active particles inside cast film */}
        {[28, 44, 60, 76, 88].map((x, idx) => (
          <circle
            key={x}
            cx={x}
            cy={bladeBottomY + filmH * (idx % 2 === 0 ? 0.38 : 0.68)}
            r={1.8 + ratio * 1.1}
            fill={accent}
            fillOpacity="0.75"
          />
        ))}

        {/* Doctor Blade Assembly */}
        <path
          d={`M 92,14 L 106,14 L 106,${bladeBottomY} L 98,${bladeBottomY} L 92,${Math.max(16, bladeBottomY - 12)} Z`}
          fill={isDark ? '#cbd5e1' : '#334155'}
        />

        {/* Motion direction arrow */}
        <line x1="120" y1="24" x2="156" y2="24" stroke={labelColor} strokeWidth="1.2" />
        <polygon points="158,24 152,21 152,27" fill={labelColor} />
        <text x="164" y="27" fontSize="7" fill={labelColor} fontFamily="JetBrains Mono, monospace">
          Cast →
        </text>

        {/* Gap callout */}
        <text x="56" y={Math.max(16, bladeBottomY - 5)} textAnchor="middle" fontSize="7" fill={accent} fontFamily="JetBrains Mono, monospace" fontWeight="600">
          Gap {gapUm} µm
        </text>

        {/* Aluminum / Carbon Current Collector Foil */}
        <rect x="14" y={foilY} width="192" height="10" rx="1.5" fill={slateFill} fillOpacity="0.7" />
        <text x="110" y="99" textAnchor="middle" fontSize="7" fill={labelColor} fontFamily="JetBrains Mono, monospace">
          Al / Carbon-Coated Current Collector Foil
        </text>
      </svg>

      <div className="mt-1.5 flex items-center gap-2.5">
        <span className="text-[10px] font-mono text-muted dark:text-slate-400 shrink-0">
          Gap {gapUm} µm
        </span>
        <input
          type="range"
          min={50}
          max={250}
          step={10}
          value={gapUm}
          onChange={(e) => setGapUm(Number(e.target.value))}
          aria-label="Adjust doctor blade coating thickness gap"
          className="flex-1 h-1.5 rounded-lg accent-terracotta dark:accent-orange-400 cursor-pointer"
        />
      </div>
    </div>
  );
};

/* 4. Cell Assembly & Custom Operando Fixtures — Interactive Exploded Cell Stack */
const AssemblyVisual: React.FC<{ isDark: boolean }> = ({ isDark }) => {
  const [exploded, setExploded] = useState<boolean>(true);
  const accent = isDark ? '#fb923c' : '#C2410C';
  const labelColor = isDark ? '#94a3b8' : '#64748b';

  const layers = [
    { label: 'Kapton X-ray Window', yAssembled: 32, yExploded: 14, h: 7, fill: accent, opacity: 0.85 },
    { label: 'Li₂S Composite Cathode', yAssembled: 41, yExploded: 30, h: 9, fill: isDark ? '#64748b' : '#334155', opacity: 0.85 },
    { label: 'Celgard Separator', yAssembled: 52, yExploded: 47, h: 6, fill: isDark ? '#cbd5e1' : '#e2e8f0', opacity: 0.9 },
    { label: 'Li Metal Anode', yAssembled: 60, yExploded: 62, h: 9, fill: isDark ? '#38bdf8' : '#0284c7', opacity: 0.65 },
    { label: 'SS Spacer + Bottom Case', yAssembled: 71, yExploded: 79, h: 10, fill: isDark ? '#475569' : '#94a3b8', opacity: 0.85 },
  ];

  return (
    <div
      className={`rounded-md border p-3 mb-4 ${
        isDark ? 'bg-slate-950/70 border-slate-800' : 'bg-paper/80 border-rule'
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <span className="text-[10px] font-mono text-muted dark:text-slate-400">
          Operando Coin Cell
        </span>
        <button
          type="button"
          onClick={() => setExploded((v) => !v)}
          className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold border transition-colors ${
            exploded
              ? isDark
                ? 'bg-orange-500/15 border-orange-400/70 text-orange-300'
                : 'bg-orange-50 border-terracotta/60 text-terracotta'
              : isDark
              ? 'bg-slate-800 border-slate-700 text-slate-300'
              : 'bg-white border-rule text-ink-soft'
          }`}
        >
          {exploded ? 'Exploded View' : 'Assembled Stack'}
        </button>
      </div>

      <svg
        viewBox="0 0 220 104"
        className="w-full h-28 block select-none"
        role="img"
        aria-label="Interactive exploded cross-section of custom operando X-ray transparent coin cell"
      >
        {/* Vertical synchrotron X-ray beam passing through transparent center aperture */}
        <line
          x1="56"
          y1="4"
          x2="56"
          y2="98"
          stroke={accent}
          strokeWidth="1.35"
          strokeDasharray="3 2"
          strokeOpacity="0.7"
        />
        <polygon points="56,12 53,6 59,6" fill={accent} />

        {/* Layered cell components */}
        {layers.map((layer) => {
          const y = exploded ? layer.yExploded : layer.yAssembled;
          return (
            <g key={layer.label}>
              <rect
                x="22"
                y={y}
                width="68"
                height={layer.h}
                rx="2"
                fill={layer.fill}
                fillOpacity={layer.opacity}
                className="transition-all duration-300"
              />
              {/* Callout leader line + text */}
              <line
                x1="94"
                y1={y + layer.h / 2}
                x2="108"
                y2={y + layer.h / 2}
                stroke={isDark ? '#475569' : '#cbd5e1'}
                strokeWidth="0.9"
                className="transition-all duration-300"
              />
              <text
                x="112"
                y={y + layer.h / 2 + 2.5}
                fontSize="7"
                fill={labelColor}
                fontFamily="JetBrains Mono, monospace"
                className="transition-all duration-300"
              >
                {layer.label}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="mt-1.5 flex items-center justify-between text-[10px] font-mono text-muted dark:text-slate-400">
        <span>Ar Glovebox (&lt;0.1 ppm O₂/H₂O)</span>
        <span className="text-terracotta dark:text-orange-400 font-semibold">X-ray Window</span>
      </div>
    </div>
  );
};

/* 5. Computation, ML & 3D Visualization — Interactive Pipeline Node Graph */
const ComputationVisual: React.FC<{ isDark: boolean }> = ({ isDark }) => {
  const [branch, setBranch] = useState<'ml' | 'blender'>('ml');

  const accent = isDark ? '#fb923c' : '#C2410C';
  const mutedStroke = isDark ? '#334155' : '#cbd5e1';
  const textMain = isDark ? '#f1f5f9' : '#0f172a';
  const labelColor = isDark ? '#94a3b8' : '#64748b';

  return (
    <div
      className={`rounded-md border p-3 mb-4 ${
        isDark ? 'bg-slate-950/70 border-slate-800' : 'bg-paper/80 border-rule'
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <span className="text-[10px] font-mono text-muted dark:text-slate-400">
          Computational Workflow
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setBranch('ml')}
            className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold border transition-colors ${
              branch === 'ml'
                ? isDark
                  ? 'bg-orange-500/15 border-orange-400/70 text-orange-300'
                  : 'bg-orange-50 border-terracotta/60 text-terracotta'
                : isDark
                ? 'bg-slate-800 border-slate-700 text-slate-400'
                : 'bg-white border-rule text-muted'
            }`}
          >
            Python + ML
          </button>
          <button
            type="button"
            onClick={() => setBranch('blender')}
            className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold border transition-colors ${
              branch === 'blender'
                ? isDark
                  ? 'bg-orange-500/15 border-orange-400/70 text-orange-300'
                  : 'bg-orange-50 border-terracotta/60 text-terracotta'
                : isDark
                ? 'bg-slate-800 border-slate-700 text-slate-400'
                : 'bg-white border-rule text-muted'
            }`}
          >
            Blender 3D
          </button>
        </div>
      </div>

      <svg
        viewBox="0 0 220 104"
        className="w-full h-28 block select-none"
        role="img"
        aria-label="Interactive node graph showing Python ML safety pipeline and Blender 3D Geometry Nodes workflow"
      >
        {/* Connecting Bezier node splines */}
        <path
          d="M 56,52 C 74,52 72,26 92,26"
          fill="none"
          stroke={branch === 'ml' ? accent : mutedStroke}
          strokeWidth={branch === 'ml' ? '1.8' : '1.1'}
        />
        <path
          d="M 146,26 C 158,26 156,26 164,26"
          fill="none"
          stroke={branch === 'ml' ? accent : mutedStroke}
          strokeWidth={branch === 'ml' ? '1.8' : '1.1'}
        />
        <path
          d="M 56,52 C 74,52 72,78 92,78"
          fill="none"
          stroke={branch === 'blender' ? accent : mutedStroke}
          strokeWidth={branch === 'blender' ? '1.8' : '1.1'}
        />
        <path
          d="M 146,78 C 158,78 156,78 164,78"
          fill="none"
          stroke={branch === 'blender' ? accent : mutedStroke}
          strokeWidth={branch === 'blender' ? '1.8' : '1.1'}
        />

        {/* Input Source Node */}
        <rect
          x="10"
          y="36"
          width="46"
          height="32"
          rx="5"
          fill={isDark ? '#0f172a' : '#ffffff'}
          stroke={accent}
          strokeWidth="1.25"
        />
        <text x="33" y="50" textAnchor="middle" fontSize="7" fontWeight="600" fill={textMain} fontFamily="JetBrains Mono, monospace">
          Operando
        </text>
        <text x="33" y="60" textAnchor="middle" fontSize="6.5" fill={labelColor} fontFamily="JetBrains Mono, monospace">
          Datasets
        </text>

        {/* Upper Branch: Python + ML */}
        <rect
          x="92"
          y="12"
          width="54"
          height="28"
          rx="5"
          fill={isDark ? '#0f172a' : '#ffffff'}
          stroke={branch === 'ml' ? accent : mutedStroke}
          strokeWidth={branch === 'ml' ? '1.5' : '1'}
        />
        <text x="119" y="24" textAnchor="middle" fontSize="6.8" fontWeight="600" fill={textMain} fontFamily="JetBrains Mono, monospace">
          NumPy/SciPy
        </text>
        <text x="119" y="34" textAnchor="middle" fontSize="6.2" fill={labelColor} fontFamily="JetBrains Mono, monospace">
          Features
        </text>

        <rect
          x="164"
          y="12"
          width="48"
          height="28"
          rx="5"
          fill={branch === 'ml' ? (isDark ? 'rgba(251,146,60,0.16)' : 'rgba(194,65,12,0.1)') : isDark ? '#0f172a' : '#ffffff'}
          stroke={branch === 'ml' ? accent : mutedStroke}
          strokeWidth={branch === 'ml' ? '1.5' : '1'}
        />
        <text x="188" y="24" textAnchor="middle" fontSize="6.8" fontWeight="600" fill={branch === 'ml' ? accent : textMain} fontFamily="JetBrains Mono, monospace">
          ML Safety
        </text>
        <text x="188" y="34" textAnchor="middle" fontSize="6.2" fill={labelColor} fontFamily="JetBrains Mono, monospace">
          SOH/Risk
        </text>

        {/* Lower Branch: Blender Geometry Nodes */}
        <rect
          x="92"
          y="64"
          width="54"
          height="28"
          rx="5"
          fill={isDark ? '#0f172a' : '#ffffff'}
          stroke={branch === 'blender' ? accent : mutedStroke}
          strokeWidth={branch === 'blender' ? '1.5' : '1'}
        />
        <text x="119" y="76" textAnchor="middle" fontSize="6.8" fontWeight="600" fill={textMain} fontFamily="JetBrains Mono, monospace">
          Geom. Nodes
        </text>
        <text x="119" y="86" textAnchor="middle" fontSize="6.2" fill={labelColor} fontFamily="JetBrains Mono, monospace">
          Procedural
        </text>

        <rect
          x="164"
          y="64"
          width="48"
          height="28"
          rx="5"
          fill={branch === 'blender' ? (isDark ? 'rgba(251,146,60,0.16)' : 'rgba(194,65,12,0.1)') : isDark ? '#0f172a' : '#ffffff'}
          stroke={branch === 'blender' ? accent : mutedStroke}
          strokeWidth={branch === 'blender' ? '1.5' : '1'}
        />
        <text x="188" y="76" textAnchor="middle" fontSize="6.8" fontWeight="600" fill={branch === 'blender' ? accent : textMain} fontFamily="JetBrains Mono, monospace">
          3D Cover
        </text>
        <text x="188" y="86" textAnchor="middle" fontSize="6.2" fill={labelColor} fontFamily="JetBrains Mono, monospace">
          Mechanism
        </text>

        {/* Socket dots */}
        <circle cx="56" cy="52" r="2.6" fill={accent} />
        <circle cx="92" cy="26" r="2.4" fill={branch === 'ml' ? accent : mutedStroke} />
        <circle cx="92" cy="78" r="2.4" fill={branch === 'blender' ? accent : mutedStroke} />
      </svg>

      <div className="mt-1.5 flex items-center justify-between text-[10px] font-mono text-muted dark:text-slate-400">
        <span>{branch === 'ml' ? 'Automated Cycler & EIS ML' : 'Cycles 3D Scientific Renders'}</span>
        <span className="text-terracotta dark:text-orange-400 font-semibold">
          {branch === 'ml' ? 'PyTorch · SciPy' : 'Blender 3D'}
        </span>
      </div>
    </div>
  );
};

export const SkillVisual: React.FC<SkillVisualProps> = ({ categoryId, isDark }) => {
  switch (categoryId) {
    case 'diagnostics':
      return <DiagnosticsVisual isDark={isDark} />;
    case 'characterization':
      return <CharacterizationVisual isDark={isDark} />;
    case 'synthesis':
      return <SynthesisVisual isDark={isDark} />;
    case 'assembly':
      return <AssemblyVisual isDark={isDark} />;
    case 'computation':
      return <ComputationVisual isDark={isDark} />;
    case 'domains':
      return <CoreCompetenciesCompact isDark={isDark} />;
    default:
      return null;
  }
};
