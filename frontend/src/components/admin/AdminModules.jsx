import { useEffect, useState } from 'react';
import {
  deleteMessage,
  sendTestEmail,
  updateAbout,
  updateHero,
  updateMessageStatus,
  updateNotificationSettings,
  updateProfile,
  updateSiteSettings,
  uploadAsset,
} from '../../services/adminApi';

const VISIBILITY_KEYS = [
  ['about', 'About Me'],
  ['education', 'Education'],
  ['skills', 'Skills'],
  ['projects', 'Projects'],
  ['certifications', 'Certifications'],
  ['contact', 'Contact'],
];

export function OverviewModule({ data, onNavigate }) {
  const { portfolio, messages, health } = data;
  const unread = messages.filter((m) => m.status === 'new').length;

  return (
    <>
      <div className="dash-stats-grid">
        <div className="dash-stat-card">
          <div className="dash-stat-card__label">Education</div>
          <div className="dash-stat-card__value">{portfolio.education.length}</div>
        </div>
        <div className="dash-stat-card">
          <div className="dash-stat-card__label">Skills</div>
          <div className="dash-stat-card__value">{portfolio.skills.length}</div>
        </div>
        <div className="dash-stat-card">
          <div className="dash-stat-card__label">Projects</div>
          <div className="dash-stat-card__value">{portfolio.projects.length}</div>
        </div>
        <div className="dash-stat-card">
          <div className="dash-stat-card__label">Certifications</div>
          <div className="dash-stat-card__value">{portfolio.certifications.length}</div>
        </div>
        <div className="dash-stat-card">
          <div className="dash-stat-card__label">Social Links</div>
          <div className="dash-stat-card__value">{portfolio.social_links.length}</div>
        </div>
        <div className="dash-stat-card">
          <div className="dash-stat-card__label">Unread Messages</div>
          <div className="dash-stat-card__value">{unread}</div>
        </div>
        <div className="dash-stat-card">
          <div className="dash-stat-card__label">Database</div>
          <div className="dash-stat-card__value" style={{ fontSize: '1.05rem', marginTop: 8 }}>
            {health.supabase_configured ? 'Supabase Connected' : 'Local Fallback'}
          </div>
        </div>
        <div className="dash-stat-card">
          <div className="dash-stat-card__label">Storage Bucket</div>
          <div className="dash-stat-card__value" style={{ fontSize: '1.05rem', marginTop: 8 }}>
            {health.storage_bucket}
          </div>
        </div>
      </div>

      <div className="dash-panel">
        <div className="dash-panel__head">
          <h2 className="dash-panel__title">Quick Actions</h2>
        </div>
        <div className="dash-actions">
          <button type="button" className="btn btn--primary dash-btn-sm" onClick={() => onNavigate('projects')}>
            Manage Projects
          </button>
          <button type="button" className="btn btn--secondary dash-btn-sm" onClick={() => onNavigate('profile-image')}>
            Update Profile Photo
          </button>
          <button type="button" className="btn btn--secondary dash-btn-sm" onClick={() => onNavigate('resume')}>
            Upload Resume PDF
          </button>
          <button type="button" className="btn btn--secondary dash-btn-sm" onClick={() => onNavigate('messages')}>
            View Messages ({messages.length})
          </button>
        </div>
      </div>
    </>
  );
}

