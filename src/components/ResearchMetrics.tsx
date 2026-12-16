import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Quote, Presentation, Award, ArrowUpRight } from 'lucide-react';

export interface MetricStat {
  label: string;
  value: string;
  description: string;
}

interface ResearchMetricsProps {
  stats: MetricStat[];
  isDark: boolean;
}

export const ResearchMetrics: React.FC<ResearchMetricsProps> = ({ stats, isDark }) => {
  if (!stats || stats.length === 0) return null;

  const getIcon = (label: string) => {
    const lower = label.toLowerCase();
    if (lower.includes('publication')) return <BookOpen className="w-4 h-4 text-terracotta dark:text-orange-400" />;
    if (lower.includes('citation')) return <Quote className="w-4 h-4 text-terracotta dark:text-orange-400" />;
    if (lower.includes('conference') || lower.includes('talk')) return <Presentation className="w-4 h-4 text-terracotta dark:text-orange-400" />;
    return <Award className="w-4 h-4 text-terracotta dark:text-orange-400" />;
  };

  return (
    <section id="research-impact" className="py-8 border-t border-rule dark:border-slate-800">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold tracking-tight text-ink dark:text-white">
            Research Impact
          </h2>
          <Link
            to="/publications"
            className="text-xs font-semibold text-terracotta dark:text-blue-400 hover:underline inline-flex items-center space-x-1"
          >
            <span>Explore Publications</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div
          className={`grid grid-cols-2 lg:grid-cols-4 rounded-lg border overflow-hidden ${
            isDark
              ? 'bg-slate-900/60 border-slate-800 divide-slate-800/80'
              : 'bg-surface border-rule divide-slate-100'
          } divide-y lg:divide-y-0 lg:divide-x`}
        >
          {stats.map((stat, index) => {
            const isRightColOnMobile = index % 2 === 1;
            const borderMobileClass = isRightColOnMobile
              ? isDark
                ? 'border-l border-slate-800/80 lg:border-l'
                : 'border-l border-slate-100 lg:border-l'
              : '';

            return (
              <div
                key={stat.label}
                className={`p-4 sm:p-5 flex flex-col justify-between transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40 ${borderMobileClass}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted dark:text-slate-400">
                    {stat.label}
                  </span>
                  {getIcon(stat.label)}
                </div>

                <div>
                  <div className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-ink dark:text-white tabular-nums">
                    {stat.value}
                  </div>
                  <p className="text-xs text-ink-soft dark:text-slate-400 mt-1.5 leading-snug">
                    {stat.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
