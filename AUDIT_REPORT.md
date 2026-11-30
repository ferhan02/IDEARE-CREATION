# IDEARE Creation | Engineering and QA audit

**Date:** 30 November 2026  
**Repository:** https://github.com/ferhan02/IDEARE-CREATION  
**Branch:** main; tree SHA `3b36c70f525b081a2cd303c4373ae3004fd3c176`. Designer JS blob: `62abf23233b6f8bc4f4290f8c70f3787ec9dada0`.

## Scope and evidence

Enumerated 1,281 repository tree entries (including directories and assets), inspected selected source files and the 36-table SQL dump, and executed 19 isolated JavaScript assertions against the fetched home collision and unit modules. 16 passed, 3 failed. This is not an exhaustive code review or end-to-end certification. The repository connector permitted source inspection but direct Git cloning failed (DNS unavailable in the execution environment); no complete checkout, running XAMPP/MariaDB or user's browser was accessible. No real submissions, database writes, GitHub writes or supplier requests were performed. Staff pages are absent from this customer-facing tree. The previous local BAT patch is not reflected in this snapshot. Do not overwrite a newer local copy with the older repository.

## Prioritized findings

| ID | Priority | Evidence | Finding / recommended fix |
|---|---|---|---|
| B01 | P0 | Confirmed source defect | `assets/js/designer.js:474–501,828,1826`: room catalogue constants and helpers are inside the earlier IIFE, but later code accesses them from another scope. Move declarations to module scope and test startup in a fresh browser. Earlier local BAT may already fix this. |
| B02 | P0 | Confirmed missing dependency in inspected include chain | `pages/book-appointment.php:108` calls `db_table_exists()` before inserting the request. Neither public-tools, appointment-functions nor config/databases defines it. Successful validation reaches a missing function and the catch block reports generic failure. Implement a safe table check (or remove redundant check and handle DB failures) and test a valid booking on a disposable database. |
| B03 | P0 before public deployment | Confirmed data inclusion; exposure not tested | Root `ideare_db.sql` contains INSERT records for customers, appointments, designs and related data. They may be test records; verify. Release only synthetic seed data, remove production/personal rows and do not serve SQL dumps or backups over HTTP. If genuine personal data has been committed, assess exposure and remove it from history as appropriate. |
| B04 | P1 | Confirmed seed mismatch | Room patch contains 46 catalogue rows; the bundled database does not contain the representative `ideare-room-wardrobe-hinged-2` slug. Room catalogue only shows DB templates matched by slug. A clean import can omit room options until the separate updater is run. Integrate seeds into clean-release schema and verify all 46 slugs. |
| B05 | P1 | Confirmed missing seed data | `ideare_db.sql` creates `casero_stone_quartz` and `casero_stone_sintered` but contains no INSERT statements for either table. The stone catalogue and designer materials endpoint query these tables, so a clean import has no stone products unless populated separately. Package authorized seed rows and corresponding assets. |
| B06 | P1 | Executed failing logic assertion | `assets/js/home-configurator-collision.js: geometryValid()` checks raw x/y/w/h instead of `footprint()`. Roof overhang and wall thickness can extend beyond plot bounds despite passing validation. Define whether setbacks constrain centerline or physical envelope and test that policy. |
| B07 | P1 | Executed failing logic assertion | Same function accepts an arbitrary unknown object type with finite dimensions. Restore also accepts arbitrary type strings. Use an allowlist and validate saved/shared plans against a versioned schema. |
| B08 | P1 | Confirmed validation gap | `api/designer3d/common.php:12–14`: default empty session token compared with default empty request token means missing values pass the equality check. Require nonempty expected and supplied token, validate request origin consistently and test negative requests. This is a security hardening issue, not proof of exploitation. |
| B09 | P1 | Confirmed malformed-input failure path | `api/designer3d/save.php:6` calls count on `scene.cabinets` without checking array type. PHP 8 throws TypeError for a non-array scalar; this occurs before transaction catch. Validate nested types and return 422 JSON rather than a server error. Consent also should require explicit accepted value, not just truthiness. |
| B10 | P1 | Confirmed weak server-side validation | `home-configurator/submit.php` checks contact fields and that floors is an array, but does not enforce allowed object types, number of storeys, geometry or nonempty design. Enforce schema, floor limits, meaningful plan and rate limiting. Leads are stored as JSON outside docroot by default; establish reliable staff receipt/review workflow. |
| B11 | P1 | Confirmed risky legacy code | `api/save.php` and `designer/api/save.php` accept client-provided prices and weakly validated data without the current designer's request/CSRF protections. Both generate time-based codes to second precision; the DB has a unique design_code constraint. Concurrent saves may conflict. Determine whether endpoints are used, retire unused ones or apply shared validation and random IDs. |
| B12 | P1 | Deployment risk | `config/db.php` and `config/databases.php` use root with empty password. README explicitly limits this to local XAMPP. Use a least-privilege production DB user and environment configuration. Ensure private files are outside web root or denied regardless of .htaccess support. |
| B13 | P2 | Confirmed obsolete diagnostic | `api/designer3d/catalog.php` recommends `database/01_3d_configurator_schema.sql` on failure; this path is not in the tree. Update to current `ideare_db.sql` installation or migration instructions. |
| B14 | P2 | Source-derived data loss risk | Home startup catches failed draft restore and immediately enables autosave and calls saveDraft. Malformed or unsupported drafts may be overwritten by a default plan. Preserve invalid raw data in a recovery slot and offer reset/export. Test shared links and multi-tab editing. |
| B15 | P2 | Integration gap | Staff portal absent; README says it is maintained separately. Customer booking, cabinet design submissions and home leads are not verified as visible to staff. Provide separate staff repository or test instance. |

