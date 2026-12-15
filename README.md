# Oddfellows Café — website

Redesigned site for **Oddfellows Café, 5 Disraeli Street, Addington, Christchurch**.
Editorial layout, GSAP motion, fully responsive, deployable free on Render (see [DEPLOY.md](DEPLOY.md)).

## Stack
Vite · vanilla JS modules · GSAP + ScrollTrigger + ScrollTo · self-hosted variable fonts (Cormorant Garamond, Manrope)
· build-time HTML rendering for menu, hours, footer and JSON-LD.

*Why not Next.js?* A two-page brochure site gains nothing from a Node server or React runtime, and a static build
deploys free on Render with no cold starts, ships less JavaScript (≈2 kB gz of site code + GSAP loaded only when
motion is allowed) and scores better on Core Web Vitals. Components are plain functions in `build/render.mjs`.

## Structure
```
index.html, menu/index.html, 404.html   pages (tokens like <!--@footer--> are filled at build time)
build/render.mjs                        header, footer, hours, menu, signature plates, JSON-LD
src/data/site.mjs, menu.mjs             ALL business facts & menu — edit these, not the HTML
src/styles/main.css                     design system + every section
src/js/                                 nav, today's hours, menu scroll-spy, lightbox, motion (GSAP)
assets-src/ → scripts/images.mjs        original photos → responsive WebP, logo mask, icons, OG image
public/                                 robots.txt, sitemap.xml, manifest, generated images
render.yaml                             Render Blueprint (free static site + cache/security headers)
```

## Design system
Palette `#F5F0E8 · #EAE2D6 · #39291F · #71665B · #B66B49 · #89927A · #292722`. Terracotta is used sparingly; text-bearing
buttons use a slightly deeper `#A25C3C` so white text passes WCAG AA. Headlines Cormorant Garamond, body/labels Manrope
(DM Sans was dropped to save a font download; Manrope covers the label style).

## Motion & accessibility
* Curtain page transition, hero zoom + parallax, line-by-line headline, clip-path image reveals, pinned horizontal gallery
  (desktop), animated nav underline, floating beans & steam, custom cursor (fine pointers only).
* `prefers-reduced-motion`: GSAP is never downloaded; everything renders statically and loops stop.
* Touch/mobile: gallery is a native swipe carousel, no pinning, no cursor, lighter parallax.
* Skip link, semantic landmarks, one `<h1>` per page, keyboard-operable menu/lightbox (`<dialog>`), visible focus, alt text.

## Please confirm with the café (not invented, but worth a check)
1. **Prices:** taken from the live site on 15 Dec 2026. The *Oddfellows_Winter_2026_Menu_v4.pdf* in the project folder has
   **different, lower food prices** (e.g. Granola $17.90 vs $18.00 live; Big breakfast $32 vs $34) and omits Avocado on toast.
   The live site was treated as current.
2. **Take Home** (beans from the hoppers, par-baked scones $24) and **"No half portions"** come only from the printed PDF.
3. **Instagram `@oddfellows.cafe`** comes from the printed PDF. No social links exist on the current website.
4. **Scone Saturdays poster** (gallery) was in the project folder but isn't on the live site — confirm it's current.
5. **Closed Sundays** comes from the PDF (live site says only "closed public holidays"). Christmas/New Year hours aren't published anywhere.
6. **Photography:** only three real photos + the logo exist (café counter, latte pour, eggs benedict). The gallery reuses
   them as different crops. Food cards for the other dishes are typographic until photos exist — add an `image` to the item
   in `src/data/menu.mjs`. No AI imagery was used, so nothing misrepresents the premises or the dishes.
7. **Booking:** `/book/` is an online booking *request* form (not live availability). Each request is saved to a Google Sheet and alerts Telegram — see [BOOKING-SETUP.md](BOOKING-SETUP.md). Until `BOOKING_ENDPOINT` is set, the page shows an email/phone fallback. Please confirm: the café's earlier policy was email-only for groups over 4, so check that staff are happy to receive requests this way, that groups over 4 need 24 hours' notice, and the 12-guest online maximum.
8. The Wi‑Fi password on the PDF is deliberately **not** published.

## Added: Facebook link, Winter 2026 menu, menu filter

- Facebook (`oddfellows.cafe.chch`) and Instagram links: header menu, footer, Visit section and a "Follow along" band (`site.facebook` in `src/data/site.mjs`).
- `/menu/` now ends with a **Winter 2026 menu** section transcribed from the café's printed PDF (`winterMenu` in `src/data/menu.mjs`). Several dishes and prices differ from the live site (e.g. Granola 17.90 vs 18.00, Pulled pork burger 19.50 vs 21.00), so it is labelled as the printed menu. **Café to confirm which prices are current.** The PDF itself is gitignored because it contains the Wi-Fi password.
- Dietary filter (GF / DF / V / VG) on the menu page and a photo band under the menu heading.
