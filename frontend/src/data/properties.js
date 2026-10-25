const img = (id, w = 1600) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

// Sample listing until the backend is connected.
export const PROPERTIES = [
  {
    slug: 'garden-villa-whitefield',
    name: 'The Garden Villa',
    area: 'Whitefield, Bengaluru',
    type: 'For sale',
    price: '₹3.2 Cr',
    beds: 4, baths: 4, sqft: '2,850', plot: '4,200',
    year: 2024,
    coords: "12°58'N · 77°45'E",
    poster: img('photo-1613490493576-7fde63acd811', 1200),
    blurb: 'A three-level modern villa with a private pool, rooftop terrace and solar power. Owner identity and title documents verified by our team.',
    floors: [
      { label: 'Ground Floor', short: '0' },
      { label: 'First Floor', short: '+1' },
      { label: 'Rooftop', short: '+2' },
    ],
  },
];

export const COMING_SOON = [
  { name: 'Courtyard Residence', area: 'Baner, Pune', img: img('photo-1600047509807-ba8f99d2cdde', 900) },
  { name: 'Terrace House', area: 'Powai, Mumbai', img: img('photo-1580587771525-78b9dba3b914', 900) },
];

export const getProperty = (slug) => PROPERTIES.find((p) => p.slug === slug);
