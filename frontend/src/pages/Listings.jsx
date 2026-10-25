import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import useScrollEffects from '../hooks/useScrollEffects.js';
import Blueprint from '../components/Blueprint.jsx';
import { PROPERTIES, COMING_SOON } from '../data/properties.js';

const FILTERS = [{ k: 'all', l: 'All' }, { k: 'sale', l: 'Buy' }, { k: 'rent', l: 'Rent' }];

function Poster({ p, i }) {
  return (
    <Link to={`/properties/${p.slug}`} className="poster" data-reveal style={{ '--d': `${i * 0.12}s` }}>
      <div className="poster-head">
        <span>N° {String(i + 1).padStart(2, '0')}</span>
        <span>{p.coords}</span>
      </div>
      <div className="poster-art">
        <img src={p.poster} alt={`${p.name}, ${p.area}`} />
        <div className="poster-fog" />
        <Blueprint notes={[
          { x: 22, y: 62, t: `PLOT ${p.plot} SQ FT` },
          { x: 198, y: 48, t: `ELEV. +9.60 · ${p.year}` },
          { x: 268, y: 214, t: `${p.sqft} SQ FT`, anchor: 'end' },
          { x: 40, y: 330, t: `${p.beds} BED · ${p.baths} BATH` },
        ]} />
        <span className="stamp" title="Verified listing">✓<small>Verified</small></span>
      </div>
      <div className="poster-foot">
        <div>
          <p className="poster-type">{p.type}</p>
          <h3>{p.name}</h3>
          <p className="poster-area">{p.area}</p>
        </div>
        <div className="poster-price">
          <strong>{p.price}</strong>
          <span>Step inside →</span>
        </div>
      </div>
      <p className="poster-blurb">{p.blurb}</p>
    </Link>
  );
}

function Soon({ s, i }) {
  return (
    <div className="poster soon" data-reveal style={{ '--d': `${(i + 1) * 0.12}s` }} aria-label={`${s.name} — coming soon`}>
      <div className="poster-head"><span>N° {String(i + 2).padStart(2, '0')}</span><span>Under verification</span></div>
      <div className="poster-art">
        <img src={s.img} alt="" />
        <div className="poster-fog" />
        <Blueprint />
      </div>
      <div className="poster-foot">
        <div><p className="poster-type">Coming soon</p><h3>{s.name}</h3><p className="poster-area">{s.area}</p></div>
        <div className="poster-price"><span>Listing soon</span></div>
      </div>
    </div>
  );
}

export default function Listings() {
  useScrollEffects();
  const [params] = useSearchParams();
  const [filter, setFilter] = useState(params.get('type') === 'rent' ? 'rent' : 'all');
  const items = PROPERTIES.filter((p) => filter === 'all' || (filter === 'rent' ? p.type === 'For rent' : p.type === 'For sale'));

  return (
    <main className="listings-page">
      <section className="lp-head container">
        <div data-reveal>
          <p className="eyebrow">Properties</p>
          <h1>Homes we have<br /><em>personally verified.</em></h1>
        </div>
        <div className="lp-side" data-reveal style={{ '--d': '.15s' }}>
          <p>Every listing is checked for ownership, documents and condition before it appears here. Open a home to walk through it floor by floor.</p>
          <div className="lp-filters" role="tablist">
            {FILTERS.map((f) => (
              <button key={f.k} role="tab" aria-selected={filter === f.k} className={filter === f.k ? 'active' : ''} onClick={() => setFilter(f.k)}>{f.l}</button>
            ))}
            <span className="lp-count">{items.length} verified listing{items.length === 1 ? '' : 's'}</span>
          </div>
        </div>
      </section>

      <section className="container poster-grid">
        {items.map((p, i) => <Poster key={p.slug} p={p} i={i} />)}
        {items.length === 0 && <p className="lp-empty">No verified rentals yet — new homes are being checked right now.</p>}
        {COMING_SOON.map((s, i) => <Soon key={s.name} s={s} i={i} />)}
      </section>
    </main>
  );
}
