import { useEffect, useRef, useState } from 'react';
import HouseCanvas from '../components/HouseCanvas.jsx';

const STEPS = [
  { t: 'Verified owner', d: 'Identity and ownership are confirmed before anything is published.' },
  { t: 'Documents checked', d: 'Titles and approvals are reviewed so there are no surprises later.' },
  { t: 'Visits arranged', d: 'We schedule viewings and connect you with serious buyers or tenants.' },
];

export default function Showcase() {
  const track = useRef(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const r = track.current.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
      setStep(Math.min(STEPS.length - 1, Math.floor(p * STEPS.length)));
      track.current.style.setProperty('--sp', p.toFixed(3));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <section id="showcase" className="showcase" ref={track}>
      <div className="showcase-sticky">
        <p className="eyebrow light">Inside every listing</p>
        <div className="device">
          <div className="device-bar">
            <span className="device-logo">Nestora</span>
            <span className="device-links"><i>Buy</i><i>Rent</i><i>Sell</i></span>
            <span className="device-pill">List property</span>
          </div>
          <div className="device-body">
            <div className="device-copy">
              <h2>Every home,<br /><em>verified.</em></h2>
              <ul>
                {STEPS.map((s, i) => (
                  <li key={s.t} className={i === step ? 'on' : ''}>
                    <span>0{i + 1}</span>
                    <div><h3>{s.t}</h3><p>{s.d}</p></div>
                  </li>
                ))}
              </ul>
              <div className="device-rail"><b /></div>
            </div>
            <div className="device-model"><HouseCanvas mode="scroll" trackRef={track} ty={2.2} /></div>
          </div>
        </div>
        <div className="device-glow" aria-hidden="true" />
      </div>
    </section>
  );
}
