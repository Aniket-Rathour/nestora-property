import { useEffect, useRef, useState } from 'react';
import { STEPS } from '../data/content.js';

export default function HowItWorks() {
  const [active, setActive] = useState(0);
  const refs = useRef([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) setActive(Number(e.target.dataset.i));
      }),
      { rootMargin: '-45% 0px -45% 0px' }
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section id="how" className="section">
      <div className="container how">
        <div className="how-side" data-reveal>
          <p className="eyebrow">How it works</p>
          <h2>Simple, guided and transparent</h2>
          <p className="lead">Four clear steps. We stay with you through every one of them.</p>
        </div>
        <ol className="steps" style={{ '--active': active }}>
          {STEPS.map((s, i) => (
            <li key={s.n} data-i={i} ref={(el) => (refs.current[i] = el)} className={i <= active ? 'on' : ''}>
              <span className="step-n">{s.n}</span>
              <div><h3>{s.title}</h3><p>{s.text}</p></div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
