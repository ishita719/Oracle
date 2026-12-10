# Oracle CPA — website

Animated, single-page website for Oracle CPA, Chartered Professional Accountants in Surrey and Nanaimo, British Columbia.

## Run it

It is a static site: no build step and no dependencies.

- Open `index.html` in a browser, or
- serve the folder with any static web server and open `/index.html`.

## Structure

| Path | What it is |
| --- | --- |
| `index.html` | The page and all its content |
| `privacy.html` | Privacy policy (draft for client review) |
| `terms.html` | Terms of use (draft for client review) |
| `assets/css/preview.css` | Preview-only banner styles (delete at launch) |
| `llms.txt` | Plain-text summary of services and offices for AI search |
| `assets/css/style.css` | Layout, typography and colours |
| `assets/css/motion.css`, `motion2.css`, `motion3.css` | Animation layers 1–3 |
| `assets/js/main.js` | Menu, hero film labels, reviews slider, FAQ, contact form |
| `assets/js/motion.js` | Preloader, word reveals, rotating headline word, particles, cursor, card tilt |
| `assets/js/motion2.js` | Smart header, nav pill, decoding labels, odometer stats, gems, smooth FAQ, ripples, footer wordmark |
| `assets/js/motion3.js` | Hero iris opening, border light trails, staggered lists, review quote marks, cursor glows, menu-link wipe |
| `assets/video/surrey-hero.mp4` | 30-second Surrey film behind the hero (opens on the Canadian flag over Surrey City Centre) |
| `assets/img/` | Logo emblem, seal, favicon and video poster |
| `assets/fonts/sora.woff2` | Sora headline font |

All animations respect the visitor's "reduce motion" setting.

## SEO

- Title, meta description, canonical URL, `robots` and Canadian locale/geo tags in `index.html`.
- Open Graph and Twitter cards with a 1200×630 share image (`assets/img/og-image.jpg`).
- Structured data (JSON-LD): the organization, both offices (address, phone, hours, map), the website and the FAQ.
- `robots.txt` and `sitemap.xml`.
- One `h1`, then `h2` per section and `h3` below it.

The canonical URL, share image and sitemap point to **https://oraclecpa.ca/**. If the site goes live at a different address, update `SITE` in those places (search for `oraclecpa.ca` in `index.html`, `robots.txt` and `sitemap.xml`).

## Launch checklist (from the dev fix list)

Preview-only settings to undo at launch:

- Remove the "Preview by OpsVera Systems" banner: delete `assets/css/preview.css`, its `<link>`, the `.preview-banner` element and the `has-preview` class on `<body>` in `index.html`, `privacy.html` and `terms.html`.

- `index.html` and `privacy.html` carry `<meta name="robots" content="noindex, nofollow">` so the preview is not indexed. At launch, restore `index, follow, max-image-preview:large` on `index.html` and remove it from `privacy.html` and `terms.html`. The canonical stays on https://oraclecpa.ca/.
- The contact form sends nothing yet: it shows "Form connects to your office email at launch." Replace the submit handler in `assets/js/main.js` with a POST to a Worker endpoint that emails info@oraclecpa.ca (transactional email key stored with `wrangler secret put`, never committed), add Cloudflare Turnstile and a honeypot field, success and error states, and send a test enquiry.

Still open, waiting on the client:

- Booking and logins: "Book online" points to the WordPress site at oraclecpa.ca/appointments/new-appointment/. Agree the plan (for example moving WordPress to portal.oraclecpa.ca), update every link and test booking end to end before DNS changes.
- Client Portal: no link until the client gives the correct URL.
- Reviews mentioning "Hardeep" are flagged in an HTML comment until the client says keep, edit or replace.
- `privacy.html` (BC PIPA) and `terms.html` are drafts; the client must review both and name a privacy officer.
- Replace the "SB" initials avatar with a photo of Sunbir once supplied.
- Office `geo` coordinates are in the JSON-LD (Nanaimo matched to the building; Surrey to the block on 152 St). Check both against the Google Business Profile pins.

Already in place: favicon, logo, seal and share image are in `assets/img/` in this repo, so they ship with the production build; `llms.txt` summarises services and offices.

Made by [Opsvera Systems](https://www.opsverasystems.ca/).
