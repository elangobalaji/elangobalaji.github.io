import React from 'react';
import { Award } from 'lucide-react';
import { AwardItem } from '../types';

interface HonorsAndAwardsProps {
  awards: AwardItem[];
  isDark: boolean;
}

export const HonorsAndAwards: React.FC<HonorsAndAwardsProps> = ({ awards, isDark }) => {
  if (awards.length === 0) return null;

  return (
    <section id="honors-and-awards" className="py-8 border-t border-rule dark:border-slate-800">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center space-x-2 mb-4">
          <Award className="w-4 h-4 text-terracotta dark:text-blue-400" />
          <h2 className="text-xl font-bold tracking-tight text-ink dark:text-white">
            Honors and Awards
          </h2>
        </div>

        <div
          className={`rounded-lg border divide-y overflow-hidden text-sm ${
            isDark
              ? 'bg-slate-900/60 border-slate-800 divide-slate-800/80 text-slate-100'
              : 'bg-surface border-rule divide-slate-100 text-slate-700'
          }`}
        >
          {awards.map((award) => (
            <div
              key={award.id}
              className="p-3 sm:px-4 sm:py-3.5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5 sm:gap-6 hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors"
            >
              <div className="flex-1 space-y-0.5">
                <div className="font-bold text-ink dark:text-white">
                  {award.title}
                </div>
                <div className="text-xs font-medium text-terracotta dark:text-blue-400">
                  {award.organization}
                </div>
                {award.details && (
                  <p className="text-xs text-ink-soft dark:text-slate-300 leading-relaxed pt-0.5">
                    {award.details}
                  </p>
                )}
              </div>
              {award.year && (
                <span className="font-mono text-xs font-medium text-muted dark:text-slate-400 shrink-0">
                  {award.year}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
