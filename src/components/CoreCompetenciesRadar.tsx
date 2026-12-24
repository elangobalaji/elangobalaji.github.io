import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export interface CompetencyDomain {
  id: string;
  label: string;
  short: string;
  score: number; // 0.72 .. 0.98 visual envelope radius fraction
  focus: string;
  summary: string;
}

export const CORE_COMPETENCIES: CompetencyDomain[] = [
  {
    id: 'li-s',
    label: 'Lithium–Sulfur (Li–S) Batteries',
    short: 'Li–S Batteries',
    score: 0.96,
    focus: 'Li₂S Cathode Activation & Polysulfide Diagnostics',
    summary:
      'Diagnosing phase evolution, capacity decay, and catalytic conversion in high-energy Li–S and Li₂S composite cathodes.',
  },
  {
    id: 'synchrotron',
    label: 'Synchrotron Beamtime Execution',
    short: 'Synchrotron',
    score: 0.94,
    focus: 'NSRRC TLS-16A & TPS-32A · TXM, XAS & HR-XRD',
    summary:
      'Leading multimodal operando synchrotron X-ray imaging, spectroscopy, and 3D tomography campaigns under live cell cycling.',
  },
  {
    id: 'solid-state',
    label: 'Solid-State Batteries',
    short: 'Solid-State',
    score: 0.86,
    focus: 'KP Solid-State Cells & Interfacial Tomography',
    summary:
      'Fabricating custom KP solid-state cells and probing solid–solid interfacial mechanics and degradation under operando X-rays.',
  },
  {
    id: 'anode-free',
    label: 'Anode-Free Lithium Batteries',
    short: 'Anode-Free Li',
    score: 0.9,
    focus: 'Nat. Rev. Clean Tech. · Gel Polymer Interphases',
    summary:
      'Formulating anion-trapping gel polymer architectures and failure taxonomies to suppress dead Li and dendrites in zero-excess cells.',
  },
  {
    id: 'electrocatalysis',
    label: 'Electrocatalysis & Redox Kinetics',
    short: 'Electrocatalysis',
    score: 0.92,
    focus: 'Field-Modulated Valence States & Overpotential Control',
    summary:
      'Decoupling electric-field influences on catalytic valence transitions to accelerate sulfur redox and oxygen electrocatalysis.',
  },
];

function getPentagonPoint(
  cx: number,
  cy: number,
  radius: number,
  index: number,
  total = 5
): { x: number; y: number } {
  const angle = -Math.PI / 2 + (index * Math.PI * 2) / total;
  return {
    x: cx + Math.cos(angle) * radius,
    y: cy + Math.sin(angle) * radius,
  };
}

