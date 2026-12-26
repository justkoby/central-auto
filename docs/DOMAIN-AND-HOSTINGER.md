# Domain migration & Hostinger configuration

Primary production domain: **https://neonautoltd.com** (apex, no www).

| Host | Desired behaviour |
|---|---|
| neonautoltd.com | Serve production build |
| www.neonautoltd.com | 301 to apex, preserving path and query |
| centralautoltd.com / www.centralautoltd.com | 301 to apex, preserving path and query |
| evneon.com / www.evneon.com | 302 or 307 to apex until independent EV Neon site |

Avoid redirect chains and loops. Keep old domain registration, DNS and HTTPS active for at least a year so redirects keep working.

## Deploy

- Production builds now emit the Neon apex canonical, absolute social metadata, organization and website structured data, robots.txt and sitemap.xml by default.
- Apache-compatible shared hosting: the included public/.htaccess is copied to dist. Ensure it is deployed (including the hidden file) and that rewrite is enabled on every legacy host. If separate document roots are used, configure redirects in those roots too.
- Static/front-end hosting: .htaccess may be ignored. Configure equivalent HTTP redirects in Hostinger's domain/hosting panel for every alias. Browser redirects are only a fallback, not a replacement for HTTP 301.
- Staging: set NEON_NOINDEX=1 and protect with authentication. NEON_CANONICAL_ACTIVE=0 explicitly disables canonical if needed.
- Verify HTTP status and Location with curl -I on every alias, including paths and query strings. Verify the apex returns 200, and view its HTML source for canonical and JSON-LD. Verify /robots.txt and /sitemap.xml.

## Google Search Console

1. Verify ownership of both old and new domain properties.
2. After validating permanent redirects, use Change of Address on the old property.
3. Submit https://neonautoltd.com/sitemap.xml in the new property and request indexing of the homepage.
4. Update business listings, social profiles and other backlinks to the new URL. Use a consistent Neon Auto Ltd name, Ghana location, business category and real business details.
5. Monitor indexing and search performance for both domains. Keep permanent redirects for at least a year.

Search ranking and timing are controlled by search engines, not the website. The app currently has a homepage-only sitemap; individual indexable vehicle landing pages would be a separate enhancement.
