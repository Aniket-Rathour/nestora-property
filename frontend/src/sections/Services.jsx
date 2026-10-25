import { Link } from 'react-router-dom';
import { SERVICES } from '../data/content.js';

const TO = { buy: '/properties', rent: '/properties?type=rent', sell: '/#rent-out' };

const IMG = {
  buy: 'photo-1600596542815-ffad4c1539a9',
  rent: 'photo-1522708323590-d24dbb6b0267',
  sell: 'photo-1560518883-ce09059eeffa',
};

export default function Services() {
  return (
    <section className="section">
      <div className="container">
        <div className="section-head" data-reveal>
          <p className="eyebrow">What we do</p>
          <h2>One place for every property move</h2>
        </div>
        <div className="panels">
          {SERVICES.map((s, i) => (
            <Link key={s.id} id={s.id} to={TO[s.id]} className="panel" data-reveal style={{ '--d': `${i * 0.12}s` }}>
              <img loading="lazy" src={`https://images.unsplash.com/${IMG[s.id]}?auto=format&fit=crop&w=800&q=75`} alt="" />
              <span className="panel-n">0{i + 1}</span>
              <div className="panel-body">
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                <span className="panel-cta">{s.cta} <i>→</i></span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
