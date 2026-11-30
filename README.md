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

All seven Google Maps short URLs returned proxy 403 errors. All seven branches, including FruitMania Abu Dhabi and Al Ain, now use user-confirmed Google Maps coordinates supplied on 2026-11-30; every supplied branch retains its directions link. All locations are listed, but no unverified pins or distances are shown. Live map tiles require access to `basemaps.cartocdn.com` and fallback `tile.openstreetmap.org`; failures leave the branch list usable. The reference site and KAIZU website were similarly inaccessible. Live external destination contents have not been verified.

FruitMania menu applicability is recorded only for Abu Dhabi, never Al Ain. Jaj Makeena's Deliveroo source explicitly names Al Manhal. The other four menus identify areas, but their menu applicability at the supplied Google places remains unverified, so branch-specific availability is null. All-location browsing remains available. No opening hours or live status is claimed.

Talabat screenshots place the crossed-out original price before the discounted price; Deliveroo places it after the discounted price. This was visually checked in the rendered source pages; extraction treats those platforms separately. Prices are delivery-platform snapshots, not verified dine-in prices. No discounts are used for filtering. The current dataset has identifiable original/listed prices for all entries; unknown-price handling is separately tested. Jaj Makeena images were absent from the rendered listing and use branded placeholders. Other missing photos also use placeholders.

Geolocation is requested only by a click, held in React memory for the current session, and never sent to analytics. Map tile requests necessarily go to OpenStreetMap. The app has no analytics, account, checkout, reservation, or backend API dependency.

## Environment

Use the existing checkout in `/workspace/shadi-shawqi`; each cloud task is isolated, so a separate worktree is unnecessary. Installed dependencies and files persist separately from the Vite process, which must be restarted in future sessions.

## Validation performed

Production build and ESLint pass. Fifteen unit tests cover original-price budgets, unknown prices, branch applicability, ranking, source records, and straight-line distances. Chromium journeys passed for guided completion and Back answer persistence, strict budget results, searches for all six brands, empty results, all seven branch selections, granted and declined geolocation, mobile navigation, and mobile horizontal overflow. No uncaught browser errors were observed. All seven branch markers use user-confirmed coordinates; live external menus and directions were not validated because of network restrictions.

## Static hosting

The production build uses relative URLs and hash navigation, so it works at a domain root or GitHub Pages project path. Deploy the contents of `dist/`, not the source directory. GitHub Pages can serve a `gh-pages` branch from its root. Keep `.nojekyll` in that branch. Rebuild and republish after changes.


## Readability and finder revision

The revised design uses #101010 page backgrounds, #1B1B1B surfaces, #F5F0E8 primary text, #B8B2AA secondary text, and #C99266 copper accents. Body text is 17–18px and form controls are at least 16px. The floating invitation and old olive stylesheet are removed. Food frames use object-fit: contain and missing photos use a quiet logo placeholder.

`src/Finder.jsx` owns the focused modal experience, with a compact editable summary and actions in reserved rows. Protein, preparation, spice, and source-supported menu labels form separate preference groups. Dessert/juice flows skip irrelevant preference questions. Location choices explicitly distinguish all locations, near me, and branch selection. If location is unavailable, the results action explicitly offers all locations. Precise location stays in memory.

`src/menuRoles.js` conservatively classifies source categories and dish labels as meals, desserts, drinks, sides, sauces, add-ons, or unknown. Unknown items remain browsable. `findMatches` in `src/matching.js` first respects original-price and confirmed-branch constraints, then keeps craving-relevant items. Surprise selections contain meals with varied kitchens and normalised dish styles. Preference tags rank matches without fabricating unsupported attributes. Guided results start with six dishes, with an explicit See more action. Browse all dishes retains the complete dataset and its filters. Core dish titles retain portions; any Contains metadata from the original menu label remains available inside the card details and in the untouched source records.

The map attempts CARTO dark_all tiles with OSM/CARTO attribution, then falls back to standard OpenStreetMap tiles. Lettered brand markers and a strong selection outline distinguish the locations. Redundant pan overlays have been removed. Standard zoom/keyboard controls remain, and touchscreens support two-finger pan/zoom while one finger scrolls the page. The live tile hosts remain blocked by this workspace, so live cartographic rendering is unverified; offline/fallback states are tested.

The unit suite covers original prices, unknown prices and roles, meal curation, dessert/drink relevance, surprise variety, zero budgets, source records, location ranking and unconfirmed branch applicability. Browser checks cover all restaurant switches, the finder and Back/edit flows, six initial results and See more, meal/dessert/drink/surprise flows, no matches, original-price limits, all seven directions, map/list sync, location denial and absence, keyboard focus, responsive layouts, and reduced motion. JavaScript has no separate type-check command. Physical-device Safari/Android and current external menus remain unverified.
