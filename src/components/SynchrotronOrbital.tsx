import React, { useEffect, useRef } from 'react';

interface SynchrotronOrbitalProps {
  isDark: boolean;
}

interface ElectronSpec {
  rx: number;
  ry: number;
  tiltDeg: number;
  speed: number; // radians per second (signed for direction)
  phase: number; // initial angle in radians
  radius: number;
  accent: 'primary' | 'secondary';
  tailSpan: number; // angular length of fading wake in radians
}

const CX = 130;
const CY = 130;

const ELECTRONS: ElectronSpec[] = [
  // Tilted ellipse 1 (-28 deg)
  {
    rx: 102,
    ry: 38,
    tiltDeg: -28,
    speed: 0.92,
    phase: 0.35,
    radius: 4.4,
    accent: 'primary',
    tailSpan: 0.62,
  },
  {
    rx: 102,
    ry: 38,
    tiltDeg: -28,
    speed: 0.92,
    phase: 0.35 + Math.PI,
    radius: 3.3,
    accent: 'secondary',
    tailSpan: 0.48,
  },
  // Tilted ellipse 2 (+32 deg)
  {
    rx: 102,
    ry: 38,
    tiltDeg: 32,
    speed: -0.78,
    phase: 1.15,
    radius: 4.0,
    accent: 'primary',
    tailSpan: 0.58,
  },
  {
    rx: 102,
    ry: 38,
    tiltDeg: 32,
    speed: -0.78,
    phase: 1.15 + Math.PI,
    radius: 3.2,
    accent: 'secondary',
    tailSpan: 0.45,
  },
  // Primary circular harmonic ring (r = 84)
  {
    rx: 84,
    ry: 84,
    tiltDeg: 0,
    speed: 0.52,
    phase: 2.35,
    radius: 3.6,
    accent: 'primary',
    tailSpan: 0.5,
  },
  {
    rx: 84,
    ry: 84,
    tiltDeg: 0,
    speed: 0.52,
    phase: 2.35 + Math.PI,
    radius: 2.8,
    accent: 'secondary',
    tailSpan: 0.38,
  },
];

function getOrbitPoint(spec: ElectronSpec, theta: number): { x: number; y: number } {
  const tiltRad = (spec.tiltDeg * Math.PI) / 180;
  const cosT = Math.cos(tiltRad);
  const sinT = Math.sin(tiltRad);
  const lx = spec.rx * Math.cos(theta);
  const ly = spec.ry * Math.sin(theta);

  return {
    x: CX + lx * cosT - ly * sinT,
    y: CY + lx * sinT + ly * cosT,
  };
}

function buildTailPath(spec: ElectronSpec, theta: number, segments = 10): string {
  const dir = spec.speed >= 0 ? 1 : -1;
  let d = '';
  for (let i = 0; i <= segments; i++) {
    const frac = i / segments;
    const angle = theta - dir * spec.tailSpan * frac;
    const pt = getOrbitPoint(spec, angle);
    d += `${i === 0 ? 'M' : 'L'}${pt.x.toFixed(2)},${pt.y.toFixed(2)}`;
  }
  return d;
}

