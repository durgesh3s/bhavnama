# Free Cloudflare rules to add in the dashboard

All of these are on the Free plan. Nothing here is applied by code; the owner adds them once.

## 1. Rate limit /api/visit (Security > WAF > Rate limiting rules)
- Name: `visit-beacon`
- If: URI Path equals `/api/visit`
- Characteristics: IP (Free plan allows IP only)
- Rate: 10 requests per 10 seconds (Free plan period is fixed at 10 s)
- Action: Block, duration 10 seconds
- The function also limits itself to 5 beacons per minute per visitor, in memory, with no IP stored (`pages-functions/api/visit.js`). This rule is the shared, edge-level backstop.

## 2. Block obvious scanners (Security > WAF > Custom rules)
- Expression: `(http.request.uri.path contains "/wp-admin") or (http.request.uri.path contains "/.env") or (http.request.uri.path contains "xmlrpc.php")`
- Action: Block

## 3. Bot Fight Mode
Security > Bots > Bot Fight Mode: on. It does not block verified crawlers (Googlebot, Bingbot).

## 4. Caching (Caching > Cache Rules)
`public/_headers` already sets `immutable` on `/_astro/*`. HTML stays `max-age=0, must-revalidate`; leave "Respect origin headers" on.

## Notes
- Brotli and HTTP/3 are on by default on Cloudflare Free.
- CSP is still Report-Only (`public/_headers`). Enforce it only after a week of clean reports with AdSense on, since the ad network loads scripts from many hosts.