export function ProfileModule({ profile, onSaved, notify }) {
  const [form, setForm] = useState({
    full_name: profile.full_name || '',
    headline_degree: profile.headline_degree || '',
    email: profile.email || '',
    phone: profile.phone || '',
    summary: profile.summary || '',
    avatar_url: profile.avatar_url || '',
    resume_url: profile.resume_url || '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm({
      full_name: profile.full_name || '',
      headline_degree: profile.headline_degree || '',
      email: profile.email || '',
      phone: profile.phone || '',
      summary: profile.summary || '',
      avatar_url: profile.avatar_url || '',
      resume_url: profile.resume_url || '',
    });
  }, [profile]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form };
      if (!payload.email) delete payload.email;
      await updateProfile(payload);
      await onSaved();
      notify('Profile updated successfully.');
    } catch (err) {
      notify(err.message, true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="dash-panel">
      <div className="dash-panel__head">
        <h2 className="dash-panel__title">Profile Management</h2>
      </div>
      <form className="dash-form" onSubmit={handleSubmit}>
        <div className="dash-form-grid">
          <div className="dash-field">
            <label htmlFor="prof-name">Full Name</label>
            <input id="prof-name" required value={form.full_name} onChange={(e) => setForm((p) => ({ ...p, full_name: e.target.value }))} />
          </div>
          <div className="dash-field">
            <label htmlFor="prof-degree">Degree / Headline</label>
            <input id="prof-degree" required value={form.headline_degree} onChange={(e) => setForm((p) => ({ ...p, headline_degree: e.target.value }))} />
          </div>
          <div className="dash-field">
            <label htmlFor="prof-email">Contact Email</label>
            <input id="prof-email" type="email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} placeholder="you@example.com" />
          </div>
          <div className="dash-field">
            <label htmlFor="prof-phone">Phone Number</label>
            <input id="prof-phone" value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} placeholder="+91 XXXXX XXXXX" />
          </div>
          <div className="dash-field dash-field--full">
            <label htmlFor="prof-summary">Summary</label>
            <textarea id="prof-summary" rows={3} value={form.summary} onChange={(e) => setForm((p) => ({ ...p, summary: e.target.value }))} />
          </div>
        </div>
        <div className="dash-actions">
          <button type="submit" className="btn btn--primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}

export function HeroModule({ hero, onSaved, notify }) {
  const [form, setForm] = useState({ ...hero });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm({ ...hero });
  }, [hero]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateHero({
        role_badge: form.role_badge,
        headline_prefix: form.headline_prefix,
        headline_name: form.headline_name,
        headline_degree: form.headline_degree,
        summary: form.summary,
        primary_cta_label: form.primary_cta_label,
        secondary_cta_label: form.secondary_cta_label,
      });
      await onSaved();
      notify('Hero section updated.');
    } catch (err) {
      notify(err.message, true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="dash-panel">
      <div className="dash-panel__head">
        <h2 className="dash-panel__title">Hero Section Management</h2>
      </div>
      <form className="dash-form" onSubmit={handleSubmit}>
        <div className="dash-form-grid">
          <div className="dash-field">
            <label htmlFor="hero-badge">Role Badge</label>
            <input id="hero-badge" required value={form.role_badge || ''} onChange={(e) => setForm((p) => ({ ...p, role_badge: e.target.value }))} />
          </div>
          <div className="dash-field">
            <label htmlFor="hero-prefix">Headline Prefix</label>
            <input id="hero-prefix" required value={form.headline_prefix || ''} onChange={(e) => setForm((p) => ({ ...p, headline_prefix: e.target.value }))} />
          </div>
          <div className="dash-field">
            <label htmlFor="hero-name">Headline Name</label>
            <input id="hero-name" required value={form.headline_name || ''} onChange={(e) => setForm((p) => ({ ...p, headline_name: e.target.value }))} />
          </div>
          <div className="dash-field">
            <label htmlFor="hero-degree">Headline Degree Line</label>
            <input id="hero-degree" required value={form.headline_degree || ''} onChange={(e) => setForm((p) => ({ ...p, headline_degree: e.target.value }))} />
          </div>
          <div className="dash-field">
            <label htmlFor="hero-cta1">Primary Button Label</label>
            <input id="hero-cta1" required value={form.primary_cta_label || ''} onChange={(e) => setForm((p) => ({ ...p, primary_cta_label: e.target.value }))} />
          </div>
          <div className="dash-field">
            <label htmlFor="hero-cta2">Secondary Button Label</label>
            <input id="hero-cta2" required value={form.secondary_cta_label || ''} onChange={(e) => setForm((p) => ({ ...p, secondary_cta_label: e.target.value }))} />
          </div>
          <div className="dash-field dash-field--full">
            <label htmlFor="hero-summary">Subtitle</label>
            <textarea id="hero-summary" rows={3} required value={form.summary || ''} onChange={(e) => setForm((p) => ({ ...p, summary: e.target.value }))} />
          </div>
        </div>
        <div className="dash-actions">
          <button type="submit" className="btn btn--primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Hero Content'}
          </button>
        </div>
      </form>
    </div>
  );
}

