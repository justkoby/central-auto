import { consentAllows, onConsentChange } from './consent';

const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID || '';
const recentKey = 'neon-auto-recent';
let loaded = false;

function disableAnalytics() {
  if (!measurementId) return;
  window[`ga-disable-${measurementId}`] = true;
}

function ensureAnalytics() {
  if (!measurementId || !consentAllows('analytics') || loaded) return;
  window[`ga-disable-${measurementId}`] = false;
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function gtag() { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', measurementId, { anonymize_ip: true, send_page_view: false });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.appendChild(script);
  loaded = true;
}

export function startAnalytics() {
  if (consentAllows('analytics')) ensureAnalytics();
  else disableAnalytics();
  return onConsentChange(() => {
    if (consentAllows('analytics')) ensureAnalytics();
    else disableAnalytics();
  });
}

export function track(name, params = {}) {
  if (!consentAllows('analytics') || !measurementId) return;
  ensureAnalytics();
  window.gtag?.('event', name, params);
}

export function trackVehicle(vehicle) {
  if (!vehicle) return;
  track('view_vehicle', {
    vehicle_id: vehicle.slug,
    vehicle_name: `${vehicle.make} ${vehicle.model}`,
    vehicle_type: vehicle.type,
  });
}

export function trackEnquiry(detail = {}) {
  track('whatsapp_enquiry', detail);
}

export function rememberVehicle(vehicle) {
  if (!vehicle || !consentAllows('functional')) return;
  try {
    const current = JSON.parse(localStorage.getItem(recentKey) || '[]');
    const slugs = Array.isArray(current) ? current.filter((slug) => slug !== vehicle.slug) : [];
    slugs.unshift(vehicle.slug);
    localStorage.setItem(recentKey, JSON.stringify(slugs.slice(0, 8)));
  } catch {}
}

export function clearFunctionalMemory() {
  try {
    localStorage.removeItem(recentKey);
  } catch {}
}
