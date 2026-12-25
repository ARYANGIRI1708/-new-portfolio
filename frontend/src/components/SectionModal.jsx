import { useState } from 'react';
import { sendContactMessage } from '../services/api';
import '../styles/modals.css';

export function SectionModal({ sectionId, portfolio, onClose }) {
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState('');

  if (!sectionId || sectionId === 'home') {
    return null;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setFeedback('');

    try {
      const result = await sendContactMessage(formState);
      setFeedback(result.message || 'Message received successfully.');
      setFormState({ name: '', email: '', subject: '', message: '' });
    } catch {
      setFeedback(
        'Backend API is offline right now. Start FastAPI on port 8000 to send messages.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const titleMap = {
    about: 'About Me',
    education: 'Education',
    skills: 'Skills',
    certifications: 'Certifications',
    projects: 'Projects',
    contact: 'Contact Me',
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={titleMap[sectionId] || 'Details'}
      onClick={onClose}
    >
      <div className="modal-panel" onClick={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{titleMap[sectionId]}</h2>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close modal"
          >
            ×
          </button>
        </div>

        {sectionId === 'about' && (
          <div className="modal-list">
            <div className="modal-item">
              <div className="modal-item__title">
                {portfolio.profile.full_name} — {portfolio.profile.headline_degree}
              </div>
              <p className="modal-item__meta">{portfolio.profile.summary}</p>
            </div>
          </div>
        )}

        {sectionId === 'education' && (
          <div className="modal-list">
            {portfolio.education.map((item) => (
              <div key={item.id} className="modal-item">
                <div className="modal-item__title">{item.degree}</div>
                <p className="modal-item__meta">
                  {item.institution}
                  {item.period ? ` • ${item.period}` : ''}
                </p>
              </div>
            ))}
          </div>
        )}

        {sectionId === 'skills' && (
          <div className="modal-tags">
            {portfolio.skills.map((skill) => (
              <span key={skill.id} className="modal-tag">
                {skill.name}
              </span>
            ))}
          </div>
        )}

        {sectionId === 'certifications' && (
          <div className="modal-list">
            {portfolio.certifications.map((cert) => (
              <div key={cert.id} className="modal-item">
                <div className="modal-item__title">{cert.title}</div>
                <p className="modal-item__meta">{cert.issuer}</p>
              </div>
            ))}
          </div>
        )}

        {sectionId === 'projects' && (
          <div className="modal-list">
            {portfolio.projects.map((project) => (
              <div key={project.id} className="modal-item">
                <div className="modal-item__title">{project.title}</div>
                <p className="modal-item__meta">{project.description}</p>
                {project.tech_stack?.length > 0 && (
                  <div className="modal-tags" style={{ marginTop: 10 }}>
                    {project.tech_stack.map((tech) => (
                      <span key={tech} className="modal-tag">
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {sectionId === 'contact' && (
          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="contact-field">
              <label htmlFor="contact-name">Name</label>
              <input
                id="contact-name"
                type="text"
                required
                minLength={2}
                value={formState.name}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="Your name"
              />
            </div>

            <div className="contact-field">
              <label htmlFor="contact-email">Email</label>
              <input
                id="contact-email"
                type="email"
                required
                value={formState.email}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, email: e.target.value }))
                }
                placeholder="you@example.com"
              />
            </div>

            <div className="contact-field">
              <label htmlFor="contact-subject">Subject</label>
              <input
                id="contact-subject"
                type="text"
                required
                minLength={2}
                value={formState.subject}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, subject: e.target.value }))
                }
                placeholder="Project inquiry"
              />
            </div>

            <div className="contact-field">
              <label htmlFor="contact-message">Message</label>
              <textarea
                id="contact-message"
                rows={4}
                required
                minLength={10}
                value={formState.message}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, message: e.target.value }))
                }
                placeholder="Write your message..."
              />
            </div>

            {feedback && <p className="contact-feedback">{feedback}</p>}

            <button
              type="submit"
              className="btn btn--primary"
              disabled={submitting}
            >
              {submitting ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
