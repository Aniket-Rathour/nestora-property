const ITEMS = ['Apartments', 'Villas', 'Plots', 'Commercial', 'Penthouses', 'Farmhouses', 'Studios', 'Rentals'];

export default function Marquee() {
  const row = ITEMS.map((t) => <span key={t}>{t}<i /></span>);
  return (
    <div id="types" className="marquee" aria-hidden="true">
      <div className="marquee-track">{row}{row}</div>
    </div>
  );
}
