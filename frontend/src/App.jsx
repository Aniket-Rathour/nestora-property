import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import useScrollEffects from './hooks/useScrollEffects.js';
import Showcase from './sections/Showcase.jsx';
import Marquee from './sections/Marquee.jsx';
import Hero from './sections/Hero.jsx';
import Services from './sections/Services.jsx';
import Featured from './sections/Featured.jsx';
import HowItWorks from './sections/HowItWorks.jsx';
import Trust from './sections/Trust.jsx';
import OwnerCta from './sections/OwnerCta.jsx';

export default function App() {
  useScrollEffects();
  return (
    <>
      <div className="progress" aria-hidden="true" />
      <Navbar />
      <main>
        <Hero />
        <Marquee />
        <Showcase />
        <Services />
        <Featured />
        <HowItWorks />
        <Trust />
        <OwnerCta />
      </main>
      <Footer />
    </>
  );
}
