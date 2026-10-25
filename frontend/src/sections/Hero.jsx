import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Scene3D from '../components/Scene3D.jsx';
import Blueprint from '../components/Blueprint.jsx';

const TABS = ['Buy', 'Rent', 'Sell'];
const WORDS = ['Property', 'you', 'can', 'trust.'];
const LEVELS = [
  { n: 'L1', t: 'Living · Kitchen · Pool' },
  { n: 'L2', t: 'Bedroom suite · Study' },
  { n: 'L3', t: 'Roof terrace · Solar' },
];

export default function Hero() {
  const [tab, setTab] = useState('Buy');
  const labels = useRef([]);
  const navigate = useNavigate();

  const placeLabels = (pts) => pts.forEach((p, i) => {
    const el = labels.current[i];
    if (el) el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
  });

  return (
    <section id="top" className="hero">
      <div className="hero-text">
        <p className="pill-badge"><span className="dot" /> Verified property marketplace</p>
        <h1 aria-label="Property you can trust.">
          {WORDS.map((w, i) => (
            <span className="word" key={w} aria-hidden="true"><span style={{ '--i': i }}>{w}</span></span>
          ))}
        </h1>
        <p className="hero-sub">Buy, sell or rent out your property with owners and listings we verify ourselves.</p>
      </div>

      <div className="hero-model">
        <Blueprint className="hero-bp" notes={[
          { x: 24, y: 64, t: 'SECTION A–A' }, { x: 198, y: 50, t: 'EXPLODED AXONOMETRIC' },
          { x: 40, y: 332, t: 'SCALE 1:100' }, { x: 268, y: 212, t: '+9.60', anchor: 'end' },
        ]} />
        <Scene3D kind="stack" mode="hero" onAnchors={placeLabels} />
        {LEVELS.map((l, i) => (
          <div className="lvl-label" key={l.n} ref={(el) => (labels.current[i] = el)} style={{ '--i': i }}>
            <i /><span><b>{l.n}</b>{l.t}</span>
          </div>
        ))}
      </div>

      <form className="pill-search" onSubmit={(e) => { e.preventDefault(); navigate('/properties'); }}>
        <div className="seg" role="tablist">
          {TABS.map((t) => (
            <button key={t} type="button" role="tab" aria-selected={tab === t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>{t}</button>
          ))}
        </div>
        <input type="text" aria-label="Location" placeholder={tab === 'Sell' ? 'Where is your property?' : 'Search city, area or locality'} />
        <button className="btn btn-primary" type="submit">{tab === 'Sell' ? 'Get started' : 'Search'}</button>
      </form>
      <p className="drag-hint" aria-hidden="true">Drag to rotate · Scroll to explode</p>
    </section>
  );
}
