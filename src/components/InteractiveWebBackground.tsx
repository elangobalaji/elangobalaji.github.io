import React, { useEffect, useRef } from 'react';

interface InteractiveWebBackgroundProps {
  isDark: boolean;
}

interface NodeParticle {
  side: 'left' | 'right';
  x: number;
  y: number;
  vx: number;
  vy: number;
  homeX: number;
  homeY: number;
  homeVx: number;
  homeVy: number;
  radius: number;
  accent: boolean;
  clusterRadius: number;
}

interface ExclusionZone {
  active: boolean;
  cx: number;
  cy: number;
  radius: number;
  feather: number;
}

export const InteractiveWebBackground: React.FC<InteractiveWebBackgroundProps> = ({ isDark }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDarkRef = useRef(isDark);

  useEffect(() => {
    isDarkRef.current = isDark;
  }, [isDark]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = parent.clientWidth || window.innerWidth;
    let height = parent.clientHeight || 600;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let animationFrameId = 0;

    const pointerClient = {
      x: -9999,
      y: -9999,
      active: false,
    };

    const exclusion: ExclusionZone = {
      active: false,
      cx: -9999,
      cy: -9999,
      radius: 150,
      feather: 52,
    };

    // Condensed lattice & cursor-clustering tuning (restored exact previous feel)
    const LINK_DISTANCE = 94;
    const POINTER_PULL_RADIUS = 230;
    const POINTER_LINK_RADIUS = 150;

    // Right band: exact previous geometry reaching cleanly from right edge into mid area
    // Left band: fills the left-side empty margin space cleanly without overlapping headline text
    let rightBandLeft = width * 0.43;
    let rightBandWidth = width - rightBandLeft;
    let leftBandMaxX = 0;
    let particles: NodeParticle[] = [];

    const updateBandGeometry = () => {
      if (width < 768) {
        rightBandLeft = Math.floor(width * 0.36);
      } else {
        rightBandLeft = Math.floor(width * 0.43);
      }
      rightBandWidth = Math.max(40, width - rightBandLeft);

      // Left-side empty margin outside max-w-5xl (1024px)
      const leftEmptyMargin = Math.max(0, Math.floor((width - 1024) / 2));
      if (leftEmptyMargin >= 44) {
        leftBandMaxX = leftEmptyMargin + 20;
      } else if (width >= 960) {
        leftBandMaxX = 68;
      } else {
        leftBandMaxX = 0;
      }
    };

    const createParticles = () => {
      updateBandGeometry();

      // Exact previous right-side mesh density & distribution
      const rightArea = rightBandWidth * height;
      const rightCount = Math.max(68, Math.min(155, Math.floor(rightArea / 2900)));

      const rightParticles: NodeParticle[] = Array.from({ length: rightCount }, (_, idx) => {
        const u = Math.pow(Math.random(), 0.72);
        const startX = rightBandLeft + 10 + u * Math.max(20, rightBandWidth - 20);
        const startY = 10 + Math.random() * Math.max(20, height - 20);

        return {
          side: 'right',
          x: startX,
          y: startY,
          vx: 0,
          vy: 0,
          homeX: startX,
          homeY: startY,
          homeVx: (Math.random() - 0.5) * 0.34,
          homeVy: (Math.random() - 0.5) * 0.34,
          radius: Math.random() * 1.3 + 0.9,
          accent: idx % 5 === 0,
          clusterRadius: 16 + Math.random() * 52,
        };
      });

      // Matching condensed mesh inside the left-side empty space
      let leftParticles: NodeParticle[] = [];
      if (leftBandMaxX > 24) {
        const leftArea = leftBandMaxX * height;
        const leftCount = Math.max(26, Math.min(78, Math.floor(leftArea / 2400)));

        leftParticles = Array.from({ length: leftCount }, (_, idx) => {
          const u = Math.pow(Math.random(), 0.78);
          const startX = 6 + (1 - u) * Math.max(16, leftBandMaxX - 14);
          const startY = 10 + Math.random() * Math.max(20, height - 20);

          return {
            side: 'left',
            x: startX,
            y: startY,
            vx: 0,
            vy: 0,
            homeX: startX,
            homeY: startY,
            homeVx: (Math.random() - 0.5) * 0.34,
            homeVy: (Math.random() - 0.5) * 0.34,
            radius: Math.random() * 1.25 + 0.9,
            accent: idx % 5 === 0,
            clusterRadius: 15 + Math.random() * 44,
          };
        });
      }

      particles = [...leftParticles, ...rightParticles];
    };

    const resize = () => {
      const nextW = parent.clientWidth;
      const nextH = parent.clientHeight;
      if (nextW <= 0 || nextH <= 0) return;

      width = nextW;
      height = nextH;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createParticles();
    };

    const getSpatialFade = (x: number, y: number, side: 'left' | 'right'): number => {
      let fade = 1;

      if (side === 'left') {
        if (leftBandMaxX <= 0 || x >= leftBandMaxX) return 0;
        const featherLeft = Math.min(76, leftBandMaxX * 0.45);
        const distFromInner = leftBandMaxX - x;
        if (distFromInner < featherLeft) {
          const t = distFromInner / featherLeft;
          fade *= t * t * (3 - 2 * t);
        }
      } else {
        if (x <= rightBandLeft) return 0;
        const featherRight = Math.min(210, rightBandWidth * 0.42);
        const distFromInner = x - rightBandLeft;
        if (distFromInner < featherRight) {
          const t = distFromInner / featherRight;
          fade *= t * t * (3 - 2 * t);
        }
      }

      // Soft bottom dissolve right above the About divider
      const bottomFeather = 64;
      const distFromBottom = height - y;
      if (distFromBottom < bottomFeather) {
        const tb = Math.max(0, distFromBottom / bottomFeather);
        fade *= tb * tb * (3 - 2 * tb);
      }

      // Complete isolation halo around the hero orbital graphic
      if (exclusion.active && side === 'right') {
        const distOrbital = Math.hypot(x - exclusion.cx, y - exclusion.cy);
        if (distOrbital <= exclusion.radius) return 0;
        if (distOrbital < exclusion.radius + exclusion.feather) {
          const to = (distOrbital - exclusion.radius) / exclusion.feather;
          fade *= to * to * (3 - 2 * to);
        }
      }

      return fade;
    };

    const handleMouseMove = (e: MouseEvent) => {
      pointerClient.x = e.clientX;
      pointerClient.y = e.clientY;
      pointerClient.active = true;
    };

    const handleMouseLeave = () => {
      pointerClient.active = false;
      pointerClient.x = -9999;
      pointerClient.y = -9999;
    };

    const drawFrame = () => {
      const dark = isDarkRef.current;
      const canvasRect = canvas.getBoundingClientRect();

      if (canvasRect.bottom < -40 || canvasRect.top > window.innerHeight + 40) {
        if (!prefersReducedMotion) {
          animationFrameId = window.requestAnimationFrame(drawFrame);
        }
        return;
      }

      ctx.clearRect(0, 0, width, height);

      // Sync orbital graphic exclusion zone in canvas-local coords
      const orbitalEl = document.getElementById('hero-orbital-graphic');
      if (orbitalEl) {
        const oRect = orbitalEl.getBoundingClientRect();
        if (oRect.width > 0 && oRect.height > 0) {
          exclusion.active = true;
          exclusion.cx = oRect.left - canvasRect.left + oRect.width * 0.5;
          exclusion.cy = oRect.top - canvasRect.top + oRect.height * 0.5;
          exclusion.radius = Math.max(oRect.width, oRect.height) * 0.58;
          exclusion.feather = 54;
        } else {
          exclusion.active = false;
        }
      } else {
        exclusion.active = false;
      }

      const px = pointerClient.x - canvasRect.left;
      const py = pointerClient.y - canvasRect.top;
      const pointerInVerticalHero = pointerClient.active && py >= -20 && py <= height + 20;

      const pointerInsideOrbital =
        exclusion.active &&
        pointerClient.active &&
        Math.hypot(px - exclusion.cx, py - exclusion.cy) < exclusion.radius + 16;

      const pointerInLeft =
        leftBandMaxX > 24 && pointerInVerticalHero && px >= -20 && px <= leftBandMaxX + 24;
      const pointerInRight =
        pointerInVerticalHero &&
        px >= rightBandLeft - 40 &&
        px <= width + 20 &&
        !pointerInsideOrbital;

      const activePointerSide: 'left' | 'right' | null = pointerInLeft
        ? 'left'
        : pointerInRight
        ? 'right'
        : null;

      if (!prefersReducedMotion) {
        const repelRadius = exclusion.radius + 22;

        for (const p of particles) {
          const minX = p.side === 'left' ? 4 : rightBandLeft + 8;
          const maxX = p.side === 'left' ? leftBandMaxX - 4 : width - 8;

          p.homeX += p.homeVx;
          p.homeY += p.homeVy;

          if (p.homeX < minX) {
            p.homeX = minX;
            p.homeVx = Math.abs(p.homeVx);
          } else if (p.homeX > maxX) {
            p.homeX = maxX;
            p.homeVx = -Math.abs(p.homeVx);
          }

          if (p.homeY < 8) {
            p.homeY = 8;
            p.homeVy = Math.abs(p.homeVy);
          } else if (p.homeY > height - 8) {
            p.homeY = height - 8;
            p.homeVy = -Math.abs(p.homeVy);
          }

          let attracted = false;

          if (activePointerSide === p.side) {
            const dx = px - p.x;
            const dy = py - p.y;
            const distSq = dx * dx + dy * dy;

            if (distSq < POINTER_PULL_RADIUS * POINTER_PULL_RADIUS) {
              attracted = true;
              const dist = Math.sqrt(distSq) || 0.001;
              const proximity = 1 - dist / POINTER_PULL_RADIUS;

              if (dist > p.clusterRadius) {
                const pull = proximity * 0.72;
                p.vx += (dx / dist) * pull;
                p.vy += (dy / dist) * pull;
              } else {
                const push = (1 - dist / p.clusterRadius) * 0.28;
                p.vx -= (dx / dist) * push;
                p.vy -= (dy / dist) * push;
              }
            }
          }

          const restoreK = attracted ? 0.0035 : 0.024;
          p.vx += (p.homeX - p.x) * restoreK;
          p.vy += (p.homeY - p.y) * restoreK;

          if (exclusion.active && p.side === 'right') {
            const odx = p.x - exclusion.cx;
            const ody = p.y - exclusion.cy;
            const oDist = Math.hypot(odx, ody) || 0.001;
            if (oDist < repelRadius) {
              const push = ((repelRadius - oDist) / repelRadius) * 1.15;
              p.vx += (odx / oDist) * push;
              p.vy += (ody / oDist) * push;
            }
          }

          p.vx *= 0.87;
          p.vy *= 0.87;

          const speed = Math.hypot(p.vx, p.vy);
          if (speed > 6.5) {
            p.vx = (p.vx / speed) * 6.5;
            p.vy = (p.vy / speed) * 6.5;
          }

          p.x += p.vx;
          p.y += p.vy;

          if (p.side === 'left') {
            if (p.x < 2) p.x = 2;
            else if (p.x > leftBandMaxX) p.x = leftBandMaxX;
          } else {
            if (p.x < rightBandLeft) p.x = rightBandLeft;
            else if (p.x > width - 2) p.x = width - 2;
          }

          if (p.y < 2) p.y = 2;
          else if (p.y > height - 2) p.y = height - 2;
        }
      }

      // Draw condensed mesh web lines within each side
      const linkDistSqMax = LINK_DISTANCE * LINK_DISTANCE;
      ctx.lineWidth = 0.74;

      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        const fadeA = getSpatialFade(a.x, a.y, a.side);
        if (fadeA < 0.015) continue;

        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          if (a.side !== b.side) continue;

          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < linkDistSqMax) {
            const fadeB = getSpatialFade(b.x, b.y, b.side);
            if (fadeB < 0.015) continue;

            const midX = (a.x + b.x) * 0.5;
            const midY = (a.y + b.y) * 0.5;
            const fadeMid = getSpatialFade(midX, midY, a.side);
            const fade = Math.min(fadeA, fadeB, fadeMid);
            if (fade < 0.015) continue;

            const dist = Math.sqrt(distSq);
            const proximity = 1 - dist / LINK_DISTANCE;

            let clusterBoost = 1;
            if (activePointerSide === a.side) {
              const mdx = midX - px;
              const mdy = midY - py;
              const mDist = Math.hypot(mdx, mdy);
              if (mDist < POINTER_LINK_RADIUS) {
                clusterBoost = 1 + (1 - mDist / POINTER_LINK_RADIUS) * 0.45;
              }
            }

            const baseAlpha = dark ? 0.27 : 0.2;
            const alpha = Math.min(0.55, proximity * baseAlpha * fade * clusterBoost);
            if (alpha < 0.01) continue;

            ctx.strokeStyle = dark
              ? `rgba(148, 163, 184, ${alpha.toFixed(3)})`
              : `rgba(15, 23, 42, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Draw interactive terracotta filaments toward pointer
      if (activePointerSide) {
        const pointerLinkSqMax = POINTER_LINK_RADIUS * POINTER_LINK_RADIUS;
        const pointerFade = getSpatialFade(px, py, activePointerSide);
        ctx.lineWidth = 0.92;

        if (pointerFade > 0.02) {
          for (const p of particles) {
            if (p.side !== activePointerSide) continue;
            const dx = px - p.x;
            const dy = py - p.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < pointerLinkSqMax) {
              const fadeP = getSpatialFade(p.x, p.y, p.side);
              const fadeMid = getSpatialFade((p.x + px) * 0.5, (p.y + py) * 0.5, p.side);
              const fade = Math.min(fadeP, fadeMid, Math.max(pointerFade, fadeP * 0.85));
              if (fade < 0.02) continue;

              const dist = Math.sqrt(distSq);
              const proximity = 1 - dist / POINTER_LINK_RADIUS;
              const alpha = proximity * (dark ? 0.52 : 0.38) * fade;
              if (alpha < 0.01) continue;

              ctx.strokeStyle = dark
                ? `rgba(251, 146, 60, ${alpha.toFixed(3)})`
                : `rgba(194, 65, 12, ${alpha.toFixed(3)})`;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(px, py);
              ctx.stroke();
            }
          }
        }
      }

      // Draw nodes
      for (const p of particles) {
        const fade = getSpatialFade(p.x, p.y, p.side);
        if (fade < 0.015) continue;

        const alpha = (p.accent ? (dark ? 0.72 : 0.56) : dark ? 0.48 : 0.36) * fade;
        if (alpha < 0.01) continue;

        ctx.fillStyle = p.accent
          ? dark
            ? `rgba(251, 146, 60, ${alpha.toFixed(3)})`
            : `rgba(194, 65, 12, ${alpha.toFixed(3)})`
          : dark
          ? `rgba(148, 163, 184, ${alpha.toFixed(3)})`
          : `rgba(15, 23, 42, ${alpha.toFixed(3)})`;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        animationFrameId = window.requestAnimationFrame(drawFrame);
      }
    };

    const handleVisibility = () => {
      if (prefersReducedMotion) return;
      if (document.hidden) {
        window.cancelAnimationFrame(animationFrameId);
      } else {
        animationFrameId = window.requestAnimationFrame(drawFrame);
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (prefersReducedMotion) drawFrame();
    });
    resizeObserver.observe(parent);

    resize();
    drawFrame();

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mouseleave', handleMouseLeave, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      resizeObserver.disconnect();
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 print:hidden"
    />
  );
};