P0 = release blocker; P1 = high priority; P2 = improvement/medium priority. The priorities are engineering judgments, not a claim of production incidents.

## Executed isolated tests

These assertions ran against the exact fetched JS module contents, using a harness that removes ES export keywords and returns pure functions; not a browser/WebGL run. PASS means the asserted behavior occurred. The plot boundary tests assume the physical structure, not just its centerline, must stay inside clearance bounds.

| Test | Result |
|---|---|
| Metres to mm conversion | PASS |
| Feet round trip | PASS |
| Inches round trip | PASS |
| Invalid display unit fallback | PASS |
| Overlapping pools blocked | PASS |
| Touching rooms allowed | PASS |
| Outside plot blocked | PASS |
| Upper-floor pool blocked | PASS |
| Stairs reserve upper slab opening | PASS |
| Pool vs stairs collision blocked | PASS |
| Supported door accepted | PASS |
| Unsupported door blocked | PASS |
| Explicit duplicate walls blocked | PASS |
| Wall junction accepted | PASS |
| Roof overhang constrained to plot | FAIL |
| Wall thickness constrained to plot | FAIL |
| Unknown object type rejected | FAIL |
| Stair upper-floor tile overlap blocked | PASS |
| Whole-building move beyond plot blocked | PASS |

## Full functional test matrix (not executed)

Use an isolated copy of the website and a disposable database; do not submit fake enquiries into production. For each test capture page, browser, expected/actual behavior, console errors and screenshot when relevant. Suggested viewport coverage: desktop 1920×1080 and 1366×768 at 100%; tablet 768×1024 and phone 390×844; portrait and landscape; Chrome, Firefox and Edge; Safari/iOS if available. Verify both light/dark and reduced-motion settings.

