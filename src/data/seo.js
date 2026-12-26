/**
 * Centralized technical SEO for Neon Auto Ltd.
 * Consumed by brands.js (runtime) and vite.config.js (build-time HTML injection).
 *
 * Indexing / canonical activation:
 * - Production site URL is always https://neonautoltd.com
 * - Canonical is active by default; set NEON_CANONICAL_ACTIVE=0 to opt out
 * - Set NEON_NOINDEX=1 for staging/preview builds (meta robots + restrictive robots.txt)
 */

export const SITE_ORIGIN = 'https://neonautoltd.com';

export const seo = {
  siteName: 'Neon Auto Ltd',
  title: 'Neon Auto Ltd Ghana | Electric Cars & EV Sourcing',
  description:
    'Neon Auto Ltd is an electric vehicle sourcing company in Accra, Ghana. Explore EV models, compare running costs and request a vehicle quote.',
  locale: 'en_GH',
  htmlLang: 'en-GH',
  themeColor: '#003428',
  ogType: 'website',
  ogImagePath: '/assets/og-share.png',
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: 'Neon Auto Ltd — electric cars and EV solutions in Ghana',
  twitterCard: 'summary_large_image',
  location: {
    locality: 'Accra',
    country: 'GH',
  },
  logoPath: '/assets/neon-logo.svg',
};

/** Public indexable routes for sitemap generation. Homepage only for the current SPA. */
export const sitemapRoutes = [
  {
    path: '/',
    // Intentionally omit lastmod — avoid fabricated modification dates.
  },
];

export function readSeoBuildFlags(env = process.env) {
  const noindex = env.NEON_NOINDEX === '1' || env.NEON_NOINDEX === 'true';
  const canonicalActive = !noindex && !['0', 'false'].includes(env.NEON_CANONICAL_ACTIVE);
  return { canonicalActive, noindex };
}

export function absoluteUrl(path = '/') {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_ORIGIN}${normalized === '/' ? '/' : normalized}`;
}

export function buildOrganizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': absoluteUrl('/#organization'),
    name: seo.siteName,
    legalName: seo.siteName,
    alternateName: ['Neon Auto Ghana', 'Neon Auto Limited', 'Neon Auto'],
    description: seo.description,
    areaServed: { '@type': 'Country', name: 'Ghana' },
    url: SITE_ORIGIN,
    logo: absoluteUrl(seo.logoPath),
    address: {
      '@type': 'PostalAddress',
      addressLocality: seo.location.locality,
      addressCountry: seo.location.country,
    },
  };
}

export function buildWebSiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': absoluteUrl('/#website'),
    name: seo.siteName,
    alternateName: ['Neon Auto Ghana', 'Neon Auto'],
    url: SITE_ORIGIN,
    inLanguage: seo.htmlLang,
    publisher: {
      '@id': absoluteUrl('/#organization'),
    },
  };
}

export function buildSitemapXml(routes = sitemapRoutes) {
  const urls = routes
    .map((route) => {
      const loc = absoluteUrl(route.path);
      return `  <url>\n    <loc>${loc}</loc>\n  </url>`;
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function buildRobotsTxt({ noindex = false } = {}) {
  if (noindex) {
    return `User-agent: *\nDisallow: /\n\n# Staging / preview build — not for public indexing.\n# Sitemap omitted intentionally.\n`;
  }
  return `User-agent: *\nAllow: /\n\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`;
}

export function robotsContent(noindex = false) {
  return noindex ? 'noindex, nofollow' : 'index, follow';
}

export function buildHeadTags({ canonicalActive = true } = {}) {
  const lines = [];

  if (canonicalActive) {
    const home = absoluteUrl('/');
    const image = absoluteUrl(seo.ogImagePath);
    lines.push(`<link rel="canonical" href="${home}" />`);
    lines.push(`<meta property="og:url" content="${home}" />`);
    lines.push(`<meta property="og:image" content="${image}" />`);
    lines.push(`<meta property="og:image:secure_url" content="${image}" />`);
    lines.push(`<meta property="og:image:width" content="${seo.ogImageWidth}" />`);
    lines.push(`<meta property="og:image:height" content="${seo.ogImageHeight}" />`);
    lines.push(`<meta property="og:image:alt" content="${seo.ogImageAlt}" />`);
    lines.push(`<meta name="twitter:image" content="${image}" />`);
  } else {
    lines.push('<!-- canonical and absolute social URLs disabled for this build -->');
  }

  const org = JSON.stringify(buildOrganizationJsonLd());
  const site = JSON.stringify(buildWebSiteJsonLd());
  lines.push(`<script type="application/ld+json">${org}</script>`);
  lines.push(`<script type="application/ld+json">${site}</script>`);

  return lines.map((line) => `    ${line}`).join('\n');
}
