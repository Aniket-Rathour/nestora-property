import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import Scene3D from '../components/Scene3D.jsx';
import InteriorTour from '../components/InteriorTour.jsx';
import { Logo } from '../components/Navbar.jsx';
import { getProperty } from '../data/properties.js';

const wrap = (i, n) => (i + n) % n;

export default function PropertyTour() {
  const { slug } = useParams();
  const p = getProperty(slug);
  const [floor, setFloor] = useState(0);
  const [station, setStation] = useState(null);
  const [mode, setMode] = useState('overview'); // overview | inside
  const [fading, setFading] = useState(false);   // floor model cross-fade
  const [flash, setFlash] = useState(false);     // white flash between overview and rooms
  const [spot, setSpot] = useState(null);
  const [floorMenu, setFloorMenu] = useState(false);
  const [details, setDetails] = useState(false);
  const walk = useRef(null);

  const floors = p?.floors || [];
  const f = floors[floor];

  const withFlash = useCallback((fn) => {
    setFlash(true);
    setTimeout(() => { fn(); setTimeout(() => setFlash(false), 60); }, 420);
  }, []);

  const goFloor = useCallback((d) => {
    setFading(true);
    setTimeout(() => { setFloor((x) => wrap(x + d, floors.length)); setFading(false); }, 380);
  }, [floors.length]);

  const goRoom = useCallback((d) => { setSpot(null); d > 0 ? walk.current?.next() : walk.current?.prev(); }, []);

  const stepInside = () => withFlash(() => { setSpot(null); setMode('inside'); });
  const backOut = () => withFlash(() => { setMode('overview'); setSpot(null); setFloorMenu(false); });
  const pickFloor = (i) => { setSpot(null); setFloorMenu(false); walk.current?.goToFloor(i); };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (details) setDetails(false); else if (spot) setSpot(null); else if (floorMenu) setFloorMenu(false); else if (mode === 'inside') backOut();
      }
      if (details) return;
      if (e.key === 'ArrowRight') mode === 'overview' ? goFloor(1) : goRoom(1);
      if (e.key === 'ArrowLeft') mode === 'overview' ? goFloor(-1) : goRoom(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  useEffect(() => { document.title = p ? `${p.name} — Nestora` : 'Nestora'; }, [p]);

  if (!p) return <Navigate to="/properties" replace />;
  const prev = floors[wrap(floor - 1, floors.length)], next = floors[wrap(floor + 1, floors.length)];

  return (
    <div className={`tour tour-${mode}`}>
      <div className="tour-frame" aria-hidden="true" />
      <header className="tour-bar">
        <Logo />
        <Link to="/properties" className="tour-crumb">Properties</Link>
        <nav className="tour-links">
          <button onClick={() => setDetails(true)}>Details</button>
          <a href="#location" onClick={(e) => { e.preventDefault(); setDetails(true); }}>Location</a>
          <a href="mailto:hello@example.com">Contact</a>
          <Link to="/properties" className="tour-close" aria-label="Close tour">✕</Link>
        </nav>
      </header>

      {mode === 'overview' && (
        <>
          <div className={`tour-stage ${fading ? 'fading' : ''}`}>
            <Scene3D kind="level" level={floor} mode="view" />
          </div>
          <button className="floor-nav prev" onClick={() => goFloor(-1)} aria-label={`Previous: ${prev.label}`}><i>◂</i><span>{prev.label}</span></button>
          <button className="floor-nav next" onClick={() => goFloor(1)} aria-label={`Next: ${next.label}`}><span>{next.label}</span><i>▸</i></button>
          <div className="tour-center">
            <h1 key={floor} className="floor-title">{f.label}</h1>
            <button className="step-btn" onClick={stepInside}>Step Inside</button>
          </div>
        </>
      )}

      {mode === 'inside' && (
        <>
          <InteriorTour ref={walk} startFloor={floor} onChange={(st) => { setStation(st); setFloor(st.floor); setSpot(null); }} onSpot={setSpot} />
          {station && <div className="room-title"><span>{floors[station.floor].label}</span><h2 key={station.name}>{station.name}</h2></div>}
          {spot && (
            <aside className="info-card" key={spot.title}>
              <button className="x" onClick={() => setSpot(null)} aria-label="Close">✕</button>
              <p className="eyebrow">{spot.room} · {p.name}</p>
              <h3>{spot.title}</h3>
              <p>{spot.text}</p>
            </aside>
          )}
          {floorMenu && (
            <div className="floor-menu" role="dialog" aria-label="Change floor">
              <div className="fm-head"><span>Change floor</span><button onClick={() => setFloorMenu(false)} aria-label="Close">✕</button></div>
              {floors.map((fl, i) => ({ fl, i })).reverse().map(({ fl, i }) => (
                <button key={fl.label} className={i === floor ? 'on' : ''} onClick={() => pickFloor(i)}><b>{fl.short}</b>{fl.label}</button>
              ))}
              <button className="fm-out" onClick={backOut}><b>⤺</b>Back to overview</button>
            </div>
          )}
        </>
      )}

      <div className="tour-foot">
        {mode === 'overview' ? (
          <button className="foot-chip" onClick={() => setDetails(true)}><i>✓</i>{p.name} · {p.price}</button>
        ) : (
          <button className="foot-chip" onClick={() => setFloorMenu((v) => !v)}><i>≡</i>Floors <span className="dots">{floors.map((_, i) => <em key={i} className={i === floor ? 'on' : ''} />)}</span></button>
        )}
        <span className="foot-meta">EN · INR</span>
      </div>
      <div className="tour-fog" aria-hidden="true" />
      <div className={`tour-flash ${flash ? 'on' : ''}`} aria-hidden="true" />

      {details && (
        <div className="drawer-back" onClick={() => setDetails(false)}>
          <aside className="drawer" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={`${p.name} details`}>
            <button className="x" onClick={() => setDetails(false)} aria-label="Close">✕</button>
            <img src={p.poster} alt={p.name} />
            <p className="eyebrow">{p.type} · Sample listing</p>
            <h2>{p.name}</h2>
            <p className="d-area">{p.area} · {p.coords}</p>
            <p className="d-price">{p.price}</p>
            <ul className="d-specs">
              <li><b>{p.beds}</b>Beds</li><li><b>{p.baths}</b>Baths</li><li><b>{p.sqft}</b>Sq ft</li><li><b>{p.plot}</b>Plot sq ft</li>
            </ul>
            <p>{p.blurb}</p>
            <ul className="d-checks"><li>Owner identity verified</li><li>Title documents checked</li><li>Site visited by our team</li></ul>
            <div className="d-cta">
              <button className="btn btn-primary">Schedule a visit</button>
              <button className="btn btn-outline">Talk to an advisor</button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
