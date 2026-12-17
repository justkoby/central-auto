import { useEffect, useMemo, useState } from 'react';
import Hero from './components/Hero';
import BrandRail from './components/BrandRail';
import Header from './components/Header';
import HowItWorks from './components/HowItWorks';
import WhatsAppButton from './components/WhatsAppButton';
import BackToTop from './components/BackToTop';
import Inventory from './components/Inventory';
import VehicleDetail from './components/VehicleDetail';
import EnquiryDialog from './components/EnquiryDialog';
import ElectricGhana from './components/ElectricGhana';
import Categories from './components/Categories';
import RunningCostComparison from './components/RunningCostComparison';
import RunningCostsPage from './components/RunningCostsPage';
import PaymentEnquiry from './components/PaymentEnquiry';
import SiteFooter from './components/SiteFooter';
import useReveal from './components/useReveal';
import { vehicles, publicVehicles, matchesCollection } from './data/vehicles';
import { interpretVehicleQuery, matchesCatalogueText, matchesVehicleQuery, vehicleSearchText } from './lib/vehicleSearch';
import { activeBrand } from './data/brands';
import { consentAllows, onConsentChange, readConsent } from './lib/consent';
import { clearFunctionalMemory, rememberVehicle, startAnalytics, trackEnquiry, trackVehicle } from './lib/analytics';
import CookieBanner from './components/CookieBanner';

const openVehicle = (vehicle) => {
  const url = new URL(window.location.href);
  url.searchParams.set('vehicle', vehicle.slug);
  url.hash = '';
  window.location.assign(url);
};

const emptyFilters = { make: '', model: '', budget: '', availability: '' };
const catalogueKey = 'neon-auto-catalogue';
const cataloguePrefsKey = 'neon-auto-catalogue-prefs';
const catalogueScrollKey = 'neon-auto-catalogue-scroll';
const readStoredSaved = () => {
  try {
    const listed = (raw) => {
      const value = JSON.parse(raw ?? '[]');
      return Array.isArray(value) ? value.filter((id) => vehicles.some((v) => v.id === id)) : [];
    };
    const primary = localStorage.getItem(activeBrand.storageKey);
    const legacy = localStorage.getItem(activeBrand.legacyStorageKey);
    const kept = listed(primary ?? legacy);
    if (consentAllows('functional') && primary !== JSON.stringify(kept)) localStorage.setItem(activeBrand.storageKey, JSON.stringify(kept));
    return kept;
  } catch {
    return [];
  }
};
const readCatalogue = () => {
  try {
    const session = JSON.parse(sessionStorage.getItem(catalogueKey) || '{}');
    if (session && Object.keys(session).length) return session;
  } catch { /* fall through */ }
  if (!consentAllows('functional')) return {};
  try { return JSON.parse(localStorage.getItem(cataloguePrefsKey) || '{}'); }
  catch { return {}; }
};
const scrollToInventory = () =>
  document.getElementById('inventory')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });

