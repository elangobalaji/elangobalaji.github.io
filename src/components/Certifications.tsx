import React, { useEffect, useRef } from 'react';
import { Award, CheckCircle2, ExternalLink } from 'lucide-react';

interface CredlyBadgeProps {
  badgeId: string;
  width?: number;
  height?: number;
}

export const CredlyBadge: React.FC<CredlyBadgeProps> = ({
  badgeId,
  width = 150,
  height = 270,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Clear any previous embed content and insert fresh Credly markup + script
    container.innerHTML = '';

    const badgeDiv = document.createElement('div');
    badgeDiv.setAttribute('data-iframe-width', String(width));
    badgeDiv.setAttribute('data-iframe-height', String(height));
    badgeDiv.setAttribute('data-share-badge-id', badgeId);
    badgeDiv.setAttribute('data-share-badge-host', 'https://www.credly.com');
    container.appendChild(badgeDiv);

    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.async = true;
    script.src = 'https://cdn.credly.com/assets/utilities/embed.js';
    container.appendChild(script);

    return () => {
      container.innerHTML = '';
    };
  }, [badgeId, width, height]);

  return (
    <div
      ref={containerRef}
      className="flex items-center justify-center min-w-[150px] min-h-[270px]"
    />
  );
};

interface CertificationsProps {
  isDark: boolean;
  compact?: boolean;
}

const MCKINSEY_SKILLS = [
  'Structured Problem Solving',
  'Adaptability & Resilience',
  'Self-Leadership',
  'Critical Thinking',
  'Stakeholder Management',
  'Effective Communication',
];

const MCKINSEY_BADGE_ID = '093c9cce-f18c-438f-8f75-5a847d3113a2';

export const Certifications: React.FC<CertificationsProps> = ({
  isDark,
  compact = false,
}) => {
  return (
    <section
      id="certifications"
      className={`${compact ? 'pt-10 mt-10' : 'py-8'} border-t border-rule dark:border-slate-800`}
    >
      <div className={compact ? '' : 'max-w-5xl mx-auto px-4 sm:px-6 lg:px-8'}>
        <div className="flex items-center space-x-2 mb-4">
          <Award className="w-4 h-4 text-terracotta dark:text-blue-400" />
          <h2 className="text-xl font-bold tracking-tight text-ink dark:text-white">
            Certifications &amp; Professional Development
          </h2>
        </div>

        <div
          className={`rounded-xl border p-5 sm:p-6 flex flex-col sm:flex-row items-center sm:items-start gap-6 transition-colors ${
            isDark
              ? 'bg-slate-900/60 border-slate-800 text-slate-100'
              : 'bg-surface border-rule text-ink'
          }`}
        >
          {/* Official Credly Verified Badge */}
          <div className="shrink-0 rounded-lg bg-white p-2 border border-rule shadow-2xs flex flex-col items-center">
            <CredlyBadge badgeId={MCKINSEY_BADGE_ID} width={150} height={270} />
          </div>

          {/* Program Details & Industry Skills */}
          <div className="flex-1 space-y-3.5 text-center sm:text-left">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                <h3 className="font-display text-lg sm:text-xl font-medium tracking-tight text-ink dark:text-white">
                  McKinsey Forward Program
                </h3>
                <span className="font-mono text-xs font-medium text-muted dark:text-slate-400 shrink-0">
                  McKinsey &amp; Company
                </span>
              </div>
              <p className="text-xs font-medium text-terracotta dark:text-orange-400 mt-0.5">
                Industry-Ready Leadership &amp; Business Skills Certification
              </p>
            </div>

            <p className="text-xs sm:text-sm text-ink-soft dark:text-slate-300 leading-relaxed">
              Completed the McKinsey Forward learning program focused on practical, industry-essential capabilities for translating technical expertise into high-impact organizational outcomes, cross-functional collaboration, and clear executive communication.
            </p>

            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-muted dark:text-slate-400 mb-2">
                Core Industry Competencies Developed
              </div>
              <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-3 gap-2">
                {MCKINSEY_SKILLS.map((skill) => (
                  <div
                    key={skill}
                    className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-md border text-xs font-medium ${
                      isDark
                        ? 'bg-slate-800/70 border-slate-700 text-slate-200'
                        : 'bg-paper border-rule text-ink-soft'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>{skill}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-1 flex justify-center sm:justify-start">
              <a
                href={`https://www.credly.com/badges/${MCKINSEY_BADGE_ID}/public_url`}
                target="_blank"
                rel="noreferrer"
                className="al-folio-btn"
              >
                <span>Verify Credential on Credly</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