export function AboutModule({ about, onSaved, notify }) {
  const [form, setForm] = useState({ ...about });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm({ ...about });
  }, [about]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateAbout({
        introduction: form.introduction,
        professional_description: form.professional_description,
        personal_summary: form.personal_summary,
      });
      await onSaved();
      notify('About Me content updated.');
    } catch (err) {
      notify(err.message, true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="dash-panel">
      <div className="dash-panel__head">
        <h2 className="dash-panel__title">About Me Management</h2>
      </div>
      <form className="dash-form" onSubmit={handleSubmit}>
        <div className="dash-field">
          <label htmlFor="about-intro">Profile Introduction</label>
          <textarea id="about-intro" rows={3} required minLength={5} value={form.introduction || ''} onChange={(e) => setForm((p) => ({ ...p, introduction: e.target.value }))} />
        </div>
        <div className="dash-field">
          <label htmlFor="about-prof">Professional Description</label>
          <textarea id="about-prof" rows={4} required minLength={5} value={form.professional_description || ''} onChange={(e) => setForm((p) => ({ ...p, professional_description: e.target.value }))} />
        </div>
        <div className="dash-field">
          <label htmlFor="about-sum">Personal Summary</label>
          <textarea id="about-sum" rows={4} required minLength={5} value={form.personal_summary || ''} onChange={(e) => setForm((p) => ({ ...p, personal_summary: e.target.value }))} />
        </div>
        <div className="dash-actions">
          <button type="submit" className="btn btn--primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save About Section'}
          </button>
        </div>
      </form>
    </div>
  );
}

export function ProfileImageModule({ profile, onSaved, notify }) {
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await uploadAsset('profiles', file);
      await updateProfile({ avatar_url: uploaded.url });
      await onSaved();
      notify(`Profile image uploaded to ${uploaded.storage_backend}.`);
    } catch (err) {
      notify(err.message, true);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="dash-panel">
      <div className="dash-panel__head">
        <h2 className="dash-panel__title">Profile Image Management</h2>
      </div>
      <div className="dash-media-preview">
        <img
          src={profile.avatar_url || '/profile.jpg'}
          alt="Current profile preview"
          className="dash-avatar-preview"
        />
        <div className="dash-form" style={{ flex: 1, minWidth: 220 }}>
          <p className="dash-item__meta">
            Upload a square JPG, PNG, or WebP portrait (max 5 MB). Saved directly to{' '}
            <code>portfolio-media/profiles/</code> and linked to your profile.
          </p>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="dash-file-input"
            onChange={handleUpload}
            disabled={uploading}
          />
          {uploading && <span className="dash-item__meta">Uploading image...</span>}
        </div>
      </div>
    </div>
  );
}

