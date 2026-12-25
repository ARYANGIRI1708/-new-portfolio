import { useMemo, useState } from 'react';
import { sendContactMessage } from '../services/api';
import {
  ArrowUpIcon,
  BriefcaseIcon,
  CodeDiamondIcon,
  ExternalLinkIcon,
  GitHubIcon,
  GraduationCapIcon,
  InstagramIcon,
  LinkedInIcon,
  MailIcon,
  PhoneIcon,
  ShieldIcon,
  TrophyIcon,
} from './Icons';
import '../styles/sections.css';

function SectionHeader({ pill, title, accent }) {
  return (
    <div className="section-heading">
      <span className="section-heading__pill">{pill}</span>
      <h2 className="section-heading__title">
        {title}{' '}
        {accent && <span className="section-heading__accent">{accent}</span>}
      </h2>
      <span className="section-heading__bar" aria-hidden="true" />
    </div>
  );
}

export function AboutSection({ profile, about }) {
  return (
    <section id="about" className="portfolio-section portfolio-section--alt">
      <div className="portfolio-section__inner">
        <SectionHeader pill="Get To Know Me" title="About" accent="Me" />

        <div className="about-grid">
          <article className="section-card">
            <span className="about-card__label">Introduction</span>
            <h3 className="about-card__title">Profile Introduction</h3>
            <p className="about-card__text">
              {about?.introduction ||
                profile.about_intro ||
                `Hi, I'm ${profile.full_name} — ${profile.headline_degree} student focused on software development.`}
            </p>
          </article>

          <article className="section-card">
            <span className="about-card__label">Focus</span>
            <h3 className="about-card__title">Professional Description</h3>
            <p className="about-card__text">
              {about?.professional_description ||
                profile.about_description ||
                profile.summary}
            </p>
          </article>

          <article className="section-card">
            <span className="about-card__label">Summary</span>
            <h3 className="about-card__title">Personal Summary</h3>
            <p className="about-card__text">
              {about?.personal_summary ||
                profile.about_summary ||
                'Add your personal summary, learning goals, and interests here.'}
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}

export function EducationSection({ education }) {
  return (
    <section id="education" className="portfolio-section">
      <div className="portfolio-section__inner">
        <SectionHeader pill="Academic Background" title="My" accent="Education" />

        <div className="education-list">
          {education.map((item) => (
            <article key={item.id} className="section-card education-card">
              <span className="education-card__icon" aria-hidden="true">
                <GraduationCapIcon />
              </span>

              <div className="education-card__body">
                <div className="education-card__header">
                  <h3 className="education-card__degree">{item.degree}</h3>
                  {item.period && (
                    <span className="education-card__period">{item.period}</span>
                  )}
                </div>
                <p className="education-card__institution">{item.institution}</p>
                {item.summary && (
                  <p className="education-card__desc">{item.summary}</p>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SkillsSection({ skills }) {
  const grouped = useMemo(() => {
    const groups = new Map();
    skills.forEach((skill) => {
      const cat = skill.category || 'Core';
      if (!groups.has(cat)) {
        groups.set(cat, []);
      }
      groups.get(cat).push(skill);
    });
    return Array.from(groups.entries());
  }, [skills]);

  return (
    <section id="skills" className="portfolio-section portfolio-section--alt">
      <div className="portfolio-section__inner">
        <SectionHeader pill="Technical Toolkit" title="My" accent="Skills" />

        <div className="skills-grid">
          {grouped.map(([category, items]) => (
            <article key={category} className="section-card">
              <h3 className="skill-group__title">{category}</h3>

              <div className="skill-items">
                {items.map((skill) => (
                  <div key={skill.id} className="skill-item">
                    <div className="skill-item__row">
                      <span className="skill-item__name">{skill.name}</span>
                      {typeof skill.proficiency === 'number' && (
                        <span className="skill-item__level">
                          {skill.proficiency}%
                        </span>
                      )}
                    </div>
                    {typeof skill.proficiency === 'number' && (
                      <div
                        className="skill-item__track"
                        role="progressbar"
                        aria-valuenow={skill.proficiency}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`${skill.name} proficiency`}
                      >
                        <div
                          className="skill-item__fill"
                          style={{ width: `${skill.proficiency}%` }}
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ProjectsSection({ projects }) {
  const publishedProjects = projects.filter((project) => project.featured !== false);

  return (
    <section id="projects" className="portfolio-section">
      <div className="portfolio-section__inner">
        <SectionHeader pill="Selected Work" title="Featured" accent="Projects" />

        {publishedProjects.length === 0 ? (
          <div className="section-card">
            <p className="project-card__desc">
              No completed projects published yet.
            </p>
          </div>
        ) : (
        <div className="projects-grid">
          {publishedProjects.map((project) => (
            <article key={project.id} className="section-card project-card">
              <div className="project-card__media">
                {project.image_url ? (
                  <img src={project.image_url} alt={`${project.title} preview`} />
                ) : (
                  <div className="project-card__placeholder">
                    <BriefcaseIcon />
                    <span>Project Preview Image</span>
                  </div>
                )}
              </div>

              <div className="project-card__body">
                <h3 className="project-card__title">{project.title}</h3>
                <p className="project-card__desc">{project.description}</p>

                {project.tech_stack?.length > 0 && (
                  <div className="project-card__tags">
                    {project.tech_stack.map((tech) => (
                      <span key={tech} className="project-card__tag">
                        {tech}
                      </span>
                    ))}
                  </div>
                )}

                <div className="project-card__links">
                  {project.repo_url && (
                    <a
                      href={project.repo_url}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn--primary project-link"
                    >
                      <GitHubIcon width="15" height="15" />
                      <span>GitHub</span>
                    </a>
                  )}
                  {project.live_url && (
                    <a
                      href={project.live_url}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn--secondary project-link"
                    >
                      <ExternalLinkIcon width="15" height="15" />
                      <span>Live Demo</span>
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
        )}
      </div>
    </section>
  );
}

export function CertificationsSection({ certifications }) {
  return (
    <section
      id="certifications"
      className="portfolio-section portfolio-section--alt"
    >
      <div className="portfolio-section__inner">
        <SectionHeader
          pill="Credentials"
          title="My"
          accent="Certifications"
        />

        <div className="certs-grid">
          {certifications.map((cert) => (
            <article key={cert.id} className="section-card cert-card">
              <div className="cert-card__top">
                <span className="cert-card__icon" aria-hidden="true">
                  <TrophyIcon />
                </span>
                <div>
                  <h3 className="cert-card__title">{cert.title}</h3>
                  <p className="cert-card__issuer">{cert.issuer}</p>
                </div>
              </div>

              <div className="cert-card__meta">
                <span>{cert.issued_at || ''}</span>
                {(cert.credential_url || cert.file_url) && (
                  <a
                    href={cert.credential_url || cert.file_url}
                    target="_blank"
                    rel="noreferrer"
                    className="cert-card__link"
                  >
                    <span>View Certificate</span>
                    <ExternalLinkIcon width="13" height="13" />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ContactSection({ profile, socialLinks = [] }) {
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState('');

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
        'Could not reach the backend API. Make sure FastAPI is running on port 8000.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="portfolio-section">
      <div className="portfolio-section__inner">
        <SectionHeader pill="Get In Touch" title="Contact" accent="Me" />

        <div className="contact-grid">
          <article className="section-card contact-info">
            <h3 className="contact-info__title">Let&apos;s Connect</h3>
            <p className="contact-info__desc">
              Feel free to reach out via email or send a message using the form.
            </p>

            <div className="contact-detail-list">
              <div className="contact-detail">
                <span className="contact-detail__icon" aria-hidden="true">
                  <MailIcon />
                </span>
                <div>
                  <div className="contact-detail__label">Email</div>
                  <div className="contact-detail__value">
                    {profile.email || 'giriaryan94@gmail.com'}
                  </div>
                </div>
              </div>

              {profile.phone && (
                <div className="contact-detail">
                  <span className="contact-detail__icon" aria-hidden="true">
                    <PhoneIcon />
                  </span>
                  <div>
                    <div className="contact-detail__label">Phone</div>
                    <div className="contact-detail__value">
                      {profile.phone}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="contact-socials" aria-label="Contact social links">
              {profile.github_url && (
                <a
                  href={profile.github_url}
                  target="_blank"
                  rel="noreferrer"
                  className="contact-social-btn"
                  aria-label="GitHub"
                >
                  <GitHubIcon />
                </a>
              )}
              {profile.linkedin_url && (
                <a
                  href={profile.linkedin_url}
                  target="_blank"
                  rel="noreferrer"
                  className="contact-social-btn"
                  aria-label="LinkedIn"
                >
                  <LinkedInIcon />
                </a>
              )}
              {profile.leetcode_url && (
                <a
                  href={profile.leetcode_url}
                  target="_blank"
                  rel="noreferrer"
                  className="contact-social-btn"
                  aria-label="Coding Profile"
                >
                  <CodeDiamondIcon />
                </a>
              )}
              {profile.instagram_url && (
                <a
                  href={profile.instagram_url}
                  target="_blank"
                  rel="noreferrer"
                  className="contact-social-btn"
                  aria-label="Instagram"
                >
                  <InstagramIcon />
                </a>
              )}
            </div>
          </article>

          <article className="section-card">
            <form className="contact-form" onSubmit={handleSubmit}>
              <div className="contact-form-row">
                <div className="contact-field">
                  <label htmlFor="section-contact-name">Name</label>
                  <input
                    id="section-contact-name"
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
                  <label htmlFor="section-contact-email">Email</label>
                  <input
                    id="section-contact-email"
                    type="email"
                    required
                    value={formState.email}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, email: e.target.value }))
                    }
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div className="contact-field">
                <label htmlFor="section-contact-subject">Subject</label>
                <input
                  id="section-contact-subject"
                  type="text"
                  required
                  minLength={2}
                  value={formState.subject}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, subject: e.target.value }))
                  }
                  placeholder="Project inquiry or collaboration"
                />
              </div>

              <div className="contact-field">
                <label htmlFor="section-contact-message">Message</label>
                <textarea
                  id="section-contact-message"
                  rows={5}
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

              <div>
                <button
                  type="submit"
                  className="btn btn--primary"
                  disabled={submitting}
                >
                  <MailIcon className="btn__icon" />
                  <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                </button>
              </div>
            </form>
          </article>
        </div>
      </div>
    </section>
  );
}

export function PortfolioFooter({ brandName, onBackToTop }) {
  const handleBackToTop = () => {
    if (onBackToTop) {
      onBackToTop();
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="portfolio-footer">
      <div className="portfolio-footer__inner">
        <span>© {new Date().getFullYear()} {brandName}. All rights reserved.</span>

        <nav className="portfolio-footer__actions" aria-label="Footer navigation">
          <button
            type="button"
            className="portfolio-footer__link"
            onClick={handleBackToTop}
          >
            <ArrowUpIcon className="portfolio-footer__icon" aria-hidden="true" />
            <span>Back to Top</span>
          </button>

          <a
            href="/admin"
            target="_blank"
            rel="noopener noreferrer"
            className="portfolio-footer__link"
          >
            <ShieldIcon className="portfolio-footer__icon" aria-hidden="true" />
            <span>Admin</span>
          </a>
        </nav>
      </div>
    </footer>
  );
}
