# IDEARE JavaScript audit — Phase 1

Source: [ferhan02/IDEARE-CREATION](https://github.com/ferhan02/IDEARE-CREATION), `main`, Git tree `bbfffb9aee92a547dfbc58b62be61b0672bdad37`, reviewed 2026-12-01.

## Scope and application

This is a static source audit of the repository's JavaScript inventory, PHP script-loading entry points, dynamic imports, shared globals, and overlapping controllers. It is not a live XAMPP or browser test. Repository contents were inspected through GitHub; a full local clone was unavailable. Local uncommitted changes, externally served scripts and runtime-generated references outside the inspected sources cannot be ruled out.

Extract the ZIP at the repository root. Only the three responsive controllers are changed at runtime. This report is new. No database, PHP, CSS, data, or asset changes. No files are automatically deleted. Do not delete the candidate files until the smoke tests and local reference check are complete.

## Applied cleanup

The active `responsive/portfolio-init.js` implements its own grid, drag, arrow and keyboard navigation. Its `mountPortfolioWhenReady(_legacyMount)` function does not use `_legacyMount`. Previously, the desktop, tablet and phone controllers imported older portfolio modules solely to provide that unused callback. All three now call `mountPortfolioWhenReady()` directly, preserving the current initializer, returned cleanup callback, and other device behavior.

| Modified file | Change |
|---|---|
| `assets/js/responsive/desktop.js` | Remove unused `mountPortfolioDesktop` import and ignored callback. |
| `assets/js/responsive/tablet.js` | Remove unused `mountPortfolioTablet` import and ignored callback. |
| `assets/js/responsive/phone.js` | Remove unused `mountPortfolioPhone` import and ignored callback. |

This also disconnects the old portfolio gesture module from the active device import graph. The old modules export functions; no startup behavior is needed from them. The initializer itself is unchanged. Original controller bytes were checked against their Git blob hashes before modification, and all three edited files passed Node.js ES-module syntax checks. Browser behavior has not been tested.

## Active root scripts (24)

| File | Loading path / purpose |
|---|---|
| `booking.js` | Appointment page via `$pageScripts`. |
| `concept-orbit.js` | Homepage footer and inspiration page; current concept carousel. |
| `design-studio-compact.js` | Designer-only deferred header script; repositions actual stage buttons. |
| `design-studio-popups.js` | Deferred header script for both studios; popup top-layer handling. |
| `designer-item-previews.js` | ES-module import of designer.js; cabinet item previews. |
| `designer.js` | Cabinet designer entry module; Three.js, OrbitControls, previews and finishes. |
| `home-configurator-3d.js` | Native builder renderer module, imported by home-configurator.js. |
| `home-configurator-catalogue.js` | Native builder catalogue module; imports units. |
| `home-configurator-collision.js` | Native builder geometry, collision and placement rules. |
| `home-configurator-planner5d.js` | Separate Planner 5D editor PHP route; not a patch to native builder. |
| `home-configurator-units.js` | Shared measurement formatting/conversion for builder and catalogue. |
| `home-configurator.js` | Native builder entry, loaded through build.php. |
| `home-project-journey.js` | Homepage footer; separate project journey section. |
| `homepage-editorial-fix.js` | Homepage-only deferred script; dynamic heading animation and section removal. |
| `homepage.js` | Homepage entry; motion, service cards, typewriter. |
| `ideare-alerts.js` | Lazy-loaded by designer.js after SweetAlert2; global IdeaREAlert. |
| `ideare-jubin-backsplash.js` | Designer module data import; default export of finishes. |
| `material-catalogue.js` | HPL and stone catalogue pages. |
| `orbit-browser-fix.js` | Homepage footer; drag suppression and Firefox-specific behavior. |
| `portfolio-exhibition.js` | Homepage footer; extends project modal via events. |
| `portfolio-showcase.js` | Homepage footer; project API, modal, viewer and portfolio events. |
| `services.js` | Services page via `$pageScripts`. |
| `site.js` | Shared customer footer; navigation and site controls. |
| `theme-icons.js` | Shared customer footer; theme and icon API (`IDEARE_UI`). |

Keep all of these in Phase 1. Note that `designer-item-previews.js`, `ideare-alerts.js` and `ideare-jubin-backsplash.js` are dependencies even though they are not independently linked in PHP. Planner 5D is an independent route; do not merge it into the native Three.js builder without a separate decision.

## Legacy root candidates (5)

These have no active loading path found in the inspected source. Candidate does not mean verified safe to delete in every local environment.

| File | Evidence / replacement |
|---|---|
| `main.js` | Old mobile-nav toggle uses `is-open`; shared footer loads `site.js`, which uses `open` and additional closing behavior. |
| `home-services-story.js` | Standalone five-stage pinned story; current homepage loads homepage.js plus responsive/story.js, not this standalone controller. |
| `one-team-heading.js` | Older standalone service heading effect; homepage-editorial-fix.js handles the dynamic service heading, with other typography in homepage.js. |
| `concept-showroom.js` | Older concept showroom entry; the homepage and inspiration page currently use concept-orbit.js. |
| `inspiration-showroom.js` | Older published-design showroom; no active entry located. Contains a dynamic import of its own responsive inspiration modules. |

## Responsive scripts (16)

`responsive/shared.js` dynamically imports `desktop.js`, `tablet.js` or `phone.js` by viewport. A simple search for literal script tags alone will misclassify these.

| File | Status after Phase 1 |
|---|---|
| `shared.js` | Active device loader. |
| `desktop.js` | Active device controller; edited. |
| `tablet.js` | Active device controller; edited. |
| `phone.js` | Active device controller; edited. |
| `story.js` | Active import of desktop/tablet; legacy server-rendered service fallback. |
| `portfolio-init.js` | Active portfolio grid controller on all devices. |
| `portfolio-desktop.js` | Legacy candidate; formerly imported through ignored callback. |
| `portfolio-phone.js` | Legacy candidate; formerly imported through ignored callback. |
| `portfolio-tablet.js` | Legacy candidate; formerly imported through ignored callback. |
| `portfolio-gestures.js` | Legacy dependency of desktop/slider; now disconnected from active device graph. |
| `portfolio-slider.js` | Legacy candidate; exports slider but no active caller found. |
| `portfolio.js` | Legacy candidate; exports older portfolio controller without an active caller found. |
| `inspiration-desktop.js` | Dependency of inactive inspiration-showroom.js via dynamic import. |
| `inspiration-phone.js` | Same; imports inspiration-swipe.js. |
| `inspiration-tablet.js` | Same; imports inspiration-swipe.js. |
| `inspiration-swipe.js` | Transitive dependency of the old inspiration device controllers. |

Total inventory: 45 JavaScript files (29 root and 16 responsive). 30 files have active loading paths after this cleanup, and 15 are legacy/removal candidates (5 root + 10 responsive). A file may still contain inactive branches even if its module loads.

## Dependency overview

```text
customer header -> design-studio-popups / design-studio-compact / homepage-editorial-fix (page gated)
customer footer -> theme-icons + site + pageScripts + responsive/shared
homepage -> homepage.js + concept-orbit + orbit-browser-fix + home-project-journey
         -> portfolio-showcase (API/modal) -> portfolio events -> portfolio-exhibition
responsive/shared -> desktop | tablet | phone -> portfolio-init
                              desktop / tablet -> story (legacy markup fallback)
older portfolio chain (disconnected) -> portfolio-desktop -> portfolio-gestures
                                   -> portfolio-phone / portfolio-tablet -> portfolio-desktop
older portfolio-slider -> portfolio-gestures
inspiration page -> concept-orbit
older inspiration-showroom -> inspiration-{desktop,tablet,phone} -> swipe (phone/tablet)
designer.js -> Three.js + OrbitControls + designer-item-previews + ideare-jubin-backsplash
           -> lazy SweetAlert2 -> ideare-alerts
home-configurator.js -> 3d + collision + catalogue + units
                     catalogue -> units; 3d -> Three.js
Planner 5D editor -> home-configurator-planner5d.js
```

## Duplicate and overlapping functionality to address in Phase 2

| Priority | Finding | Recommended action |
|---|---|---|
| High | Homepage `index.php` contains a five-stage service story. `homepage.js` replaces it with eight cards. `responsive/story.js` and device branches still expect old DOM. | Establish eight-card markup as canonical (including no-JS behavior), then remove stale responsive branches and old CSS together. Do not remove fallback in Phase 1. |
| High | Homepage typewriter logic lives in `homepage.js` and `homepage-editorial-fix.js`; `one-team-heading.js` contains another implementation. | One shared heading initializer with reduced-motion and dynamically inserted content support. Avoid losing editorial section-removal behavior. |
| High | Portfolio has several generations of controllers. Current active owner is `portfolio-init.js`, with separate `portfolio-showcase.js` and `portfolio-exhibition.js`. | Keep modal, API and gallery interaction responsibilities distinct. Delete obsolete controller group only after reference and browser checks. |
| Medium | `concept-orbit.js` and `orbit-browser-fix.js` both handle pointer and drag behavior. | Integrate browser compatibility into the active carousel, preserving Firefox and touch interactions. Do not combine older alternative showroom engines into the orbit. |
| Medium | `site.js`, `main.js`, and phone/tablet controllers contain nav close/toggle code; phone/tablet outside-pointer handlers are similar. | Keep current event semantics; establish one nav owner with viewport-aware behavior. |
| Medium | Popup and compact scripts are narrowly scoped studio patches. | Integrate intentionally in studio modules, keeping common popup behavior for both configurators. |
| Medium | `portfolio-init.js` mounts the grid once and returned cleanup only removes the pending ready listener. Existing global listeners are not torn down by that callback. | Review lifecycle when changing responsive architecture; avoid duplicating listeners. |
| Low | Footer contains inline homepage wheel navigation and header-size measurement in addition to external JS. | Move later with explicit initialization/load-order and scroll regression tests. |

Do not combine everything into one script. Keep native builder geometry, renderer, catalogue and units modular; split the large designer.js by responsibility in a later phase. Theme icons and the alert wrapper have different dependencies and loading lifetimes. Preserve script URL-relative asset resolution and versioned imports when reorganizing.

## Verification and deletion gate

1. Extract this ZIP and refresh with Ctrl+F5. Keep a Git rollback point.
2. In browser DevTools, check Console and Network on homepage at desktop, tablet and phone widths, including resize across 768 and 1200 px. Test gallery arrows, dragging, keyboard, modal and image viewer, navigation, services cards, and theme toggle. Confirm the old responsive portfolio desktop/phone/tablet modules are no longer fetched and portfolio-init.js is still fetched.
3. Test inspiration orbit in Firefox and Chrome, booking, both material catalogues, the cabinet designer (including backsplash, previews and alerts), native home builder (including units and collision), and the separate Planner 5D route if used.
4. Before deleting candidates, use a whole-project search (including PHP, HTML, JS and configuration) for each filename and associated exported function. Account for dynamic imports: retain the whole old inspiration dependency chain if you still use its parent; delete the old portfolio dependency chain together only after confirming no local callers remain. A ZIP overlay cannot delete existing files.
5. Commit Phase 1 independently. Phase 2 should consolidate overlapping active code, not remove functioning feature modules simply to reduce file count.