export const SynchrotronOrbital: React.FC<SynchrotronOrbitalProps> = ({ isDark }) => {
  const outerRingRef = useRef<SVGCircleElement>(null);
  const corePulseRef = useRef<SVGCircleElement>(null);
  const coreHaloRef = useRef<SVGCircleElement>(null);
  const electronRefs = useRef<(SVGCircleElement | null)[]>([]);
  const glowRefs = useRef<(SVGCircleElement | null)[]>([]);
  const tailRefs = useRef<(SVGPathElement | null)[]>([]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const updateFrame = (elapsedSec: number) => {
      // Gently rotate outer dashed storage ring
      if (outerRingRef.current) {
        const deg = (elapsedSec * 5.5) % 360;
        outerRingRef.current.setAttribute('transform', `rotate(${deg.toFixed(2)} ${CX} ${CY})`);
      }

      // Subtle breathing pulse on the nucleus core
      const breath = 0.5 + 0.5 * Math.sin(elapsedSec * 2.1);
      if (corePulseRef.current) {
        corePulseRef.current.setAttribute('r', (12 + breath * 2.2).toFixed(2));
        corePulseRef.current.setAttribute('stroke-opacity', (0.38 + breath * 0.32).toFixed(3));
      }
      if (coreHaloRef.current) {
        coreHaloRef.current.setAttribute('r', (15 + breath * 8).toFixed(2));
        coreHaloRef.current.setAttribute('fill-opacity', (0.08 + breath * 0.12).toFixed(3));
      }

      // Advance each electron along its orbit with subtle depth modulation
      ELECTRONS.forEach((spec, idx) => {
        const theta = spec.phase + elapsedSec * spec.speed;
        const { x, y } = getOrbitPoint(spec, theta);

        // Tilted orbits get subtle front/back perspective; circular orbit stays uniform
        const isTilted = spec.rx !== spec.ry;
        const depth = isTilted ? (Math.sin(theta) + 1) / 2 : 0.85;
        const radius = spec.radius * (0.8 + 0.3 * depth);
        const opacity = 0.55 + 0.45 * depth;

        const dot = electronRefs.current[idx];
        if (dot) {
          dot.setAttribute('cx', x.toFixed(2));
          dot.setAttribute('cy', y.toFixed(2));
          dot.setAttribute('r', radius.toFixed(2));
          dot.setAttribute('fill-opacity', opacity.toFixed(3));
        }

        const glow = glowRefs.current[idx];
        if (glow) {
          glow.setAttribute('cx', x.toFixed(2));
          glow.setAttribute('cy', y.toFixed(2));
          glow.setAttribute('r', (radius * 2.35).toFixed(2));
          glow.setAttribute('fill-opacity', (opacity * 0.22).toFixed(3));
        }

        const tail = tailRefs.current[idx];
        if (tail) {
          tail.setAttribute('d', buildTailPath(spec, theta));
          tail.setAttribute('stroke-opacity', (opacity * 0.42).toFixed(3));
        }
      });
    };

    // Paint initial positions immediately
    updateFrame(0);

    if (prefersReducedMotion) return;

    let rafId = 0;
    let startTime = performance.now();
    let elapsedOffset = 0;

    const animate = (now: number) => {
      const elapsedSec = elapsedOffset + (now - startTime) / 1000;
      updateFrame(elapsedSec);
      rafId = window.requestAnimationFrame(animate);
    };

    const handleVisibility = () => {
      if (document.hidden) {
        elapsedOffset += (performance.now() - startTime) / 1000;
        window.cancelAnimationFrame(rafId);
      } else {
        startTime = performance.now();
        rafId = window.requestAnimationFrame(animate);
      }
    };

    rafId = window.requestAnimationFrame(animate);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const primaryColor = isDark ? '#fb923c' : '#C2410C';
  const secondaryColor = isDark ? '#94a3b8' : '#334155';

  return (
    <div className="relative w-64 h-64 select-none pointer-events-none" aria-hidden="true">
      <svg viewBox="0 0 260 260" fill="none" className="w-full h-full overflow-visible">
        <defs>
          <radialGradient id="nucleus-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={primaryColor} stopOpacity="0.55" />
            <stop offset="100%" stopColor={primaryColor} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Outer synchrotron storage ring (gently rotating) */}
        <circle
          ref={outerRingRef}
          cx={CX}
          cy={CY}
          r="112"
          stroke={isDark ? 'rgba(148,163,184,0.24)' : 'rgba(15,23,42,0.15)'}
          strokeWidth="1"
          strokeDasharray="4 6"
        />

        {/* Primary harmonic ring */}
        <circle
          cx={CX}
          cy={CY}
          r="84"
          stroke={isDark ? 'rgba(251,146,60,0.36)' : 'rgba(194,65,12,0.28)'}
          strokeWidth="1.25"
        />

        {/* Tilted diffraction / electron orbit 1 */}
        <ellipse
          cx={CX}
          cy={CY}
          rx="102"
          ry="38"
          transform={`rotate(-28 ${CX} ${CY})`}
          stroke={isDark ? 'rgba(148,163,184,0.28)' : 'rgba(15,23,42,0.18)'}
          strokeWidth="1"
        />

        {/* Tilted diffraction / electron orbit 2 */}
        <ellipse
          cx={CX}
          cy={CY}
          rx="102"
          ry="38"
          transform={`rotate(32 ${CX} ${CY})`}
          stroke={isDark ? 'rgba(251,146,60,0.28)' : 'rgba(194,65,12,0.22)'}
          strokeWidth="1"
        />

        {/* Precision beamline tangent axes */}
        <line
          x1="18"
          y1={CY}
          x2="242"
          y2={CY}
          stroke={isDark ? 'rgba(148,163,184,0.16)' : 'rgba(15,23,42,0.09)'}
          strokeWidth="1"
        />
        <line
          x1={CX}
          y1="18"
          x2={CX}
          y2="242"
          stroke={isDark ? 'rgba(148,163,184,0.16)' : 'rgba(15,23,42,0.09)'}
          strokeWidth="1"
        />

        {/* Center operando sample / atomic nucleus */}
        <circle
          cx={CX}
          cy={CY}
          r="28"
          fill={isDark ? 'rgba(15,23,42,0.72)' : 'rgba(255,255,255,0.84)'}
          stroke={isDark ? 'rgba(251,146,60,0.65)' : 'rgba(194,65,12,0.52)'}
          strokeWidth="1.5"
        />
        <circle ref={coreHaloRef} cx={CX} cy={CY} r="18" fill="url(#nucleus-glow)" />
        <circle
          ref={corePulseRef}
          cx={CX}
          cy={CY}
          r="12"
          stroke={isDark ? 'rgba(148,163,184,0.55)' : 'rgba(15,23,42,0.38)'}
          strokeWidth="1"
        />
        <circle cx={CX} cy={CY} r="4.5" fill={primaryColor} />

        {/* Live orbiting electrons + soft trails */}
        {ELECTRONS.map((spec, idx) => {
          const color = spec.accent === 'primary' ? primaryColor : secondaryColor;
          return (
            <g key={idx}>
              <path
                ref={(el) => {
                  tailRefs.current[idx] = el;
                }}
                stroke={color}
                strokeWidth={spec.accent === 'primary' ? '1.75' : '1.35'}
                strokeLinecap="round"
                fill="none"
              />
              <circle
                ref={(el) => {
                  glowRefs.current[idx] = el;
                }}
                r="8"
                fill={color}
              />
              <circle
                ref={(el) => {
                  electronRefs.current[idx] = el;
                }}
                r={spec.radius}
                fill={color}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
};
