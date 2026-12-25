import { useEffect, useState } from 'react';
import { AdminPortal } from './components/AdminPortal';
import { Hero } from './components/Hero';
import { HighlightCards } from './components/HighlightCards';
import { Navbar } from './components/Navbar';
import {
  AboutSection,
  CertificationsSection,
  ContactSection,
  EducationSection,
  PortfolioFooter,
  ProjectsSection,
  SkillsSection,
} from './components/PortfolioSections';
import { DEFAULT_PORTFOLIO, NAV_ITEMS } from './data/portfolioData';
import { loadPortfolioData } from './services/api';

function getInitialTheme() {
  if (typeof window === 'undefined') return 'light';
  const stored = window.localStorage.getItem('portfolio-theme');
  return stored === 'dark' ? 'dark' : 'light';
}

function getSectionVisibility() {
  const defaults = {
    about: true,
    education: true,
    skills: true,
    projects: true,
    certifications: true,
    contact: true,
  };
  if (typeof window === 'undefined') return defaults;
  try {
    const raw = window.localStorage.getItem('portfolio-section-visibility');
    return raw ? { ...defaults, ...JSON.parse(raw) } : defaults;
  } catch {
    return defaults;
  }
}

export default function App() {
  const [pathname, setPathname] = useState(() =>
    typeof window === 'undefined' ? '/' : window.location.pathname
  );
  const [theme, setTheme] = useState(getInitialTheme);
  const [portfolio, setPortfolio] = useState(DEFAULT_PORTFOLIO);
  const [visibility, setVisibility] = useState(getSectionVisibility);
  const [activeSection, setActiveSection] = useState('home');
  const [toast, setToast] = useState('');

  useEffect(() => {
    const onPopState = () => {
      setPathname(window.location.pathname);
      setVisibility(getSectionVisibility());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    window.localStorage.setItem('portfolio-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (pathname.startsWith('/admin')) return undefined;
    let active = true;
    loadPortfolioData()
      .then((data) => {
        if (active && data?.profile) {
          setPortfolio(data);
          if (data.site_settings?.site_title) {
            document.title = data.site_settings.site_title;
          }
          setVisibility(getSectionVisibility());
        }
      })
      .catch(() => {
        // Fallback cleanly to local defaults when backend is offline
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  // Keep navbar underline synced with the visible section while scrolling
  useEffect(() => {
    if (pathname.startsWith('/admin')) return undefined;
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(Boolean);
    if (!sections.length || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: '-25% 0px -55% 0px',
        threshold: [0.1, 0.35, 0.6],
      }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [pathname, visibility]);

  const showToast = (message) => {
    setToast(message);
    window.clearTimeout(window.__portfolioToastTimer);
    window.__portfolioToastTimer = window.setTimeout(() => setToast(''), 3200);
  };

  const handleSelectSection = (id) => {
    setActiveSection(id);
    if (id === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleDownloadResume = () => {
    const resumeUrl = portfolio.profile.resume_url;
    if (resumeUrl) {
      window.open(resumeUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    showToast('Upload your Resume PDF in Admin Panel → 9. Resume PDF.');
  };

  if (pathname.startsWith('/admin')) {
    return (
      <AdminPortal
        onNavigateHome={() => {
          window.history.pushState({}, '', '/');
          setPathname('/');
          setVisibility(getSectionVisibility());
        }}
      />
    );
  }

  if (portfolio.site_settings?.maintenance_mode) {
    return (
      <div className="portfolio-shell" style={{ alignItems: 'center', justifyContent: 'center', padding: 32, textAlign: 'center' }}>
        <div className="section-card" style={{ maxWidth: 460 }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', marginBottom: 8 }}>
            Portfolio Temporarily Unavailable
          </h1>
          <p style={{ color: 'var(--text-card-body)', fontSize: '0.92rem' }}>
            Maintenance mode is currently enabled from the Admin Dashboard.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="portfolio-shell">
      <Navbar
        brandName={portfolio.hero?.headline_name || portfolio.profile.full_name}
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
        theme={theme}
        onToggleTheme={() =>
          setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))
        }
      />

      <main className="portfolio-main">
        {/* Original Reference Hero & 4 Highlight Cards — Layout Unchanged */}
        <Hero
          profile={portfolio.profile}
          hero={portfolio.hero}
          socialLinks={portfolio.social_links || []}
          onDownloadResume={handleDownloadResume}
          onContactClick={() => handleSelectSection('contact')}
        />
        <HighlightCards
          education={portfolio.education || []}
          skills={portfolio.skills || []}
          certifications={portfolio.certifications || []}
          projects={portfolio.projects || []}
          onOpenSection={handleSelectSection}
        />

        {/* Connected Dynamic Portfolio Sections */}
        {visibility.about !== false && (
          <AboutSection profile={portfolio.profile} about={portfolio.about} />
        )}
        {visibility.education !== false && (
          <EducationSection education={portfolio.education || []} />
        )}
        {visibility.skills !== false && (
          <SkillsSection skills={portfolio.skills || []} />
        )}
        {visibility.projects !== false && (
          <ProjectsSection projects={portfolio.projects || []} />
        )}
        {visibility.certifications !== false && (
          <CertificationsSection certifications={portfolio.certifications || []} />
        )}
        {visibility.contact !== false && (
          <ContactSection
            profile={portfolio.profile}
            socialLinks={portfolio.social_links || []}
          />
        )}
      </main>

      <PortfolioFooter
        brandName={portfolio.hero?.headline_name || portfolio.profile.full_name}
        footerText={portfolio.site_settings?.footer_text}
      />

      {toast && (
        <div className="toast-banner" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
