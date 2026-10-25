import useScrollEffects from '../hooks/useScrollEffects.js';
import Hero from '../sections/Hero.jsx';
import Marquee from '../sections/Marquee.jsx';
import Services from '../sections/Services.jsx';
import Featured from '../sections/Featured.jsx';
import Showcase from '../sections/Showcase.jsx';
import HowItWorks from '../sections/HowItWorks.jsx';
import Trust from '../sections/Trust.jsx';
import OwnerCta from '../sections/OwnerCta.jsx';

export default function HomePage() {
  useScrollEffects();
  return (
    <main>
      <Hero />
      <Marquee />
      <Services />
      <Showcase />
      <Featured />
      <HowItWorks />
      <Trust />
      <OwnerCta />
    </main>
  );
}
