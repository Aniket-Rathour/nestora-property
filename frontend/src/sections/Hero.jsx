import { useRef, useState } from 'react';
import HouseCanvas from '../components/HouseCanvas.jsx';

const TABS = ['Buy', 'Rent', 'Sell'];
const WORDS = ['Property', 'you', 'can', 'trust.'];

export default function Hero() {
  const [tab, setTab] = useState('Buy');
  const house = useRef(null);

  return (
    <section id="top" className="hero">
      <div className="hero-model">
        <HouseCanvas ref={house} mode="hero" />
        <div className="chip c1"><div className="chip-in"><b>✓</b> Verified owner</div></div>
        <div className="chip c2"><div className="chip-in"><small>For sale</small><strong>₹1.45 Cr</strong><span>3 BHK · Baner, Pune</span></div></div>
        <div className="chip c3"><div className="chip-in"><b>✓</b> Documents checked</div></div>

        <button className="arrow left" onClick={() => house.current.nudge(-0.45)} aria-label="Rotate left"><i>‹</i><span>Previous view</span></button>
        <button className="arrow right" onClick={() => house.current.nudge(0.45)} aria-label="Rotate right"><i>›</i><span>Next view</span></button>
      </div>

      <div className="hero-text">
        <p className="pill-badge"><span className="dot" /> Verified property marketplace</p>
        <h1 aria-label="Property you can trust.">
          {WORDS.map((w, i) => (
            <span className="word" key={w} aria-hidden="true"><span style={{ '--i': i }}>{w}</span></span>
          ))}
        </h1>
        <p className="hero-sub">Buy, sell or rent out your property with owners and listings we verify ourselves.</p>

        <form className="pill-search" onSubmit={(e) => e.preventDefault()}>
          <div className="seg" role="tablist">
            {TABS.map((t) => (
              <button key={t} type="button" role="tab" aria-selected={tab === t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>{t}</button>
            ))}
          </div>
          <input type="text" aria-label="Location" placeholder={tab === 'Sell' ? 'Where is your property?' : 'Search city, area or locality'} />
          <button className="btn btn-primary" type="submit">{tab === 'Sell' ? 'Get started' : 'Search'}</button>
        </form>
      </div>

      <p className="drag-hint" aria-hidden="true">Drag to rotate</p>
    </section>
  );
}
