import React, { useEffect, useRef } from 'react';

interface SynchrotronOrbitalProps {
  isDark: boolean;
}

interface ElectronSpec {
  rx: number;
  ry: number;
  tiltDeg: number;
  speed: number; // base radians per second
  phase: number; // initial angle in radians
  radius: number;
  accent: 'primary' | 'secondary';
  tailSpan: number; // base angular length of fading wake
}

interface PulseWave {
  age: number; // seconds since spawn
  duration: number;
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

function getOrbitPoint(
  rx: number,
  ry: number,
  tiltDeg: number,
  theta: number
): { x: number; y: number } {
  const tiltRad = (tiltDeg * Math.PI) / 180;
  const cosT = Math.cos(tiltRad);
  const sinT = Math.sin(tiltRad);
  const lx = rx * Math.cos(theta);
  const ly = ry * Math.sin(theta);

  return {
    x: CX + lx * cosT - ly * sinT,
    y: CY + lx * sinT + ly * cosT,
  };
}

function buildTailPath(
  rx: number,
  ry: number,
  tiltDeg: number,
  theta: number,
  dir: number,
  tailSpan: number,
  segments = 12
): string {
  let d = '';
  for (let i = 0; i <= segments; i++) {
    const frac = i / segments;
    const angle = theta - dir * tailSpan * frac;
    const pt = getOrbitPoint(rx, ry, tiltDeg, angle);
    d += `${i === 0 ? 'M' : 'L'}${pt.x.toFixed(2)},${pt.y.toFixed(2)}`;
  }
  return d;
}

export const SynchrotronOrbital: React.FC<SynchrotronOrbitalProps> = ({ isDark }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const outerRingRef = useRef<SVGCircleElement>(null);
  const ellipse1Ref = useRef<SVGEllipseElement>(null);
  const ellipse2Ref = useRef<SVGEllipseElement>(null);
  const nucleusGroupRef = useRef<SVGGElement>(null);
  const corePulseRef = useRef<SVGCircleElement>(null);
  const coreHaloRef = useRef<SVGCircleElement>(null);
  const pulseRingRefs = useRef<(SVGCircleElement | null)[]>([]);
  const electronRefs = useRef<(SVGCircleElement | null)[]>([]);
  const glowRefs = useRef<(SVGCircleElement | null)[]>([]);
  const tailRefs = useRef<(SVGPathElement | null)[]>([]);

  const interactRef = useRef({
    hovered: false,
    targetNormX: 0,
    targetNormY: 0,
    normX: 0,
    normY: 0,
    energy: 0,
    burst: 0,
    spinDir: 1,
    pulses: [] as PulseWave[],
  });

  const triggerPulse = () => {
    const state = interactRef.current;
    state.burst = Math.min(2.6, state.burst + 1.8);
    state.spinDir *= -1;
    state.pulses.push({ age: 0, duration: 1.05 });
    if (state.pulses.length > 3) {
      state.pulses.shift();
    }
  };

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let simTime = 0;
    let ringAngle = 0;
    const angles = ELECTRONS.map((e) => e.phase);

    const renderState = (dt: number) => {
      const state = interactRef.current;

      const ease = 1 - Math.exp(-dt * 7.5);
      state.normX += ((state.hovered ? state.targetNormX : 0) - state.normX) * ease;
      state.normY += ((state.hovered ? state.targetNormY : 0) - state.normY) * ease;

      const targetEnergy = state.hovered ? 1 : 0;
      state.energy += (targetEnergy - state.energy) * (1 - Math.exp(-dt * 5.2));
      state.burst *= Math.exp(-dt * 2.8);
      if (state.burst < 0.005) state.burst = 0;

      const totalExcitation = state.energy + state.burst;
      const speedMultiplier = 1 + state.energy * 1.15 + state.burst * 1.65;

      simTime += dt;
      ringAngle = (ringAngle + dt * (5.5 + totalExcitation * 16) * state.spinDir) % 360;

      const tiltShift1 = state.normX * 7.5 - state.normY * 4.5;
      const tiltShift2 = state.normX * -6.5 + state.normY * 5.5;
      const ryStretch = Math.max(-7, Math.min(7, state.normY * 6.5));

      const tilt1 = -28 + tiltShift1;
      const tilt2 = 32 + tiltShift2;
      const ry1 = 38 + ryStretch;
      const ry2 = 38 - ryStretch * 0.7;

      if (ellipse1Ref.current) {
        ellipse1Ref.current.setAttribute('ry', ry1.toFixed(2));
        ellipse1Ref.current.setAttribute('transform', `rotate(${tilt1.toFixed(2)} ${CX} ${CY})`);
      }
      if (ellipse2Ref.current) {
        ellipse2Ref.current.setAttribute('ry', ry2.toFixed(2));
        ellipse2Ref.current.setAttribute('transform', `rotate(${tilt2.toFixed(2)} ${CX} ${CY})`);
      }

      if (outerRingRef.current) {
        outerRingRef.current.setAttribute(
          'transform',
          `rotate(${ringAngle.toFixed(2)} ${CX} ${CY})`
        );
      }

      if (nucleusGroupRef.current) {
        const nx = state.normX * 4.5;
        const ny = state.normY * 4.5;
        nucleusGroupRef.current.setAttribute(
          'transform',
          `translate(${nx.toFixed(2)} ${ny.toFixed(2)})`
        );
      }

      const breath = 0.5 + 0.5 * Math.sin(simTime * (2.1 + state.energy * 1.6));
      if (corePulseRef.current) {
        corePulseRef.current.setAttribute(
          'r',
          (12 + breath * 2.2 + totalExcitation * 1.8).toFixed(2)
        );
        corePulseRef.current.setAttribute(
          'stroke-opacity',
          Math.min(0.95, 0.38 + breath * 0.3 + totalExcitation * 0.25).toFixed(3)
        );
      }
      if (coreHaloRef.current) {
        coreHaloRef.current.setAttribute(
          'r',
          (15 + breath * 7 + totalExcitation * 10).toFixed(2)
        );
        coreHaloRef.current.setAttribute(
          'fill-opacity',
          Math.min(0.45, 0.08 + breath * 0.12 + totalExcitation * 0.14).toFixed(3)
        );
      }

      state.pulses = state.pulses.filter((p) => {
        p.age += dt;
        return p.age < p.duration;
      });
      for (let i = 0; i < 3; i++) {
        const ring = pulseRingRefs.current[i];
        if (!ring) continue;
        const pulse = state.pulses[i];
        if (!pulse) {
          ring.setAttribute('stroke-opacity', '0');
          ring.setAttribute('r', '12');
        } else {
          const t = pulse.age / pulse.duration;
          const eased = 1 - Math.pow(1 - t, 3);
          const r = 14 + eased * 108;
          const op = (1 - t) * (1 - t) * 0.65;
          ring.setAttribute('r', r.toFixed(2));
          ring.setAttribute('stroke-opacity', op.toFixed(3));
        }
      }

      ELECTRONS.forEach((spec, idx) => {
        const isFirstEllipse = idx === 0 || idx === 1;
        const isSecondEllipse = idx === 2 || idx === 3;
        const rx = spec.rx;
        const ry = isFirstEllipse ? ry1 : isSecondEllipse ? ry2 : spec.ry;
        const tilt = isFirstEllipse ? tilt1 : isSecondEllipse ? tilt2 : spec.tiltDeg;

        angles[idx] += spec.speed * speedMultiplier * dt;
        const theta = angles[idx];
        const { x, y } = getOrbitPoint(rx, ry, tilt, theta);

        const isTilted = rx !== ry;
        const depth = isTilted ? (Math.sin(theta) + 1) / 2 : 0.85;
        const radius = spec.radius * (0.8 + 0.3 * depth + totalExcitation * 0.08);
        const opacity = Math.min(1, 0.56 + 0.44 * depth + totalExcitation * 0.1);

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
          glow.setAttribute('r', (radius * (2.35 + totalExcitation * 0.45)).toFixed(2));
          glow.setAttribute(
            'fill-opacity',
            Math.min(0.45, opacity * (0.22 + totalExcitation * 0.12)).toFixed(3)
          );
        }

        const tail = tailRefs.current[idx];
        if (tail) {
          const dynamicTail = spec.tailSpan * (1 + Math.min(0.85, totalExcitation * 0.35));
          const dir = spec.speed >= 0 ? 1 : -1;
          tail.setAttribute('d', buildTailPath(rx, ry, tilt, theta, dir, dynamicTail));
          tail.setAttribute(
            'stroke-opacity',
            Math.min(0.8, opacity * (0.42 + totalExcitation * 0.16)).toFixed(3)
          );
        }
      });
    };

