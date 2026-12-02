# Cabinet Designer separation — Phase 2

Base: `main`, commit `a03d1bd1d9c7f7fa21e817d3ae7d8e93c44893fb` (Audit designer dependencies). Phase 1 HTTP baseline passed on the user's XAMPP. Full browser/manual baseline not independently confirmed.

## What changed

- New root page `cabinet-designer.php`: dedicated introduction, four stages, two editor entry actions, shared concept carousel, and materials link. It uses the existing cabinetry service image, concept assets and API; no copies of the images or renderer.
- Explicit `cabinet-landing` route classification; shared theme/header/footer and device styles, without loading the editor-only studio or homepage-only wheel code on the landing. New CSS and draft status script are scoped to the landing.
- Reuses `concept-orbit.js` on the explicit landing mount. Home mode, old links, gallery interactions and original homepage are retained. New concept detail links carry `from=cabinet` so returning to all styles goes to the correct landing. Missing/invalid styles preserve gallery context. Cache version updated at all three call sites.
- Editor adds one-shot `intent=new` and `intent=resume` entry modes. `resume` restores the browser draft without a second confirmation; `new` confirms if a draft exists. Cancel restores the draft. Confirm opens a blank scene; the previous draft remains in local storage until a new edit or stage change replaces it. No automatic clearing. Intent is removed after successful startup so refreshing restores through the usual prompt. Private saved links take precedence; old direct-entry behavior is retained. Browser drafts remain single-slot, not a multi-project manager. If users need to keep an old design, save a private link first. Local draft restoration is on the same scheme/host/port.
- No changes to SQL, APIs, legacy `designer.php` redirect, home editor, existing homepage sections or navigation. The original page remains a fallback until Phase 3. Published template `design_id` loading is the existing unresolved Phase 4 item; do not assume it works. The new landing uses the currently visible concept gallery rather than duplicating the older database fallback cards.

## Installation

Extract the distribution into a temporary directory outside the repository, run `INSTALL-PHASE2.bat`, and accept or enter the XAMPP project root. Node.js 20+ is required. The installer verifies Git blob SHA-1 for all five source files (also supports normal CRLF checkout), validates unique patch anchors, checks that all new target files are absent, and backs up originals in its own `backup-*` directory before writing. It stops before changing anything if the expected source differs. Keep the backup until tests pass. Do not force a mismatched installation. Optional preflight: `node install.mjs "C:\xampp\htdocs\IDEARE CREATION" --dry-run`.

## Acceptance gate on XAMPP

1. Start Apache and MySQL; open `http://localhost/IDEARE%20CREATION/cabinet-designer.php` (adapt root as needed). The new route is deliberately a preview/direct link in Phase 2; changing homepage navigation is Phase 3.
2. Run `tests/compatibility/RUN-CABINET-PHASE2.bat`: HTTP route, legacy query redirect and gallery fallback; Chrome/Firefox desktop and phone landing/theme/gallery/back; isolated editor continue/new/cancel/reload checks. It uses existing Playwright dependencies. No database saves/submissions or PDF uploads. Fresh contexts prevent changing your real browser drafts.
3. Run the unchanged `RUN-CABINET-PHASE1.bat` and `RUN-BROWSER-TESTS.bat`. Check both configurators and homepage portfolio scrolling.
4. Manually inspect both themes, logo, desktop/tablet/phone sizing, carousel drag/wheel/keyboard, inspiration detail filters, back links, materials link and editor all four stages. Test real private link restoration on a disposable local saved design; do not include tokens in reports. Do not test against production.
5. Confirm that visiting the homepage still shows its original gallery and two designer cards. Only after these checks pass commit and proceed to Phase 3.

Commit: `Add cabinet landing page`
