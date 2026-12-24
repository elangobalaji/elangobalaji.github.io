import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Mail,
  Phone,
  MapPin,
  Github,
  Linkedin,
  BookOpen,
  Award,
  Flame,
  FileText,
  ExternalLink,
  Camera,
  Upload,
  Info,
  Check,
  RotateCcw,
  X,
  Folder,
  Microscope,
  ArrowDown,
  ArrowRight,
} from 'lucide-react';
import { ProfileData } from '../types';
import { ResearchMetrics, MetricStat } from './ResearchMetrics';
import { SynchrotronOrbital } from './SynchrotronOrbital';
import { XasEdgeSimulator } from './XasEdgeSimulator';
import { InteractiveWebBackground } from './InteractiveWebBackground';

interface HeroProps {
  profile: ProfileData;
  stats?: MetricStat[];
  isDark: boolean;
  onOpenDeployGuide: () => void;
  onOpenResume?: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  profile,
  stats,
  isDark,
  onOpenDeployGuide,
  onOpenResume,
}) => {
  const [imgSrc, setImgSrc] = useState<string>(() => {
    return localStorage.getItem('academic_profile_photo') || './avatar-1.jpg';
  });
  const [triedFallback, setTriedFallback] = useState(false);
  const [hasImgError, setHasImgError] = useState(false);
  const [showPhotoGuide, setShowPhotoGuide] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('academic_profile_photo');
    if (saved) {
      setImgSrc(saved);
      setHasImgError(false);
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        if (result) {
          setImgSrc(result);
          setHasImgError(false);
          try {
            localStorage.setItem('academic_profile_photo', result);
          } catch (err) {
            console.warn('Unable to store image in localStorage', err);
          }
          setUploadSuccess(true);
          setTimeout(() => setUploadSuccess(false), 4000);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleResetPhoto = () => {
    localStorage.removeItem('academic_profile_photo');
    setImgSrc('./avatar.jpg');
    setTriedFallback(false);
    setHasImgError(false);
  };

  return (
    <>
      {/* Spacious, Uncluttered Opening Hero */}
      <section
        id="home-hero"
        className="relative overflow-hidden min-h-[76vh] flex flex-col justify-center py-16 sm:py-20 lg:py-24"
      >
        {/* Interactive Condensed Web confined strictly to the opening Hero */}
        <InteractiveWebBackground isDark={isDark} />

        <div className="relative z-10 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Editorial Title Lockup */}
            <div className="lg:col-span-8 space-y-6">
              <p className="text-xs sm:text-sm font-medium text-terracotta dark:text-orange-400 tracking-wide">
                Battery Research Scientist · Operando Imaging/Spectroscopy Expert · ML-Driven Battery Safety
              </p>

              <div className="space-y-4">
                <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-normal tracking-tight text-ink dark:text-white leading-[1.08] text-balance">
                  {profile.name}
                </h1>

                <p className="font-display text-lg sm:text-2xl font-normal text-ink-soft dark:text-slate-200 leading-snug max-w-2xl text-balance">
                  Unraveling Battery Behavior &amp; Degradation via Synchrotron X-ray Imaging, Spectroscopy &amp; Operando Diagnostics
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-muted dark:text-slate-400">
                <span>Ph.D. in Chemical Engineering</span>
                <span aria-hidden="true">·</span>
                <span>
                  Advisor:{' '}
                  <strong className="font-medium text-ink dark:text-slate-200">
                    Prof. Bing Joe Hwang
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>SEED Center, Taiwan Tech</span>
              </div>

              {/* Icon-Only Social Links */}
              <div className="flex items-center gap-2.5 pt-0.5">
                <a
                  href={profile.socials.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  title="LinkedIn"
                  aria-label="LinkedIn"
                  className={`inline-flex items-center justify-center w-9 h-9 rounded-lg border transition-colors ${
                    isDark
                      ? 'border-slate-700/80 bg-slate-900/70 text-slate-300 hover:border-orange-400 hover:text-orange-400'
                      : 'border-rule bg-surface/90 text-ink-soft hover:border-terracotta hover:text-terracotta'
                  }`}
                >
                  <Linkedin className="w-[17px] h-[17px]" />
                </a>

                <a
                  href={
                    profile.socials.googleScholar ||
                    'https://scholar.google.com/citations?user=3Zqj4_MAAAAJ&hl=en'
                  }
                  target="_blank"
                  rel="noreferrer"
                  title="Google Scholar"
                  aria-label="Google Scholar"
                  className={`inline-flex items-center justify-center w-9 h-9 rounded-lg border transition-colors ${
                    isDark
                      ? 'border-slate-700/80 bg-slate-900/70 text-slate-300 hover:border-orange-400 hover:text-orange-400'
                      : 'border-rule bg-surface/90 text-ink-soft hover:border-terracotta hover:text-terracotta'
                  }`}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="w-[18px] h-[18px]"
                    aria-hidden="true"
                  >
                    <path d="M12 3L1 9l4 2.18v6L12 21l7-3.82v-6l2-1.09V17h2V9L12 3zm6.82 6L12 12.72 5.18 9 12 5.28 18.82 9zM17 15.99l-5 2.73-5-2.73v-3.72L12 15l5-2.73v3.72z" />
                  </svg>
                </a>

                <a
                  href={profile.socials.github}
                  target="_blank"
                  rel="noreferrer"
                  title="GitHub"
                  aria-label="GitHub"
                  className={`inline-flex items-center justify-center w-9 h-9 rounded-lg border transition-colors ${
                    isDark
                      ? 'border-slate-700/80 bg-slate-900/70 text-slate-300 hover:border-orange-400 hover:text-orange-400'
                      : 'border-rule bg-surface/90 text-ink-soft hover:border-terracotta hover:text-terracotta'
                  }`}
                >
                  <Github className="w-[17px] h-[17px]" />
                </a>

                <a
                  href={`mailto:${profile.socials.email}`}
                  title="Email"
                  aria-label="Email"
                  className={`inline-flex items-center justify-center w-9 h-9 rounded-lg border transition-colors ${
                    isDark
                      ? 'border-slate-700/80 bg-slate-900/70 text-slate-300 hover:border-orange-400 hover:text-orange-400'
                      : 'border-rule bg-surface/90 text-ink-soft hover:border-terracotta hover:text-terracotta'
                  }`}
                >
                  <Mail className="w-[17px] h-[17px]" />
                </a>

                <a
                  href={`tel:${profile.phone}`}
                  title="Phone"
                  aria-label="Phone"
                  className={`inline-flex items-center justify-center w-9 h-9 rounded-lg border transition-colors ${
                    isDark
                      ? 'border-slate-700/80 bg-slate-900/70 text-slate-300 hover:border-orange-400 hover:text-orange-400'
                      : 'border-rule bg-surface/90 text-ink-soft hover:border-terracotta hover:text-terracotta'
                  }`}
                >
                  <Phone className="w-[17px] h-[17px]" />
                </a>
              </div>

              {/* Clean Primary & Secondary Actions */}
              <div className="pt-1 flex flex-wrap items-center gap-3">
                <Link
                  to="/publications"
                  className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-lg bg-terracotta hover:bg-terracotta-hover text-white text-sm font-semibold transition-colors shadow-xs whitespace-nowrap"
                >
                  <span>Explore Publications</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                {onOpenResume && (
                  <button
                    type="button"
                    onClick={onOpenResume}
                    className={`inline-flex items-center space-x-2 px-4 py-2.5 rounded-lg border text-sm font-medium transition-colors whitespace-nowrap ${
                      isDark
                        ? 'border-slate-700 bg-slate-900/70 text-slate-200 hover:border-orange-400 hover:text-orange-400'
                        : 'border-rule bg-surface/90 text-ink hover:border-terracotta hover:text-terracotta'
                    }`}
                  >
                    <FileText className="w-4 h-4" />
                    <span>Curriculum Vitae</span>
                  </button>
                )}

                <a
                  href="#about"
                  className="inline-flex items-center space-x-1.5 px-3 py-2.5 text-sm font-medium text-muted hover:text-ink dark:text-slate-400 dark:hover:text-white transition-colors whitespace-nowrap"
                >
                  <span>About Me</span>
                  <ArrowDown className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Live Scientific Synchrotron & Atomic Orbital Graphic */}
            <div className="hidden lg:flex lg:col-span-4 justify-center items-center">
              <SynchrotronOrbital isDark={isDark} />
            </div>
          </div>

          {/* Rolling Impact Numbers directly below the Hero actions */}
          <ResearchMetrics
            stats={stats && stats.length > 0 ? stats : profile.stats}
            isDark={isDark}
            embedded
          />
        </div>
      </section>

      {/* About Section (cleanly positioned below the opening Hero) */}
      <section
        id="about"
        className="pt-14 pb-12 sm:pt-16 sm:pb-16 border-t border-rule dark:border-slate-800 scroll-mt-16"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-xl font-bold tracking-tight text-ink dark:text-white mb-8">
            About
          </h2>

          {/* Profile Card & Bio in al-folio layout */}
          <div className="flex flex-col md:flex-row gap-8 md:gap-12 items-start">
          {/* Profile Sidebar / Card (al-folio style) */}
          <div className="w-full md:w-64 shrink-0 flex flex-col items-center md:items-start text-center md:text-left">
            {/* Scholar Avatar / Profile Picture */}
            <div className="relative group mb-3">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
                id="avatar-upload-input"
              />

              <div
                className={`w-44 h-56 sm:w-48 sm:h-64 rounded-2xl p-1 shadow-md border transition-all duration-200 overflow-hidden relative ${
                  isDark
                    ? 'bg-slate-800 border-slate-700 shadow-slate-950/50'
                    : 'bg-surface border-rule shadow-sm'
                }`}
              >
                {!hasImgError ? (
                  <img
                    src={imgSrc}
                    alt="Elango Balaji T - Battery Research Scientist"
                    className="w-full h-full object-cover object-top rounded-xl"
                    referrerPolicy="no-referrer"
                    onError={() => {
                      if (!triedFallback && imgSrc !== './avatar.jpg') {
                        setTriedFallback(true);
                        setImgSrc('./avatar.jpg');
                      } else {
                        setHasImgError(true);
                      }
                    }}
                  />
                ) : (
                  <div
                    className={`w-full h-full rounded-xl flex flex-col items-center justify-center relative overflow-hidden ${
                      isDark
                        ? 'bg-gradient-to-br from-slate-900 to-slate-800 text-slate-200'
                        : 'bg-gradient-to-br from-slate-100 to-slate-200 text-ink'
                    }`}
                  >
                    <span className="text-4xl sm:text-5xl font-extrabold tracking-tight font-mono text-terracotta dark:text-blue-400 z-10">
                      EB
                    </span>
                    <span className="text-[10px] uppercase font-mono tracking-widest text-muted dark:text-slate-400 mt-1 z-10">
                      SEED · NTUST
                    </span>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-3 inline-flex items-center space-x-1 px-2.5 py-1 text-xs rounded bg-terracotta text-white hover:bg-terracotta-hover transition-colors z-10 shadow-sm"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>Select Photo</span>
                    </button>
                  </div>
                )}

                {/* Upload Overlay Button on Hover */}
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-xl flex flex-col items-center justify-center cursor-pointer text-white p-2"
                  title="Click to select or change your photo"
                >
                  <Camera className="w-6 h-6 mb-1 text-blue-400" />
                  <span className="text-xs font-medium">Change Photo</span>
                  <span className="text-[10px] text-slate-300 mt-0.5">Click to choose file</span>
                </div>
              </div>

              {/* Upload Success Indicator */}
              {uploadSuccess && (
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-emerald-600 text-white text-[11px] px-2.5 py-0.5 rounded-full shadow-lg flex items-center space-x-1 whitespace-nowrap z-20 animate-fade-in">
                  <Check className="w-3 h-3" />
                  <span>Photo applied!</span>
                </div>
              )}
            </div>

            {/* Photo Action / Instruction Buttons */}
            <div className="flex items-center space-x-2 mb-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center space-x-1 text-[11px] text-terracotta dark:text-blue-400 hover:underline font-medium"
              >
                <Upload className="w-3 h-3" />
                <span>Upload Image</span>
              </button>

              <span className="text-slate-300 dark:text-slate-700">·</span>

              <button
                type="button"
                onClick={() => setShowPhotoGuide(true)}
                className="inline-flex items-center space-x-1 text-[11px] text-muted hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                title="View how to add photo to codebase permanently"
              >
                <Info className="w-3 h-3" />
                <span>File Guide</span>
              </button>

              {localStorage.getItem('academic_profile_photo') && (
                <>
                  <span className="text-slate-300 dark:text-slate-700">·</span>
                  <button
                    type="button"
                    onClick={handleResetPhoto}
                    className="inline-flex items-center space-x-1 text-[11px] text-slate-400 hover:text-red-500"
                    title="Reset to default"
                  >
                    <RotateCcw className="w-2.5 h-2.5" />
                    <span>Reset</span>
                  </button>
                </>
              )}
            </div>

            {/* Name & Academic Rank */}
            <h3 className="text-2xl font-bold tracking-tight text-ink dark:text-white">
              {profile.name}
            </h3>
            <p className="text-sm font-medium text-terracotta dark:text-blue-400 mt-0.5">
              {profile.title}
            </p>
            <p className="text-xs text-ink-soft dark:text-slate-300 mt-1">
              Ph.D. in Chemical Engineering
            </p>
            <p className="text-xs text-ink-soft dark:text-slate-300 mt-0.5">
              Advisor: <span className="font-medium text-ink dark:text-white">Prof. Bing Joe Hwang</span>
            </p>
            <p className="text-xs text-muted dark:text-slate-400 mt-0.5">
              SEED Center, Taiwan Tech
            </p>

            {/* Contact & Social Links (al-folio icon bar) */}
            <div className="mt-4 flex flex-wrap justify-center md:justify-start gap-1.5 w-full">
              <a
                href={`mailto:${profile.socials.email}`}
                className="al-folio-btn"
                title="Email"
                aria-label="Email"
              >
                <Mail className="w-3 h-3 text-muted dark:text-slate-300" />
                <span>Email</span>
              </a>

              <a
                href={profile.socials.googleScholar || 'https://scholar.google.com/citations?user=3Zqj4_MAAAAJ&hl=en'}
                target="_blank"
                rel="noreferrer"
                className="al-folio-btn"
                title="Google Scholar"
                aria-label="Google Scholar"
              >
                <BookOpen className="w-3 h-3 text-terracotta dark:text-blue-400" />
                <span>Google Scholar</span>
              </a>

              <a
                href={profile.socials.github}
                target="_blank"
                rel="noreferrer"
                className="al-folio-btn"
                title="GitHub"
                aria-label="GitHub"
              >
                <Github className="w-3 h-3 text-slate-700 dark:text-slate-300" />
                <span>GitHub</span>
              </a>

              <a
                href={profile.socials.linkedin}
                target="_blank"
                rel="noreferrer"
                className="al-folio-btn"
                title="LinkedIn"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-3 h-3 text-terracotta dark:text-blue-400" />
                <span>LinkedIn</span>
              </a>

              <a
                href={`tel:${profile.phone}`}
                className="al-folio-btn"
                title="Phone"
                aria-label="Phone"
              >
                <Phone className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                <span>Phone</span>
              </a>
            </div>

            {/* Location */}
            <div className="mt-3 flex items-center space-x-1.5 text-xs text-muted dark:text-slate-400">
              <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-400" />
              <span>Taipei, Taiwan (UTC+8)</span>
            </div>

            {/* McKinsey Forward Badge (scrolls to full certification details) */}
            <a
              href="#certifications"
              className="mt-4 group inline-flex items-center gap-3 rounded-xl p-2 pr-3 border border-rule dark:border-slate-700/80 bg-surface dark:bg-slate-800/60 hover:border-terracotta/60 dark:hover:border-orange-400/60 shadow-2xs transition-all"
              title="View McKinsey Forward Program details"
            >
              <img
                src="/assets/aistudio/mckinsey-org-forward-program_f10f2d83.png"
                alt="McKinsey.org Forward Program Badge"
                className="w-14 h-14 rounded-lg object-contain shrink-0 group-hover:scale-105 transition-transform"
              />
              <div className="text-left">
                <div className="text-xs font-semibold text-ink dark:text-white leading-tight">
                  McKinsey Forward
                </div>
                <div className="text-[11px] text-terracotta dark:text-orange-400 font-medium mt-0.5 group-hover:underline">
                  View details ↓
                </div>
              </div>
            </a>
          </div>

          {/* Bio & Academic Mission (al-folio main column) */}
          <div className="flex-1 space-y-5 text-ink dark:text-slate-100">
            <div className="space-y-3 text-sm sm:text-base leading-relaxed">
              <p>
                I am a <strong className="text-ink dark:text-white font-semibold">Battery Research Scientist</strong> (Ph.D., Taiwan Tech) at the{' '}
                <a
                  href="https://seed.ntust.edu.tw"
                  target="_blank"
                  rel="noreferrer"
                  className="academic-link font-medium"
                >
                  SEED Center
                </a>
                , advised by <strong className="text-ink dark:text-white font-semibold">Prof. Bing Joe Hwang</strong> (National Chair Professor). I diagnose{' '}
                <strong className="text-ink dark:text-white font-semibold">battery behavior, degradation pathways, and interfacial catalysis</strong> in Li–S and Li₂S cathodes using multimodal <em>operando</em>{' '}
                <strong className="text-ink dark:text-white font-semibold">synchrotron TXM, XAS, and HR-XRD</strong> alongside Confocal OM/Raman and isothermal calorimetry.
              </p>

              <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                My work spans <strong className="text-ink dark:text-white font-semibold">20+ publications (1,000+ citations)</strong> in venues including{' '}
                <em>ACS Energy Letters</em>, <em>Nature Reviews Clean Technology</em>, and <em>Advanced Functional Materials</em> (with a manuscript under revision at <em>JACS</em>), alongside{' '}
                <strong className="text-ink dark:text-white font-semibold">ML frameworks for battery safety</strong> and publication-grade{' '}
                <strong className="text-ink dark:text-white font-semibold">3D scientific visuals in Blender</strong>.
              </p>
            </div>

            {/* Academic Mentorship Banner */}
            <div
              className={`p-3.5 rounded-lg border text-xs leading-relaxed ${
                isDark
                  ? 'bg-slate-800/80 border-slate-700 text-slate-200'
                  : 'bg-slate-50 border-rule text-slate-700'
              }`}
            >
              <span className="font-semibold text-ink dark:text-white">
                International Advisory & Collaboration:{' '}
              </span>
              The SEED Center is supported by an international advisory board including{' '}
              <strong className="text-ink dark:text-white font-semibold">Prof. Martin Winter</strong> (MEET Battery Research Center, University of Münster, Germany),{' '}
              <strong className="text-ink dark:text-white font-semibold">Prof. A. Manthiram</strong> (University of Texas at Austin), and{' '}
              <strong className="text-ink dark:text-white font-semibold">Prof. Hongjie Dai</strong> (Stanford University).
            </div>

            {/* Quick Metrics Bar (al-folio academic badges) */}
            <div className="pt-1 flex flex-wrap gap-2 text-xs">
              <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full font-medium bg-orange-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 border border-orange-200 dark:border-blue-800">
                <BookOpen className="w-3.5 h-3.5" />
                <span>20+ Publications · 1,000+ Citations</span>
              </span>

              <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full font-medium bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                <Award className="w-3.5 h-3.5" />
                <span>Operando Diagnostics</span>
              </span>

              <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full font-medium bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                <Microscope className="w-3.5 h-3.5" />
                <span>Synchrotron based XAS/TXM</span>
              </span>

              <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full font-medium bg-purple-50 dark:bg-purple-950/70 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                <Flame className="w-3.5 h-3.5" />
                <span>NSRRC Beamlines (TLS-16A & TPS-32A)</span>
              </span>
            </div>
          </div>
        </div>

        {/* Compact Interactive Synchrotron XAS Simulation Panel */}
        <XasEdgeSimulator isDark={isDark} />
      </div>

      {/* Photo Guide Modal */}
      {showPhotoGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div
            className={`w-full max-w-lg rounded-xl border p-6 shadow-2xl relative ${
              isDark
                ? 'bg-slate-900 border-slate-700 text-slate-100'
                : 'bg-surface border-rule text-ink'
            }`}
          >
            <button
              type="button"
              onClick={() => setShowPhotoGuide(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-ink-soft dark:hover:text-slate-200 p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2.5 mb-4">
              <div className="p-2 rounded-lg bg-orange-50 dark:bg-blue-950/60 text-terracotta dark:text-blue-400">
                <Camera className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-ink dark:text-white">
                  Profile Photo Guide
                </h3>
                <p className="text-xs text-muted dark:text-slate-400">
                  Two easy ways to use your exact photo
                </p>
              </div>
            </div>

            <div className="space-y-4 text-xs leading-relaxed">
              <div className="p-3 rounded-lg border border-orange-200 dark:border-blue-900/60 bg-orange-50/50 dark:bg-blue-950/30">
                <span className="font-semibold text-blue-700 dark:text-blue-300 block mb-1">
                  Method 1: Instant In-Browser Upload (Active Now)
                </span>
                <p className="text-slate-700 dark:text-slate-300">
                  Click the <strong>"Upload Image"</strong> button or click directly on your photo avatar frame. Select your original photo (<code className="font-mono text-[11px] bg-slate-200 dark:bg-slate-800 px-1 py-0.5 rounded">avatar-1.jpg</code> or any image file). It displays immediately at original quality and persists in your browser storage.
                </p>
              </div>

              <div className="p-3 rounded-lg border border-rule dark:border-slate-800 bg-slate-50 dark:bg-slate-850">
                <span className="font-semibold text-ink dark:text-white block mb-1">
                  Method 2: Permanent Codebase / GitHub Deployment
                </span>
                <p className="text-slate-700 dark:text-slate-300 mb-2">
                  To ensure your photo is permanently stored in your Git repository and live for all visitors:
                </p>
                <ol className="list-decimal list-outside ml-4 space-y-1 text-ink-soft dark:text-slate-300">
                  <li>
                    Rename your image file to <code className="font-mono text-[11px] text-terracotta dark:text-blue-400">avatar.jpg</code> (or <code className="font-mono text-[11px] text-terracotta dark:text-blue-400">avatar-1.jpg</code>).
                  </li>
                  <li>
                    Place it inside the <code className="font-mono text-[11px] font-semibold text-ink dark:text-white">public/</code> directory of your project folder.
                  </li>
                  <li>
                    Commit and push to GitHub:
                    <pre className="font-mono text-[10px] bg-slate-900 text-slate-200 p-2 rounded mt-1 overflow-x-auto">
git add public/avatar.jpg{"\n"}git commit -m "Add official profile photo"{"\n"}git push origin main
                    </pre>
                  </li>
                </ol>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setShowPhotoGuide(false)}
                className="px-4 py-1.5 text-xs font-medium rounded-md bg-terracotta text-white hover:bg-terracotta-hover transition-colors"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
    </>
  );
};
