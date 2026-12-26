import { defineConfig, loadEnv } from 'vite';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { brandSeo } from './src/data/brands.js';
import {
  seo,
  SITE_ORIGIN,
  readSeoBuildFlags,
  buildHeadTags,
  buildSitemapXml,
  buildRobotsTxt,
  robotsContent,
} from './src/data/seo.js';

function neonTechnicalSeo(flags) {
  const meta = brandSeo();
  const headInject = buildHeadTags(flags);
  const flagsJson = JSON.stringify({
    canonicalActive: flags.canonicalActive,
    noindex: flags.noindex,
    siteOrigin: SITE_ORIGIN,
  });

  return {
    name: 'neon-technical-seo',
    transformIndexHtml(html) {
      return html
        .replace(/lang="[^"]*"/, `lang="${seo.htmlLang}"`)
        .replace(
          /<title>[^<]*<\/title>/,
          `<title>${escapeHtml(meta.title)}</title>`,
        )
        .replace(
          /<meta name="description" content="[^"]*" \/>/,
          `<meta name="description" content="${escapeAttr(meta.description)}" />`,
        )
        .replace(
          /<meta name="robots" content="[^"]*" \/>/,
          `<meta name="robots" content="${escapeAttr(robotsContent(flags.noindex))}" />`,
        )
        .replace(
          /<meta name="theme-color" content="[^"]*" \/>/,
          `<meta name="theme-color" content="${escapeAttr(seo.themeColor)}" />`,
        )
        .replace(
          /<meta name="application-name" content="[^"]*" \/>/,
          `<meta name="application-name" content="${escapeAttr(seo.siteName)}" />`,
        )
        .replace(
          /<meta property="og:site_name" content="[^"]*" \/>/,
          `<meta property="og:site_name" content="${escapeAttr(meta.siteName)}" />`,
        )
        .replace(
          /<meta property="og:title" content="[^"]*" \/>/,
          `<meta property="og:title" content="${escapeAttr(meta.title)}" />`,
        )
        .replace(
          /<meta property="og:description" content="[^"]*" \/>/,
          `<meta property="og:description" content="${escapeAttr(meta.description)}" />`,
        )
        .replace(
          /<meta property="og:type" content="[^"]*" \/>/,
          `<meta property="og:type" content="${escapeAttr(meta.ogType)}" />`,
        )
        .replace(
          /<meta property="og:locale" content="[^"]*" \/>/,
          `<meta property="og:locale" content="${escapeAttr(meta.locale)}" />`,
        )
        .replace(
          /<meta name="twitter:card" content="[^"]*" \/>/,
          `<meta name="twitter:card" content="${escapeAttr(meta.twitterCard)}" />`,
        )
        .replace(
          /<meta name="twitter:title" content="[^"]*" \/>/,
          `<meta name="twitter:title" content="${escapeAttr(meta.title)}" />`,
        )
        .replace(
          /<meta name="twitter:description" content="[^"]*" \/>/,
          `<meta name="twitter:description" content="${escapeAttr(meta.description)}" />`,
        )
        .replace('<!--brand-seo-->', headInject)
        .replace(
          '</head>',
          `    <script>window.__NEON_SEO__=${flagsJson};</script>\n  </head>`,
        );
    },
    closeBundle() {
      const outDir = resolve(process.cwd(), 'dist');
      mkdirSync(outDir, { recursive: true });
      writeFileSync(resolve(outDir, 'sitemap.xml'), buildSitemapXml(), 'utf8');
      writeFileSync(resolve(outDir, 'robots.txt'), buildRobotsTxt(flags), 'utf8');
    },
  };
}

function escapeAttr(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;');
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const flags = readSeoBuildFlags({
    NEON_CANONICAL_ACTIVE:
      env.NEON_CANONICAL_ACTIVE || env.VITE_NEON_CANONICAL_ACTIVE,
    NEON_NOINDEX: env.NEON_NOINDEX || env.VITE_NEON_NOINDEX,
  });

  return {
    esbuild: { jsx: 'automatic' },
    plugins: [neonTechnicalSeo(flags)],
    define: {
      'import.meta.env.VITE_NEON_CANONICAL_ACTIVE': JSON.stringify(
        flags.canonicalActive ? '1' : '0',
      ),
      'import.meta.env.VITE_NEON_NOINDEX': JSON.stringify(flags.noindex ? '1' : ''),
    },
  };
});
