import { useEffect, useState } from 'react';
import { BRAND, NAV_LINKS } from '../data/content.js';

export function Logo() {
  return (
    <a href="#top" className="logo" aria-label={`${BRAND} home`}>
      <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true">
        <rect width="26" height="26" rx="6" fill="var(--navy)" />
        <path d="M6 13.2 13 7l7 6.2V20h-4.6v-4.4h-4.8V20H6z" fill="#fff" />
      </svg>
      <span>{BRAND}</span>
    </a>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <header className={`nav ${scrolled ? 'scrolled' : ''}`}>
      <div className="container nav-inner">
        <Logo />
        <nav className={`nav-links ${open ? 'open' : ''}`} aria-label="Primary">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)}>{l.label}</a>
          ))}
        </nav>
        <div className="nav-actions">
          <a href="#login" className="nav-login">Log in</a>
          <a href="#sell" className="btn btn-primary btn-sm">List property</a>
          <button className="nav-toggle" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(!open)}>
            <span /><span />
          </button>
        </div>
      </div>
    </header>
  );
}
