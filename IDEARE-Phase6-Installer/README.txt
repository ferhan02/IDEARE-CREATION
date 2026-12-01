IDEARE | Phase 6 - CSS cleanup and reorganization
=================================================
Repository: https://github.com/ferhan02/IDEARE-CREATION
Audit commit: d8368365e337c1d7ff95992ffbd0907947e7a0f2
Baseline: Phase 5.2, 72 PASS, 0 FAIL, 0 REVIEW, 0 BLOCKED.

INSTALL (Windows/XAMPP)
1. Extract the entire ZIP into C:\xampp\htdocs\IDEARE CREATION.
   The installer folder must sit beside index.php, not inside assets.
2. Run CHECK-PHASE6.bat. Expect CHECK PASSED, exit code 0.
   The check reads local sources, checks for missing files/conflicts and
   lints changed PHP in memory. It does not modify project sources.
3. Stop Apache in XAMPP. Run APPLY-PHASE6.bat and select Y.
4. Start Apache (and MySQL) again. Hard-refresh your website (Ctrl+F5).
5. Run the existing tests\compatibility\RUN-BROWSER-TESTS.bat.
   Press Enter for the local URL. The suite is NOT modified.
6. Verify 72/72 passes and manually inspect the homepage, portfolio,
   inspiration, theme, cabinet and home configurators, and any other pages
   not covered by the suite (including staff/legacy pages if present).
7. Review git status and the generated docs/css-phase6.md. The old root CSS
   paths should be deleted, new feature paths added, and referencing files
   updated. Move the installer folder outside the webroot or delete it after
   verification (keep a copy of the ZIP for rollback). Do not commit it.
   Commit message: Reorganize CSS

WHAT CHANGES
- All 41 audited root-level CSS files are assigned feature folders.
- The ten existing responsive CSS paths stay exactly where they are. Their
  media conditions and JS controller paths remain unchanged.
- The three consecutive homepage pageStyles entries are combined into one
  stylesheet only when the other two files are not referenced elsewhere and
  no special @import/@charset/@namespace is present. Otherwise the three
  are moved separately. Original declaration order remains unchanged.
- Literal css/filename.css and escaped PHP regex references are rewritten.
  CSS url() and quoted @import targets are rebased where necessary.
- Original selector declarations and theme rules are retained. No automatic
  dead-selector removal, arbitrary deduplication, or minification. Staff and
  legacy sheets are moved, not deleted. No database changes. No test changes.
- Installer scans textual source under the project, excluding dependency,
  upload, private, backup, test-results and installer folders, and historical
  docs. Unexpected local paths/ambiguous bare filename references stop the
  migration rather than guessing. Unknown extra CSS files remain in place.

ROLLBACK
Stop Apache, extract the original installer back into the same website root
if you removed it, then run ROLLBACK-PHASE6.bat and select Y.
The backup is outside htdocs, in %LOCALAPPDATA%\IDEARE\phase6\<site-id>.
It contains an integrity-checked manifest and byte-for-byte original files.
Rollback refuses to overwrite files edited after Phase 6. Keep any later
changes separately before attempting recovery. Restart Apache afterward.
If preflight fails, do NOT force apply; send the exact STOP message.

VALIDATION SCOPE
GitHub tree and key stylesheet references audited; source-level migration
and rollback tested in a synthetic fixture with the actual Phase 5.2 test
runner. The full local website and Windows batch execution were not run in
this environment. Your 72/72 result is the pre-migration baseline, not a
post-migration result. GitHub was still on the older audited commit, so the
installer works on local files and does not overwrite them with repo copies.
