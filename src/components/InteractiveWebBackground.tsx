import React, { useEffect, useRef } from 'react';

interface InteractiveWebBackgroundProps {
  isDark: boolean;
}

interface NodeParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  accent: boolean;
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
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let scrollY = window.scrollY;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let animationFrameId = 0;

    const pointer = {
      x: -9999,
      y: -9999,
      active: false,
    };

    const LINK_DISTANCE = 145;
    const POINTER_DISTANCE = 185;

    let particles: NodeParticle[] = [];

    const createParticles = () => {
      const area = width * height;
      const count = Math.max(44, Math.min(105, Math.floor(area / 16500)));
      particles = Array.from({ length: count }, (_, idx) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.44,
        vy: (Math.random() - 0.5) * 0.44,
        radius: Math.random() * 1.65 + 1.15,
        accent: idx % 5 === 0,
      }));
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createParticles();
    };

    const handleScroll = () => {
      scrollY = window.scrollY;
    };

    // Full vivid presence in the airy opening landing hero, then softly attenuate
    // inside the central reading column below so body text stays effortless to read
    const getSpatialOpacityWeight = (x: number, y: number): number => {
      const pageY = y + scrollY;
      const heroZone = Math.min(680, height * 0.82);

      // Horizontal margin weight for reading sections below the hero
      let readingWeight = 0.42;
      if (width >= 1120) {
        const contentHalf = 470;
        const feather = 110;
        const dist = Math.abs(x - width / 2);
        if (dist >= contentHalf + feather) {
          readingWeight = 1;
        } else if (dist <= contentHalf - 60) {
          readingWeight = 0.2;
        } else {
          const t = (dist - (contentHalf - 60)) / (feather + 60);
          readingWeight = 0.2 + t * 0.8;
        }
      }

      if (pageY <= heroZone - 100) {
        return Math.max(readingWeight, 0.92);
      }
      if (pageY < heroZone + 120) {
        const blend = (pageY - (heroZone - 100)) / 220;
        const heroWeight = Math.max(readingWeight, 0.92);
        return heroWeight + (readingWeight - heroWeight) * blend;
      }
      return readingWeight;
    };

    const handleMouseMove = (e: MouseEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const handleMouseLeave = () => {
      pointer.active = false;
      pointer.x = -9999;
      pointer.y = -9999;
    };

    const drawFrame = () => {
      const dark = isDarkRef.current;
      ctx.clearRect(0, 0, width, height);

      // Update particle positions
      if (!prefersReducedMotion) {
        for (const p of particles) {
          if (pointer.active) {
            const dx = pointer.x - p.x;
            const dy = pointer.y - p.y;
            const distSq = dx * dx + dy * dy;
            if (distSq > 400 && distSq < POINTER_DISTANCE * POINTER_DISTANCE) {
              const dist = Math.sqrt(distSq);
              const force = (1 - dist / POINTER_DISTANCE) * 0.017;
              p.vx += (dx / dist) * force;
              p.vy += (dy / dist) * force;
            }
          }

          p.vx *= 0.992;
          p.vy *= 0.992;

          const speed = Math.hypot(p.vx, p.vy);
          if (speed < 0.14) {
            const angle = Math.atan2(p.vy, p.vx) || Math.random() * Math.PI * 2;
            p.vx = Math.cos(angle) * 0.16;
            p.vy = Math.sin(angle) * 0.16;
          } else if (speed > 1.15) {
            p.vx = (p.vx / speed) * 1.15;
            p.vy = (p.vy / speed) * 1.15;
          }

          p.x += p.vx;
          p.y += p.vy;

          if (p.x < -20) p.x = width + 20;
          else if (p.x > width + 20) p.x = -20;
          if (p.y < -20) p.y = height + 20;
          else if (p.y > height + 20) p.y = -20;
        }
      }

      // Draw connecting lattice web lines between nearby nodes
      ctx.lineWidth = 0.85;
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < LINK_DISTANCE * LINK_DISTANCE) {
            const dist = Math.sqrt(distSq);
            const proximity = 1 - dist / LINK_DISTANCE;
            const midX = (a.x + b.x) * 0.5;
            const midY = (a.y + b.y) * 0.5;
            const weight = getSpatialOpacityWeight(midX, midY);
            const baseAlpha = dark ? 0.25 : 0.19;
            const alpha = proximity * baseAlpha * weight;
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

      // Draw interactive terracotta web lines toward pointer
      if (pointer.active) {
        const pointerWeight = getSpatialOpacityWeight(pointer.x, pointer.y);
        ctx.lineWidth = 1.05;
        for (const p of particles) {
          const dx = pointer.x - p.x;
          const dy = pointer.y - p.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < POINTER_DISTANCE * POINTER_DISTANCE) {
            const dist = Math.sqrt(distSq);
            const proximity = 1 - dist / POINTER_DISTANCE;
            const weight = Math.max(pointerWeight, getSpatialOpacityWeight(p.x, p.y)) * 0.9;
            const alpha = proximity * (dark ? 0.52 : 0.38) * weight;
            if (alpha < 0.01) continue;

            ctx.strokeStyle = dark
              ? `rgba(251, 146, 60, ${alpha.toFixed(3)})`
              : `rgba(194, 65, 12, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
      }

      // Draw nodes
      for (const p of particles) {
        const weight = getSpatialOpacityWeight(p.x, p.y);
        const alpha = (p.accent ? (dark ? 0.68 : 0.52) : dark ? 0.44 : 0.34) * weight;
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

    resize();
    drawFrame();

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mouseleave', handleMouseLeave, { passive: true });

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 print:hidden"
    />
  );
};
