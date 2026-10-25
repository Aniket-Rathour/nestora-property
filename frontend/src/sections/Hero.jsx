import { useEffect, useRef, useState } from 'react';
import Building3D from '../components/Building3D.jsx';

const TABS = ['Buy', 'Rent', 'Sell'];
const WORDS = ['Property', 'you', 'can', 'trust.'];

export default function Hero() {
  const [tab, setTab] = useState('Buy');
  const hero = useRef(null);
  const isSell = tab === 'Sell';

  // Smoothly follow the pointer and expose it as --mx / --my (-1..1).
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = hero.current;
    let tx = 0, ty = 0, x = 0, y = 0, raf;
    const move = (e) => {
      tx = (e.clientX / window.innerWidth) * 2 - 1;
      ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const loop = () => {
      x += (tx - x) * 0.06; y += (ty - y) * 0.06;
      el.style.setProperty('--mx', x.toFixed(4));
      el.style.setProperty('--my', y.toFixed(4));
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener('pointermove', move);
    raf = requestAnimationFrame(loop);
    return () => { window.removeEventListener('pointermove', move); cancelAnimationFrame(raf); };
  }, []);

  return (
    <section id="top" className="hero" ref={hero}>
      <div className="hero-bg" aria-hidden="true" />
      <div className="hero-top">
        <p className="pill-badge"><span className="dot" /> Verified property marketplace</p>
        <h1 aria-label="Property you can trust.">
          {WORDS.map((w, i) => (
            <span className="word" key={w} aria-hidden="true"><span style={{ '--i': i }}>{w}</span></span>
          ))}
        </h1>
        <p className="hero-sub">Buy, sell or rent out your property with owners and listings we verify ourselves.</p>
      </div>

      <div className="hero-stage">
        <Building3D />
        <div className="chip c1" style={{ '--k': 22 }}><div className="chip-in"><b>✓</b> Verified owner</div></div>
        <div className="chip c2" style={{ '--k': -30 }}><div className="chip-in"><small>For sale</small><strong>₹1.45 Cr</strong><span>3 BHK · Baner, Pune</span></div></div>
        <div className="chip c3" style={{ '--k': 16 }}><div className="chip-in"><b>✓</b> Documents checked</div></div>
        <div className="chip c4" style={{ '--k': -18 }}><div className="chip-in"><small>For rent</small><strong>₹55k / mo</strong></div></div>
      </div>

      <form className="search" onSubmit={(e) => e.preventDefault()}>
        <div className="tabs" role="tablist">
          {TABS.map((t) => (
            <button key={t} type="button" role="tab" aria-selected={tab === t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>{t}</button>
          ))}
        </div>
        <div className="search-row">
          <label><span>{isSell ? 'Property location' : 'Location'}</span><input type="text" placeholder="City, area or locality" /></label>
          <label><span>Property type</span>
            <select defaultValue=""><option value="" disabled>Select type</option><option>Apartment</option><option>Villa</option><option>Plot</option><option>Commercial</option></select>
          </label>
          <button className="btn btn-primary" type="submit">{isSell ? 'Get started' : 'Search'}</button>
        </div>
      </form>

      <a href="#types" className="scroll-cue" aria-label="Scroll down"><span /></a>
    </section>
  );
}
