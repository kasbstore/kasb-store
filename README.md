# KASB — كسب storefront

Next.js (App Router) + TypeScript + Tailwind v4 storefront for an Egyptian
electronics and home-appliance shop. Arabic RTL is the default; English is a
first-class locale, not a translation layer bolted on.

## Stack

- Next.js 15 App Router, React 19, TypeScript (strict)
- Tailwind v4 for layout utilities, with a hand-written design layer in
  `src/app/globals.css` (tokens, custom controls, motion)
- No UI kit, no icon package, no animation library, no external CDN
- Self-hosted fonts (IBM Plex Sans Arabic + Noto Kufi Arabic), 44 subset files

## Content is data

Nothing a shop owner would edit lives in a component. Products, categories,
copy, policies, governorates and shipping fees are in `src/data/*.json` and are
read through `src/lib/catalog.ts`. Swap the JSON and the site changes.

## Structure

```
src/app/[lang]/            ar | en, prerendered per locale
  page.tsx                 home
  c/[slug]                 category + filters (brand, sort) via search params
  p/[slug]                 product detail
  cart | checkout | order  commerce flow (client state, localStorage)
  search                   search results
  info/[slug]              policy pages
src/components/            icons.tsx (custom set), art.tsx (drawn schematics),
                           shell.tsx (cart, header, footer, motion), product.tsx,
                           commerce.tsx
src/middleware.ts          / -> /ar, unknown prefixes -> /ar/...
```

## Design notes

- Every glyph in `icons.tsx` is drawn on a 24px grid with a 1.6px stroke and a
  gold square terminal — the same square-and-dot as the brand mark.
- `::selection`, scrollbars, focus rings, radios, selects, toasts, skeletons and
  empty states are all styled; nothing is left at browser default.
- Motion: page enter, scroll reveals, marquee, cart drawer, card hover, image
  zoom, logo draw. All of it is disabled under `prefers-reduced-motion`.

## Local

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
```
