import { useState } from 'react';
import { createItem, deleteItem, updateItem, uploadAsset } from '../../services/adminApi';

export function EducationModule({ items, onSaved, notify }) {
  const empty = { degree: '', institution: '', period: '', summary: '', display_order: 0 };
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, display_order: Number(form.display_order) || 0 };
      if (editingId) {
        await updateItem('education', editingId, payload);
        notify('Education entry updated.');
      } else {
        await createItem('education', payload);
        notify('Education entry added.');
      }
      setForm(empty);
      setEditingId(null);
      await onSaved();
    } catch (err) {
      notify(err.message, true);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this education entry?')) return;
    try {
      await deleteItem('education', id);
      await onSaved();
      notify('Education entry deleted.');
    } catch (err) {
      notify(err.message, true);
    }
  };

  return (
    <>
      <div className="dash-panel">
        <div className="dash-panel__head">
          <h2 className="dash-panel__title">{editingId ? 'Edit Education' : 'Add Education'}</h2>
        </div>
        <form className="dash-form" onSubmit={handleSubmit}>
          <div className="dash-form-grid">
            <div className="dash-field">
              <label>Degree</label>
              <input required value={form.degree} onChange={(e) => setForm((p) => ({ ...p, degree: e.target.value }))} />
            </div>
            <div className="dash-field">
              <label>Institution</label>
              <input required value={form.institution} onChange={(e) => setForm((p) => ({ ...p, institution: e.target.value }))} />
            </div>
            <div className="dash-field">
              <label>Duration / Period</label>
              <input value={form.period} onChange={(e) => setForm((p) => ({ ...p, period: e.target.value }))} placeholder="e.g. 2022 – 2026" />
            </div>
            <div className="dash-field">
              <label>Display Order</label>
              <input type="number" min={0} value={form.display_order} onChange={(e) => setForm((p) => ({ ...p, display_order: e.target.value }))} />
            </div>
            <div className="dash-field dash-field--full">
              <label>Description</label>
              <textarea rows={2} value={form.summary} onChange={(e) => setForm((p) => ({ ...p, summary: e.target.value }))} />
            </div>
          </div>
          <div className="dash-actions">
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Update Entry' : 'Add Education'}
            </button>
            {editingId && (
              <button type="button" className="btn btn--secondary dash-btn-sm" onClick={() => { setEditingId(null); setForm(empty); }}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="dash-panel">
        <h2 className="dash-panel__title" style={{ marginBottom: 14 }}>Saved Education ({items.length})</h2>
        <div className="dash-list">
          {items.map((item) => (
            <div key={item.id} className="dash-item">
              <div className="dash-item__main">
                <div className="dash-item__title">{item.degree} {item.period && <span className="dash-badge">{item.period}</span>}</div>
                <div className="dash-item__meta">{item.institution}</div>
                {item.summary && <div className="dash-item__meta">{item.summary}</div>}
              </div>
              <div className="dash-actions">
                <button type="button" className="btn btn--secondary dash-btn-sm" onClick={() => { setEditingId(item.id); setForm({ degree: item.degree, institution: item.institution, period: item.period || '', summary: item.summary || '', display_order: item.display_order || 0 }); }}>
                  Edit
                </button>
                <button type="button" className="dash-btn-danger" onClick={() => handleDelete(item.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export function SkillsModule({ items, onSaved, notify }) {
  const empty = { name: '', category: 'Languages', proficiency: 75, display_order: 0 };
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        proficiency: form.proficiency === '' ? null : Number(form.proficiency),
        display_order: Number(form.display_order) || 0,
      };
      if (editingId) {
        await updateItem('skills', editingId, payload);
        notify('Skill updated.');
      } else {
        await createItem('skills', payload);
        notify('Skill added.');
      }
      setForm(empty);
      setEditingId(null);
      await onSaved();
    } catch (err) {
      notify(err.message, true);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this skill?')) return;
    try {
      await deleteItem('skills', id);
      await onSaved();
      notify('Skill deleted.');
    } catch (err) {
      notify(err.message, true);
    }
  };

  return (
    <>
      <div className="dash-panel">
        <h2 className="dash-panel__title" style={{ marginBottom: 14 }}>{editingId ? 'Edit Skill' : 'Add Skill'}</h2>
        <form className="dash-form" onSubmit={handleSubmit}>
          <div className="dash-form-grid">
            <div className="dash-field">
              <label>Skill Name</label>
              <input required value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
            </div>
            <div className="dash-field">
              <label>Category</label>
              <input required value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} />
            </div>
            <div className="dash-field">
              <label>Proficiency (0–100)</label>
              <input type="number" min={0} max={100} value={form.proficiency} onChange={(e) => setForm((p) => ({ ...p, proficiency: e.target.value }))} />
            </div>
            <div className="dash-field">
              <label>Display Order</label>
              <input type="number" min={0} value={form.display_order} onChange={(e) => setForm((p) => ({ ...p, display_order: e.target.value }))} />
            </div>
          </div>
          <div className="dash-actions">
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Update Skill' : 'Add Skill'}
            </button>
            {editingId && (
              <button type="button" className="btn btn--secondary dash-btn-sm" onClick={() => { setEditingId(null); setForm(empty); }}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="dash-panel">
        <h2 className="dash-panel__title" style={{ marginBottom: 14 }}>Saved Skills ({items.length})</h2>
        <div className="dash-list">
          {items.map((item) => (
            <div key={item.id} className="dash-item">
              <div className="dash-item__main">
                <div className="dash-item__title">
                  {item.name} <span className="dash-badge">{item.category}</span>
                  {item.proficiency != null && <span className="dash-badge">{item.proficiency}%</span>}
                </div>
              </div>
              <div className="dash-actions">
                <button type="button" className="btn btn--secondary dash-btn-sm" onClick={() => { setEditingId(item.id); setForm({ name: item.name, category: item.category, proficiency: item.proficiency ?? '', display_order: item.display_order || 0 }); }}>Edit</button>
                <button type="button" className="dash-btn-danger" onClick={() => handleDelete(item.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export function ProjectsModule({ items, onSaved, notify }) {
  const empty = { title: '', description: '', tech_stack: '', image_url: '', repo_url: '', live_url: '', featured: true, display_order: 0 };
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadAsset('projects', file);
      setForm((p) => ({ ...p, image_url: res.url }));
      notify('Project image uploaded.');
    } catch (err) {
      notify(err.message, true);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        description: form.description,
        tech_stack: form.tech_stack.split(',').map((s) => s.trim()).filter(Boolean),
        image_url: form.image_url || null,
        repo_url: form.repo_url || null,
        live_url: form.live_url || null,
        featured: Boolean(form.featured),
        display_order: Number(form.display_order) || 0,
      };
      if (editingId) {
        await updateItem('projects', editingId, payload);
        notify('Project updated.');
      } else {
        await createItem('projects', payload);
        notify('Project created.');
      }
      setForm(empty);
      setEditingId(null);
      await onSaved();
    } catch (err) {
      notify(err.message, true);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this project permanently?')) return;
    try {
      await deleteItem('projects', id);
      await onSaved();
      notify('Project deleted.');
    } catch (err) {
      notify(err.message, true);
    }
  };

  return (
    <>
      <div className="dash-panel">
        <h2 className="dash-panel__title" style={{ marginBottom: 14 }}>{editingId ? 'Edit Project' : 'Add Project'}</h2>
        <form className="dash-form" onSubmit={handleSubmit}>
          <div className="dash-form-grid">
            <div className="dash-field">
              <label>Project Title</label>
              <input required value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} />
            </div>
            <div className="dash-field">
              <label>Tech Stack (comma separated)</label>
              <input value={form.tech_stack} onChange={(e) => setForm((p) => ({ ...p, tech_stack: e.target.value }))} placeholder="Python, FastAPI, React" />
            </div>
            <div className="dash-field">
              <label>GitHub URL</label>
              <input value={form.repo_url} onChange={(e) => setForm((p) => ({ ...p, repo_url: e.target.value }))} placeholder="https://github.com/..." />
            </div>
            <div className="dash-field">
              <label>Live Demo URL</label>
              <input value={form.live_url} onChange={(e) => setForm((p) => ({ ...p, live_url: e.target.value }))} placeholder="https://..." />
            </div>
            <div className="dash-field dash-field--full">
              <label>Description</label>
              <textarea rows={3} required minLength={5} value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />
            </div>
            <div className="dash-field">
              <label>Upload Project Image (JPG/PNG/WebP)</label>
              <input type="file" accept="image/jpeg,image/png,image/webp" className="dash-file-input" onChange={handleImageUpload} disabled={uploading} />
            </div>
            <div className="dash-field">
              <label>Display Order</label>
              <input type="number" min={0} value={form.display_order} onChange={(e) => setForm((p) => ({ ...p, display_order: e.target.value }))} />
            </div>
          </div>
          <label className="dash-checkbox-row">
            <input type="checkbox" checked={Boolean(form.featured)} onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))} />
            <span>Published / Featured on portfolio</span>
          </label>
          <div className="dash-actions">
            <button type="submit" className="btn btn--primary" disabled={saving || uploading}>
              {saving ? 'Saving...' : editingId ? 'Update Project' : 'Add Project'}
            </button>
            {editingId && (
              <button type="button" className="btn btn--secondary dash-btn-sm" onClick={() => { setEditingId(null); setForm(empty); }}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="dash-panel">
        <h2 className="dash-panel__title" style={{ marginBottom: 14 }}>Saved Projects ({items.length})</h2>
        <div className="dash-list">
          {items.map((item) => (
            <div key={item.id} className="dash-item">
              {item.image_url && <img src={item.image_url} alt={item.title} className="dash-project-thumb" />}
              <div className="dash-item__main">
                <div className="dash-item__title">
                  {item.title}
                  <span className="dash-badge">{item.featured ? 'Published' : 'Draft'}</span>
                </div>
                <div className="dash-item__meta">{item.description}</div>
              </div>
              <div className="dash-actions">
                <button type="button" className="btn btn--secondary dash-btn-sm" onClick={() => { setEditingId(item.id); setForm({ title: item.title, description: item.description, tech_stack: (item.tech_stack || []).join(', '), image_url: item.image_url || '', repo_url: item.repo_url || '', live_url: item.live_url || '', featured: Boolean(item.featured), display_order: item.display_order || 0 }); }}>Edit</button>
                <button type="button" className="dash-btn-danger" onClick={() => handleDelete(item.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export function CertificationsModule({ items, onSaved, notify }) {
  const empty = { title: '', issuer: '', issued_at: '', credential_url: '', file_url: '', display_order: 0 };
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadAsset('certificates', file);
      setForm((p) => ({ ...p, file_url: res.url }));
      notify('Certificate file uploaded.');
    } catch (err) {
      notify(err.message, true);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, credential_url: form.credential_url || null, file_url: form.file_url || null, display_order: Number(form.display_order) || 0 };
      if (editingId) {
        await updateItem('certifications', editingId, payload);
        notify('Certification updated.');
      } else {
        await createItem('certifications', payload);
        notify('Certification added.');
      }
      setForm(empty);
      setEditingId(null);
      await onSaved();
    } catch (err) {
      notify(err.message, true);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this certification?')) return;
    try {
      await deleteItem('certifications', id);
      await onSaved();
      notify('Certification deleted.');
    } catch (err) {
      notify(err.message, true);
    }
  };

  return (
    <>
      <div className="dash-panel">
        <h2 className="dash-panel__title" style={{ marginBottom: 14 }}>{editingId ? 'Edit Certification' : 'Add Certification'}</h2>
        <form className="dash-form" onSubmit={handleSubmit}>
          <div className="dash-form-grid">
            <div className="dash-field">
              <label>Certificate Name</label>
              <input required value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} />
            </div>
            <div className="dash-field">
              <label>Issuer</label>
              <input required value={form.issuer} onChange={(e) => setForm((p) => ({ ...p, issuer: e.target.value }))} />
            </div>
            <div className="dash-field">
              <label>Date</label>
              <input value={form.issued_at} onChange={(e) => setForm((p) => ({ ...p, issued_at: e.target.value }))} placeholder="e.g. 2026" />
            </div>
            <div className="dash-field">
              <label>Certificate URL</label>
              <input value={form.credential_url} onChange={(e) => setForm((p) => ({ ...p, credential_url: e.target.value }))} placeholder="https://..." />
            </div>
            <div className="dash-field">
              <label>Upload Certificate (PDF/Image)</label>
              <input type="file" accept="application/pdf,image/jpeg,image/png,image/webp" className="dash-file-input" onChange={handleFileUpload} disabled={uploading} />
            </div>
            <div className="dash-field">
              <label>Display Order</label>
              <input type="number" min={0} value={form.display_order} onChange={(e) => setForm((p) => ({ ...p, display_order: e.target.value }))} />
            </div>
          </div>
          <div className="dash-actions">
            <button type="submit" className="btn btn--primary" disabled={saving || uploading}>
              {saving ? 'Saving...' : editingId ? 'Update Certification' : 'Add Certification'}
            </button>
            {editingId && (
              <button type="button" className="btn btn--secondary dash-btn-sm" onClick={() => { setEditingId(null); setForm(empty); }}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="dash-panel">
        <h2 className="dash-panel__title" style={{ marginBottom: 14 }}>Saved Certifications ({items.length})</h2>
        <div className="dash-list">
          {items.map((item) => (
            <div key={item.id} className="dash-item">
              <div className="dash-item__main">
                <div className="dash-item__title">{item.title} {item.issued_at && <span className="dash-badge">{item.issued_at}</span>}</div>
                <div className="dash-item__meta">{item.issuer}</div>
              </div>
              <div className="dash-actions">
                <button type="button" className="btn btn--secondary dash-btn-sm" onClick={() => { setEditingId(item.id); setForm({ title: item.title, issuer: item.issuer, issued_at: item.issued_at || '', credential_url: item.credential_url || '', file_url: item.file_url || '', display_order: item.display_order || 0 }); }}>Edit</button>
                <button type="button" className="dash-btn-danger" onClick={() => handleDelete(item.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export function SocialLinksModule({ items, onSaved, notify }) {
  const empty = { platform: '', label: '', url: '', icon_key: 'link', display_order: 0 };
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, display_order: Number(form.display_order) || 0 };
      if (editingId) {
        await updateItem('social-links', editingId, payload);
        notify('Social link updated.');
      } else {
        await createItem('social-links', payload);
        notify('Social link added.');
      }
      setForm(empty);
      setEditingId(null);
      await onSaved();
    } catch (err) {
      notify(err.message, true);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this social link?')) return;
    try {
      await deleteItem('social-links', id);
      await onSaved();
      notify('Social link deleted.');
    } catch (err) {
      notify(err.message, true);
    }
  };

  return (
    <>
      <div className="dash-panel">
        <h2 className="dash-panel__title" style={{ marginBottom: 14 }}>{editingId ? 'Edit Social Link' : 'Add Social Link'}</h2>
        <form className="dash-form" onSubmit={handleSubmit}>
          <div className="dash-form-grid">
            <div className="dash-field">
              <label>Platform Key</label>
              <input required value={form.platform} onChange={(e) => setForm((p) => ({ ...p, platform: e.target.value }))} placeholder="github" />
            </div>
            <div className="dash-field">
              <label>Display Label</label>
              <input required value={form.label} onChange={(e) => setForm((p) => ({ ...p, label: e.target.value }))} placeholder="GitHub" />
            </div>
            <div className="dash-field">
              <label>URL</label>
              <input required value={form.url} onChange={(e) => setForm((p) => ({ ...p, url: e.target.value }))} placeholder="https://github.com/..." />
            </div>
            <div className="dash-field">
              <label>Icon Key</label>
              <input required value={form.icon_key} onChange={(e) => setForm((p) => ({ ...p, icon_key: e.target.value }))} placeholder="github / linkedin / code / instagram" />
            </div>
          </div>
          <div className="dash-actions">
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Update Link' : 'Add Social Link'}
            </button>
            {editingId && (
              <button type="button" className="btn btn--secondary dash-btn-sm" onClick={() => { setEditingId(null); setForm(empty); }}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="dash-panel">
        <h2 className="dash-panel__title" style={{ marginBottom: 14 }}>Saved Social Links ({items.length})</h2>
        <div className="dash-list">
          {items.map((item) => (
            <div key={item.id} className="dash-item">
              <div className="dash-item__main">
                <div className="dash-item__title">{item.label} <span className="dash-badge">{item.platform}</span></div>
                <div className="dash-item__meta">{item.url}</div>
              </div>
              <div className="dash-actions">
                <button type="button" className="btn btn--secondary dash-btn-sm" onClick={() => { setEditingId(item.id); setForm({ platform: item.platform, label: item.label, url: item.url, icon_key: item.icon_key, display_order: item.display_order || 0 }); }}>Edit</button>
                <button type="button" className="dash-btn-danger" onClick={() => handleDelete(item.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
