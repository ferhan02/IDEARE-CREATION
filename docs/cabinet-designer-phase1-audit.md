# Cabinet Designer separation — Phase 1 audit

> Historical audit of the original routes. The proposed landing page was cancelled and reverted. See `cabinet-designer-migration-plan.md` for the final route-only decision. Existing storage and API contracts remain relevant.

**Repository:** https://github.com/ferhan02/IDEARE-CREATION  
**Inspected:** `main`, tree `24eb0262f52b62d835d1cf5afc37a5a628b0010a`, 2 December 2026.  
**Status:** source audit completed; local browser/database baseline pending. This phase changes no production PHP, JavaScript, CSS, schema, data or routes. It adds a read-only baseline test and this document. The route decision below supersedes the tentative `designer.php` landing route in `docs/cabinet-designer-migration-plan.md`.

## 1. Current route and dependency map

| Source / route | Verified behaviour | Migration action |
|---|---|---|
| `index.php` (lines 1–28, 272–321) | Loads homepage CSS/JS and public tools; queries published inspiration records; renders `#inspiration`, optional `design_id` links, materials, and includes the shared designer entry section. | Phase 2: reuse inspiration sources on a new landing page. Phase 3: remove transferred content only after new page works. |
| `designer.php` (entire file) | HTTP 302 to `designer/index.php`, preserving raw query string. | Keep as legacy redirect. Do not break saved private links or bookmarks. |
| `designer/index.php` (lines 1–86) | Already independent four-stage workspace; includes shared header/footer, editor CSS (base/late split with fallback), theme toggle, inline API/root config, Three.js import map and jsPDF. | Preserve this URL and dependency order. Do not relocate editor or rewrite its engine. |
| `home-configurator/homepage-section.php` (lines 1–456) | Combined Home/Cabinet landing under `#cabinet-designer`, with inline scoped styles; cabinet card currently targets `designer/index.php`. | Keep home card and existing anchor compatible; redirect only cabinet CTA to new landing. |
| `home-configurator/index.php` | Redirects to `build.php`. | Keep home editor and its route unchanged. |
| `pages/inspiration.php` | Requires `style` query or redirects to `../index.php#inspiration`; uses `concept-orbit.js` and `#ci-app`. | Update missing-style and return links when switching the gallery. Preserve existing style URLs. |
| `api/inspiration.php` | Returns published inspiration data including `designerUrl` with optional `design_id`. | Preserve response contract; separately verify template-loading gap below. |
| `api/concepts.php` | Scans shared concept images and returns `styles` with cover and room images. Independent of published DB records. | Keep same API and image directories; avoid duplication. |
| `includes/customer/header.php` (lines 9–66, 172) | Classifies routes by script path; `/designer/` means editor, `/index.php` means home. Sets relative asset root, global theme, responsive CSS, studio assets and combined nav anchor. | Give new landing its own explicit `cabinet-landing` classification; use root-relative helper or existing root prefix; avoid editor-only styles. |
| `includes/customer/footer.php` (lines 16–40, 172–198) | Global palette, theme/site JS; home-only gallery, portfolio, journey, inline wheel navigation, sizing, anchor alignment. | Separate gallery from home-only conditions in phases 2–3. Preserve ordering, portfolio scroll, and homepage header measurements. |
| `assets/js/pages/designer-anchor.js` | Intercepts header hash links for `#cabinet-designer` and `#portfolio`, corrects for sticky header. | Keep old hash valid or explicitly redirect; ensure cross-page links aren't intercepted on new routes. |
| `assets/js/pages/homepage.js` | Home-specific reveals/typewriter effects including inspiration selectors. | Move only relevant gallery animation; keep portfolio/services behaviour. |
| `assets/js/inspiration/concept-orbit.js` (lines 3–7, 14, 89–92) | Determines homepage mode from `data-ideare-page`; detail mode from `#ci-app`. If homepage lacks `#inspiration`, it creates it after portfolio or inside main; fetches concepts; invalid detail/back links point at home anchor. | **Critical:** removing HTML alone will not remove gallery. Add explicit landing mount/route support and disable homepage boot when switching; retain Firefox optimizations and responsive drag/keyboard support. |

### Proposed final routes (decision for Phase 2)

- `index.php`: company homepage; retain a compact Home/Cabinet promotional entry and valid old `#cabinet-designer` anchor. No full cabinet gallery after Phase 3. Home Designer remains reachable.
- `cabinet-designer.php` (new): dedicated cabinet landing, inspiration gallery, Start New / Continue Previous entry, shared customer navigation/theme. This is a root-level page, not a replacement for the legacy redirect.
- `designer/index.php`: unchanged canonical four-stage editor, including `?code=…&token=…` saved links. Keep `designer.php` forwarding its query string.
- `pages/inspiration.php?style=…`: existing concept detail URLs stay valid; after cutover, return to `cabinet-designer.php#inspiration`. Decide an explicit backward-compatible treatment for `index.php#inspiration` (e.g. a lightweight link/anchor); do not leave it dead.
- `home-configurator/build.php`: unchanged home workspace.

