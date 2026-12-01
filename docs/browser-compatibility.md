# Phase 5 — Browser compatibility and regression testing

Repository: https://github.com/ferhan02/IDEARE-CREATION

Audited `main` tree: `d8368365e337c1d7ff95992ffbd0907947e7a0f2`. Phase 4 modules are present in both configurators. Phase 4 is reported working by the owner.

## Targeted fixes

- `includes/customer/footer.php`: section-wheel snapping now runs only at the existing desktop breakpoint (1200 CSS px and wider) with a fine, hover-capable primary pointer. Tablet, phone, touch-first and reduced-motion contexts use native scrolling. Native controls, orbit, portfolio and zoom gestures remain excluded. Cancel an active snap if the media preference or layout changes. Do not prevent a wheel event at a section boundary when there is no destination; preserve the existing single-gesture lock. The inspiration script cache key on the homepage is bumped.
- `assets/js/inspiration/concept-orbit.js`: use resize events if ResizeObserver is unavailable, keep the carousel usable if IntersectionObserver is missing, and use the legacy MediaQueryList listener API as a fallback. These are defensive fallbacks, not a promise of support for obsolete browsers. The existing Three.js imports require modern browsers with import-map and WebGL support.
- No changes to the 3D geometry, database, CSS folder layout or public API.

The first fix deliberately changes the old 900px wheel threshold to the existing 1200px desktop layout threshold. A narrow desktop browser will therefore scroll natively, just like a tablet-sized viewport. This is a design choice to avoid conflicting controls at the tablet breakpoint.

## Automated local suite

From `tests/compatibility`, double-click `RUN-BROWSER-TESTS.bat` with Apache and MySQL running. Install Node.js 20+ and Google Chrome if missing. First use requires internet for npm and the Playwright-managed Firefox browser. Alternatively run `npm install`, `npx playwright install firefox`, then `npm test -- "http://localhost/IDEARE%20CREATION/"`. Test only on a local development site. Google Chrome is launched using its actual installed Chrome channel; the Firefox test uses Playwright's Firefox build, not your regular Firefox binary.

Each browser runs the following viewport/touch profiles (CSS pixels):

| Profile | Width × height | Touch emulation | Expected site layout |
|---|---|---|---|
| Desktop | 1440 × 900 | No | Desktop |
| Tablet landscape | 1024 × 768 | Yes | Tablet |
| Tablet portrait | 768 × 1024 | Yes | Tablet |
| Phone portrait | 390 × 844 | Yes | Phone |
| Phone landscape | 844 × 390 | Yes | Tablet |

The last layout reflects the site's width-based breakpoints, not the physical device type. Touch emulation and viewport resizing do not emulate a particular real phone, GPU, browser toolbar or Safari engine.

The seven page scenarios cover homepage cards, responsive loader, navigation, inspiration and portfolio interactions, theme persistence; services tabs; about; appointment form display; cabinet designer API/3D initialization and stages; home builder 3D initialization, units, wall mode and draft restoration; and the location page. A separate responsive transition scenario tests width changes (including 767/768 and 1199/1200), and native wheel behavior with reduced motion enabled. The maximum is 72 scenario rows if both browsers launch. JS errors, same-origin failed requests and HTTP errors are reported as failures; external requests and document-wide horizontal overflow produce review findings. The test runner uses a fresh context per page to isolate draft storage, never submits an appointment and never saves a server-side design. Screenshot capture is automatic on warnings/failures; set `IDEARE_SCREENSHOTS=1` to capture all normal page scenarios.

If data are missing (e.g. no portfolio projects, no concepts, cabinet database not imported) or WebGL/CDN loading fails, investigate the report and prerequisites rather than calling the browser incompatible. A launch failure is BLOCKED, not a PASS. The checks are intentionally limited smoke tests, not comprehensive validation.

## Manual regression checklist (required before declaring Phase 5 passed)

Use actual installed Chrome and Firefox at 100% zoom, Android Chrome and iPhone/iPad Safari if available. For mobile devices on your own trusted LAN, use the PC's local IP and XAMPP local site URL; do not expose XAMPP publicly. Avoid entering real customer data. Test both orientations and light/dark mode. Use browser devtools responsive emulation first, then real devices. Mark each applicable check PASS/FAIL/NOT TESTED and note browser version, viewport, OS, and reproducible steps.

| Feature | Checks |
|---|---|
| Site navigation | Hamburger opens/closes; outside click/tap and Escape; all links work; theme survives reload; no overlapping controls or horizontal page overflow. |
| Homepage | Mouse wheel one chapter at a time only on wide fine-pointer desktop; tablet and phone native scrolling; reduced motion native scrolling; check 90/100/125% zoom and resizing across breakpoints. |
| Service cards | All eight cards visible, numbers 1–8; correct spacing/images in both themes. |
| Portfolio | Drag, arrows, keyboard, modal opening and Escape/close; photo viewer; no stuck scrolling; return to same position. |
| Inspiration | Swipe/drag, no native image-link drag ghost; links still open; pause/resume; Firefox smoothness; detail room filters and modal. |
| Cabinet designer | All four stages; room outline/dimensions; add each major cabinet family, adjust sizes, collisions, finish/backsplash thumbnails, preview, doors/drawers, undo/redo; draft refresh; camera orbit/pinch; no clipped controls; PDF preview if available. Use a disposable test design. |
| Home configurator | Create room/wall/floor, opening and stairs; collision rejection; grids, wall modes, lot/building movement, delete tool, undo/redo, units, draft reload, catalogue and estimates; rotate/pinch/pan. |
| Services & booking | Tab/card/step navigation, field validation, date input and keyboard; do not submit to production. |
| Location & WhatsApp | Map visibility, responsive layout and link affordance; do not send test messages. |
| Accessibility | Reduced motion, focus order, keyboard navigation, visible focus, zoom and touch hit targets. |
| Performance | Observe real Firefox and Chrome frame rates; inspect WebGL and browser console; repeat with a representative complex plan. |

## Validation actually completed in the preparation environment

- Repository source and Phase 4 structure inspected via GitHub connector.
- PHP installer and Node smoke-runner syntax checked.
- Chromium 144.0.7559.96 with Playwright: 10 wheel-controller fixture cases passed (wide desktop, tablet touch/mouse, phone, wide touch, reduced motion, orbit exclusion, zoom gesture, noncancelable event, top boundary), and active animation cancellation on reduced-motion change passed. The fixture used the repository's wheel-controller code with the targeted patch and synthetic page sections, not the complete PHP website.
- The full local website, database, installed Chrome/Firefox and physical mobile devices were not accessible during preparation. The full smoke suite and manual checks are pending. Review actual generated reports before declaring Phase 5 finished.

## Rollback

The installer checks audited Git blob hashes (accepts CRLF checkout conversion), exact patch anchors, and PHP syntax before writing. It stores originals and SHA-256 checksums in its own `backup` folder. Rollback refuses to overwrite subsequent edits. Move the installer and backup outside the public web root after verification, do not commit them. Commit the two patched sources, this document and the test source files only; never commit results/screenshots or node_modules.
