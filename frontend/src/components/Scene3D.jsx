import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

const BASE_YAW = Math.PI / 4;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Three.js scene host.
// kind: 'stack' | 'level' | 'city'
// mode: 'hero' (drag + pointer sway + scroll explode), 'view' (pointer parallax), 'scroll' (camera follows trackRef)
const Scene3D = forwardRef(function Scene3D({ kind, level = 0, mode = 'view', trackRef, onAnchors, className = '' }, ref) {
  const wrap = useRef(null);
  const canvas = useRef(null);
  const stageRef = useRef(null);
  const st = useRef({ yaw: BASE_YAW - 0.6, target: BASE_YAW, drag: false, lastX: 0, px: 0, py: 0, tpx: 0, tpy: 0 });
  const anchorsCb = useRef(onAnchors);
  anchorsCb.current = onAnchors;

  useImperativeHandle(ref, () => ({
    nudge: (d) => { st.current.target = clamp(st.current.target + d, BASE_YAW - 1.1, BASE_YAW + 1.1); },
  }));

  useEffect(() => {
    let stage, raf, alive = true, visible = true, last = performance.now();
    const s = st.current;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const el = canvas.current;

    const onDown = (e) => { s.drag = true; s.lastX = e.clientX; el.setPointerCapture(e.pointerId); el.classList.add('grabbing'); };
    const onMove = (e) => { if (s.drag) { s.target = clamp(s.target - (e.clientX - s.lastX) * 0.008, BASE_YAW - 1.1, BASE_YAW + 1.1); s.lastX = e.clientX; } };
    const onUp = () => { s.drag = false; el.classList.remove('grabbing'); };
    const onPointer = (e) => { s.tpx = (e.clientX / window.innerWidth) * 2 - 1; s.tpy = (e.clientY / window.innerHeight) * 2 - 1; };
    if (mode === 'hero') {
      el.addEventListener('pointerdown', onDown);
      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerup', onUp);
      el.addEventListener('pointercancel', onUp);
    }
    if (mode !== 'scroll') window.addEventListener('pointermove', onPointer);

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: '120px' });
    io.observe(wrap.current);
    const resize = () => { const r = wrap.current.getBoundingClientRect(); stage?.setSize(Math.max(1, r.width), Math.max(1, r.height)); };
    const ro = new ResizeObserver(resize);
    ro.observe(wrap.current);

    import('../three/stage.js').then(({ createStage }) => {
      if (!alive) return;
      try { stage = createStage(el); } catch { wrap.current?.classList.add('no-webgl'); return; }
      stageRef.current = stage;
      stage.mount(kind, { level });
      resize();
      const loop = (now) => {
        raf = requestAnimationFrame(loop);
        const dt = Math.min(0.05, (now - last) / 1000); last = now;
        if (!visible) return;
        let elev = 0.55, zoom = 1, explode = 0;
        if (mode === 'scroll' && trackRef?.current) {
          const r = trackRef.current.getBoundingClientRect();
          const p = clamp(-r.top / Math.max(1, r.height - window.innerHeight), 0, 1);
          s.target = BASE_YAW - 0.55 + p * 1.1;
          elev = 0.62 - p * 0.12;
          zoom = 0.95 + Math.sin(p * Math.PI) * 0.12;
        }
        if (mode === 'hero') explode = clamp(window.scrollY / window.innerHeight, 0, 1);
        s.yaw += (s.target - s.yaw) * Math.min(1, dt * 3.5);
        s.px += (s.tpx - s.px) * 0.05; s.py += (s.tpy - s.py) * 0.05;
        let yaw = s.yaw;
        if (mode !== 'scroll' && !reduce) {
          yaw += s.px * (mode === 'view' ? 0.18 : 0.1) + Math.sin(now / 2800) * 0.025;
          elev += s.py * -0.04;
        }
        stage.render(dt, { yaw, elev, zoom, explode });
        if (anchorsCb.current) anchorsCb.current(stage.anchors().map((a) => stage.project(a.x, a.y, a.z)));
      };
      raf = requestAnimationFrame(loop);
    });

    return () => {
      alive = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect();
      window.removeEventListener('pointermove', onPointer);
      stage?.dispose(); stageRef.current = null;
    };
    // the stage is created once per kind/mode; level changes remount the model below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, mode]);

  useEffect(() => {
    if (!stageRef.current) return;
    stageRef.current.mount(kind, { level });
    st.current.yaw = BASE_YAW - 0.35;
  }, [level, kind]);

  return (
    <div className={`scene3d scene3d-${mode} ${className}`} ref={wrap}>
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  );
});

export default Scene3D;