/* Compact Pentagon Radar used inside the Skills page card */
export const CoreCompetenciesCompact: React.FC<{ isDark: boolean }> = ({ isDark }) => {
  const [activeIdx, setActiveIdx] = useState<number>(0);

  const cx = 125;
  const cy = 64;
  const maxR = 36;

  const accent = isDark ? '#fb923c' : '#C2410C';
  const gridStroke = isDark ? 'rgba(148,163,184,0.22)' : 'rgba(15,23,42,0.12)';
  const labelColor = isDark ? '#94a3b8' : '#64748b';

  const envelopePoints = CORE_COMPETENCIES.map((d, idx) => {
    const pt = getPentagonPoint(cx, cy, maxR * d.score, idx);
    return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
  }).join(' ');

  return (
    <div
      className={`rounded-md border p-3 mb-4 ${
        isDark ? 'bg-slate-950/70 border-slate-800' : 'bg-paper/80 border-rule'
      }`}
    >
      <div className="flex items-center justify-between text-[10px] font-mono mb-1">
        <span className="text-muted dark:text-slate-400">Hover / Click Domain</span>
        <span className="text-terracotta dark:text-orange-400 font-semibold truncate ml-2">
          {CORE_COMPETENCIES[activeIdx].short}
        </span>
      </div>

      <svg
        viewBox="0 0 250 120"
        className="w-full h-28 block select-none"
        role="img"
        aria-label="Interactive 5-axis core competency radar including Li-S, Solid-State, Anode-Free, Electrocatalysis, and Synchrotron Beamtime"
      >
        {/* Concentric pentagon grid rings */}
        {[1, 0.66, 0.33].map((scale) => {
          const pts = CORE_COMPETENCIES.map((_, idx) => {
            const pt = getPentagonPoint(cx, cy, maxR * scale, idx);
            return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
          }).join(' ');
          return <polygon key={scale} points={pts} fill="none" stroke={gridStroke} strokeWidth="0.9" />;
        })}

        {/* Radial spokes */}
        {CORE_COMPETENCIES.map((d, idx) => {
          const outer = getPentagonPoint(cx, cy, maxR, idx);
          const isSelected = idx === activeIdx;
          return (
            <line
              key={`spoke-${d.id}`}
              x1={cx}
              y1={cy}
              x2={outer.x}
              y2={outer.y}
              stroke={isSelected ? accent : gridStroke}
              strokeOpacity={isSelected ? '0.65' : '1'}
              strokeWidth={isSelected ? '1.25' : '0.85'}
            />
          );
        })}

        {/* Envelope polygon */}
        <polygon
          points={envelopePoints}
          fill={accent}
          fillOpacity={isDark ? '0.18' : '0.13'}
          stroke={accent}
          strokeWidth="1.5"
        />

        {/* Interactive vertices & labels */}
        {CORE_COMPETENCIES.map((d, idx) => {
          const pt = getPentagonPoint(cx, cy, maxR * d.score, idx);
          const lbl = getPentagonPoint(cx, cy, maxR + 10, idx);
          const isSelected = idx === activeIdx;

          const anchor =
            idx === 0 ? 'middle' : idx === 1 || idx === 2 ? 'start' : 'end';
          const dx = idx === 1 || idx === 2 ? 4 : idx === 3 || idx === 4 ? -4 : 0;
          const dy = idx === 0 ? -3 : idx === 2 || idx === 3 ? 6 : 2;

          return (
            <g
              key={d.id}
              onClick={() => setActiveIdx(idx)}
              onMouseEnter={() => setActiveIdx(idx)}
              className="cursor-pointer"
            >
              {isSelected && <circle cx={pt.x} cy={pt.y} r="8.5" fill={accent} fillOpacity="0.22" />}
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isSelected ? '4.2' : '3'}
                fill={isSelected ? accent : isDark ? '#94a3b8' : '#334155'}
              />
              <text
                x={lbl.x + dx}
                y={lbl.y + dy}
                textAnchor={anchor}
                fontSize="6.8"
                fontWeight={isSelected ? '600' : '500'}
                fill={isSelected ? accent : labelColor}
                fontFamily="JetBrains Mono, monospace"
              >
                {d.short}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="mt-1 flex items-center justify-between text-[10px] font-mono text-muted dark:text-slate-400">
        <span className="truncate">{CORE_COMPETENCIES[activeIdx].focus}</span>
      </div>
    </div>
  );
};

/* Compact Interactive Pentagon Card: Radar pivoted left, hover info appears on the right */
export const CoreCompetenciesGraphic: React.FC<{ isDark: boolean }> = ({ isDark }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [pinnedIdx, setPinnedIdx] = useState<number | null>(null);

  const activeIdx = hoveredIdx ?? pinnedIdx;
  const activeDomain = activeIdx !== null ? CORE_COMPETENCIES[activeIdx] : null;

  const cx = 164;
  const cy = 92;
  const maxR = 56;

  const accent = isDark ? '#fb923c' : '#C2410C';
  const gridStroke = isDark ? 'rgba(148,163,184,0.22)' : 'rgba(15,23,42,0.12)';
  const labelColor = isDark ? '#cbd5e1' : '#334155';

  const envelopePoints = CORE_COMPETENCIES.map((d, idx) => {
    const pt = getPentagonPoint(cx, cy, maxR * d.score, idx);
    return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
  }).join(' ');

  return (
    <div
      className={`rounded-xl border px-4 py-3 ${
        isDark
          ? 'bg-slate-900/70 border-slate-800'
          : 'bg-surface/90 border-rule shadow-2xs'
      }`}
    >
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-semibold text-ink dark:text-white tracking-tight">
          Core Competencies
        </span>
        <span className="text-[10px] font-mono text-muted dark:text-slate-400">
          {activeDomain ? activeDomain.short : 'Hover a domain'}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4 items-center">
        {/* Left-pivoted compact radar graphic */}
        <div className="sm:col-span-7 flex justify-start">
          <svg
            viewBox="0 0 328 180"
            className="w-full max-w-[310px] h-auto block select-none"
            role="img"
            aria-label="Interactive five-domain core competencies radar: Li-S Batteries, Synchrotron, Solid-State, Anode-Free Li, and Electrocatalysis"
            onMouseLeave={() => setHoveredIdx(null)}
          >
            {[1, 0.68, 0.36].map((scale) => {
              const pts = CORE_COMPETENCIES.map((_, idx) => {
                const pt = getPentagonPoint(cx, cy, maxR * scale, idx);
                return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
              }).join(' ');
              return (
                <polygon
                  key={scale}
                  points={pts}
                  fill="none"
                  stroke={gridStroke}
                  strokeWidth="0.9"
                />
              );
            })}

            {CORE_COMPETENCIES.map((d, idx) => {
              const outer = getPentagonPoint(cx, cy, maxR, idx);
              const isSelected = idx === activeIdx;
              return (
                <line
                  key={`axis-${d.id}`}
                  x1={cx}
                  y1={cy}
                  x2={outer.x}
                  y2={outer.y}
                  stroke={isSelected ? accent : gridStroke}
                  strokeOpacity={isSelected ? '0.8' : '1'}
                  strokeWidth={isSelected ? '1.35' : '0.9'}
                />
              );
            })}

            <polygon
              points={envelopePoints}
              fill={accent}
              fillOpacity={isDark ? '0.18' : '0.13'}
              stroke={accent}
              strokeWidth="1.75"
              strokeLinejoin="round"
            />

            <circle cx={cx} cy={cy} r="2" fill={accent} fillOpacity="0.6" />

            {CORE_COMPETENCIES.map((d, idx) => {
              const pt = getPentagonPoint(cx, cy, maxR * d.score, idx);
              const lbl = getPentagonPoint(cx, cy, maxR + 12, idx);
              const isSelected = idx === activeIdx;

              const anchor =
                idx === 0 ? 'middle' : idx === 1 || idx === 2 ? 'start' : 'end';
              const dx = idx === 1 ? 4 : idx === 2 ? 4 : idx === 3 ? -4 : idx === 4 ? -4 : 0;
              const dy = idx === 0 ? -4 : idx === 2 || idx === 3 ? 7 : 2.5;

              return (
                <g
                  key={d.id}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onClick={() => setPinnedIdx((prev) => (prev === idx ? null : idx))}
                  className="cursor-pointer"
                >
                  {/* Generous hit target over vertex and label */}
                  <circle cx={pt.x} cy={pt.y} r="16" fill="transparent" />
                  {isSelected && (
                    <circle cx={pt.x} cy={pt.y} r="9.5" fill={accent} fillOpacity="0.22" />
                  )}
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isSelected ? '4.6' : '3.3'}
                    fill={isSelected ? accent : isDark ? '#94a3b8' : '#334155'}
                    stroke={isDark ? '#0f172a' : '#ffffff'}
                    strokeWidth="1.25"
                  />
                  <text
                    x={lbl.x + dx}
                    y={lbl.y + dy}
                    textAnchor={anchor}
                    fontSize="8.8"
                    fontWeight={isSelected ? '700' : '500'}
                    fill={isSelected ? accent : labelColor}
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {d.short}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Right-side hover detail panel inside the same card */}
        <div
          className={`sm:col-span-5 sm:border-l sm:pl-4 min-h-[112px] flex flex-col justify-center ${
            isDark ? 'border-slate-800' : 'border-rule'
          }`}
        >
          {activeDomain ? (
            <div className="space-y-1.5 transition-opacity duration-150">
              <div className="text-xs font-semibold text-terracotta dark:text-orange-400 leading-snug">
                {activeDomain.label}
              </div>
              <div className="text-[11px] font-mono text-ink dark:text-slate-200 leading-snug">
                {activeDomain.focus}
              </div>
              <p className="text-[11px] text-muted dark:text-slate-400 leading-relaxed">
                {activeDomain.summary}
              </p>
            </div>
          ) : (
            <p className="text-xs text-muted dark:text-slate-400 leading-relaxed">
              Hover over any domain on the radar to view its research focus and experimental scope.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

/* Full Editorial Home Page Showcase Section */
export const CoreCompetenciesSection: React.FC<{ isDark: boolean }> = ({ isDark }) => {
  const [activeIdx, setActiveIdx] = useState<number>(0);

  const cx = 220;
  const cy = 158;
  const maxR = 90;

  const accent = isDark ? '#fb923c' : '#C2410C';
  const gridStroke = isDark ? 'rgba(148,163,184,0.22)' : 'rgba(15,23,42,0.12)';
  const labelColor = isDark ? '#cbd5e1' : '#334155';

  const envelopePoints = CORE_COMPETENCIES.map((d, idx) => {
    const pt = getPentagonPoint(cx, cy, maxR * d.score, idx);
    return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
  }).join(' ');

  return (
    <section
      id="core-competencies"
      className="py-12 border-t border-rule dark:border-slate-800 scroll-mt-16"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-8">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-ink dark:text-white">
              Core Domains &amp; Competencies
            </h2>
            <p className="text-xs sm:text-sm text-muted dark:text-slate-400 mt-1">
              Interactive overview of my five primary battery research and synchrotron diagnostic pillars.
            </p>
          </div>

          <Link
            to="/skills"
            className="inline-flex items-center space-x-1 text-xs font-medium text-terracotta dark:text-orange-400 hover:underline whitespace-nowrap"
          >
            <span>Explore Full Skills &amp; Diagnostics</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Interactive 5-Axis Competency Radar */}
          <div
            className={`lg:col-span-6 rounded-xl border p-4 sm:p-5 ${
              isDark
                ? 'bg-slate-900/70 border-slate-800'
                : 'bg-surface/90 border-rule shadow-2xs'
            }`}
          >
            <svg
              viewBox="0 0 440 300"
              className="w-full h-auto max-w-md mx-auto block select-none"
              role="img"
              aria-label="Interactive five-domain competency radar: Lithium-Sulfur Batteries, Synchrotron Beamtime, Solid-State Batteries, Anode-Free Lithium, and Electrocatalysis"
            >
              {/* Concentric pentagons */}
              {[1, 0.72, 0.44].map((scale) => {
                const pts = CORE_COMPETENCIES.map((_, idx) => {
                  const pt = getPentagonPoint(cx, cy, maxR * scale, idx);
                  return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
                }).join(' ');
                return (
                  <polygon
                    key={scale}
                    points={pts}
                    fill="none"
                    stroke={gridStroke}
                    strokeWidth="1"
                  />
                );
              })}

              {/* Radial axes */}
              {CORE_COMPETENCIES.map((d, idx) => {
                const outer = getPentagonPoint(cx, cy, maxR, idx);
                const isSelected = idx === activeIdx;
                return (
                  <line
                    key={`axis-${d.id}`}
                    x1={cx}
                    y1={cy}
                    x2={outer.x}
                    y2={outer.y}
                    stroke={isSelected ? accent : gridStroke}
                    strokeOpacity={isSelected ? '0.75' : '1'}
                    strokeWidth={isSelected ? '1.5' : '1'}
                  />
                );
              })}

              {/* Competency polygon fill */}
              <polygon
                points={envelopePoints}
                fill={accent}
                fillOpacity={isDark ? '0.18' : '0.13'}
                stroke={accent}
                strokeWidth="2"
                strokeLinejoin="round"
              />

              {/* Center dot */}
              <circle cx={cx} cy={cy} r="2.5" fill={accent} fillOpacity="0.65" />

              {/* Interactive vertices & labels */}
              {CORE_COMPETENCIES.map((d, idx) => {
                const pt = getPentagonPoint(cx, cy, maxR * d.score, idx);
                const lbl = getPentagonPoint(cx, cy, maxR + 18, idx);
                const isSelected = idx === activeIdx;

                const anchor =
                  idx === 0 ? 'middle' : idx === 1 || idx === 2 ? 'start' : 'end';
                const dx = idx === 1 ? 6 : idx === 2 ? 6 : idx === 3 ? -6 : idx === 4 ? -6 : 0;
                const dy = idx === 0 ? -5 : idx === 2 || idx === 3 ? 9 : 3;

                return (
                  <g
                    key={d.id}
                    onClick={() => setActiveIdx(idx)}
                    onMouseEnter={() => setActiveIdx(idx)}
                    className="cursor-pointer"
                  >
                    {/* Generous invisible hit area for effortless interaction */}
                    <circle cx={pt.x} cy={pt.y} r="18" fill="transparent" />

                    {isSelected && (
                      <circle cx={pt.x} cy={pt.y} r="12" fill={accent} fillOpacity="0.22" />
                    )}
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isSelected ? '5.8' : '4.2'}
                      fill={isSelected ? accent : isDark ? '#94a3b8' : '#334155'}
                      stroke={isDark ? '#0f172a' : '#ffffff'}
                      strokeWidth="1.5"
                    />
                    <text
                      x={lbl.x + dx}
                      y={lbl.y + dy}
                      textAnchor={anchor}
                      fontSize="10.5"
                      fontWeight={isSelected ? '700' : '500'}
                      fill={isSelected ? accent : labelColor}
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {d.short}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Synchronized Interactive Competency List */}
          <div className="lg:col-span-6 space-y-2.5">
            {CORE_COMPETENCIES.map((domain, idx) => {
              const isSelected = idx === activeIdx;
              return (
                <button
                  key={domain.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  onMouseEnter={() => setActiveIdx(idx)}
                  className={`w-full text-left rounded-lg border px-4 py-3 transition-all ${
                    isSelected
                      ? isDark
                        ? 'bg-orange-500/10 border-orange-400/70'
                        : 'bg-orange-50/70 border-terracotta/60 shadow-2xs'
                      : isDark
                      ? 'bg-slate-900/50 border-slate-800 hover:border-slate-700'
                      : 'bg-surface/80 border-rule hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span
                      className={`text-sm font-semibold ${
                        isSelected
                          ? 'text-terracotta dark:text-orange-400'
                          : 'text-ink dark:text-white'
                      }`}
                    >
                      {domain.label}
                    </span>
                    <span className="text-[10px] font-mono text-muted dark:text-slate-400 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  </div>

                  <p className="text-xs font-mono text-ink-soft dark:text-slate-300 mt-0.5">
                    {domain.focus}
                  </p>

                  {isSelected && (
                    <p className="text-xs text-muted dark:text-slate-300 leading-relaxed mt-1.5">
                      {domain.summary}
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
