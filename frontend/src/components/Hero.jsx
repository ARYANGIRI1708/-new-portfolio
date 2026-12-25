import {
  CodeDiamondIcon,
  DownloadIcon,
  GitHubIcon,
  InstagramIcon,
  LinkedInIcon,
  MailIcon,
} from './Icons';
import '../styles/hero.css';

const DOT_COUNT = 20; // 5 x 4 dot grid matching reference

function SocialIcon({ iconKey }) {
  const key = (iconKey || '').toLowerCase();
  if (key.includes('github')) return <GitHubIcon />;
  if (key.includes('linkedin')) return <LinkedInIcon />;
  if (key.includes('code') || key.includes('leet')) return <CodeDiamondIcon />;
  if (key.includes('instagram')) return <InstagramIcon />;
  return <CodeDiamondIcon />;
}

export function Hero({
  profile,
  hero,
  socialLinks = [],
  onDownloadResume,
  onContactClick,
}) {
  const badge = hero?.role_badge || profile.role_badge;
  const prefix = hero?.headline_prefix || profile.headline_prefix || "Hi, I'm";
  const displayName = hero?.headline_name || profile.full_name;
  const degree = hero?.headline_degree || profile.headline_degree;
  const summary = hero?.summary || profile.summary;
  const primaryLabel = hero?.primary_cta_label || 'Download Resume';
  const secondaryLabel = hero?.secondary_cta_label || 'Contact Me';

  const resolvedSocials = (
    socialLinks.length > 0
      ? socialLinks
      : [
          profile.github_url && { id: 'gh', label: 'GitHub', url: profile.github_url, icon_key: 'github' },
          profile.linkedin_url && { id: 'li', label: 'LinkedIn', url: profile.linkedin_url, icon_key: 'linkedin' },
        ].filter(Boolean)
  ).filter((link) => Boolean(link?.url));

  const initials = (displayName || 'AG')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || 'AG';

  const hasCustomAvatar = Boolean(profile.avatar_url) && profile.avatar_url !== '/profile.jpg';
  const hasResume = Boolean(profile.resume_url);

  return (
    <section id="home" className="hero">
      {/* Subtle sweeping light-blue background waves matching reference */}
      <div className="hero__bg-waves" aria-hidden="true">
        <svg viewBox="0 0 1440 520" preserveAspectRatio="none">
          <path
            d="M420 520 C560 400, 690 250, 960 210 C1180 175, 1340 120, 1440 40 L1440 520 Z"
            fill="var(--surface-wave-secondary)"
          />
          <path
            d="M540 520 C720 420, 860 320, 1140 280 C1280 260, 1380 230, 1440 190 L1440 520 Z"
            fill="var(--surface-wave)"
          />
        </svg>
      </div>

      {/* Top-right diagonal navy & light-blue stripes */}
      <div className="hero__stripes" aria-hidden="true">
        <div className="hero__stripe hero__stripe--dark" />
        <div className="hero__stripe hero__stripe--light" />
      </div>

      <div className="hero__inner">
        {/* Left column — Exact hierarchy, pill, headline, subtitle, CTAs, socials */}
        <div className="hero__content">
          <div className="hero__badge">
            <span className="hero__badge-code">&lt;/&gt;</span>
            <span>{badge}</span>
          </div>

          <h1 className="hero__title">
            {prefix}{' '}
            <span className="hero__title-accent">{displayName}</span>
            <br />
            {degree}
          </h1>

          <p className="hero__subtitle">{summary}</p>

          <div className="hero__actions">
            {hasResume && (
              <button
                type="button"
                className="btn btn--primary"
                onClick={onDownloadResume}
              >
                <DownloadIcon className="btn__icon" />
                <span>{primaryLabel}</span>
              </button>
            )}

            <button
              type="button"
              className={hasResume ? 'btn btn--secondary' : 'btn btn--primary'}
              onClick={onContactClick}
            >
              <MailIcon className="btn__icon" />
              <span>{secondaryLabel}</span>
            </button>
          </div>

          <div className="hero__socials" aria-label="Social links">
            {resolvedSocials.map((link) => (
              <a
                key={link.id || link.platform || link.label}
                href={link.url}
                target="_blank"
                rel="noreferrer"
                className="hero__social-link"
                aria-label={link.label}
                title={link.label}
              >
                <SocialIcon iconKey={link.icon_key || link.platform} />
              </a>
            ))}
          </div>
        </div>

        {/* Right column — Geometric decorations + replaceable circular portrait */}
        <div className="hero__visual">
          <div className="hero__dots" aria-hidden="true">
            {Array.from({ length: DOT_COUNT }).map((_, index) => (
              <span key={index} className="hero__dot" />
            ))}
          </div>

          <div className="hero__accent-pill" aria-hidden="true" />

          <div className="hero__circle-frame">
            {hasCustomAvatar ? (
              <img
                src={profile.avatar_url}
                alt={`${displayName} portrait`}
                className="hero__avatar"
              />
            ) : (
              <div
                className="hero__avatar-initials"
                role="img"
                aria-label={`${displayName} initials ${initials}`}
              >
                {initials}
              </div>
            )}
            <div className="hero__circle-ring" aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  );
}
