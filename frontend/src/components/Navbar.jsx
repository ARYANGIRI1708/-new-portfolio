import { useState } from 'react';
import { NAV_ITEMS } from '../data/portfolioData';
import { MenuIcon, MoonIcon, SunIcon } from './Icons';
import { LogoMark } from './LogoMark';
import '../styles/navbar.css';

export function Navbar({
  brandName,
  activeSection,
  onSelectSection,
  theme,
  onToggleTheme,
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleNavClick = (id) => {
    setMenuOpen(false);
    onSelectSection(id);
  };

  return (
    <header className="navbar">
      <div className="navbar__inner">
        <a
          href="#home"
          className="navbar__brand"
          onClick={(event) => {
            event.preventDefault();
            handleNavClick('home');
          }}
        >
          <LogoMark className="navbar__logo" />
          <span>{brandName}</span>
        </a>

        <nav aria-label="Primary navigation">
          <ul className={`navbar__links ${menuOpen ? 'navbar__links--open' : ''}`}>
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className={`navbar__link ${isActive ? 'navbar__link--active' : ''}`}
                    onClick={() => handleNavClick(item.id)}
                  >
                    {item.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="navbar__actions">
          <button
            type="button"
            className={`theme-toggle theme-toggle--${theme}`}
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
            aria-pressed={theme === 'dark'}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
          >
            <span className="theme-toggle__icon theme-toggle__icon--moon" aria-hidden="true">
              <MoonIcon />
            </span>
            <span className="theme-toggle__icon theme-toggle__icon--sun" aria-hidden="true">
              <SunIcon />
            </span>
            <span className="theme-toggle__knob" aria-hidden="true" />
          </button>

          <button
            type="button"
            className="navbar__menu-btn"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <MenuIcon width="20" height="20" />
          </button>
        </div>
      </div>
    </header>
  );
}
