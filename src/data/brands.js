/**
 * Brand configuration — Neon Auto Ltd
 * SEO fields live in seo.js and are shared with the Vite HTML plugin.
 *
 * One build. Prefer a host 302 or 307 from evneon.com to neonautoltd.com.
 * The browser fallback in main.jsx is only if both names already hit this build.
 * To split later: give `evneon` the same fields as `neon`, drop it from
 * `redirects`, and return that brand from resolveBrand.
 * A second Vite app in this repo is the point to do that — not a new repository.
 */
import {
  seo,
  SITE_ORIGIN,
  absoluteUrl,
  readSeoBuildFlags,
} from './seo.js';

export const brands = {
  neon: {
    id: 'neon',
    name: seo.siteName,
    legalName: seo.siteName,
    shortName: 'Neon Auto',
    tagline: 'Electric cars & EV solutions in Ghana',
    domain: 'neonautoltd.com',
    hosts: ['neonautoltd.com', 'www.neonautoltd.com', 'evneon.com', 'www.evneon.com'],
    location: 'Accra, Ghana',
    themeColor: seo.themeColor,
    logo: seo.logoPath,
    logoOnDark: '/assets/neon-logo-white.svg',
    colors: {
      primary: seo.themeColor,
      accent: '#E8B923',
      onPrimary: '#ffffff',
      surface: '#ffffff',
      text: '#0a0a0a',
    },
    storageKey: 'neon-auto-saved',
    legacyStorageKey: 'central-auto-saved',
    whatsappNumber: '233555551577',
    email: null,
    seo: {
      title: seo.title,
      description: seo.description,
      siteName: seo.siteName,
      siteUrl: SITE_ORIGIN,
      locale: seo.locale,
      htmlLang: seo.htmlLang,
      ogType: seo.ogType,
      ogImage: seo.ogImagePath,
      ogImageWidth: seo.ogImageWidth,
      ogImageHeight: seo.ogImageHeight,
      ogImageAlt: seo.ogImageAlt,
      twitterCard: seo.twitterCard,
    },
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

/** Browser fallback only. Prefer host-level 301 for Central/www and 302/307 for EV Neon. */
export const redirects = {
  'centralautoltd.com': SITE_ORIGIN,
  'www.centralautoltd.com': SITE_ORIGIN,
  'www.neonautoltd.com': SITE_ORIGIN,
  'evneon.com': SITE_ORIGIN,
  'www.evneon.com': SITE_ORIGIN,
};

export function redirectTarget(hostname = '') {
  return redirects[String(hostname).toLowerCase()] || '';
}

export function resolveBrand(hostname = '') {
  const host = String(hostname).toLowerCase();
  const match = Object.values(brands).find(
    (brand) => brand.status !== 'planned' && brand.hosts?.includes(host),
  );
  return match || brands.neon;
}

export const activeBrand = resolveBrand(
  typeof location !== 'undefined' ? location.hostname : '',
);

export function brandSeo(brand = activeBrand) {
  return brand.seo || {};
}

/**
 * Apply brand to document: title, meta, theme-color, favicon, CSS vars, OG/Twitter.
 * Absolute canonical / og:url / og:image only when NEON_CANONICAL_ACTIVE was true at build
 * (window.__NEON_SEO__) or via VITE_NEON_CANONICAL_ACTIVE at runtime.
 */
export function applyDocumentBrand(brand = activeBrand) {
  if (typeof document === 'undefined') return;
  const seoMeta = brandSeo(brand);
  const flags =
    (typeof window !== 'undefined' && window.__NEON_SEO__) ||
    readSeoBuildFlags(
      typeof import.meta !== 'undefined' && import.meta.env
        ? {
            NEON_CANONICAL_ACTIVE: import.meta.env.VITE_NEON_CANONICAL_ACTIVE,
            NEON_NOINDEX: import.meta.env.VITE_NEON_NOINDEX,
          }
        : {},
    );

  document.title = seoMeta.title || brand.legalName;
  document.documentElement.lang = seoMeta.htmlLang || 'en-GH';

  setMeta('name', 'application-name', brand.legalName);
  setMeta('name', 'description', seoMeta.description);
  setMeta('name', 'theme-color', brand.themeColor || brand.colors?.primary);
  setMeta(
    'name',
    'robots',
    flags.noindex ? 'noindex, nofollow' : 'index, follow',
  );

  setMeta('property', 'og:title', seoMeta.title);
  setMeta('property', 'og:description', seoMeta.description);
  setMeta('property', 'og:type', seoMeta.ogType || 'website');
  setMeta('property', 'og:site_name', seoMeta.siteName || brand.legalName);
  setMeta('property', 'og:locale', seoMeta.locale || 'en_GH');
  setMeta('name', 'twitter:card', seoMeta.twitterCard || 'summary_large_image');
  setMeta('name', 'twitter:title', seoMeta.title);
  setMeta('name', 'twitter:description', seoMeta.description);

  if (flags.canonicalActive) {
    const home = absoluteUrl('/');
    const image = absoluteUrl(seoMeta.ogImage || seo.ogImagePath);
    setLink('canonical', home);
    setMeta('property', 'og:url', home);
    setMeta('property', 'og:image', image);
    setMeta('property', 'og:image:secure_url', image);
    setMeta('property', 'og:image:width', String(seoMeta.ogImageWidth || 1200));
    setMeta('property', 'og:image:height', String(seoMeta.ogImageHeight || 630));
    setMeta('property', 'og:image:alt', seoMeta.ogImageAlt || '');
    setMeta('name', 'twitter:image', image);
  }

  const link =
    document.querySelector('link[rel="icon"]') || document.createElement('link');
  link.rel = 'icon';
  link.type = 'image/svg+xml';
  link.href = brand.logo || '/assets/neon-logo.svg';
  if (!link.parentNode) document.head.appendChild(link);

  const root = document.documentElement;
  if (brand.colors) {
    root.style.setProperty('--brand-primary', brand.colors.primary);
    root.style.setProperty('--brand-accent', brand.colors.accent);
    root.style.setProperty('--brand-on-primary', brand.colors.onPrimary);
    root.style.setProperty('--brand-surface', brand.colors.surface);
    root.style.setProperty('--brand-text', brand.colors.text);
  }
}

function setMeta(attr, key, content) {
  if (content == null || content === '') return;
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setLink(rel, href) {
  if (!href) return;
  let el = document.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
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
  for (const host of ['centralautoltd.com', 'www.centralautoltd.com', 'www.neonautoltd.com']) {
    if (redirectTarget(host) !== SITE_ORIGIN) throw new Error(host + ' redirect');
  }
  if (redirectTarget('evneon.com') !== SITE_ORIGIN) throw new Error('evneon redirect');
  if (redirectTarget('www.evneon.com') !== SITE_ORIGIN) throw new Error('www evneon redirect');
  if (redirectTarget('neonautoltd.com') !== '') throw new Error('neon must not redirect');
  if (redirectTarget('localhost') !== '') throw new Error('localhost must not redirect');
  console.log('brands ok');
}