Phase 2 should add the new page in parallel without switching current homepage navigation yet. Any optional duplicate gallery is temporary; no duplicate editor logic. Phase 3 changes entry links only after Phase 2 passes. Landing Start New / Continue must use explicit editor intent so a new design doesn't accidentally overwrite an existing draft; do not clear local storage automatically. The editor currently prompts to restore on entry without a saved link, so these actions need implementation and tests, not just two identical hrefs.

## 2. Asset ownership

| Group | Files / dependencies | Boundary |
|---|---|---|
| Editor | `assets/css/cabinet-designer/designer.css`; `assets/js/cabinet-designer/designer.js` and imports: `designer-utils.js`, `designer-room-catalogue.js`, `designer-product-catalogue.js`, `designer-geometry.js`, `designer-space-geometry.js`, `designer-space-finishes.js`, `designer-backsplash.js` | Editor-only, leave module URLs, order and cache versions intact. Other files in this directory (`designer-item-previews.js`, `ideare-jubin-backsplash.js`) are inventory candidates, not proven unused. |
| Studio shared | `assets/css/studio/design-studio-popups.css`, `design-studio-spacing.css`, `studio-theme-toggle.css`; `assets/js/studio/design-studio.js`; shared IDEARE alerts | Both editors; scope only after regression testing. |
| Inspiration | `assets/js/inspiration/concept-orbit.js`; `assets/css/inspiration/concept-orbit.css`, `inspiration-refined.css` (loaded by JS), `orbit-browser-fix.css`; shared `assets/images/Concepts/` (API also supports root `Concepts/`) | New landing and existing concept detail; do not delete other inspiration/responsive files until consumers checked. |
| Homepage | `assets/css/homepage/`, portfolio CSS/JS, `homepage.js`, `home-project-journey.js`, `designer-anchor.js`, inline footer wheel code | Keep homepage wheel/portfolio code out of new landing unless explicitly required. |
| Global | `assets/css/core/` (including logo/theme), responsive CSS/JS, `assets/js/core/site.js`, `theme-icons.js` | Shared across customer pages. Maintain theme and responsive controller contract. |
| Third party | Three.js 0.160.1 + OrbitControls via jsDelivr import map; jsPDF 2.5.2; shared alert dependencies | Preserve loading and error handling; actual CDN availability/WebGL needs browser tests. |

This is a source-level dependency map of main entry points, not an exhaustive CSS cascade or transitive runtime trace. Do not delete files based on this audit.

## 3. API and database contract

The active editor sets `window.IDEARE_DESIGNER3D={api:'../api/designer3d/',root:'../'}` and uses same-origin credentials. Keep the editor directory depth and URL. `api/designer3d/common.php` starts sessions, includes `config/db.php` and `includes/security/request.php`, and enforces same-origin/CSRF, payload validation and private token authorization. No changes are required to `ideare_db.sql` or migrations for moving a landing page.

| Endpoint | Current role / safety boundary |
|---|---|
| `api/designer3d/csrf.php` | Session token for write operations. Never print or persist token in test reports. |
| `api/designer3d/catalog.php` | Active cabinet categories, templates, doors, handles, finishes. |
| `api/designer3d/materials.php` | Material catalogue searches; retain query/source contracts. |
| `api/designer3d/load.php` | GET `code` and `token`; checks ownership and reads latest revision. Missing link returns 403. |
| `api/designer3d/save.php` | POST JSON with CSRF, contact/consent, scene, save/submit mode, design code and edit token. Writes revisions, rooms, items, components and validation findings. |
| `api/designer3d/upload-pdf.php` | POST multipart with CSRF and ownership; attaches submitted concept PDF. |
| `designer/api/catalog.php` | Separate older catalogue endpoint; retain pending consumer audit. |
| `designer/api/save.php`, `api/save.php` | Legacy save endpoints explicitly identify active 3D endpoint in comments; do not redirect active requests here. |

Verified tables referenced by active APIs: `cabinet_categories`, `cabinet_templates`, `door_styles`, `handles`, `finishes`, `designs`, `designer_revisions`, `designer_access_tokens`, `designer_rooms`, `designer_room_features`, `design_items`, `designer_components`, `designer_material_selections`, `designer_validation_findings`, `designer_shared_elements`, `designer_shared_element_items`, `designer_documents`. Material APIs also query vendor catalogue tables. Actual local schema contents and records have not been inspected. No write/API authorization changes in Phase 1.

