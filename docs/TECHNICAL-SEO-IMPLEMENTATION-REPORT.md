# Technical SEO implementation report — `feat/neon-technical-seo`

## 1. Files created and modified

### Created
- `src/data/seo.js` — centralized SEO constants, sitemap/robots builders, JSON-LD, head inject helpers
- `public/robots.txt` — production default (overwritten at build for staging)
- `public/sitemap.xml` — homepage-only sitemap source
- `public/assets/og-share.png` — 1200×630 social share image (brand colours)
- `.env.example` — `NEON_CANONICAL_ACTIVE` / `NEON_NOINDEX` documentation
- `docs/DOMAIN-AND-HOSTINGER.md` — DNS / redirect / Hostinger steps
- `docs/TECHNICAL-SEO-AUDIT.md` — audit findings (no UI auto-fixes)
- `docs/TECHNICAL-SEO-IMPLEMENTATION-REPORT.md` — this report

### Modified
- `src/data/brands.js` — SEO title/description; preserves redirects, hosts, storage keys; env-aware `applyDocumentBrand`
- `vite.config.js` — expands brand SEO plugin: metadata sync, JSON-LD, flags script, writes `dist/robots.txt` + `dist/sitemap.xml`
- `index.html` — production metadata shell (`en-GH`, OG/Twitter, robots)
- `README.md` — domain / SEO activation instructions aligned with env flags

## 2. Technical SEO improvements implemented

- Single source of truth for title, description, locale, theme colour, OG path, sitemap routes
- Build-time HTML metadata (not JS-only)
- Env-aware canonical + absolute OG/Twitter image URLs
- Staging `noindex` + restrictive robots without poisoning default/production builds
- Organization + WebSite JSON-LD (verified fields only)
- Dedicated OG image path ready for production absolute URLs

## 3. Sitemap contents

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://neonautoltd.com/</loc>
  </url>
</urlset>
```

Additional routes: append to `sitemapRoutes` in `src/data/seo.js`.

## 4. Robots.txt contents (production)

```
User-agent: *
Allow: /

Sitemap: https://neonautoltd.com/sitemap.xml
```

Staging (`NEON_NOINDEX=1`): `Disallow: /`, sitemap omitted.

## 5. Generated production metadata (default build)

- `lang="en-GH"`
- Title: `Neon Auto Ltd | Electric Cars & EV Solutions in Ghana`
- Description: Explore electric vehicles, compare running costs…
- Theme colour: `#003428`
- `robots`: `index, follow` (default) / `noindex, nofollow` when `NEON_NOINDEX=1`
- OG: title, description, type `website`, site_name, locale `en_GH`
- Twitter: `summary_large_image`, title, description
- Absolute `canonical` / `og:url` / `og:image*` / `twitter:image` **only** when `NEON_CANONICAL_ACTIVE=1`
- `window.__NEON_SEO__` mirrors build flags for runtime sync

## 6. Structured data validation results

Emitted JSON-LD (Organization + WebSite) validates against required Schema.org shapes for the fields used:

- Organization: `name`, `url`, `logo`, `address.addressLocality` (`Accra`), `addressCountry` (`GH`)
- WebSite: `name`, `url`, `inLanguage` (`en-GH`), `publisher`

**Not included** (intentionally): telephone, email, street address, sameAs, AggregateRating, Product/Offer.

Recommendation after go-live: paste `dist/index.html` JSON-LD into [Google Rich Results Test](https://search.google.com/test/rich-results) once the domain is live.

## 7. Build and test results

| Check | Result |
|-------|--------|
| `node src/data/brands.js` | `brands ok` |
| `npm run build` (default) | Success; sitemap + robots in `dist/` |
| Build `NEON_CANONICAL_ACTIVE=1` | Canonical + absolute OG image tags present |
| Build `NEON_NOINDEX=1` | `noindex,nofollow` + `Disallow: /` robots |
| Package test suite | None configured beyond brands self-test |

## 8. Lighthouse audit results

Measured against local `vite preview` (`http://127.0.0.1:4173/`), Lighthouse 13.6.0, headless Chrome — **not** the live production domain:

| Form factor | SEO | Performance | Accessibility |
|-------------|-----|-------------|---------------|
| Desktop | **100** | **94** | **92** |
| Mobile | **100** | **87** | **92** |

Re-run on `https://neonautoltd.com/` after activation; local scores exclude real CDN/DNS/TLS and production asset caching.

## 9. Remaining technical SEO recommendations

- Designer-approved replacement for `og-share.png` if the generated asset is not brand-final
- Homepage pre-render / SSG for non-JS crawlers (not Next.js migration by default)
- Image compression / `srcset` for inventory assets
- Self-host General Sans fonts
- Hero video LCP tuning (poster, preload strategy) — design/perf task
- Full accessibility pass
- Google Search Console + sitemap submit **after** approval (out of scope here)
- Confirm Hostinger product type before assuming `.htaccess`

## 10. Required Hostinger and DNS steps

See `docs/DOMAIN-AND-HOSTINGER.md`. Summary:

1. Point apex + www DNS to Hostinger site
2. **301** www → `https://neonautoltd.com/...`
3. Serve `dist/` including `robots.txt` and `sitemap.xml`
4. Temporary **302/307** for `evneon.com`
5. Legacy `centralautoltd.com` **301** only after your approval
6. Staging: auth + `NEON_NOINDEX=1`
7. Production activation: `NEON_CANONICAL_ACTIVE=1` rebuild + redeploy

## 11. Outstanding items requiring approval

- [ ] Merge `feat/neon-technical-seo` → `main`
- [ ] Production deploy
- [ ] Set `NEON_CANONICAL_ACTIVE=1` once apex serves this build
- [ ] Enable `centralautoltd.com` → neonautoltd.com 301 redirects
- [ ] Designer sign-off on `og-share.png`
- [ ] Contact details (phone/email/street) before expanding Organization schema
- [ ] Search Console / analytics (explicitly not added on this branch)
