# Domain migration & Hostinger configuration

Primary production domain: **https://neonautoltd.com** (apex, no `www`).

This document describes hosting-level redirects and DNS. Prefer HTTP redirects at the host over JavaScript. The browser fallback in `src/main.jsx` for `evneon.com` is temporary only.

## Target redirect matrix

| Host | Desired behaviour | Status |
|------|-------------------|--------|
| `neonautoltd.com` | Serve production build | Primary |
| `www.neonautoltd.com` | **301** → `https://neonautoltd.com` (preserve path + query) | Required at go-live |
| `centralautoltd.com` / `www.centralautoltd.com` | **301** → `https://neonautoltd.com` (preserve path + query) | Only after migration approval |
| `evneon.com` / `www.evneon.com` | **302 or 307** → `https://neonautoltd.com` | Temporary until independent EV Neon site |

Avoid redirect chains (e.g. `www.central` → `www.neon` → apex). Point each alias directly at the apex.

Do not create loops: apex must never redirect to itself or to `www`.

## Canonical / indexing activation

1. Deploy the approved build so **apex** `neonautoltd.com` serves `dist/`.
2. Confirm HTTPS certificates for apex and `www`.
3. Rebuild with `NEON_CANONICAL_ACTIVE=1` (see `.env.example`) and redeploy.
4. Staging / preview: build with `NEON_NOINDEX=1` **and** protect with Hostinger directory password or equivalent. Do not rely on `robots.txt` alone.

Until step 3, builds omit absolute `canonical` / `og:url` / `og:image` so staging hosts are not presented as the production canonical.

## Hostinger notes

Neon Auto is a **static Vite build** (`dist/`). Confirm the product type before choosing a redirect mechanism:

### Static Website / Front-end hosting (Node/static)

- `.htaccess` is **not** reliably available.
- Use Hostinger **Domains → Redirects** (or the panel equivalent) for host-level 301/302 rules.
- Point the document root (or deploy target) at the folder that contains `index.html`, `robots.txt`, and `sitemap.xml`.
- After each deploy, verify:
  - `https://neonautoltd.com/robots.txt`
  - `https://neonautoltd.com/sitemap.xml`
  - HTML source contains the expected meta / JSON-LD (View Source, not DevTools Elements alone)

### Shared hosting / Apache (PHP hosting)

If the site is hosted under Apache and `.htaccess` is enabled, an example apex-canonical rule set:

```apache
# www → apex (301)
RewriteEngine On
RewriteCond %{HTTP_HOST} ^www\.neonautoltd\.com$ [NC]
RewriteRule ^(.*)$ https://neonautoltd.com/$1 [R=301,L]

# Optional legacy (only after approved migration)
# RewriteCond %{HTTP_HOST} ^(www\.)?centralautoltd\.com$ [NC]
# RewriteRule ^(.*)$ https://neonautoltd.com/$1 [R=301,L]

# Temporary EV Neon (302 until independent site)
# RewriteCond %{HTTP_HOST} ^(www\.)?evneon\.com$ [NC]
# RewriteRule ^(.*)$ https://neonautoltd.com/$1 [R=302,L]
```

Do **not** enable the `centralautoltd.com` block until migration is approved. Do **not** use 301 for `evneon.com` while it remains a temporary bridge.

### DNS checklist

1. At the registrar / Hostinger DNS for `neonautoltd.com`:
   - Apex `A`/`AAAA` (or ALIAS/ANAME) to the Hostinger site target.
   - `www` `CNAME` (or A) to the same site, with redirect to apex.
2. After migration approval for `centralautoltd.com`, add matching DNS + **301** redirects to apex.
3. Keep `evneon.com` on **temporary** redirect until the separate EV Neon product launches.
4. Wait for DNS TTL; verify with `curl -I` that status codes and `Location` headers match the matrix above.

## SPA routing

This site is a single-page app with one public URL (`/`). Ensure the host serves `index.html` for unknown paths if soft-404 behaviour appears later when routes are added. No multi-route SPA fallback is required for the current homepage-only sitemap.

## Out of scope for this branch

- Google Search Console verification
- Analytics / Clarity / tags
- Merging to `main` or production deploy without explicit approval
