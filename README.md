# KASB — كسب storefront (v1 preview)

A static, dependency-free storefront for the KASB electronics and home-appliance store.
Arabic (RTL) by default, with an English switch. Every string, product, price, category and
policy on the page is read from `/data` — nothing is hard-coded in the markup.

## Open it

Double-click `index.html`. It works straight from the filesystem: no server, no build, no network.

To run it from a server instead (any static host works):

```
python3 -m http.server 8000   # then open http://localhost:8000
```

## What is in the box

```
index.html                 single entry point
assets/css/styles.css      design system + layout
assets/css/fonts.css       @font-face for the local fonts
assets/fonts/              IBM Plex Sans Arabic, IBM Plex Sans, Noto Kufi Arabic (woff2)
assets/js/app.js           router, views, cart, checkout (vanilla JS, ~650 lines)
assets/js/catalog.data.js  generated bundle of /data — do not edit by hand
assets/brand/              KASB lockups and icons (SVG + PNG), motion.webm
assets/img/products/       product photography, 1400px + 760px variants
data/site.json             brand, contact, announcements, promises, footer
data/categories.json       7 categories
data/products.json         22 products with specs, stock, badges
data/shipping.json         27 governorates with fees, policies, payment methods
data/pages.json            shipping / returns / payment pages
data/ui.json               every interface string, in Arabic and English
scripts/build-data.mjs     bundles /data into assets/js/catalog.data.js
docs/PLAN.md               admin dashboard, data model, hosting plan
CREDITS.md                 image sources and licence
```

## Editing content

1. Edit the JSON in `/data`.
2. Run `node scripts/build-data.mjs`.
3. Reload the page.

`build-data.mjs` is the only build step and it only concatenates JSON. In production the same
JSON is what the admin dashboard writes to the database, and the site fetches it at runtime.

## Routes

`#/` home · `#/c/<category>` listing · `#/p/<slug>` product · `#/cart` · `#/checkout` ·
`#/order/<id>` · `#/search?q=` · `#/info/<page>`

## What is real and what is not

Real: layout, RTL/LTR, routing, cart persistence (localStorage), checkout validation against
real Egyptian mobile prefixes, governorate shipping table, order summary, responsive behaviour.

Not real yet: payment (nothing is charged), order transmission (the order is stored in the
browser only), stock (numbers are seeded, not reserved), product data and photography
(placeholder models, placeholder prices, stock photos).

## Browser support

Current Chrome, Safari, Firefox and Edge. Uses CSS logical properties, `:has()` for the selected
payment row, and `aspect-ratio`. No polyfills.
