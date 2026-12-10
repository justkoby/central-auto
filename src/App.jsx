import { useEffect, useMemo, useState } from 'react';
import Hero from './components/Hero';
import Header from './components/Header';
import HowItWorks from './components/HowItWorks';
import WhatsAppButton from './components/WhatsAppButton';
import BackToTop from './components/BackToTop';
import Inventory from './components/Inventory';
import VehicleDetail from './components/VehicleDetail';
import EnquiryDialog from './components/EnquiryDialog';
import ElectricGhana from './components/ElectricGhana';
import Categories from './components/Categories';
import FeaturedEVShowcase from './components/FeaturedEVShowcase';
import RunningCostComparison from './components/RunningCostComparison';
import GovernmentPaymentEstimator from './components/GovernmentPaymentEstimator';
import useReveal from './components/useReveal';
import { vehicles, publicVehicles, matchesCollection } from './data/vehicles';
import { interpretVehicleQuery, matchesVehicleQuery } from './lib/vehicleSearch';
import { activeBrand } from './data/brands';
import { business } from './data/business';

const openVehicle = (vehicle) => {
  const url = new URL(window.location.href);
  url.searchParams.set('vehicle', vehicle.slug);
  url.hash = '';
  window.location.assign(url);
};

const emptyFilters = { make: '', model: '', budget: '', availability: '' };
const scrollToInventory = () =>
  document.getElementById('inventory')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });

