import { useEffect, useState } from 'react';
import {
  checkAdminSession,
  getAuthStatus,
  loginAdmin,
  logoutAdmin,
  recoverAdminPassword,
  setupAdminAccount,
} from '../services/adminAuth';
import { AdminDashboard } from './admin/AdminDashboard';
import { LogoMark } from './LogoMark';
import '../styles/admin.css';

export function AdminPortal({ onNavigateHome }) {
  const [loading, setLoading] = useState(true);
  const [authStatus, setAuthStatus] = useState({
    initialized: false,
    auth_configured: false,
    recovery_configured: false,
    session_ttl_minutes: 60,
  });
  const [session, setSession] = useState(null);
  const [mode, setMode] = useState('login'); // 'login' | 'setup' | 'recover'
  const [loginMode, setLoginMode] = useState('password'); // 'password' | 'secret'
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [form, setForm] = useState({
    username: 'admin',
    password: '',
    newPassword: '',
    adminSecretKey: '',
    recoveryKey: '',
  });

  useEffect(() => {
    let active = true;
    async function bootstrap() {
      try {
        const status = await getAuthStatus();
        if (!active) return;
        setAuthStatus(status);
        setMode(status.initialized ? 'login' : 'setup');

        try {
          const current = await checkAdminSession();
          if (active && current.authenticated) {
            setSession(current);
            if (window.location.pathname === '/admin/login') {
              window.history.replaceState({}, '', '/admin');
            }
          }
        } catch {
          if (active) {
            setSession(null);
            if (window.location.pathname !== '/admin/login') {
              window.history.replaceState({}, '', '/admin/login');
            }
          }
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Could not reach backend authentication API.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    bootstrap();
    return () => {
      active = false;
    };
  }, []);

  const handleSetup = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setNotice('');
    try {
      const res = await setupAdminAccount({
        username: form.username,
        admin_secret_key: form.adminSecretKey,
        password: form.password,
      });
      setSession({
        authenticated: true,
        username: res.username,
        expires_at: res.expires_at,
      });
      setAuthStatus((prev) => ({ ...prev, initialized: true }));
      window.history.replaceState({}, '', '/admin');
      setForm((prev) => ({ ...prev, password: '', adminSecretKey: '' }));
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setNotice('');
    try {
      const payload =
        loginMode === 'password'
          ? { password: form.password }
          : { admin_secret_key: form.adminSecretKey };
      const res = await loginAdmin(payload);
      setSession({
        authenticated: true,
        username: res.username,
        expires_at: res.expires_at,
      });
      window.history.replaceState({}, '', '/admin');
      setForm((prev) => ({ ...prev, password: '', adminSecretKey: '' }));
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRecover = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setNotice('');
    try {
      const res = await recoverAdminPassword({
        recovery_key: form.recoveryKey,
        new_password: form.newPassword,
      });
      setNotice(res.message);
      setMode('login');
      setLoginMode('password');
      setForm((prev) => ({ ...prev, recoveryKey: '', newPassword: '' }));
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    setError('');
    try {
      await logoutAdmin();
    } finally {
      setSession(null);
      setMode('login');
      window.history.replaceState({}, '', '/admin/login');
    }
  };

  if (!loading && session) {
    return (
      <AdminDashboard
        session={session}
        onLogout={handleLogout}
        onNavigateHome={onNavigateHome}
      />
    );
  }

  return (
    <div className="admin-shell">
      <header className="admin-header">
        <a
          href="/"
          className="admin-header__brand"
          onClick={(e) => {
            e.preventDefault();
            onNavigateHome();
          }}
        >
          <LogoMark className="navbar__logo" />
          <span>Admin Console</span>
        </a>

        <div className="admin-header__actions">
          <a
            href="/"
            className="admin-header__link"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome();
            }}
          >
            Back to Portfolio
          </a>
        </div>
      </header>

      <main className="admin-main">
        {loading ? (
          <div className="admin-card">
            <h1 className="admin-card__title">Checking Session...</h1>
            <p className="admin-card__subtitle">
              Verifying server-side HTTP-only session cookie.
            </p>
          </div>
        ) : session ? (
          <div className="admin-card admin-card--wide">
            <span className="admin-card__badge">Protected Session Active</span>
            <h1 className="admin-card__title">Welcome, {session.username}</h1>
            <p className="admin-card__subtitle">
              Your administrator session is authenticated via an HTTP-only cookie
              with CSRF protection enabled.
            </p>

            <div className="admin-status-grid">
              <div className="admin-stat">
                <div className="admin-stat__label">Session Status</div>
                <div className="admin-stat__value">Authenticated</div>
              </div>
              <div className="admin-stat">
                <div className="admin-stat__label">Expires At</div>
                <div className="admin-stat__value">
                  {new Date(session.expires_at).toLocaleString()}
                </div>
              </div>
              <div className="admin-stat">
                <div className="admin-stat__label">Protection</div>
                <div className="admin-stat__value">HttpOnly + SameSite + CSRF</div>
              </div>
              <div className="admin-stat">
                <div className="admin-stat__label">Admin CRUD APIs</div>
                <div className="admin-stat__value">Unlocked &amp; Ready</div>
              </div>
            </div>

            {error && <p className="admin-error" style={{ marginBottom: 14 }}>{error}</p>}

            <div className="admin-actions">
              <button
                type="button"
                className="btn btn--primary"
                onClick={handleLogout}
              >
                Secure Logout
              </button>
              <button
                type="button"
                className="btn btn--secondary"
                onClick={onNavigateHome}
              >
                View Public Portfolio
              </button>
            </div>
          </div>
        ) : (
          <div className="admin-card">
            <span className="admin-card__badge">Secure Admin Access</span>
            <div key={`heading-${mode}`} className="admin-panel-transition">
              <h1 className="admin-card__title">
                {mode === 'setup'
                  ? 'Initialize Admin Account'
                  : mode === 'recover'
                    ? 'Recover Admin Access'
                    : 'Administrator Login'}
              </h1>
              <p className="admin-card__subtitle">
                {mode === 'setup'
                  ? 'Use your server ADMIN_SECRET_KEY once to set a strong admin password.'
                  : mode === 'recover'
                    ? 'Reset your admin password using ADMIN_RECOVERY_KEY. All active sessions will be revoked.'
                    : 'Sign in to access protected portfolio administration routes.'}
              </p>
            </div>

            <div className="admin-tabs" role="tablist">
              {!authStatus.initialized && (
                <button
                  type="button"
                  role="tab"
                  className={`admin-tab ${mode === 'setup' ? 'admin-tab--active' : ''}`}
                  onClick={() => {
                    setMode('setup');
                    setError('');
                    setNotice('');
                  }}
                >
                  Setup
                </button>
              )}
              <button
                type="button"
                role="tab"
                className={`admin-tab ${mode === 'login' ? 'admin-tab--active' : ''}`}
                onClick={() => {
                  setMode('login');
                  setError('');
                  setNotice('');
                }}
              >
                Login
              </button>
              <button
                type="button"
                role="tab"
                className={`admin-tab ${mode === 'recover' ? 'admin-tab--active' : ''}`}
                onClick={() => {
                  setMode('recover');
                  setError('');
                  setNotice('');
                }}
              >
                Recover
              </button>
            </div>

            {error && <p className="admin-error" style={{ marginBottom: 14 }}>{error}</p>}
            {notice && <p className="admin-success" style={{ marginBottom: 14 }}>{notice}</p>}

            <div key={mode} className="admin-panel-transition">
              {mode === 'setup' && (
                <form className="contact-form" onSubmit={handleSetup}>
                  <div className="contact-field">
                    <label htmlFor="setup-username">Username</label>
                    <input
                      id="setup-username"
                      type="text"
                      required
                      minLength={3}
                      value={form.username}
                      onChange={(e) => setForm((p) => ({ ...p, username: e.target.value }))}
                    />
                  </div>
                  <div className="contact-field">
                    <label htmlFor="setup-secret">ADMIN_SECRET_KEY</label>
                    <input
                      id="setup-secret"
                      type="password"
                      required
                      value={form.adminSecretKey}
                      onChange={(e) => setForm((p) => ({ ...p, adminSecretKey: e.target.value }))}
                      placeholder="Enter server secret key"
                    />
                  </div>
                  <div className="contact-field">
                    <label htmlFor="setup-password">New Admin Password (min 10 chars)</label>
                    <input
                      id="setup-password"
                      type="password"
                      required
                      minLength={10}
                      value={form.password}
                      onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                      placeholder="Create a strong password"
                    />
                  </div>
                  <button type="submit" className="btn btn--primary" disabled={submitting}>
                    {submitting ? 'Initializing...' : 'Initialize & Sign In'}
                  </button>
                </form>
              )}

              {mode === 'login' && (
                <form className="contact-form" onSubmit={handleLogin}>
                  <div className="admin-tabs" style={{ marginBottom: 6 }}>
                    <button
                      type="button"
                      className={`admin-tab ${loginMode === 'password' ? 'admin-tab--active' : ''}`}
                      onClick={() => setLoginMode('password')}
                    >
                      Password
                    </button>
                    <button
                      type="button"
                      className={`admin-tab ${loginMode === 'secret' ? 'admin-tab--active' : ''}`}
                      onClick={() => setLoginMode('secret')}
                    >
                      Secret Key
                    </button>
                  </div>

                  <div key={loginMode} className="admin-field-transition">
                    {loginMode === 'password' ? (
                      <div className="contact-field">
                        <label htmlFor="login-password">Admin Password</label>
                        <input
                          id="login-password"
                          type="password"
                          required
                          value={form.password}
                          onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                          placeholder="Enter admin password"
                        />
                      </div>
                    ) : (
                      <div className="contact-field">
                        <label htmlFor="login-secret">ADMIN_SECRET_KEY</label>
                        <input
                          id="login-secret"
                          type="password"
                          required
                          value={form.adminSecretKey}
                          onChange={(e) => setForm((p) => ({ ...p, adminSecretKey: e.target.value }))}
                          placeholder="Enter server secret key"
                        />
                      </div>
                    )}
                  </div>

                  <button type="submit" className="btn btn--primary" disabled={submitting}>
                    {submitting ? 'Signing In...' : 'Sign In'}
                  </button>
                </form>
              )}

              {mode === 'recover' && (
                <form className="contact-form" onSubmit={handleRecover}>
                  <div className="contact-field">
                    <label htmlFor="recover-key">ADMIN_RECOVERY_KEY</label>
                    <input
                      id="recover-key"
                      type="password"
                      required
                      value={form.recoveryKey}
                      onChange={(e) => setForm((p) => ({ ...p, recoveryKey: e.target.value }))}
                      placeholder="Enter server recovery key"
                    />
                  </div>
                  <div className="contact-field">
                    <label htmlFor="recover-password">New Password (min 10 chars)</label>
                    <input
                      id="recover-password"
                      type="password"
                      required
                      minLength={10}
                      value={form.newPassword}
                      onChange={(e) => setForm((p) => ({ ...p, newPassword: e.target.value }))}
                      placeholder="Enter new strong password"
                    />
                  </div>
                  <button type="submit" className="btn btn--primary" disabled={submitting}>
                    {submitting ? 'Resetting...' : 'Reset Admin Password'}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
