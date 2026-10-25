import { useEffect, useRef, useState } from 'react';
import { TRUST } from '../data/content.js';

function CountUp({ to, suffix = '' }) {
  const ref = useRef(null);
  const [v, setV] = useState(0);
  useEffect(() => {
    const el = ref.current;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / 1400);
        setV(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, [to]);
  return <span ref={ref}>{v}{suffix}</span>;
}

const PROMISES = [
  { n: 100, s: '%', t: 'Owners ID-verified' },
  { n: 0, s: '', t: 'Hidden charges' },
  { n: 4, s: '', t: 'Guided steps to close' },
];

export default function Trust() {
  return (
    <section id="trust" className="section section-alt">
      <div className="container">
        <div className="trust-grid">
          <div data-reveal>
            <p className="eyebrow">Why choose us</p>
            <h2>Built on verification, not promises</h2>
            <p className="lead">We are a new team with one clear standard: nothing goes live until we have checked it ourselves.</p>
          </div>
          <ul className="trust-list">
            {TRUST.map((t, i) => (
              <li key={t.title} data-reveal style={{ '--d': `${i * 0.1}s` }}>
                <span className="tick" aria-hidden="true">✓</span>
                <div><h3>{t.title}</h3><p>{t.text}</p></div>
              </li>
            ))}
          </ul>
        </div>
        <div className="promises" data-reveal>
          {PROMISES.map((p) => (
            <div key={p.t}><strong><CountUp to={p.n} suffix={p.s} /></strong><span>{p.t}</span></div>
          ))}
        </div>
      </div>
    </section>
  );
}
