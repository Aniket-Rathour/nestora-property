// Architectural annotation overlay (dimension lines, circles, tiny notes) drawn on view.
export default function Blueprint({ notes = [], className = '' }) {
  return (
    <svg className={`blueprint ${className}`} viewBox="0 0 300 400" preserveAspectRatio="none" aria-hidden="true">
      <g className="bp-lines" fill="none" stroke="currentColor" strokeWidth="0.35">
        <circle cx="150" cy="205" r="118" pathLength="1" />
        <circle cx="150" cy="205" r="72" pathLength="1" strokeDasharray="0.01 0.012" />
        <path d="M30 300 H270" pathLength="1" />
        <path d="M30 296 V304 M270 296 V304" pathLength="1" />
        <path d="M150 40 V360" pathLength="1" strokeDasharray="0.02 0.015" />
        <path d="M262 120 V300 M258 120 H266 M258 300 H266" pathLength="1" />
        <path d="M22 70 H96 M22 66 V74" pathLength="1" />
        <path d="M196 54 L250 54 L262 66" pathLength="1" />
        <path d="M40 336 H120" pathLength="1" />
        <path d="M120 336 L132 324" pathLength="1" />
      </g>
      <g className="bp-marks" fill="currentColor">
        <circle cx="150" cy="87" r="1.6" />
        <circle cx="262" cy="210" r="1.4" />
        <circle cx="30" cy="300" r="1.4" />
        <circle cx="270" cy="300" r="1.4" />
      </g>
      <g className="bp-text" fill="currentColor">
        {notes.map((n, i) => (
          <text key={i} x={n.x} y={n.y} textAnchor={n.anchor || 'start'}>{n.t}</text>
        ))}
      </g>
    </svg>
  );
}
