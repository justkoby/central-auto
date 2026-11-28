import { defineConfig } from 'vite';
import { brands } from './src/data/brands.js';

function brandSeo() {
  const brand = brands.neon;
  return {
    name: 'brand-seo',
    transformIndexHtml(html) {
      const origin = brand.canonicalHost ? `https://${brand.canonicalHost}` : '';
      const tags = origin
        ? `<link rel="canonical" href="${origin}/" />\n    <meta property="og:url" content="${origin}/" />\n    <meta property="og:image" content="${origin}${brand.ogImage}" />`
        : '<!-- canonical, og:url and og:image inject when brands.neon.canonicalHost is set -->';
      return html.replace('<!--brand-seo-->', tags);
    },
  };
}

export default defineConfig({
  esbuild: { jsx: 'automatic' },
  plugins: [brandSeo()],
});
