import { useCallback, useEffect, useState } from 'react';
import { fetchAllAdminData } from '../../services/adminApi';
import { LogoMark } from '../LogoMark';
import {
  AboutModule,
  HeroModule,
  MessagesModule,
  NotificationSettingsModule,
  OverviewModule,
  ProfileImageModule,
  ProfileModule,
  ResumeModule,
  WebsiteSettingsModule,
} from './AdminModules';
import {
  CertificationsModule,
  EducationModule,
  ProjectsModule,
  SkillsModule,
  SocialLinksModule,
} from './AdminCrudModules';
import '../../styles/adminDashboard.css';

const ADMIN_NAV = [
  { id: 'overview', label: '1. Dashboard Overview' },
  { id: 'profile', label: '2. Profile Management' },
  { id: 'hero', label: '3. Hero Section' },
  { id: 'about', label: '4. About Me' },
  { id: 'education', label: '5. Education' },
  { id: 'skills', label: '6. Skills' },
  { id: 'projects', label: '7. Projects' },
  { id: 'certifications', label: '8. Certifications' },
  { id: 'resume', label: '9. Resume PDF' },
  { id: 'profile-image', label: '10. Profile Image' },
  { id: 'social-links', label: '11. Social Links' },
  { id: 'messages', label: '12. Contact Messages' },
  { id: 'notifications', label: '13. Email Notifications' },
  { id: 'settings', label: '14. Website Settings' },
];

export function AdminDashboard({ session, onLogout, onNavigateHome }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [toast, setToast] = useState(null);

  const notify = useCallback((text, isError = false) => {
    setToast({ text, isError });
    window.clearTimeout(window.__adminDashToastTimer);
    window.__adminDashToastTimer = window.setTimeout(() => setToast(null), 3500);
  }, []);

  const refresh = useCallback(async () => {
    setLoadError('');
    try {
      const fresh = await fetchAllAdminData();
      setData(fresh);
    } catch (err) {
      if (err.status === 401) {
        onLogout();
        return;
      }
      const msg = err.message || 'Failed to load dashboard data.';
      setLoadError(msg);
      notify(msg, true);
    } finally {
      setLoading(false);
    }
  }, [notify, onLogout]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const unreadCount = data?.messages?.filter((m) => m.status === 'new').length || 0;
  const activeLabel = ADMIN_NAV.find((n) => n.id === activeTab)?.label || 'Admin Dashboard';

  const handleSelectTab = (id) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="dash-shell">
      <aside
        className={`dash-sidebar ${mobileMenuOpen ? 'dash-sidebar--open' : ''}`}
        aria-label="Admin navigation"
      >
        <div className="dash-brand-row">
          <div className="dash-brand">
            <LogoMark className="navbar__logo" />
            <span>Admin Panel</span>
          </div>

          <button
            type="button"
            className="dash-mobile-toggle"
            aria-label={mobileMenuOpen ? 'Close admin menu' : 'Open admin menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            {mobileMenuOpen ? (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
            {unreadCount > 0 && !mobileMenuOpen && (
              <span className="dash-toggle-dot" aria-hidden="true" />
            )}
          </button>
        </div>

        <nav className={`dash-nav ${mobileMenuOpen ? 'dash-nav--open' : ''}`}>
          {ADMIN_NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`dash-nav-btn ${activeTab === item.id ? 'dash-nav-btn--active' : ''}`}
              onClick={() => handleSelectTab(item.id)}
            >
              <span>{item.label}</span>
              {item.id === 'messages' && unreadCount > 0 && (
                <span className="dash-nav-count">{unreadCount}</span>
              )}
            </button>
          ))}
        </nav>

        <div className={`dash-sidebar-footer ${mobileMenuOpen ? 'dash-sidebar-footer--open' : ''}`}>
          <button
            type="button"
            className="dash-side-action"
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigateHome();
            }}
          >
            View Public Portfolio
          </button>
          <button
            type="button"
            className="dash-side-action dash-side-action--danger"
            onClick={() => {
              setMobileMenuOpen(false);
              onLogout();
            }}
          >
            Secure Logout
          </button>
        </div>
      </aside>

      <div className="dash-main">
        <header className="dash-topbar">
          <div>
            <h1 className="dash-topbar__title">{activeLabel}</h1>
            <p className="dash-topbar__sub">
              Signed in as <strong>{session.username}</strong> • Session expires{' '}
              {new Date(session.expires_at).toLocaleTimeString()}
            </p>
          </div>
          <div className="dash-topbar__right">
            <button type="button" className="btn btn--secondary dash-btn-sm" onClick={refresh}>
              Refresh Data
            </button>
          </div>
        </header>

        <main className="dash-content">
          {loading ? (
            <div className="dash-panel dash-loading">Loading live portfolio data...</div>
          ) : loadError && !data ? (
            <div className="dash-panel">
              <h2 className="dash-panel__title" style={{ color: '#991b1b', marginBottom: 8 }}>
                Failed to load Admin Dashboard data
              </h2>
              <p className="dash-item__meta" style={{ marginBottom: 14 }}>{loadError}</p>
              <button type="button" className="btn btn--primary dash-btn-sm" onClick={refresh}>
                Retry
              </button>
            </div>
          ) : (
            <>
              {activeTab === 'overview' && <OverviewModule data={data} onNavigate={setActiveTab} />}
              {activeTab === 'profile' && <ProfileModule profile={data.portfolio.profile} onSaved={refresh} notify={notify} />}
              {activeTab === 'hero' && <HeroModule hero={data.portfolio.hero} onSaved={refresh} notify={notify} />}
              {activeTab === 'about' && <AboutModule about={data.portfolio.about} onSaved={refresh} notify={notify} />}
              {activeTab === 'education' && <EducationModule items={data.portfolio.education} onSaved={refresh} notify={notify} />}
              {activeTab === 'skills' && <SkillsModule items={data.portfolio.skills} onSaved={refresh} notify={notify} />}
              {activeTab === 'projects' && <ProjectsModule items={data.portfolio.projects} onSaved={refresh} notify={notify} />}
              {activeTab === 'certifications' && <CertificationsModule items={data.portfolio.certifications} onSaved={refresh} notify={notify} />}
              {activeTab === 'resume' && <ResumeModule profile={data.portfolio.profile} onSaved={refresh} notify={notify} />}
              {activeTab === 'profile-image' && <ProfileImageModule profile={data.portfolio.profile} onSaved={refresh} notify={notify} />}
              {activeTab === 'social-links' && <SocialLinksModule items={data.portfolio.social_links} onSaved={refresh} notify={notify} />}
              {activeTab === 'messages' && <MessagesModule messages={data.messages} onSaved={refresh} notify={notify} />}
              {activeTab === 'notifications' && <NotificationSettingsModule notifications={data.notifications} onSaved={refresh} notify={notify} />}
              {activeTab === 'settings' && <WebsiteSettingsModule settings={data.portfolio.site_settings} onSaved={refresh} notify={notify} />}
            </>
          )}
        </main>
      </div>

      {toast && (
        <div className={`dash-toast ${toast.isError ? 'dash-toast--error' : ''}`} role="status">
          {toast.text}
        </div>
      )}
    </div>
  );
}
