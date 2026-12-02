# Cabinet Designer separation

Planning only; no executable website changes.
Repository: https://github.com/ferhan02/IDEARE-CREATION

Proposed landing route: designer.php (verify existing behavior before changing); retain designer/index.php as the existing four-stage workspace. Keep Home Configurator unchanged and a homepage link to the cabinet landing page.

| Phase | Work | Acceptance gate | Suggested commit |
|---|---|---|---|
| 1 | Audit routes, includes, assets, database/API, storage and tests | Baseline documented; existing routes work | Audit designer dependencies |
| 2 | Dedicated landing page, inspiration cards, start/continue links | New route works without removing old entry points | Add cabinet landing page |
| 3 | Switch navigation, homepage sections and scroll snapping | All navigation and deep links work | Separate cabinet navigation |
| 4 | Verify four stages, saved drafts, last stage, templates, materials, collisions and enquiries | Old and new drafts restore; submissions work; home designer unaffected | Verify designer functionality |
| 5 | Theme, responsive layout, animations and asset isolation | Visual checks on devices and both themes; compare loading | Optimize cabinet experience |
| 6 | Browser regression, XAMPP, cleanup and documentation | Tests pass; no obsolete references; rollback available | Finalize designer migration |

Commit and test each phase before starting the next. Preserve existing storage keys, API contracts, design IDs and query parameters. Avoid database migrations unless a concrete need is identified. Do not remove shared assets before confirming consumers. Keep a Git rollback point per phase.

Verified: root contains designer.php and designer/; index.php links inspiration templates to designer/index.php with optional design_id; designer/index.php contains the four stages and uses shared header and cabinet CSS. Not verified: designer.php contents (connection timed out), complete dependency graph, browser behavior. No code changed or tests run.
