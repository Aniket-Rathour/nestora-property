import { useEffect, useRef, useState } from 'react';
import Scene3D from '../components/Scene3D.jsx';

const STEPS = [
  { t: 'Buildings', d: 'Approvals, structure and builder history checked for every listing.' },
  { t: 'Roads & transit', d: 'Metro, highways and daily commute times mapped around the home.' },
  { t: 'Utilities & green', d: 'Power, water, solar readiness and parks within walking distance.' },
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
        <div className="device">
          <div className="device-bar">
            <span className="device-logo">Nestora</span>
            <span className="device-links"><i className="on">Neighbourhood</i><i>Transit</i><i>Utilities</i></span>
            <span className="device-pill">Explore area</span>
          </div>
          <div className="device-body">
            <div className="device-copy">
              <h2>Know the city,<br /><em>not just the house.</em></h2>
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
            <div className="device-model"><Scene3D kind="city" mode="scroll" trackRef={track} /></div>
          </div>
          <div className="device-foot"><span>01 / 03</span><span>Live city model</span></div>
        </div>
        <div className="device-glow" aria-hidden="true" />
      </div>
    </section>
  );
}
