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
      {
        label: 'Ground Floor', short: '0',
        rooms: [
          { name: 'Living room', img: img('photo-1618221195710-dd6b41faaea6'), spots: [
            { x: 46, y: 62, title: 'Living room', text: 'Double-height living space with oak flooring and floor-to-ceiling glazing that opens to the pool deck.' },
            { x: 74, y: 34, title: 'Clerestory windows', text: 'A continuous ribbon window brings in soft northern light throughout the day.' },
          ] },
          { name: 'Open kitchen', img: img('photo-1600607687939-ce8a6c25118c'), spots: [
            { x: 62, y: 48, title: 'Kitchen & dining', text: 'Island kitchen with quartz counters, integrated appliances and seating for four.' },
          ] },
          { name: 'Stair hall', img: img('photo-1600566753086-00f18fb6b3ea'), spots: [
            { x: 66, y: 40, title: 'Floating staircase', text: 'Solid oak treads connect all three levels; a lift shaft is pre-provisioned.' },
          ] },
        ],
      },
      {
        label: 'First Floor', short: '+1',
        rooms: [
          { name: 'Master suite', img: img('photo-1616594039964-ae9021a400a0'), spots: [
            { x: 50, y: 58, title: 'Master bedroom', text: 'King-size suite with walk-in wardrobe, blackout drapes and a private balcony.' },
          ] },
          { name: 'Bathroom', img: img('photo-1600566752355-35792bedcfea'), spots: [
            { x: 30, y: 66, title: 'Freestanding tub', text: 'Stone-finish tub, rain shower and a skylight above the vanity.' },
          ] },
        ],
      },
      {
        label: 'Rooftop', short: '+2',
        rooms: [
          { name: 'Pool terrace', img: img('photo-1600573472550-8090b5e0745e'), spots: [
            { x: 60, y: 60, title: 'Terrace pool', text: 'Glass-railed terrace with views over the neighbourhood and an 8-panel solar array.' },
          ] },
          { name: 'Sun deck', img: img('photo-1512917774080-9991f1c4c750'), spots: [
            { x: 42, y: 70, title: 'Sun deck', text: 'Outdoor lounge with pergola shade and evening string lights.' },
          ] },
        ],
      },
    ],
  },
];

export const COMING_SOON = [
  { name: 'Courtyard Residence', area: 'Baner, Pune', img: img('photo-1600047509807-ba8f99d2cdde', 900) },
  { name: 'Terrace House', area: 'Powai, Mumbai', img: img('photo-1580587771525-78b9dba3b914', 900) },
];

export const getProperty = (slug) => PROPERTIES.find((p) => p.slug === slug);
