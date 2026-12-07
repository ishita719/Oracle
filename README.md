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

## Notes before going live

- The contact form opens the visitor's own email app (`mailto:info@oraclecpa.ca`); it does not send from the server.
- Client reviews are reproduced word for word from the current site; please confirm the reviews that mention "Hardeep".
- The hero film includes footage from the firm's own existing homepage video.

Made by [Opsvera Systems](https://www.opsverasystems.ca/).
