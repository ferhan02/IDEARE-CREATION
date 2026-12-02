# Cabinet Designer route rename

The user clarified that the four-stage editor, not a new landing page, should have an unambiguous path. Phase 2 landing-page changes were reverted. The previous Phase 1 audit is retained as historical documentation.

- Homepage: `index.php`, including the original inspirations and Home/Cabinet selector.
- Cabinet editor: `cabinet-designer/cabinet-designer.php` (all four stages in one PHP page).
- Old `designer.php` and `designer/index.php`: HTTP 302 redirects preserving the complete query string.
- Older catalogue and retired save endpoints live under `cabinet-designer/api/`; old paths include the same implementation for compatibility.
- Home Configurator: `home-configurator/build.php`, unchanged.
- Active API: `api/designer3d/`, unchanged. Storage keys, database schema, editor JS and CSS restored to the pre-landing baseline. The editor's internal `data-ideare-page=designer` identifier stays unchanged for shared styling and scripts.

## Local verification

1. Run `tests/compatibility/RUN-CABINET-PHASE1.bat` (now checks the renamed editor and both legacy redirects).
2. Run `tests/compatibility/RUN-BROWSER-TESTS.bat` (canonical editor route updated).
3. Verify both themes, all four stages, same-origin local draft restore and a private saved-design link on a disposable local design. Check homepage inspirations, the combined selector and Home Configurator. Do not expose private access tokens.

No SQL migration. The earlier suspected published template `design_id` issue is pre-existing and is not changed by this route-only rename.
