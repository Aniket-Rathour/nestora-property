import { useEffect } from 'react';

// Writes scroll progress to CSS variables and reveals [data-reveal] elements.
export default function useScrollEffects() {
  useEffect(() => {
    const root = document.documentElement;
    let ticking = false;
    const update = () => {
      const max = root.scrollHeight - window.innerHeight;
      root.style.setProperty('--progress', max > 0 ? window.scrollY / max : 0);
      root.style.setProperty('--hp', Math.min(1, window.scrollY / window.innerHeight));
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      }),
      { threshold: 0.15, rootMargin: '0px 0px -8% 0px' }
    );
    document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      io.disconnect();
    };
  }, []);
}
