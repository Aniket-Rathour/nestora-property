import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BRAND } from '../data/content.js';

const LINKS = [
  { label: 'Buy', to: '/properties' },
  { label: 'Rent', to: '/properties?type=rent' },
  { label: 'Sell', to: '/#sell' },
  { label: 'How it works', to: '/#how' },
  { label: 'Why us', to: '/#trust' },
];

export function Logo() {
  return (
    <Link to="/" className="logo" aria-label={`${BRAND} home`}>
      <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true">
        <rect width="26" height="26" rx="6" fill="var(--navy)" />
        <path d="M6 13.2 13 7l7 6.2V20h-4.6v-4.4h-4.8V20H6z" fill="#fff" />
      </svg>
      <span>{BRAND}</span>
    </Link>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  return (
    <header className={`nav ${scrolled || pathname !== '/' ? 'scrolled' : ''}`}>
      <div className="container nav-inner">
        <Logo />
        <nav className={`nav-links ${open ? 'open' : ''}`} aria-label="Primary">
          {LINKS.map((l) => (
            <Link key={l.label} to={l.to} onClick={() => setOpen(false)} className={pathname === '/properties' && l.label === 'Buy' ? 'active' : ''}>{l.label}</Link>
          ))}
        </nav>
        <div className="nav-actions">
          <a href="#login" className="nav-login">Log in</a>
          <Link to="/#sell" className="btn btn-primary btn-sm">List property</Link>
          <button className="nav-toggle" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(!open)}>
            <span /><span />
          </button>
        </div>
      </div>
    </header>
  );
}
