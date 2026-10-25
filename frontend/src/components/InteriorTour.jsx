import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';

const clamp01 = (v) => Math.min(1, Math.max(0, v));

// Full-screen 3D walkthrough. Scroll / swipe / arrow keys move the camera along a path through the house.
const InteriorTour = forwardRef(function InteriorTour({ startFloor = 0, onChange, onSpot }, ref) {
  const wrap = useRef(null);
  const canvas = useRef(null);
  const spotEls = useRef({});
  const ctl = useRef({ u: 0, tu: 0, last: 0, stations: [] });
  const cbs = useRef({ onChange, onSpot });
  cbs.current = { onChange, onSpot };
  const [stations, setStations] = useState([]);
  const [active, setActive] = useState(-1);
  const [ready, setReady] = useState(false);

  const jump = (i) => { const s = ctl.current.stations[i]; if (s) { ctl.current.tu = s.u; ctl.current.last = performance.now(); } };
  const nearest = () => {
    const { stations: ss, tu } = ctl.current;
    let best = 0; ss.forEach((s, i) => { if (Math.abs(s.u - tu) < Math.abs(ss[best].u - tu)) best = i; });
    return best;
  };
  useImperativeHandle(ref, () => ({
    next: () => jump(Math.min(ctl.current.stations.length - 1, nearest() + 1)),
    prev: () => jump(Math.max(0, nearest() - 1)),
    goToFloor: (f) => jump(Math.max(0, ctl.current.stations.findIndex((s) => s.floor === f))),
  }));

  useEffect(() => {
    let tour, raf, alive = true, last = performance.now(), cur = -1;
    const c = ctl.current;
    const el = wrap.current;
    const look = { x: 0, y: 0, tx: 0, ty: 0 };
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const low = window.matchMedia('(max-width: 800px), (pointer: coarse)').matches;

    const onWheel = (e) => { e.preventDefault(); c.tu = clamp01(c.tu + e.deltaY * 0.00022); c.last = performance.now(); };
    let ty0 = null;
    const onTouchStart = (e) => { ty0 = e.touches[0].clientY; };
    const onTouchMove = (e) => { if (ty0 == null) return; e.preventDefault(); const y = e.touches[0].clientY; c.tu = clamp01(c.tu + (ty0 - y) * 0.0009); ty0 = y; c.last = performance.now(); };
    const onPointer = (e) => { look.tx = (e.clientX / window.innerWidth) * 2 - 1; look.ty = (e.clientY / window.innerHeight) * 2 - 1; };
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('pointermove', onPointer);

    const resize = () => { const r = el.getBoundingClientRect(); tour?.setSize(Math.max(1, r.width), Math.max(1, r.height)); };
    const ro = new ResizeObserver(resize); ro.observe(el);

    import('../three/tourStage.js').then(({ createTour }) => {
      if (!alive) return;
      try { tour = createTour(canvas.current, { quality: low ? 'low' : 'high' }); } catch { el.classList.add('no-webgl'); return; }
      c.stations = tour.stations;
      setStations(tour.stations);
      const start = Math.max(0, tour.stations.findIndex((s) => s.floor === startFloor));
      c.u = c.tu = tour.stations[start].u;
      resize();
      const loop = (now) => {
        raf = requestAnimationFrame(loop);
        const dt = Math.min(0.05, (now - last) / 1000); last = now;
        // settle on the nearest room once the user stops scrolling
        if (now - c.last > 700) { const s = c.stations[nearest()]; c.tu += (s.u - c.tu) * Math.min(1, dt * 3); }
        c.u += (c.tu - c.u) * Math.min(1, dt * 2.4);
        if (!reduce) { look.x += (look.tx - look.x) * 0.05; look.y += (look.ty - look.y) * 0.05; }
        tour.render(dt, { u: c.u, lx: look.x, ly: look.y });

        let ni = 0; c.stations.forEach((s, i) => { if (Math.abs(s.u - c.u) < Math.abs(c.stations[ni].u - c.u)) ni = i; });
        if (ni !== cur) { cur = ni; setActive(ni); cbs.current.onChange?.(c.stations[ni]); }
        const near = Math.abs(c.stations[ni].u - c.u) < 0.02;
        c.stations.forEach((s, si) => s.spots.forEach((sp, k) => {
          const b = spotEls.current[`${si}-${k}`]; if (!b) return;
          const p = si === ni && near ? tour.project(sp.at) : null;
          if (p) { b.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`; b.classList.add('show'); } else b.classList.remove('show');
        }));
      };
      raf = requestAnimationFrame(loop);
      setTimeout(() => alive && setReady(true), 250);
    });

    return () => {
      alive = false; cancelAnimationFrame(raf); ro.disconnect();
      el.removeEventListener('wheel', onWheel); el.removeEventListener('touchstart', onTouchStart); el.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('pointermove', onPointer);
      tour?.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={`walk ${ready ? 'ready' : ''}`} ref={wrap}>
      <canvas ref={canvas} aria-label="3D walkthrough of the property" />
      {stations.map((s, si) => s.spots.map((sp, k) => (
        <button key={`${si}-${k}`} ref={(b) => (spotEls.current[`${si}-${k}`] = b)} className="spot3d" onClick={() => cbs.current.onSpot?.({ ...sp, room: s.name })} aria-label={sp.title}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5C6.5 5 2.7 9.6 2 12c.7 2.4 4.5 7 10 7s9.3-4.6 10-7c-.7-2.4-4.5-7-10-7Z" fill="none" stroke="currentColor" strokeWidth="1.6" /><circle cx="12" cy="12" r="3.2" fill="currentColor" /></svg>
        </button>
      )))}
      <ol className="walk-rail">
        {stations.map((s, i) => (
          <li key={s.name} className={i === active ? 'on' : ''}><button onClick={() => jump(i)}><i />{s.name}</button></li>
        ))}
      </ol>
      <p className="walk-hint">Scroll to walk through</p>
      {!ready && <div className="walk-loading"><span />Preparing 3D walkthrough…</div>}
    </div>
  );
});

export default InteriorTour;
