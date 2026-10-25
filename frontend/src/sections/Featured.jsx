import { Link } from 'react-router-dom';
import { LISTINGS } from '../data/content.js';

export default function Featured() {
  return (
    <section className="section section-alt">
      <div className="container">
        <div className="section-head row" data-reveal>
          <div><p className="eyebrow">Featured</p><h2>Sample verified listings</h2></div>
          <Link to="/properties" className="link">View all properties →</Link>
        </div>
        <div className="listings">
          {LISTINGS.map((p, i) => (
            <Link to="/properties" key={p.title} className="listing" data-reveal style={{ '--d': `${i * 0.1}s` }}>
              <div className="listing-img">
                <img loading="lazy" src={`https://images.unsplash.com/${p.img}?auto=format&fit=crop&w=700&q=75`} alt={p.title} />
                <span className="pill">{p.tag}</span>
              </div>
              <div className="listing-body">
                <p className="price">{p.price}</p>
                <h3>{p.title}</h3>
                <p className="area">{p.area}</p>
                <p className="meta">{p.beds} Beds · {p.baths} Baths · {p.sqft} sq ft</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