| Feature | Required live regression cases | Status |
|---|---|---|
| Homepage | Navigation, section scrolling, scroll lock/release, animations, hero CTAs, service journey, header/footer, theme persistence | Pending |
| About/services | Every card, section scroll, process steps, mobile text and layout | Pending |
| Portfolio | Open each project, photo navigation, keyboard and touch, close modal, scroll restoration, missing images | Pending |
| Inspiration | Drag orbit, idle resume, no browser drag ghost, touch swipe, filtering, concept images, Firefox frame time | Pending |
| HPL/stone catalogues | Each supplier, search/filter/reset, pagination, preview, empty state, DB offline, image requests | Pending |
| Cabinet designer initialization | Fresh install, DB offline, CDN failure, no WebGL, reload after patch, all ten room categories | Known source blocker B01; pending live |
| Cabinet room definition | Every room shape, dimension limits, custom walls, door/window placement, wall visibility and grid | Pending |
| Cabinet modelling | Each cabinet family and appliance, fridge surrounds, move/rotate/resize/duplicate/remove, undo/redo, collision and attachment, handles/finishes/interiors | Pending |
| Backsplash | Original and Jubin images, failed-image fallback, wall placement, move/resize, finish replacement, saved design restore | Supplier update not in audited tree; pending |
| Cabinet save/finalize | Browser recovery, private link save/reopen, revision, invalid/expired token, PDF, submit, validation and staff receipt | Pending |
| Home configurator | Plot boundaries, units, construction tools, doors/windows, stairs, slabs/roof/pool, all storeys, sledgehammer, wall modes, move/rotate house and lot | Partial isolated tests only |
| Home save/finalize | Refresh, corrupt draft, share/import, My Library, undo/redo, estimates, PDF, submission and staff receipt | Pending |
| Booking | All three steps, valid submission, required/optional fields, past date, site measurement mode, consent, attachments, duplicate submission, DB down | Known source blocker B02; pending live |
| Location/contact | Google Map, office/workshop markers, WhatsApp, contact links | Pending |
| Staff/admin | Authentication, permissions, customer/project views, design review, appointment handling, private files | Unavailable in repository |
| Planner 5D | Native fallback and vendor iframe only with authorized credentials | Not configured/tested |
| Deployment | PHP lint, fresh database import, dependency availability, sensitive URL blocking, error handling, HTTP response codes | Pending local smoke audit |

## Improvement roadmap

1. Fix P0 issues first and merge local cabinet/Jubin changes before auditing the release branch again. Make a clean, repeatable database seed without customer records.
2. Split the 441,921-byte designer JS into room/catalogue, geometry, collision, scene/render, inspector, persistence and UI modules. The multiple wrapper layers and versioned patches are a maintainability risk; do not rewrite all at once. Add module-level dependency tests and regression fixtures.
3. Add CI for PHP lint, JS syntax checks, test database import, API contract tests, browser smoke tests and collision fixtures. Run the matrix on every release.
4. Unify the two PDO config files and legacy API contracts; centralize input validation, error status, authorization and rate limiting. Make storage and staff handoff explicit.
5. Improve performance: measure cold page load, FPS and memory on Firefox and Chrome; use on-demand rendering where possible, pause offscreen/hidden animations, resize supplier assets and cache previews. Localize/version critical CDN dependencies where licensing permits. No performance benchmark was run in this audit.
6. Consolidate repeated theme/viewport overrides into tokens and component styles. Keep shared image assets and device-specific layouts; verify accessibility, focus, contrast, keyboard, reduced motion and touch targets.
7. Add meaningful empty/error states, draft recovery, a privacy notice and explicit customer/staff status tracking. Review asset licensing and retention of customer submissions.

## Local read-only audit companion

Extract `Run_IDEARE_Audit.bat` and `IDEARE_Audit.php` to the website root. Start Apache and MySQL. Double-click the BAT, confirm the localhost URL, and send the resulting report path shown in the terminal. It writes a report into the OS temp directory, not the site; delete the two runner files afterward. No Python, SQL imports, database writes, repository pushes or external service calls. Requires XAMPP PHP CLI with cURL enabled for HTTP checks. PHP syntax and the lint/report path were tested in this environment with a synthetic root; PHP cURL is unavailable here, so HTTP checking and Windows batch execution were not verified. It checks syntax, known source patterns, selected routes and JSON APIs, negative GETs and access restrictions. HTTP 200 is not a proof of working JavaScript, UI or persistence. Use the matrix for live interaction tests. Do not deploy the audit scripts publicly.
