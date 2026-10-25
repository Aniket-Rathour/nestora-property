import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import HomePage from './pages/HomePage.jsx';
import Listings from './pages/Listings.jsx';
import PropertyTour from './pages/PropertyTour.jsx';

// Scroll to top on page change, or to #hash targets on the home page.
function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const t = setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' }), 60);
      return () => clearTimeout(t);
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function Shell({ children }) {
  return (
    <>
      <div className="progress" aria-hidden="true" />
      <Navbar />
      {children}
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollManager />
      <Routes>
        <Route path="/" element={<Shell><HomePage /></Shell>} />
        <Route path="/properties" element={<Shell><Listings /></Shell>} />
        <Route path="/properties/:slug" element={<PropertyTour />} />
        <Route path="*" element={<Shell><HomePage /></Shell>} />
      </Routes>
    </BrowserRouter>
  );
}
