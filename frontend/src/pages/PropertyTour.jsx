import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import Scene3D from '../components/Scene3D.jsx';
import { Logo } from '../components/Navbar.jsx';
import { getProperty } from '../data/properties.js';

const wrap = (i, n) => (i + n) % n;

export default function PropertyTour() {
  const { slug } = useParams();
  const p = getProperty(slug);
  const [floor, setFloor] = useState(0);
  const [room, setRoom] = useState(0);
  const [mode, setMode] = useState('overview'); // overview | inside
  const [fading, setFading] = useState(false);   // floor model cross-fade
  const [flash, setFlash] = useState(false);     // white flash between overview and rooms
  const [spot, setSpot] = useState(null);
  const [floorMenu, setFloorMenu] = useState(false);
  const [details, setDetails] = useState(false);
  const roomRef = useRef(null);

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

  const goRoom = useCallback((d) => {
    setSpot(null);
    setRoom((r) => wrap(r + d, f.rooms.length));
  }, [f]);

  const stepInside = () => withFlash(() => { setRoom(0); setSpot(null); setMode('inside'); });
  const backOut = () => withFlash(() => { setMode('overview'); setSpot(null); setFloorMenu(false); });
  const pickFloor = (i) => withFlash(() => { setFloor(i); setRoom(0); setSpot(null); setFloorMenu(false); setMode('inside'); });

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

  // subtle pointer parallax on room photos
  useEffect(() => {
    if (mode !== 'inside') return;
    const move = (e) => {
      const el = roomRef.current; if (!el) return;
      const x = (e.clientX / window.innerWidth - 0.5) * -24, y = (e.clientY / window.innerHeight - 0.5) * -16;
      el.style.setProperty('--px', `${x}px`); el.style.setProperty('--py', `${y}px`);
    };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, [mode]);

  useEffect(() => { document.title = p ? `${p.name} — Nestora` : 'Nestora'; }, [p]);

  if (!p) return <Navigate to="/properties" replace />;
  const prev = floors[wrap(floor - 1, floors.length)], next = floors[wrap(floor + 1, floors.length)];
  const r = f.rooms[room];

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
          <div className="room" ref={roomRef} key={`${floor}-${room}`}>
            <img src={r.img} alt={`${r.name}, ${f.label}`} />
            {r.spots.map((s, i) => (
              <button key={i} className={`spot ${spot === i ? 'on' : ''}`} style={{ left: `${s.x}%`, top: `${s.y}%` }} onClick={() => setSpot(spot === i ? null : i)} aria-label={s.title}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5C6.5 5 2.7 9.6 2 12c.7 2.4 4.5 7 10 7s9.3-4.6 10-7c-.7-2.4-4.5-7-10-7Z" fill="none" stroke="currentColor" strokeWidth="1.6" /><circle cx="12" cy="12" r="3.2" fill="currentColor" /></svg>
              </button>
            ))}
          </div>
          <div className="room-title"><span>{f.label}</span><h2 key={r.name}>{r.name}</h2></div>
          {f.rooms.length > 1 && (
            <>
              <button className="floor-nav prev light" onClick={() => goRoom(-1)} aria-label="Previous room"><i>◂</i><span>{f.rooms[wrap(room - 1, f.rooms.length)].name}</span></button>
              <button className="floor-nav next light" onClick={() => goRoom(1)} aria-label="Next room"><span>{f.rooms[wrap(room + 1, f.rooms.length)].name}</span><i>▸</i></button>
            </>
          )}
          {spot !== null && (
            <aside className="info-card" key={spot}>
              <button className="x" onClick={() => setSpot(null)} aria-label="Close">✕</button>
              <p className="eyebrow">{r.name} · {p.name}</p>
              <h3>{r.spots[spot].title}</h3>
              <p>{r.spots[spot].text}</p>
              <img src={r.img.replace('w=1600', 'w=700')} alt="" />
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