export function ResumeModule({ profile, onSaved, notify }) {
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await uploadAsset('resumes', file);
      await updateProfile({ resume_url: uploaded.url });
      await onSaved();
      notify(`Resume PDF uploaded to ${uploaded.storage_backend}.`);
    } catch (err) {
      notify(err.message, true);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="dash-panel">
      <div className="dash-panel__head">
        <h2 className="dash-panel__title">Resume PDF Management</h2>
      </div>
      <div className="dash-form">
        <div className="dash-item">
          <div className="dash-item__main">
            <div className="dash-item__title">Current Resume Link</div>
            <div className="dash-item__meta">
              {profile.resume_url ? (
                <a href={profile.resume_url} target="_blank" rel="noreferrer" style={{ color: 'var(--color-accent-blue)', fontWeight: 600 }}>
                  {profile.resume_url}
                </a>
              ) : (
                'No resume PDF uploaded yet.'
              )}
            </div>
          </div>
        </div>

        <label className="dash-field">
          <span>Upload / Replace Resume PDF (max 10 MB)</span>
          <input
            type="file"
            accept="application/pdf"
            className="dash-file-input"
            onChange={handleUpload}
            disabled={uploading}
          />
        </label>
        {uploading && <span className="dash-item__meta">Uploading PDF...</span>}
      </div>
    </div>
  );
}

