# Technical SEO audit — Neon Auto Ltd (SPA)

Audit date: 2026-03-30. Scope: codebase inspection on branch `feat/neon-technical-seo`. No visible content/design changes were made as part of this audit.

## Implemented on this branch

- Centralized SEO in `src/data/seo.js` + `brands.js` + Vite plugin
- Production metadata in initial HTML at build time
- Env-aware canonical / absolute OG URLs (`NEON_CANONICAL_ACTIVE`)
- Staging protection via `NEON_NOINDEX` (meta robots + restrictive `robots.txt`)
- `sitemap.xml` (homepage only) and `robots.txt`
- Open Graph / Twitter tags + `public/assets/og-share.png` (1200×630)
- JSON-LD `Organization` + `WebSite` (verified fields only)

## Findings (visible / design changes NOT auto-fixed)

| Area | Finding | Severity | Notes |
|------|---------|----------|-------|
| Heading hierarchy | Live hero (`VideoHero`) uses a single page `h1`. Unused `EvHero` also contains an `h1` but is not mounted. | Low | Keep one `h1` when swapping hero variants. |
| Semantic HTML | Main sections use landmarks/sections; enquiry uses a dialog. | OK | |
| Image alt | Header logo uses empty `alt=""` (decorative next to text brand). Footer uses meaningful alt. Inventory/vehicle alts vary by asset quality. | Medium | Review decorative vs informative alts before launch; do not invent model claims. |
| Internal links | In-page `#` section anchors only; no multi-page router. | OK | Anchors correctly excluded from sitemap. |
| Crawlability | Content is client-rendered (React). Crawlers that execute JS can see content; others see shell + meta/JSON-LD. | Medium | Pre-rendering would help; see below. |
| Duplicate metadata | Resolved by single source (`seo.js`) + build injection + runtime sync. | Fixed | |
| Mobile | CSS includes responsive breakpoints and safe-area; visual QA still recommended on real devices. | Info | |
| Core Web Vitals | Not measured on production domain yet (domain activation pending). | Info | Run Lighthouse on live apex after go-live. |
| Hero video | Video hero may affect LCP/CLS depending on poster/preload. | Medium | Performance tuning is a design/content task — out of scope here. |
| Image optimization | Mix of webp/png; some large concept assets. | Medium | Compress / responsive `srcset` as a follow-up. |
| Font loading | Fontshare stylesheet + `display=swap`. Extra latency vs self-host. | Low | Consider self-hosting General Sans later. |
| Accessibility | Focus/dialog patterns exist; full a11y pass not part of this branch. | Info | |
| JS rendering | Primary content depends on JS. | Medium | Expected for current SPA; meta/JSON-LD mitigate share/SEO shell. |
| Animation visibility | GSAP / motion may delay perceived content; `prefers-reduced-motion` partially handled in hero. | Low | Do not alter animations in this task. |
| Soft 404 | Unknown paths may 200 the SPA shell depending on host config. | Low | Configure host SPA fallback carefully when routes are added. |

## Pre-rendering / SSR recommendation

**Beneficial as a future improvement**, not required for this task. A lightweight static pre-render of the homepage (or moving critical above-the-fold copy into `index.html`) would improve non-JS crawler coverage and LCP. Do **not** migrate to Next.js solely for this; evaluate Vite SSG / prerender plugins first if approved.

## Staging vs production indexing

| Environment | Build flags | Expected |
|-------------|-------------|----------|
| Local / default | (unset) | Indexable meta in HTML, but **no** absolute canonical/og:url/image |
| Staging | `NEON_NOINDEX=1` | `noindex,nofollow` + `Disallow: /` robots; still add host auth |
| Production (activated) | `NEON_CANONICAL_ACTIVE=1` | Canonical + absolute OG + indexable robots/sitemap |

## Outstanding design requirement

`public/assets/og-share.png` was generated programmatically from brand colours/wordmark style. A designer-approved 1200×630 asset using official brand artwork can replace it without code changes beyond swapping the file (path already `seo.ogImagePath`).