export default function App() {
  const slug = new URLSearchParams(window.location.search).get('vehicle');
  const selectedVehicle = publicVehicles.find((vehicle) => vehicle.slug === slug);
  const [filters, setFilters] = useState(emptyFilters);
  const [bodyType, setBodyType] = useState('All');
  const [savedOnly, setSavedOnly] = useState(false);
  const [sort, setSort] = useState('featured');
  const [saved, setSaved] = useState(() => {
    try {
      const value = JSON.parse(localStorage.getItem(activeBrand.storageKey) ?? localStorage.getItem(activeBrand.legacyStorageKey) ?? '[]');
      return Array.isArray(value) ? value.filter((id) => vehicles.some((v) => v.id === id)) : [];
    } catch {
      return [];
    }
  });
  const [activeQuery, setActiveQuery] = useState('');
  const [view, setView] = useState(null);
  const [toast, setToast] = useState('');

  useReveal();
  useEffect(() => {
    const onClick = (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (!link) return;
      const id = link.getAttribute('href').slice(1);
      const target = id && document.getElementById(id);
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
  useEffect(() => {
    try { localStorage.setItem(activeBrand.storageKey, JSON.stringify(saved)); } catch {}
  }, [saved]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const searchSummary = useMemo(() => interpretVehicleQuery(activeQuery), [activeQuery]);
  const list = useMemo(() => {
    const sourceList = publicVehicles || vehicles;
    const result = sourceList.filter((v) =>
      matchesVehicleQuery(v, searchSummary) &&
      matchesCollection(v, bodyType) &&
      (!savedOnly || saved.includes(v.id)) &&
      (!filters.make || v.make === filters.make) &&
      (!filters.model || v.model === filters.model) &&
      (!filters.budget || (Number.isFinite(v.price) && v.price < Number(filters.budget))) &&
      (!filters.availability || v.status === filters.availability));
    if (sort === 'low') result.sort((a, b) => a.price - b.price);
    if (sort === 'high') result.sort((a, b) => b.price - a.price);
    if (sort === 'year') result.sort((a, b) => b.year - a.year);
    return result;
  }, [filters, bodyType, savedOnly, saved, sort, searchSummary]);

  function reset() {
    setActiveQuery('');
    setFilters(emptyFilters);
    setBodyType('All');
    setSavedOnly(false);
    setSort('featured');
  }
  function explore(type = 'All') { reset(); setBodyType(type); scrollToInventory(); }
  function toggleSaved(id) {
    setSaved((prev) => (prev.includes(id) ? prev.filter((n) => n !== id) : [...prev, id]));
    setToast(saved.includes(id) ? 'Removed from saved cars' : 'Added to your saved cars');
  }
  const enquire = (service) => setView({ kind: 'enquiry', service });

  if (selectedVehicle) {
    return <>
      <VehicleDetail vehicle={selectedVehicle} onQuote={(vehicle, trim) => setView({ kind: 'enquiry', vehicle, trim })} />
      <EnquiryDialog view={view} onClose={() => setView(null)} />
    </>;
  }

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header savedCount={saved.length} savedOnly={savedOnly} onSaved={() => { setSavedOnly(true); scrollToInventory(); }} onContact={() => enquire('General enquiries')} />
      <main id="main">
        {/* 1. Cinematic hero video with SpecularButton CTA */}
        <Hero onEnquire={enquire} onDetail={openVehicle} />

        {/* 2. Interactive EV showcase rail */}
        <FeaturedEVShowcase
          onEnquire={enquire}
          onDetail={openVehicle}
          onEstimate={() => {
            const el = document.getElementById('running-costs');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        {/* 3. Browse the Collection */}
        <Inventory
          filters={filters}
          setFilters={setFilters}
          onFilterSearch={() => { setSavedOnly(false); setBodyType('All'); scrollToInventory(); }}
          searchSummary={searchSummary}
          onClearQuery={() => setActiveQuery('')}
          onRequest={() => setView({ kind: 'enquiry', channel: 'whatsapp', description: activeQuery })}
          list={list}
          bodyType={bodyType}
          setBodyType={setBodyType}
          savedOnly={savedOnly}
          setSavedOnly={setSavedOnly}
          saved={saved}
          toggleSaved={toggleSaved}
          sort={sort}
          setSort={setSort}
          onDetail={openVehicle}
          onReset={reset}
        />

        {/* 4. How It Works (Going electric, made simple) */}
        <HowItWorks />

        {/* 5. Charging & Running-Cost Calculator */}
        <RunningCostComparison onEnquire={enquire} />
        <GovernmentPaymentEstimator onEnquire={(note) => setView({ kind: 'enquiry', channel: 'whatsapp', service: 'Government worker payment enquiry', description: note })} />

        {/* 6. Vehicle Segments & EV Education */}
        <Categories onExplore={explore} onEnquire={enquire} />
        <ElectricGhana onEnquire={enquire} />

        {/* 7. Final vehicle sourcing enquiry CTA */}
        <section className="source" id="source" aria-labelledby="source-title">
          <h2 id="source-title">Not on the site? Tell us.</h2>
          <div className="source-actions" data-reveal>
            <p>A city EV for your commute, a family SUV, a specific truck or machine. Describe what you need and your budget. You don’t need the exact model.</p>
            <div className="choice">
              <button className="button button-on-brand" onClick={() => setView({ kind: 'enquiry', channel: 'whatsapp' })}>Describe it on WhatsApp</button>
              <span aria-hidden="true">or</span>
              <button className="button button-outline" onClick={() => setView({ kind: 'enquiry', channel: 'email' })}>Send an email enquiry</button>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="footer-container">
          <div className="footer-top">
            <div className="footer-brand-col">
              <a className="footer-logo" href="#" aria-label={`${business.name}, back to top`}>
                <img src={activeBrand.logoOnDark} alt={business.name} width="553" height="148" decoding="async" loading="lazy" />
              </a>
              <p className="footer-tagline">
                Premium electric vehicles, verified sourcing, and advisory for Ghana.
              </p>
            </div>

            <div className="footer-cols">
              <nav aria-label="Explore" className="footer-nav-col">
                <h2>Explore</h2>
                <div className="footer-nav-grid">
                  <a href="#featured-ev">Featured EVs</a>
                  <a href="#inventory">Browse Collection</a>
                  <a href="#how-it-works">How It Works</a>
                  <a href="#running-costs">Running Costs</a>
                  <a href="#financing-estimator">Government workers</a>
                  <a href="#source">Vehicle Sourcing</a>
                </div>
              </nav>
              <div className="footer-contact-col">
                <h2>{business.name}</h2>
                <p>Accra, Ghana</p>
                <p>EV Advisory & Certified Sourcing</p>
              </div>
            </div>

            <div className="footer-cta-col">
              <h2>Get in Touch</h2>
              <button className="button button-on-brand" onClick={() => enquire('General enquiries')}>Start a conversation</button>
            </div>
          </div>

          <div className="footer-bottom">
            <p className="footer-legal">© {new Date().getFullYear()} {business.name}. All rights reserved. Pricing and vehicle specifications are confirmed on enquiry.</p>
          </div>
        </div>
      </footer>

      <WhatsAppButton onEnquire={() => enquire('General enquiries')} />
      <BackToTop />
      <EnquiryDialog view={view} onClose={() => setView(null)} />
      {toast && <div className="toast" role="status">{toast}</div>}
    </>
  );
}