export default function App() {
  const searchParams = new URLSearchParams(window.location.search);
  const slug = searchParams.get('vehicle');
  const runningCostsPage = searchParams.get('page') === 'running-costs';
  const selectedVehicle = publicVehicles.find((vehicle) => vehicle.slug === slug);
  const [filters, setFilters] = useState(() => ({ ...emptyFilters, ...(readCatalogue().filters || {}) }));
  const [bodyType, setBodyType] = useState(() => readCatalogue().bodyType || 'All');
  const [savedOnly, setSavedOnly] = useState(() => Boolean(readCatalogue().savedOnly));
  const [sort, setSort] = useState(() => readCatalogue().sort || 'featured');
  const [catalogueQuery, setCatalogueQuery] = useState(() => readCatalogue().catalogueQuery || '');
  const [consent, setConsent] = useState(readConsent);
  const [saved, setSaved] = useState(() => (consentAllows('functional') ? readStoredSaved() : []));
  const [activeQuery, setActiveQuery] = useState('');
  const [view, setView] = useState(null);
  const [toast, setToast] = useState('');

  useReveal();
  useEffect(() => onConsentChange(setConsent), []);
  useEffect(() => startAnalytics(), []);
  useEffect(() => {
    if (selectedVehicle) {
      rememberVehicle(selectedVehicle);
      trackVehicle(selectedVehicle);
    }
  }, [selectedVehicle, consent.analytics, consent.functional]);
  useEffect(() => {
    if (!consent.chosen || consent.functional) return;
    try {
      localStorage.removeItem(activeBrand.storageKey);
      localStorage.removeItem(activeBrand.legacyStorageKey);
      localStorage.removeItem(cataloguePrefsKey);
    } catch {}
    clearFunctionalMemory();
  }, [consent.chosen, consent.functional]);
  useEffect(() => {
    if (!consent.functional) return;
    setSaved((prev) => {
      if (prev.length) return prev;
      const stored = readStoredSaved();
      return stored.length ? stored : prev;
    });
  }, [consent.functional]);
  useEffect(() => {
    if (!consent.functional) return;
    try { localStorage.setItem(activeBrand.storageKey, JSON.stringify(saved)); } catch {}
  }, [saved, consent.functional]);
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
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const searchSummary = useMemo(() => interpretVehicleQuery(activeQuery), [activeQuery]);
  const catalogueNeedle = catalogueQuery.trim().toLowerCase();
  const list = useMemo(() => {
    const sourceList = publicVehicles || vehicles;
    const result = sourceList.filter((v) =>
      matchesVehicleQuery(v, searchSummary) &&
      matchesCollection(v, bodyType) &&
      (!catalogueNeedle || matchesCatalogueText(vehicleSearchText(v), catalogueNeedle)) &&
      (!savedOnly || saved.includes(v.id)) &&
      (!filters.make || v.make === filters.make) &&
      (!filters.model || v.model === filters.model) &&
      (!filters.budget || (Number.isFinite(v.price) && v.price < Number(filters.budget))) &&
      (!filters.availability || v.status === filters.availability));
    if (sort === 'low') result.sort((a, b) => a.price - b.price);
    if (sort === 'high') result.sort((a, b) => b.price - a.price);
    if (sort === 'year') result.sort((a, b) => b.year - a.year);
    return result;
  }, [filters, bodyType, savedOnly, saved, sort, searchSummary, catalogueNeedle]);
  useEffect(() => {
    try {
      const payload = JSON.stringify({ filters, bodyType, savedOnly, sort, catalogueQuery });
      sessionStorage.setItem(catalogueKey, payload);
      if (consent.functional) localStorage.setItem(cataloguePrefsKey, payload);
    } catch {}
  }, [filters, bodyType, savedOnly, sort, catalogueQuery, consent.functional]);
  useEffect(() => {
    if (slug) return undefined;
    const stored = sessionStorage.getItem(catalogueScrollKey);
    if (!stored) return undefined;
    const top = Number(stored);
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => {
        sessionStorage.removeItem(catalogueScrollKey);
        window.scrollTo({ top, behavior: 'auto' });
      });
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [slug]);

  function reset() {
    setActiveQuery('');
    setCatalogueQuery('');
    setFilters(emptyFilters);
    setBodyType('All');
    setSavedOnly(false);
    setSort('featured');
  }
  function openDetail(vehicle) {
    try { sessionStorage.setItem(catalogueScrollKey, String(window.scrollY)); } catch {}
    openVehicle(vehicle);
  }
  function explore(type = 'All') { reset(); setBodyType(type); scrollToInventory(); }
  function toggleSaved(id) {
    setSaved((prev) => (prev.includes(id) ? prev.filter((n) => n !== id) : [...prev, id]));
    setToast(saved.includes(id) ? 'Removed from saved cars' : 'Added to your saved cars');
  }
  const enquire = (service) => setView({ kind: 'enquiry', service });

  if (runningCostsPage && !selectedVehicle) {
    return <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header home="./" savedCount={saved.length} savedOnly={false} onSaved={() => window.location.assign('./#inventory')} onContact={() => enquire('General enquiries')} />
      <main id="main">
        <RunningCostsPage />
      </main>
      <SiteFooter home="./" onContact={() => enquire('General enquiries')} />
      <WhatsAppButton onEnquire={() => enquire('General enquiries')} />
      <EnquiryDialog view={view} onClose={() => setView(null)} />
      <CookieBanner />
    </>;
  }

  if (selectedVehicle) {
    return <>
      <VehicleDetail vehicle={selectedVehicle} onQuote={(vehicle, trim) => setView({ kind: 'enquiry', vehicle, trim })} />
      <SiteFooter home="./" onContact={() => enquire('General enquiries')} />
      <EnquiryDialog view={view} onClose={() => setView(null)} />
      <CookieBanner />
    </>;
  }

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header savedCount={saved.length} savedOnly={savedOnly} onSaved={() => { setSavedOnly(true); scrollToInventory(); }} onContact={() => enquire('General enquiries')} />
      <main id="main">
        {/* 1. Cinematic hero video with SpecularButton CTA */}
        <Hero onEnquire={enquire} onDetail={openDetail} />
        <BrandRail vehicles={publicVehicles} onDetail={openDetail} />

        {/* Browse the Collection */}
        <Inventory
          filters={filters}
          setFilters={setFilters}
          onFilterSearch={() => { setSavedOnly(false); setBodyType('All'); scrollToInventory(); }}
          searchSummary={searchSummary}
          catalogueQuery={catalogueQuery}
          setCatalogueQuery={setCatalogueQuery}
          onClearQuery={() => setActiveQuery('')}
          onRequest={() => setView({ kind: 'enquiry', channel: 'whatsapp', description: activeQuery })}
          onEnquire={(vehicle) => setView({ kind: 'enquiry', vehicle, channel: 'whatsapp' })}
          list={list}
          bodyType={bodyType}
          setBodyType={setBodyType}
          savedOnly={savedOnly}
          setSavedOnly={setSavedOnly}
          saved={saved}
          toggleSaved={toggleSaved}
          sort={sort}
          setSort={setSort}
          onDetail={openDetail}
          onReset={reset}
        />

        {/* 4. How It Works (Going electric, made simple) */}
        <HowItWorks />

        {/* 5. Charging & Running-Cost Calculator */}
        <RunningCostComparison />
        <PaymentEnquiry onEnquire={(service) => setView({ kind: 'enquiry', channel: 'whatsapp', service })} />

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

      <SiteFooter onContact={() => enquire('General enquiries')} />

      <WhatsAppButton onEnquire={() => enquire('General enquiries')} />
      <BackToTop />
      <EnquiryDialog view={view} onClose={() => setView(null)} />
      <CookieBanner />
      {toast && <div className="toast" role="status">{toast}</div>}
    </>
  );
}
