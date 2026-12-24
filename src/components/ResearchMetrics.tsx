import React, { useEffect, useRef } from 'react';

export interface MetricStat {
  label: string;
  value: string;
  description?: string;
}

const DIGIT_REEL = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

interface RollingDigitProps {
  digit: number;
  delayMs: number;
  durationMs: number;
}

const RollingDigit: React.FC<RollingDigitProps> = ({ digit, delayMs, durationMs }) => {
  const trackRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    const targetIndex = 10 + digit;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      el.style.transition = 'none';
      el.style.transform = `translateY(-${targetIndex * 1.15}em)`;
      return;
    }

    // Start at top of reel, then smoothly roll down to the target digit on next frame
    el.style.transition = 'none';
    el.style.transform = 'translateY(0em)';

    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        if (!trackRef.current) return;
        trackRef.current.style.transition = `transform ${durationMs}ms cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms`;
        trackRef.current.style.transform = `translateY(-${targetIndex * 1.15}em)`;
      });
    });

    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, [digit, delayMs, durationMs]);

  return (
    <span className="inline-block overflow-hidden h-[1.15em] leading-[1.15em] align-bottom">
      <span ref={trackRef} className="inline-flex flex-col will-change-transform">
        {DIGIT_REEL.map((num, idx) => (
          <span
            key={idx}
            className="h-[1.15em] leading-[1.15em] flex items-center justify-center select-none"
          >
            {num}
          </span>
        ))}
      </span>
    </span>
  );
};

interface RollingNumberProps {
  value: string;
  baseDelayMs?: number;
}

export const RollingNumber: React.FC<RollingNumberProps> = ({ value, baseDelayMs = 0 }) => {
  const chars = value.split('');
  let digitPosition = 0;

  return (
    <span className="inline-flex items-baseline tabular-nums" aria-label={value}>
      {chars.map((char, idx) => {
        if (/\d/.test(char)) {
          const currentPos = digitPosition;
          digitPosition += 1;
          return (
            <RollingDigit
              key={`${idx}-${char}`}
              digit={Number(char)}
              delayMs={baseDelayMs + currentPos * 85}
              durationMs={1150 + currentPos * 170}
            />
          );
        }

        const isPlus = char === '+';
        return (
          <span
            key={`${idx}-${char}`}
            className={`leading-[1.15em] ${
              isPlus ? 'text-terracotta dark:text-orange-400 ml-0.5' : ''
            }`}
          >
            {char}
          </span>
        );
      })}
    </span>
  );
};

interface ResearchMetricsProps {
  stats: MetricStat[];
  isDark: boolean;
  embedded?: boolean;
}

export const ResearchMetrics: React.FC<ResearchMetricsProps> = ({
  stats,
  isDark,
  embedded = false,
}) => {
  if (!stats || stats.length === 0) return null;

  return (
    <div
      id="research-impact"
      className={
        embedded
          ? `mt-12 pt-8 border-t ${isDark ? 'border-slate-800/90' : 'border-rule'}`
          : `py-8 border-t ${isDark ? 'border-slate-800' : 'border-rule'}`
      }
    >
      <div className={embedded ? '' : 'max-w-5xl mx-auto px-4 sm:px-6 lg:px-8'}>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {stats.map((stat, index) => (
            <div key={stat.label} className="space-y-1">
              <div className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-ink dark:text-white">
                <RollingNumber value={stat.value} baseDelayMs={index * 130} />
              </div>

              <div className="text-xs sm:text-sm font-semibold text-ink dark:text-slate-100">
                {stat.label}
              </div>

              {stat.description && (
                <p className="text-xs text-muted dark:text-slate-400 leading-snug">
                  {stat.description}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
