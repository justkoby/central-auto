/**
 * Centralized technical SEO for Neon Auto Ltd.
 * Consumed by brands.js (runtime) and vite.config.js (build-time HTML injection).
 *
 * Indexing / canonical activation:
 * - Production site URL is always https://neonautoltd.com
 * - Set NEON_CANONICAL_ACTIVE=1 at build time once neonautoltd.com serves this build
 * - Set NEON_NOINDEX=1 for staging/preview builds (meta robots + restrictive robots.txt)
 */

export const SITE_ORIGIN = 'https://neonautoltd.com';

export const seo = {
  siteName: 'Neon Auto Ltd',
  title: 'Neon Auto Ltd | Electric Cars & EV Solutions in Ghana',
  description:
    'Explore electric vehicles, compare running costs and discover premium vehicle sourcing solutions in Ghana with Neon Auto Ltd.',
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
  const canonicalActive = env.NEON_CANONICAL_ACTIVE === '1' || env.NEON_CANONICAL_ACTIVE === 'true';
  const noindex = env.NEON_NOINDEX === '1' || env.NEON_NOINDEX === 'true';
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
    name: seo.siteName,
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
    name: seo.siteName,
    url: SITE_ORIGIN,
    inLanguage: seo.htmlLang,
    publisher: {
      '@type': 'Organization',
      name: seo.siteName,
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

export function buildHeadTags({ canonicalActive = false } = {}) {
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
    lines.push('<!-- canonical / absolute og:url / og:image inject when NEON_CANONICAL_ACTIVE=1 -->');
  }

  const org = JSON.stringify(buildOrganizationJsonLd());
  const site = JSON.stringify(buildWebSiteJsonLd());
  lines.push(`<script type="application/ld+json">${org}</script>`);
  lines.push(`<script type="application/ld+json">${site}</script>`);

  return lines.map((line) => `    ${line}`).join('\n');
}
