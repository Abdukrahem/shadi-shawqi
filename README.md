# Shadi Shawqi

Responsive React/Vite hospitality portfolio with six restaurant views, searchable menus, a four-step deterministic SS Menu Finder, and a lazy-loaded Leaflet map with seven accessible branch records.

## Run

Requires Node 20.19+ or 22.12+ (validated on Node 24).

```sh
npm ci --cache /workspace/.npm
npm run dev -- --port 5173
```

Production: `npm run build`, then `npm run preview`. Checks: `npm test`, `npm run lint`. Browser journeys: `node scripts/browser-check.mjs` with the dev server running and Chromium at `/usr/bin/chromium`.

## Content

- `src/data.js`: restaurants, external URLs, branch records. Coordinates are `[latitude, longitude]` or `null`. Add coordinates only after verifying the exact supplied place. Map pins and distances then activate automatically.
- `src/dishes.json`: 517 deduplicated entries with source filename/page, platform, original price, tags, local photo, and nullable confirmed branch IDs.
- `src/matching.js`: explicit restaurant/branch/price constraints followed by craving/preference ranking. Unknown price is excluded under a cap. Unknown branch applicability is excluded for a branch selection. Preferences rank; they are not dietary guarantees.
- `public/assets`: 454 matched dish photos used by the dataset and five recovered logos; unused duplicates from extraction may also remain.
- `public/menus`: all six original PDFs.
- `scripts/extract.py` and `scripts/review-data.py`: source extraction and review pass; require PyMuPDF and Pillow, with PDFs in `/workspace/attachments/*/`. Review rendered originals whenever replacing inputs. Then resize extracted images to at most 720px before shipping.

## Outstanding source limitations

The supplied portrait and original Jaj Makeena logo were received in a ZIP and are now used on the website. Their original JPG files are retained without alteration in `public/assets`. Five other logos were recovered from the menus. Logo colours and lettering are preserved; no replacement portrait or food imagery was fabricated.

All seven Google Maps short URLs returned proxy 403 errors. All seven branches, including FruitMania Abu Dhabi and Al Ain, now use user-confirmed Google Maps coordinates supplied on 2026-11-30; every supplied branch retains its directions link. All locations are listed, but no unverified pins or distances are shown. Live map tiles require access to `tile.openstreetmap.org`; failures leave the branch list usable. The reference site and KAIZU website were similarly inaccessible. Live external destination contents have not been verified.

FruitMania menu applicability is recorded only for Abu Dhabi, never Al Ain. Jaj Makeena's Deliveroo source explicitly names Al Manhal. The other four menus identify areas, but their menu applicability at the supplied Google places remains unverified, so branch-specific availability is null. All-location browsing remains available. No opening hours or live status is claimed.

Talabat screenshots place the crossed-out original price before the discounted price; Deliveroo places it after the discounted price. This was visually checked in the rendered source pages; extraction treats those platforms separately. Prices are delivery-platform snapshots, not verified dine-in prices. No discounts are used for filtering. The current dataset has identifiable original/listed prices for all entries; unknown-price handling is separately tested. Jaj Makeena images were absent from the rendered listing and use branded placeholders. Other missing photos also use placeholders.

Geolocation is requested only by a click, held in React memory for the current session, and never sent to analytics. Map tile requests necessarily go to OpenStreetMap. The app has no analytics, account, checkout, reservation, or backend API dependency.

## Environment

Use the existing checkout in `/workspace/shadi-shawqi`; each cloud task is isolated, so a separate worktree is unnecessary. Installed dependencies and files persist separately from the Vite process, which must be restarted in future sessions.

## Validation performed

Production build and ESLint pass. Nine unit tests cover original-price budgets, unknown prices, branch applicability, ranking, source records, and straight-line distances. Chromium journeys passed for guided completion and Back answer persistence, strict budget results, searches for all six brands, empty results, all seven branch selections, granted and declined geolocation, mobile navigation, and mobile horizontal overflow. No uncaught browser errors were observed. All seven branch markers use user-confirmed coordinates; live external menus and directions were not validated because of network restrictions.

## Static hosting

The production build uses relative URLs and hash navigation, so it works at a domain root or GitHub Pages project path. Deploy the contents of `dist/`, not the source directory. GitHub Pages can serve a `gh-pages` branch from its root. Keep `.nojekyll` in that branch. Rebuild and republish after changes.


## Editorial redesign

The homepage now pairs the supplied portrait with a real KAIZU dish and craving shortcuts that prefill SS Menu Finder. `src/Portfolio.jsx` contains the interactive brand explorer (tabs, keyboard arrows, swipe, dish selection, branch directions) and the finder feature. `src/editorial.css` supplies the responsive editorial layout and reduced-motion rules. The native modal finder includes editable answer summaries, explicit keyboard focus cycling, and a full-screen mobile layout. Results include expandable descriptions and specific no-match recovery actions.

Map filters, markers, branch cards, and mobile map/list views stay coordinated. Marker activation reveals its branch card; keyboard activation transfers focus to that card. Mobile touch dragging is disabled to preserve page scrolling; visible pan and zoom controls remain available. No coordinates, original prices, menu records, photos, or branch URLs were changed by the redesign.

Validation includes nine unit tests, build, ESLint, source-data diff checks, and reading every referenced photo file. The expanded Chromium journey suite covers hero prefill, finder Back and summary controls, price caps, six-brand search and switching, keyboard tabs, both FruitMania directions, seven map markers, map/list sync, granted/denied/unavailable/timed-out location, focus trapping/restoration, emulated swipe, 320/390/768/1440-pixel layouts, and reduced motion. It can run against a built project path with `SITE_URL=http://localhost:4180/shadi-shawqi/ node scripts/browser-check.mjs`. This JavaScript project has no separate type-check command. Physical-device Safari/Android testing and live external destinations remain unverified. Some branch menu applicability remains unconfirmed as described above.
