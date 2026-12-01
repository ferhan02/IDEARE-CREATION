IDEARE - Phase 6.1: Aggressive CSS selector cleanup
Repository: https://github.com/ferhan02/IDEARE-CREATION
Audited main tree: d1fdf7caba46e3031b4625c5ceb03741a6f6c487
Phase 6 baseline: 72 PASS, 0 REVIEW, 0 FAIL, 0 BLOCKED; no recorded errors/warnings.

HOW TO APPLY
1. Extract this ZIP directly into C:\xampp\htdocs\IDEARE CREATION.
2. Open IDEARE-CSS-Prune. Run CHECK-CSS-PRUNE.bat (read-only for website files).
3. Review audit.txt for each exact selector branch, line, reason, and byte saving.
   Optional: add names to keep-selectors.txt and run CHECK again.
4. Stop Apache in XAMPP. Run APPLY-CSS-PRUNE.bat and select Y.
   The installer recalculates and checks the exact audited plan before writing.
   It saves original CSS and audit.json to a checksum-verified backup under
   your Windows user folder: IDEARE-CSS-Backups (outside the website).
5. Start Apache and hard-refresh. Run the same unchanged compatibility suite:
   cd /d "C:\xampp\htdocs\IDEARE CREATION\tests\compatibility"
   RUN-BROWSER-TESTS.bat
6. In addition to 72/72, manually check both themes, mobile menu, portfolio
   modal and galleries, inspiration orbit/detail, catalogues, cabinet stages
   and all popup/selection controls, home builder wall tools, materials, save
   dialogs and error/empty states. Smoke tests do not exercise every selector.
7. If anything looks wrong, stop Apache and run ROLLBACK-CSS-PRUNE.bat.
   After restart, adjust keep-selectors.txt and re-audit if desired.
8. After acceptance, remove IDEARE-CSS-Prune from the project before committing.
   The external backup is retained. Commit only changed CSS files.

WHAT IS REMOVED
- Top-level selector branches with a mandatory compound class/ID absent from
  all scanned runtime PHP, JS, HTML, JSON, SQL and related sources.
- Explicit legacy five-stage homepage service class selectors, when the
  eight-card homepage is detected and none of those retired classes appears
  to be created by local markup or scripts. This rule is based on comparing
  the old and new repository index.php. Other obsolete classes can still be
  found by the general scan.
- Each branch of comma-separated lists is examined separately. Rules with
  surviving branches keep their declarations and original cascade order.

WHAT IS PROTECTED
- Common state names, known third-party/widget prefixes, simple class/ID
  names, partial identifiers found in source, manual keep patterns.
- Nested CSS, pseudo-function arguments, attributes, vendor-mixed selector
  lists, keyframes, imports, comments, media rules and custom properties.
- No CSS files are deleted; links, PHP, JS, test runner, DB and assets are not
  changed. No package installation or network connection needed.
- All 49 repository CSS files are in scope. A small tree or missing Phase 6
  paths blocks execution. Parse failures are recorded and affected rules/files
  are skipped. The exact local number of removals is unknown until CHECK runs.
- Backups and test fixtures, dependency folders and generated reports are
  excluded from the source scan. Legacy JavaScript is included, so CSS that
  is still mentioned there may remain. Source text/comments can also retain
  old names. This is intentionally more cautious about dynamically generated
  classes than a blind browser coverage purge.

LIMITS
Static source evidence is not proof of non-use. Runtime-generated classes
from data, remote widgets or states not represented by source fragments can
be missed. The user-requested aggressive cleanup is reversible, not risk-free.
This package does not claim the website still passes after pruning. Its
algorithm and apply/rollback were tested on a simulated 49-file project.
GitHub source inventory and relevant code were inspected, but a full local
clone and live XAMPP testing were not available in the build environment.

Rollback will not overwrite unrelated manual edits to pruned CSS files.
If this occurs, use the original files in the backup directory, after reviewing
and preserving your own changes. Do not delete the backup until accepted.

DEPENDENCIES
Bundled Node libraries are used only by this local installer: PostCSS and
postcss-selector-parser, plus their transitive dependencies. Original licenses
are included under vendor/node_modules. No installation required.

Commit message: Prune unused CSS