    renderState(0);

    if (prefersReducedMotion) return;

    let rafId = 0;
    let lastTime = performance.now();

    const animate = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      renderState(dt);
      rafId = window.requestAnimationFrame(animate);
    };

    const handleVisibility = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(rafId);
      } else {
        lastTime = performance.now();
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

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    interactRef.current.hovered = true;
    interactRef.current.targetNormX = Math.max(-1, Math.min(1, nx));
    interactRef.current.targetNormY = Math.max(-1, Math.min(1, ny));
  };

  const handleMouseEnter = () => {
    interactRef.current.hovered = true;
  };

  const handleMouseLeave = () => {
    interactRef.current.hovered = false;
    interactRef.current.targetNormX = 0;
    interactRef.current.targetNormY = 0;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      triggerPulse();
    }
  };

  const primaryColor = isDark ? '#fb923c' : '#C2410C';
  const secondaryColor = isDark ? '#94a3b8' : '#334155';

  return (
    <div
      id="hero-orbital-graphic"
      ref={containerRef}
      role="button"
      tabIndex={0}
      aria-label="Interactive synchrotron orbital graphic. Hover to excite electrons or click to emit an energy pulse."
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={triggerPulse}
      onKeyDown={handleKeyDown}
      className="relative w-64 h-64 select-none cursor-pointer rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-terracotta/50 transition-transform duration-300 hover:scale-[1.02] active:scale-[0.99]"
    >
      <svg viewBox="0 0 260 260" fill="none" className="w-full h-full overflow-visible">
        <defs>
          <radialGradient id="nucleus-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={primaryColor} stopOpacity="0.58" />
            <stop offset="100%" stopColor={primaryColor} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Outer synchrotron storage ring (gently rotating) */}
        <circle
          ref={outerRingRef}
          cx={CX}
          cy={CY}
          r="112"
          stroke={isDark ? 'rgba(148,163,184,0.26)' : 'rgba(15,23,42,0.16)'}
          strokeWidth="1"
          strokeDasharray="4 6"
        />

        {/* Primary harmonic ring */}
        <circle
          cx={CX}
          cy={CY}
          r="84"
          stroke={isDark ? 'rgba(251,146,60,0.38)' : 'rgba(194,65,12,0.3)'}
          strokeWidth="1.25"
        />

        {/* Tilted diffraction / electron orbit 1 */}
        <ellipse
          ref={ellipse1Ref}
          cx={CX}
          cy={CY}
          rx="102"
          ry="38"
          transform={`rotate(-28 ${CX} ${CY})`}
          stroke={isDark ? 'rgba(148,163,184,0.3)' : 'rgba(15,23,42,0.19)'}
          strokeWidth="1"
        />

        {/* Tilted diffraction / electron orbit 2 */}
        <ellipse
          ref={ellipse2Ref}
          cx={CX}
          cy={CY}
          rx="102"
          ry="38"
          transform={`rotate(32 ${CX} ${CY})`}
          stroke={isDark ? 'rgba(251,146,60,0.3)' : 'rgba(194,65,12,0.24)'}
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

        {/* Expanding synchrotron wavefront ripples on click */}
        {[0, 1, 2].map((idx) => (
          <circle
            key={`pulse-${idx}`}
            ref={(el) => {
              pulseRingRefs.current[idx] = el;
            }}
            cx={CX}
            cy={CY}
            r="12"
            stroke={primaryColor}
            strokeWidth="1.5"
            strokeOpacity="0"
          />
        ))}

        {/* Center operando sample / atomic nucleus */}
        <g ref={nucleusGroupRef}>
          <circle
            cx={CX}
            cy={CY}
            r="28"
            fill={isDark ? 'rgba(15,23,42,0.78)' : 'rgba(255,255,255,0.88)'}
            stroke={isDark ? 'rgba(251,146,60,0.68)' : 'rgba(194,65,12,0.55)'}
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
        </g>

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
