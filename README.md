# Shadi Shawqi

A personal hospitality portfolio for Shadi Shawqi, built with React, Vite, and Leaflet. It showcases six restaurant brands, 517 source-backed menu entries, a deterministic SS Menu Finder, and seven coordinated map locations.

## Run and check

Requires Node 20.19+ or 22.12+ (validated on Node 24).

```sh
npm ci --cache /workspace/.npm
npm run dev -- --port 5173
npm run build
npm run lint
npm test
```

The project uses JavaScript and has no separate type-check command. Browser checks require Chromium at `/usr/bin/chromium`:

```sh
node scripts/portfolio-check.mjs
node scripts/browser-check.mjs
node scripts/discovery-check.mjs
node scripts/refinement-check.mjs
```

Set `SITE_URL` to test another server, including a production project path, for example `http://localhost:4190/shadi-shawqi/`.

## Portfolio and interactions

`src/VisualPortfolio.jsx` contains the personal hero, cream introduction, two-column editorial gallery, accessible brand accordion, and burgundy craving feature. `src/expressive.css` defines the near-black `#111111`, cream `#F4EFE7`, copper `#BC8056`, and burgundy `#431F28` visual system. The accordion supports Enter/Space, Up/Down, Home/End, hidden focus targets, and an image beneath the active mobile row. Section reveals run once per mounted element, never hide content, and respect reduced motion.

Manrope and italic Cormorant Garamond are served locally from `src/assets/fonts`; their Open Font License files are in `public/fonts`. No external font requests are needed. Original logo colours, the supplied portrait, and all original assets are retained.

`src/Finder.jsx` presents one question at a time, with an editable summary and preserved Back answers. Dessert and juice searches skip protein preferences. Original-price budgets and confirmed branch applicability are strict constraints. `src/menuRoles.js` prevents sauces, add-ons, and unrelated drinks from filling meal results. Guided matches start with six dishes; the complete searchable browser stays separate.

The burgundy craving tiles seed the real finder. `#discover` offers instant discovery with real eligible dishes, a price limit, and Show another dish. Photographs open dish details; comparison holds up to three selections in session memory. `src/DiscoveryContext.jsx` and `src/DiscoveryPanels.jsx` own selection and dialog behaviour. No accounts, ordering, reservations, enquiry forms, or fabricated personal recommendations are provided.

## Source data

- `src/data.js`: six restaurant identities, seven user-confirmed coordinates, and supplied menu/directions URLs.
- `src/dishes.json`: 517 deduplicated entries with original price, source filename/page, platform, local image, tags, and nullable confirmed branch IDs.
- `src/matching.js`: deterministic constraints and ranking, original-price limits, conservative availability, and approximate straight-line distances.
- `src/cravingMedia.js`: explicit illustration associations. Chicken uses KAIZU's Crispy Chicken Karij (`kaizu-27`), visually checked against page 2 of the original PDF.
- `public/assets` and `public/menus`: original portrait/logos, matched local food images, and the six original PDFs. Jaj Makeena photographs were absent from its supplied listing, so its presentation uses its original logo as a branded placeholder.
- `scripts/extract.py` and `scripts/review-data.py`: extraction tools requiring PyMuPDF and Pillow. Visually inspect original pages when replacing source material.

Talabat places the crossed-out original price before the discounted price; Deliveroo places it after. Extraction treats the platforms separately. Display and filtering use original/listed AED prices, never discounts. Prices are delivery-menu snapshots and may vary by branch or platform. Unknown-price handling remains supported and tested.

FruitMania menu applicability is confirmed only for Abu Dhabi, never Al Ain. Jaj Makeena's source explicitly names Al Manhal. The other four supplied menus identify areas but do not confirm applicability at their supplied Google places, so branch availability remains unknown. The site makes no opening-hours, live-status, or unsupported dietary claims.

## Interactive map

`src/Map.jsx` lazily loads Leaflet and bundled Natural Earth geography from `src/map-data.json`. Country outlines, UAE coastline, city labels, 101 road features, and 20 urban features work without external tiles. All seven exact coordinates remain unchanged; collision-aware marker badges use leader lines so nearby KAIZU and SAKAI pins are independently clickable.

Map markers and branch cards stay synchronised. Restaurant/city filters, reset, keyboard controls, mobile map/list switching, and approximate nearby distances are available. Location is requested only after a click, stays in React memory, and is never sent to analytics. Touchscreens allow one-finger page scrolling and two-finger map movement.

Street detail optionally tries CARTO then OpenStreetMap; failure returns to the bundled regional map. `MapBoundary` preserves usable branch links if the map module fails. Geographic source URLs and SHA-256 digests are in `scripts/map-sources.json`; `scripts/build-map.py` regenerates the public-domain geometry using Python and Shapely. The running site requires neither Python nor a map API key.

## Validation and limits

Nineteen unit tests cover source records, original prices, unknown prices/roles, strict budgets, craving relevance, variety, branch applicability, and distances. Chromium journeys cover all six gallery menus, exact branch directions, accordion keyboard/preview behaviour, all craving entries, complete finder and no-match flows, answer editing, comparison/details, map/list synchronisation, all markers, granted/denied/unavailable geolocation, local fonts/images, responsive widths from 320 to 1440 pixels, and reduced motion. Screenshots are saved under `/tmp` for visual inspection.

The latest brief mentions a Team Eleven Angels recording, but no recording was attached or present in the workspace. The design follows the detailed written visual direction. Physical Safari/Android devices remain unverified. Public GitHub Pages, Google Maps destinations, and some source websites return proxy 403 responses in this cloud environment, so live external contents and the public deployment cannot be independently confirmed here. Local production-path checks are separate from public rollout verification.

## Static publishing

The build uses relative URLs and hash navigation, supporting both a domain root and the GitHub Pages project path. Publish `dist/` to the root of `gh-pages`; publish source to `main`.

```sh
git fetch origin refs/heads/gh-pages:refs/remotes/origin/gh-pages
npm run build
node scripts/prepare-pages.mjs
```

The preparation script creates `.nojekyll` and retains the preceding three published revisions' hashed JavaScript, CSS, and font assets. This allows older open tabs to load lazy map chunks across publication. GitHub Pages serves the result at `https://abdukrahem.github.io/shadi-shawqi/`.

## Skill-guided refinement

The linked design instructions were reviewed and applied selectively to the existing portfolio. [Design notes](docs/design-refinement.md) record the decisions, changes and review scope; [source revisions](docs/design-skill-sources.json) pin every instruction source. The updated masthead, mobile portrait, type spacing, input feedback, responsive finder, semantic headings and keyboard navigation preserve all source menus and matching data. One lazy GSAP/ScrollTrigger photo composition follows native scrolling and reverts under reduced motion. `scripts/refinement-check.mjs` covers navigation dismissal/focus, immediate keyboard feedback, rapid finder steps, short landscape screens, visible phone portrait/actions and press response.

## Vercel hosting

The Vercel site is `https://shadi-shawqi.vercel.app/`, a separate deployment from GitHub Pages. Root `vercel.json` makes Vercel build the Vite source on `main` using `npm ci`, `npm run build`, and `dist`. The Pages preparation script disables Vercel deployments for the static `gh-pages` artifact. See [Vercel deployment settings](docs/vercel-deployment.md) for the existing project's required repository, root and production-branch settings.
