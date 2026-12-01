# Skill-guided portfolio refinement

2026-12-01. The existing personal hospitality portfolio remains the visual authority: near-black, warm cream, copper and burgundy; original portrait, logos and dish photographs; six brands and seven verified locations.

## Direction and constraints

1. **Visitor and task:** a visitor on a phone or desktop discovers Shadi's restaurant portfolio, explores a dish and finds its menu or exact branch.
2. **Subject and action:** the name and supplied portrait lead the opening; Explore the restaurants is primary, with SS Menu Finder secondary.
3. **Baseline and departure:** familiar links, menus, accessible accordion rows and native dialogs remain. The name now spans the desktop masthead, while the phone composition brings the portrait and primary actions into the opening viewport.
4. **Visual direction:** an editorial portrait of one person and six kitchens. Photography carries exploration, generous type establishes identity, and utility controls stay clear.
5. **Typography and colour:** self-hosted Manrope (bold display, medium body/control roles), occasional italic Cormorant Garamond, the four user-specified colours, original logo colours. Headline tracking stops at -0.04em; prose remains 16–18px with comfortable measures.
6. **Motion and states:** a short opening sequence; one scroll-driven photographic composition in the introduction; three short heading entrances; pointer-only hover and press feedback; immediate keyboard transitions; a static reduced-motion composition. Original no-match, unknown-availability and location-error recovery remain.

## Instructions read and selection

Every linked repository was retrieved and its actual instructions read. Exact revisions and instruction URLs are recorded in [design-skill-sources.json](design-skill-sources.json).

| Source | Applied decision |
| --- | --- |
| Impeccable | Refine the established visual world; fix hierarchy, heading semantics, contrast during entrance motion, focus and responsive layouts. |
| Emil Kowalski | Short, interruptible UI transitions; visible press response; hover gated by pointer capability; keyboard operations remain immediate. |
| OIL UI | One compositional direction, content-led motion, actual rendered inspection, and fresh-context visual and usability reviews. |
| design.how, supplied as the Design Mom source | Criterion-based UI review, explicit evidence and measured input response. Its design-system migration workflow was unnecessary. |
| Taste Skill | Read; its complete kit was not applied. Prescribed random layouts, caption restrictions and category-specific styling conflict with the user's explicit portfolio direction and source captions. |
| Stageshow | Read; simulated product UI and cursor demonstrations do not serve this factual hospitality portfolio. |
| Dimensional Drawing | Read; specification sheets and dimensional films do not serve this live portfolio. |

The named reference recording was not present in the available attachments. This work follows the user's detailed written direction; reference-recording fidelity is unverified.

## Implemented changes

| Before | After | Why |
| --- | --- | --- |
| Split, two-line desktop name; phone portrait below the actions | Full-width desktop masthead; compact phone portrait beside the introduction | Establish the person immediately at both sizes. |
| Tracking as tight as -0.075em | A -0.04em floor and balanced headings | Keep large letterforms distinct without losing the intended scale. |
| Parent opacity reduced text/button contrast during entrance | Text and actions remain fully opaque | Preserve readable contrast from the first frame. |
| Menu cards jumped from h1 to h3 | Dish titles are h2 under the page h1 | Preserve a meaningful heading hierarchy. |
| Mobile navigation lacked Escape/focus containment and current-link dismissal | Escape restores the toggle, focus stays in the open header, background is inert, and current-anchor links close the menu | Make pointer and keyboard navigation predictable. |
| Large finder chrome left only a narrow question strip in landscape | Compact visible step label and reserved actions on short screens | Leave usable space for the actual choices. |
| Repeated 22px whole-block/card rises | Three 8px heading entrances and one photographic scroll progression | Give motion a content-specific role. |
| Every discovery control consumed changing dialog state; input-mode rules matched every descendant | Stable action/selection contexts and scoped modality rules | Reduce avoidable redraws when opening and closing dish dialogs. |

GSAP and ScrollTrigger are loaded as separate lazy chunks for the single photographic progression. It follows native page scrolling without pinning, scroll interception, fabricated content or autoplay loops. The complete composition remains visible if that enhancement cannot load. Reduced motion reverts it to the static layout.

## Verification

The final production build was checked at the GitHub Pages project path, `http://localhost:4190/shadi-shawqi/`. The original 517 menu records, original AED prices, photograph associations, verified coordinates and branch/menu links are unchanged. No matching or menu-role algorithm was modified.

The independent visual review ran in `/root/visual_review`. Its one motion finding was corrected, then scored **resolved** in a narrow recheck at 1440 and 390 pixels, including reverse scrolling and reduced motion. This is a verdict on that correction, not a claim of perfect whole-site design. The independent usability review ran in `/root/ux_review` and completed restaurant → dish → branch, keyboard/focus and recovery checks; its timing correction remains partially resolved only under CPU throttling, as quantified below.

Local evidence is under `/tmp/shadi-skill-review/`: `before/`, `after/`, `visual/`, `ux/`, `checks/`, and `axe-results.json`. Physical Safari/Android devices, external menu/direction contents and the unavailable recording remain outside verified coverage.

### Release checks

- `npm run build`, `npm run lint`, `npm test`: pass; 19 unit tests. JavaScript has no separate type-check command.
- Four Chromium scripts against the production project path pass: `refinement-check.mjs`, `portfolio-check.mjs`, `browser-check.mjs`, and `discovery-check.mjs`. The refinement and portfolio suites were rerun after the final navigation/alternative-text fixes.
- Impeccable's manual `detect --json --changed` pass exited 0 with `[]` during refinement. No automatic project hooks were installed or repaired.
- Axe 4.10.3: zero violations across the eight final fresh-page checks: homepage, full menu, locations and the open finder at 1440 and 390 pixels, checking WCAG 2 A/AA, WCAG 2.1 AA and best practices. No uncaught browser errors were recorded.
- Layout checks include 320, 390, 720, 768, 1024 and 1440 pixels, plus 568×320 and 667×375 finder layouts. Screenshots were actually inspected.
- Exact data/map/source-image files have no diff. Source menu records and the menu-data build chunk are unchanged.

An initial combined screenshot/audit run reported a root-level contrast entry that was not reproduced in the isolated follow-up or final fresh-page audits. Its original evidence was retained. A reproducible redundant image label in the desktop accordion was corrected: the photograph is decorative inside an explicitly named dish button, whose name and visible caption still identify the dish.

### Independent review outcome and limits

The visual reviewer's only material motion finding was scored **resolved**, based on fresh desktop/phone intermediate and reverse-scroll states, removal of repeated block/card rises, and a static reduced-motion composition. Normal-speed motion feel was not reviewed through playable video.

The usability timing verdict is **partial** under 4× CPU throttling. In its final five-cycle samples per case, unthrottled dish opens measured 16–24 ms at 390px and 24–56 ms at 1280px; all unthrottled closes measured 16–24 ms. Under 4× CPU, 2/5 phone opens measured 104/120 ms, one phone close measured 104 ms, and one desktop open measured 104 ms; the other throttled events stayed below 100 ms. Every one of the 20 closes restored focus correctly. These are headless Chromium measurements, not a physical-device guarantee or a universal performance pass. Baseline and all verification JSON files were preserved under `ux/`.

Public GitHub Pages access returns proxy HTTP 403 from this environment. Git branch uploads can be verified independently; the public rollout cannot be confirmed here.
