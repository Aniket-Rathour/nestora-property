import { Logo } from './Navbar.jsx';
import { BRAND } from '../data/content.js';

const COLS = [
  { h: 'Explore', l: ['Buy', 'Rent', 'Sell', 'List your property'] },
  { h: 'Company', l: ['About us', 'How it works', 'Careers', 'Contact'] },
  { h: 'Legal', l: ['Terms of use', 'Privacy policy', 'Listing policy'] },
];

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Logo />
          <p className="footer-blurb">A trusted place to buy, sell and rent property — with every listing and owner verified.</p>
        </div>
        {COLS.map((c) => (
          <div key={c.h}>
            <h4>{c.h}</h4>
            <ul>{c.l.map((x) => <li key={x}><a href="#top">{x}</a></li>)}</ul>
          </div>
        ))}
      </div>
      <div className="wordmark" aria-hidden="true">{BRAND}</div>
      <div className="container footer-bottom">© {new Date().getFullYear()} {BRAND}. All rights reserved.</div>
    </footer>
  );
}