export function MessagesModule({ messages, onSaved, notify }) {
  const [busyId, setBusyId] = useState('');
  const [selected, setSelected] = useState(null);

  const handleStatus = async (id, status) => {
    setBusyId(id);
    try {
      const updated = await updateMessageStatus(id, status);
      if (selected?.id === id) setSelected(updated);
      await onSaved();
      notify(`Message marked as ${status}.`);
    } catch (err) {
      notify(err.message, true);
    } finally {
      setBusyId('');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this contact message permanently?')) return;
    setBusyId(id);
    try {
      await deleteMessage(id);
      if (selected?.id === id) setSelected(null);
      await onSaved();
      notify('Message deleted.');
    } catch (err) {
      notify(err.message, true);
    } finally {
      setBusyId('');
    }
  };

  return (
    <div className="dash-panel">
      <div className="dash-panel__head">
        <h2 className="dash-panel__title">Contact Messages ({messages.length})</h2>
      </div>
      {messages.length === 0 ? (
        <p className="dash-item__meta">No contact messages yet.</p>
      ) : (
        <div className="dash-list">
          {messages.map((msg) => {
            const isUnread = msg.status === 'new';
            return (
              <div key={msg.id} className="dash-item">
                <div className="dash-item__main">
                  <div className="dash-item__title">
                    <span>{msg.subject}</span>
                    <span className={`dash-badge ${isUnread ? 'dash-badge--warn' : ''}`}>
                      {isUnread ? 'unread' : msg.status}
                    </span>
                    <span className="dash-badge">
                      {msg.email_sent ? 'Email Sent' : 'Email Not Sent'}
                    </span>
                  </div>
                  <p className="dash-item__meta" style={{ fontWeight: 600 }}>
                    {msg.name} &lt;{msg.email}&gt;
                  </p>
                  <p className="dash-item__meta" style={{ marginTop: 6 }}>
                    {msg.message.length > 140 ? `${msg.message.slice(0, 140)}...` : msg.message}
                  </p>
                </div>

                <div className="dash-actions">
                  <button
                    type="button"
                    className="btn btn--secondary dash-btn-sm"
                    onClick={() => setSelected(msg)}
                  >
                    View Details
                  </button>
                  <button
                    type="button"
                    className="btn btn--secondary dash-btn-sm"
                    disabled={busyId === msg.id}
                    onClick={() => handleStatus(msg.id, isUnread ? 'read' : 'new')}
                  >
                    {isUnread ? 'Mark Read' : 'Mark Unread'}
                  </button>
                  <select
                    aria-label="Message status"
                    value={msg.status}
                    disabled={busyId === msg.id}
                    onChange={(e) => handleStatus(msg.id, e.target.value)}
                    style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid var(--border-card)' }}
                  >
                    <option value="new">unread (new)</option>
                    <option value="read">read</option>
                    <option value="replied">replied</option>
                    <option value="archived">archived</option>
                  </select>
                  <button
                    type="button"
                    className="dash-btn-danger"
                    disabled={busyId === msg.id}
                    onClick={() => handleDelete(msg.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selected && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Message details"
          onClick={() => setSelected(null)}
        >
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{selected.subject}</h3>
              <button type="button" className="modal-close" onClick={() => setSelected(null)}>×</button>
            </div>
            <div className="dash-form">
              <p className="dash-item__meta"><strong>From:</strong> {selected.name} &lt;{selected.email}&gt;</p>
              <p className="dash-item__meta"><strong>Received:</strong> {selected.created_at ? new Date(selected.created_at).toLocaleString() : 'Unknown'}</p>
              <p className="dash-item__meta">
                <strong>Status:</strong> {selected.status} • <strong>Email Notification:</strong> {selected.email_sent ? 'Sent' : 'Not sent'}
              </p>
              <div className="modal-item" style={{ whiteSpace: 'pre-wrap' }}>
                {selected.message}
              </div>
              <div className="dash-actions">
                <a href={`mailto:${selected.email}?subject=Re: ${encodeURIComponent(selected.subject)}`} className="btn btn--primary dash-btn-sm">
                  Reply via Email
                </a>
                <button
                  type="button"
                  className="btn btn--secondary dash-btn-sm"
                  onClick={() => handleStatus(selected.id, selected.status === 'new' ? 'read' : 'new')}
                >
                  {selected.status === 'new' ? 'Mark Read' : 'Mark Unread'}
                </button>
                <button type="button" className="dash-btn-danger" onClick={() => handleDelete(selected.id)}>
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function NotificationSettingsModule({ notifications, onSaved, notify }) {
  const [form, setForm] = useState({ ...notifications });
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);

  useEffect(() => {
    setForm({ ...notifications });
  }, [notifications]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateNotificationSettings({
        notify_on_contact: Boolean(form.notify_on_contact),
        recipient_email: form.recipient_email || null,
        from_email: form.from_email,
        reply_to_sender: Boolean(form.reply_to_sender),
      });
      await onSaved();
      notify('Notification settings saved.');
    } catch (err) {
      notify(err.message, true);
    } finally {
      setSaving(false);
    }
  };

  const handleTestEmail = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const result = await sendTestEmail(form.recipient_email || undefined);
      setTestResult(result);
      notify(
        result.sent
          ? `Test email sent (ID: ${result.provider_id || 'confirmed'}).`
          : `Test email not sent: ${result.error || result.status}`,
        !result.sent
      );
    } catch (err) {
      setTestResult({ sent: false, status: 'failed', error: err.message });
      notify(err.message, true);
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="dash-panel">
      <div className="dash-panel__head">
        <h2 className="dash-panel__title">Email Notification Settings</h2>
      </div>
      <form className="dash-form" onSubmit={handleSubmit}>
        <label className="dash-checkbox-row">
          <input
            type="checkbox"
            checked={Boolean(form.notify_on_contact)}
            onChange={(e) => setForm((p) => ({ ...p, notify_on_contact: e.target.checked }))}
          />
          <span>Send email notification on new contact messages</span>
        </label>
        <label className="dash-checkbox-row">
          <input
            type="checkbox"
            checked={Boolean(form.reply_to_sender)}
            onChange={(e) => setForm((p) => ({ ...p, reply_to_sender: e.target.checked }))}
          />
          <span>Set Reply-To header to the sender&apos;s email</span>
        </label>
        <div className="dash-form-grid">
          <div className="dash-field">
            <label htmlFor="notif-rec">Recipient Email</label>
            <input id="notif-rec" type="email" value={form.recipient_email || ''} onChange={(e) => setForm((p) => ({ ...p, recipient_email: e.target.value }))} />
          </div>
          <div className="dash-field">
            <label htmlFor="notif-from">From Email</label>
            <input id="notif-from" value={form.from_email || ''} onChange={(e) => setForm((p) => ({ ...p, from_email: e.target.value }))} />
          </div>
        </div>
        <div className="dash-actions">
          <button type="submit" className="btn btn--primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Notification Settings'}
          </button>
          <button type="button" className="btn btn--secondary" disabled={testing} onClick={handleTestEmail}>
            {testing ? 'Sending Test...' : 'Send Test Email'}
          </button>
        </div>

        {testResult && (
          <div
            className="dash-item"
            style={{
              borderColor: testResult.sent ? '#16a34a' : '#dc2626',
              background: testResult.sent ? '#f0fdf4' : '#fef2f2',
            }}
          >
            <div className="dash-item__main">
              <div className="dash-item__title" style={{ color: testResult.sent ? '#166534' : '#991b1b' }}>
                {testResult.sent ? 'Delivery Confirmed by Resend' : `Delivery Failed (${testResult.status})`}
              </div>
              <p className="dash-item__meta" style={{ color: testResult.sent ? '#166534' : '#991b1b' }}>
                {testResult.sent
                  ? `Provider ID: ${testResult.provider_id || 'returned'} • Recipient: ${testResult.recipient}`
                  : testResult.error || 'Provider rejected request.'}
              </p>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}

export function WebsiteSettingsModule({ settings, onSaved, notify }) {
  const [form, setForm] = useState({ ...settings });
  const [visibility, setVisibility] = useState(() => {
    try {
      const saved = window.localStorage.getItem('portfolio-section-visibility');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return { about: true, education: true, skills: true, projects: true, certifications: true, contact: true };
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm({ ...settings });
  }, [settings]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateSiteSettings({
        site_title: form.site_title,
        default_theme: form.default_theme,
        footer_text: form.footer_text,
        maintenance_mode: Boolean(form.maintenance_mode),
      });
      window.localStorage.setItem('portfolio-section-visibility', JSON.stringify(visibility));
      await onSaved();
      notify('Website settings saved.');
    } catch (err) {
      notify(err.message, true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="dash-panel">
      <div className="dash-panel__head">
        <h2 className="dash-panel__title">Website Settings &amp; Section Visibility</h2>
      </div>
      <form className="dash-form" onSubmit={handleSubmit}>
        <div className="dash-form-grid">
          <div className="dash-field">
            <label htmlFor="site-title">Site Title</label>
            <input id="site-title" required value={form.site_title || ''} onChange={(e) => setForm((p) => ({ ...p, site_title: e.target.value }))} />
          </div>
          <div className="dash-field">
            <label htmlFor="site-theme">Default Theme</label>
            <select id="site-theme" value={form.default_theme || 'light'} onChange={(e) => setForm((p) => ({ ...p, default_theme: e.target.value }))}>
              <option value="light">Light (Reference Default)</option>
              <option value="dark">Dark</option>
            </select>
          </div>
          <div className="dash-field dash-field--full">
            <label htmlFor="site-footer">Footer Text</label>
            <input id="site-footer" value={form.footer_text || ''} onChange={(e) => setForm((p) => ({ ...p, footer_text: e.target.value }))} />
          </div>
        </div>

        <label className="dash-checkbox-row">
          <input
            type="checkbox"
            checked={Boolean(form.maintenance_mode)}
            onChange={(e) => setForm((p) => ({ ...p, maintenance_mode: e.target.checked }))}
          />
          <span>Maintenance Mode (Unpublish public portfolio)</span>
        </label>

        <div>
          <p className="dash-stat-card__label" style={{ marginBottom: 10 }}>Section Visibility</p>
          <div className="dash-visibility-grid">
            {VISIBILITY_KEYS.map(([key, label]) => (
              <label key={key} className="dash-vis-card">
                <span>{label}</span>
                <input
                  type="checkbox"
                  checked={visibility[key] !== false}
                  onChange={(e) => setVisibility((p) => ({ ...p, [key]: e.target.checked }))}
                />
              </label>
            ))}
          </div>
        </div>

        <div className="dash-actions">
          <button type="submit" className="btn btn--primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Website Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
