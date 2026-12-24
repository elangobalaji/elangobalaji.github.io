/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { InteractiveWebBackground } from './components/InteractiveWebBackground';
import { Hero } from './components/Hero';
import { News } from './components/News';
import { HonorsAndAwards } from './components/HonorsAndAwards';
import { Certifications } from './components/Certifications';
import { Projects } from './components/Projects';
import { Publications } from './components/Publications';
import { Experience } from './components/Experience';
import { Skills } from './components/Skills';
import { Blog } from './components/Blog';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { GitHubDeployModal } from './components/GitHubDeployModal';
import { ResumeModal } from './components/ResumeModal';

import {
  initialProfileData,
  defaultProjects,
  defaultSkills,
  defaultExperiences,
  defaultEducation,
  defaultPublications,
  defaultPresentations,
  defaultAwards,
  defaultNews,
  defaultBlogPosts,
} from './data/profileData';
import { ProfileData } from './types';

// Scroll to top on route change
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

export default function App() {
  // Theme state with localStorage persistence (al-folio default light theme with dark toggle)
  const [isDark, setIsDark] = useState<boolean>(() => {
    const saved = localStorage.getItem('portfolio_theme');
    if (saved) return saved === 'dark';
    return false; // Clean, high-contrast academic al-folio theme
  });

  const [profile] = useState<ProfileData>(() => {
    const saved = localStorage.getItem('portfolio_profile');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          ...initialProfileData,
          ...parsed,
          name: initialProfileData.name,
          socials: {
            ...parsed.socials,
            ...initialProfileData.socials,
          },
        };
      } catch {
        return initialProfileData;
      }
    }
    return initialProfileData;
  });

  // Modal open states
  const [deployGuideOpen, setDeployGuideOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);

  // Sync dark class on <html> root element
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('portfolio_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('portfolio_theme', 'light');
    }
  }, [isDark]);

  const handleToggleTheme = () => {
    setIsDark((prev) => !prev);
  };

  return (
    <Router>
      <ScrollToTop />
      <div
        className={`relative min-h-screen transition-colors duration-150 ${
          isDark ? 'bg-slate-900 text-slate-100' : 'bg-paper text-ink'
        }`}
      >
        {/* Subtle Interactive Molecular / Constellation Web Background */}
        <InteractiveWebBackground isDark={isDark} />

        {/* al-folio Navigation */}
        <Navbar
          profile={profile}
          isDark={isDark}
          onToggleTheme={handleToggleTheme}
          onOpenDeployGuide={() => setDeployGuideOpen(true)}
          onOpenResume={() => setResumeOpen(true)}
        />

        {/* Main Content Sections (al-folio layout) */}
        <main id="main-content" className="relative z-10 pt-16 min-h-[calc(100vh-100px)]">
          <Routes>
            <Route
              path="/"
              element={
                <>
                  <Hero
                    profile={profile}
                    stats={initialProfileData.stats}
                    isDark={isDark}
                    onOpenDeployGuide={() => setDeployGuideOpen(true)}
                    onOpenResume={() => setResumeOpen(true)}
                  />
                  <News news={defaultNews} isDark={isDark} />
                  <HonorsAndAwards awards={defaultAwards} isDark={isDark} />
                  <Certifications isDark={isDark} />
                  <Contact profile={profile} isDark={isDark} />
                </>
              }
            />
            <Route
              path="/publications"
              element={
                <div className="py-8">
                  <Publications
                    publications={defaultPublications}
                    presentations={defaultPresentations}
                    isDark={isDark}
                  />
                </div>
              }
            />
            <Route
              path="/research"
              element={
                <div className="py-8">
                  <Projects projects={defaultProjects} isDark={isDark} />
                </div>
              }
            />
            <Route
              path="/experience"
              element={
                <div className="py-8">
                  <Experience
                    experiences={defaultExperiences}
                    education={defaultEducation}
                    awards={defaultAwards}
                    isDark={isDark}
                  />
                </div>
              }
            />
            <Route
              path="/skills"
              element={
                <div className="py-8">
                  <Skills skills={defaultSkills} isDark={isDark} />
                </div>
              }
            />
            <Route
              path="/blog"
              element={
                <div className="py-8">
                  <Blog initialPosts={defaultBlogPosts} isDark={isDark} />
                </div>
              }
            />
          </Routes>
        </main>

        {/* Footer */}
        <div className="relative z-10">
          <Footer
            profile={profile}
            isDark={isDark}
            onOpenDeployGuide={() => setDeployGuideOpen(true)}
          />
        </div>

        {/* GitHub Deployment Guide Modal */}
        <GitHubDeployModal
          isOpen={deployGuideOpen}
          onClose={() => setDeployGuideOpen(false)}
          isDark={isDark}
        />

        {/* Academic Curriculum Vitae Modal */}
        <ResumeModal
          isOpen={resumeOpen}
          onClose={() => setResumeOpen(false)}
          profile={profile}
          experiences={defaultExperiences}
          skills={defaultSkills}
          education={defaultEducation}
          publications={defaultPublications}
          awards={defaultAwards}
          isDark={isDark}
        />
      </div>
    </Router>
  );
}
