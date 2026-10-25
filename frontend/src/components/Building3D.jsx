import { useEffect, useRef } from 'react';

// w/d/h = width/depth/height in px, x/z = position on the floor
const BOXES = [
  { w: 92, d: 92, h: 310, x: 0, z: 0, delay: 0.5 },
  { w: 70, d: 70, h: 215, x: -118, z: 36, delay: 0.7 },
  { w: 82, d: 62, h: 150, x: 112, z: 44, delay: 0.85 },
  { w: 58, d: 58, h: 112, x: -62, z: -112, delay: 0.95 },
  { w: 62, d: 62, h: 78, x: 78, z: -104, delay: 1.05 },
  { w: 150, d: 52, h: 38, x: 0, z: 128, delay: 1.15 },
];

function Box({ w, d, h, x, z, delay }) {
  const style = { '--w': `${w}px`, '--d': `${d}px`, '--h': `${h}px`, '--x': `${x}px`, '--z': `${z}px`, '--delay': `${delay}s` };
  return (
    <div className="box" style={style}>
      <i className="f front" /><i className="f back" />
      <i className="f left" /><i className="f right" />
      <i className="f top" />
    </div>
  );
}

// Interactive 3D skyline built from CSS only. Reacts to the pointer via --mx / --my on the hero.
export default function Building3D() {
  const stage = useRef(null);

  useEffect(() => {
    const el = stage.current;
    const fit = () => {
      const { width, height } = el.getBoundingClientRect();
      const s = Math.max(0.45, Math.min(1.25, Math.min(width / 640, height / 640)));
      el.style.setProperty('--s', s.toFixed(3));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="stage" ref={stage} aria-hidden="true">
      <div className="scene">
        <div className="tilt">
          <div className="floor">
            <span className="ring r1" /><span className="ring r2" /><span className="ring r3" />
          </div>
          <div className="spin">
            {BOXES.map((b, i) => <Box key={i} {...b} />)}
          </div>
        </div>
      </div>
    </div>
  );
}