### Storage and resume invariants

From `assets/js/cabinet-designer/designer.js` lines 52–82, 360–382, 994–1003:

- `ideare3d_draft_v1` contains `{scene: ...}`; `scene.studioStep` records stage 1–4. Existing draft restore uses this; fallback infers stage from old scene content.
- `ideare3d_resume_phase_v1:<designCode>` stores `{revision,step}` for the matching server revision. Otherwise use the server scene's stage with existing fallback.
- Debounced autosave (600 ms) and pagehide/visibility flush must remain. Server save updates code/token/revision; private URL uses editor pathname with `code` and `token`.
- Also preserve `ideare_recent_finishes_v2`, `ideare_recent_finish_entries_v2`, `ideare_designer_environment_v2`, shared `ideare-theme`, and the distinct Home Configurator draft `ideare-home-plan`. Same origin (scheme/host/port) is required for localStorage continuity; a route change alone doesn't change origin.
- Never put private links or access tokens in landing query logs, screenshots, telemetry or Git. Never expose token-based designs via numeric IDs.

## 4. Risks to carry into migration

| Priority | Finding | Required follow-up |
|---|---|---|
| High | `designer.php` is an existing query-preserving redirect, not an unused page. | Keep it; regression-test dummy query preservation and real private links locally. |
| High | Gallery JS recreates homepage markup if missing. | Change activation condition with the Phase 3 cutover. |
| High | `index.php` and `api/inspiration.php` emit `?design_id=...`, but the inspected editor entry/boot reads `code` and `token`; no `design_id` handler was found in the main editor module. | Existing suspected gap, not proven by live test. Verify with a published test template in Phase 4. If needed implement a separate authorized public-template clone flow, never bypass token access. |
| High | New landing and editor must preserve last stage and drafts. | Test fresh, declined restore, accepted restore at each stage, saved revision, browser restart, and separation from home draft. |
| Medium | Header route classification and CSS cascade are path/order dependent. | Explicit landing classification; test theme/logo, shared nav, responsive CSS and editor late overrides. |
| Medium | Existing full smoke test checks home orbit and editor stages 2–3. | Keep baseline now; move orbit assertions to landing in Phase 3. Add full stage 1–4, local/server restore, PDF, collision, templates, and navigation tests in Phase 4. |
| Medium | Shared editor and gallery assets use external CDN/browser features. | Browser baseline on XAMPP before migration; compare errors and network requests later. |

## 5. Phase 1 local baseline gate

1. Extract ZIP into the repository root. New files only. Start Apache and MySQL in XAMPP; use your existing local database. Do not import or reset SQL just to run these checks.
2. Run `tests/compatibility/RUN-CABINET-PHASE1.bat`. It uses Node.js 20+ with no new npm dependencies. Enter the local project URL or accept `http://localhost/IDEARE CREATION/`. The read-only checker tests root/subdirectory routing, existing homepage markers, legacy redirect with dummy query values, editor stages and API config, home editor route, concept covers, cabinet catalogue, CSRF presence and denied unauthenticated load. No design saves, submissions, uploads or actual tokens in output. Session creation by PHP is normal.
3. Run the existing `tests/compatibility/RUN-BROWSER-TESTS.bat` unchanged. It checks Chrome and Playwright Firefox at five viewport profiles plus responsive transitions. Keep the generated report under `tests/compatibility/results/` locally; do not commit test artefacts. Check local failures before starting Phase 2.
4. Manual baseline (use an isolated browser profile and a disposable local test design, never real customer records):
   - Homepage: drag the portfolio; open designer selector via header; open both editors; verify back navigation; test inspiration detail and back.
   - Cabinet: test both themes/logo, four stages, cabinet placement/resize/collision, materials, undo/redo; refresh at each stage and accept restore; verify scene and stage. Verify new-design choice does not unexpectedly remove draft.
   - Save a disposable local test design with consent if testing write path, privately reopen its link and verify revision/stage; PDF and submission only on a local non-production DB. Never include private links/contact data in screenshots or reports.
   - Home: verify its draft restores independently, roof/wall visibility and units remain functional.
5. Record pass/fail and existing defects before starting Phase 2. The source audit and local HTTP checker are not a substitute for live WebGL, storage and database testing.

### Acceptance status

- [x] Main routes and shared includes inspected.
- [x] Active entry assets, API and storage contracts mapped; risk register created.
- [x] Route architecture proposed; legacy redirect preserved.
- [x] Local read-only baseline checker supplied.
- [ ] Run read-only checker on actual XAMPP site.
- [ ] Run existing browser suite on actual site and capture results.
- [ ] Record manual data/restore baseline and known defects.

**Commit:** `Audit designer dependencies`
