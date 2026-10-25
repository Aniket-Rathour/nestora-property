import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

const BASE_YAW = Math.PI / 4;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Interactive 3D demo house. mode="hero": drag / arrows / pointer sway.
// mode="scroll": camera is driven by the scroll progress of `trackRef`.
const HouseCanvas = forwardRef(function HouseCanvas({ mode = 'hero', trackRef, ty = 2.4 }, ref) {
  const wrap = useRef(null);
  const canvas = useRef(null);
  const ctl = useRef({ nudge: () => {} });

  useImperativeHandle(ref, () => ({ nudge: (d) => ctl.current.nudge(d) }));

  useEffect(() => {
    let stage, raf, alive = true, visible = true, last = performance.now();
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const st = { yaw: BASE_YAW - 0.5, target: BASE_YAW, drag: false, lastX: 0, px: 0, py: 0, tpx: 0, tpy: 0 };
    const range = 1.15;
    ctl.current.nudge = (d) => { st.target = clamp(st.target + d, BASE_YAW - range, BASE_YAW + range); };

    const el = canvas.current;
    const onDown = (e) => { st.drag = true; st.lastX = e.clientX; el.setPointerCapture(e.pointerId); el.classList.add('grabbing'); };
    const onMove = (e) => { if (st.drag) { ctl.current.nudge(-(e.clientX - st.lastX) * 0.008); st.lastX = e.clientX; } };
    const onUp = () => { st.drag = false; el.classList.remove('grabbing'); };
    const onPointer = (e) => { st.tpx = (e.clientX / window.innerWidth) * 2 - 1; st.tpy = (e.clientY / window.innerHeight) * 2 - 1; };
    if (mode === 'hero') {
      el.addEventListener('pointerdown', onDown);
      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerup', onUp);
      el.addEventListener('pointercancel', onUp);
      window.addEventListener('pointermove', onPointer);
    }

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: '100px' });
    io.observe(wrap.current);

    const resize = () => { const r = wrap.current.getBoundingClientRect(); stage?.setSize(Math.max(1, r.width), Math.max(1, r.height)); };
    const ro = new ResizeObserver(resize);
    ro.observe(wrap.current);

    import('../three/house.js').then(({ createStage }) => {
      if (!alive) return;
      try { stage = createStage(el); } catch { return; }
      resize();
      const loop = (now) => {
        raf = requestAnimationFrame(loop);
        const dt = Math.min(0.05, (now - last) / 1000); last = now;
        if (!visible) return;
        let yaw, elev = 0.56, zoom = 1;
        if (mode === 'scroll' && trackRef?.current) {
          const r = trackRef.current.getBoundingClientRect();
          const p = clamp(-r.top / Math.max(1, r.height - window.innerHeight), 0, 1);
          st.target = BASE_YAW - 0.75 + p * 1.35;
          elev = 0.62 - p * 0.14;
          zoom = 0.8 + Math.sin(p * Math.PI) * 0.14;
        }
        st.yaw += (st.target - st.yaw) * Math.min(1, dt * 4);
        st.px += (st.tpx - st.px) * 0.05; st.py += (st.tpy - st.py) * 0.05;
        yaw = st.yaw;
        if (mode === 'hero' && !reduce) { yaw += st.px * 0.1 + Math.sin(now / 2600) * 0.03; elev += st.py * -0.03; }
        stage.render(dt, { yaw, elev, zoom, ty });
      };
      raf = requestAnimationFrame(loop);
    });

    return () => {
      alive = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect();
      window.removeEventListener('pointermove', onPointer);
      stage?.dispose();
    };
  }, [mode, trackRef, ty]);

  return (
    <div className={`house house-${mode}`} ref={wrap}>
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  );
});

export default HouseCanvas;
