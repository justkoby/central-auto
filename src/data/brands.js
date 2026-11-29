// One build. Prefer a host 302 or 307 from evneon.com to neonautoltd.com.
// The browser fallback in main.jsx is only if both names already hit this build.
// To split later: give `evneon` the same fields as `neon`, drop it from
// `redirects`, and return that brand from resolveBrand.
// A second Vite app in this repo is the point to do that — not a new repository.

export const brands = {
  neon: {
    id: 'neon',
    legalName: 'Neon Auto Ltd',
    shortName: 'Neon Auto',
    domain: 'neonautoltd.com',
    hosts: ['neonautoltd.com', 'www.neonautoltd.com', 'evneon.com', 'www.evneon.com'],
    title: 'Neon Auto Ltd — Electric Starts Here',
    description: 'Neon Auto Ltd. Premium electric vehicles, automotive solutions and vehicle sourcing in Ghana.',
    location: 'Accra, Ghana',
    themeColor: '#003428',
    logo: '/logo.svg',
    // Set to neonautoltd.com once that host serves this build. Until then
    // canonical, og:url and og:image stay out of the HTML.
    canonicalHost: null,
    ogImage: '/assets/featured-ev/cars/atto-3/full.webp',
    storageKey: 'neon-auto-saved',
    legacyStorageKey: 'central-auto-saved',
    whatsappNumber: null,
    email: null,
  },
  evneon: {
    id: 'evneon',
    legalName: 'EV Neon',
    shortName: 'EV Neon',
    domain: 'evneon.com',
    status: 'planned',
    hosts: [],
  },
};

export const redirects = {
  'evneon.com': 'https://neonautoltd.com',
  'www.evneon.com': 'https://neonautoltd.com',
};

export function redirectTarget(hostname = '') {
  return redirects[String(hostname).toLowerCase()] || '';
}

export function resolveBrand(hostname = '') {
  const host = String(hostname).toLowerCase();
  const match = Object.values(brands).find((brand) => brand.status !== 'planned' && brand.hosts?.includes(host));
  return match || brands.neon;
}

export const activeBrand = resolveBrand(typeof location !== 'undefined' ? location.hostname : '');

export function applyDocumentBrand(brand = activeBrand) {
  if (typeof document === 'undefined') return;
  document.title = brand.title;
  const meta = (selector, value) => document.head.querySelector(selector)?.setAttribute('content', value);
  meta('meta[name="application-name"]', brand.legalName);
  meta('meta[name="description"]', brand.description);
  meta('meta[property="og:site_name"]', brand.legalName);
  meta('meta[property="og:title"]', brand.title);
  meta('meta[property="og:description"]', brand.description);
  meta('meta[name="theme-color"]', brand.themeColor);
  if (!brand.canonicalHost) return;
  const origin = `https://${brand.canonicalHost}`;
  let canonical = document.head.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = `${origin}/`;
  meta('meta[property="og:url"]', `${origin}/`);
  if (brand.ogImage) meta('meta[property="og:image"]', `${origin}${brand.ogImage}`);
}

if (typeof process !== 'undefined' && process.argv?.[1]?.includes('brands.js')) {
  const expect = (host, id) => {
    const got = resolveBrand(host).id;
    if (got !== id) throw new Error(`${host}: ${got} !== ${id}`);
  };
  expect('neonautoltd.com', 'neon');
  expect('www.neonautoltd.com', 'neon');
  expect('evneon.com', 'neon');
  expect('www.evneon.com', 'neon');
  expect('localhost', 'neon');
  expect('unknown.example', 'neon');
  if (redirectTarget('evneon.com') !== 'https://neonautoltd.com') throw new Error('evneon redirect');
  if (redirectTarget('www.evneon.com') !== 'https://neonautoltd.com') throw new Error('www evneon redirect');
  if (redirectTarget('neonautoltd.com') !== '') throw new Error('neon must not redirect');
  if (redirectTarget('localhost') !== '') throw new Error('localhost must not redirect');
  console.log('brands ok');
}
