IDEARE CREATION | PHASE 4: CONFIGURATOR MODULARIZATION
Repository: https://github.com/ferhan02/IDEARE-CREATION
Audited tree: d1ce334250ae3368af6e013c07b35700a7d4925b

INSTALLATION (Windows/XAMPP, PHP 8.1+)
1. Extract the ZIP into your IDEARE website root. The IDEARE-Phase4-Installer
   directory must be beside index.php, assets, designer and home-configurator.
2. Run CHECK-PHASE4.bat. It checks the exact two entry-point versions, builds
   proposed modules in memory and verifies relative imports. If Node is installed
   it also checks JS syntax. No website files are changed by CHECK.
3. Stop Apache in XAMPP, then run APPLY-PHASE4.bat and type YES.
4. Restart Apache and press Ctrl+F5. Test BOTH design studios before committing.
5. Keep the installer and its backup until satisfied. Do not commit the installer
   directory (including backup). Move it outside the project after testing.
   Commit the two changed entry points, ten new JS modules and docs report.

ROLLBACK
Stop Apache. Run ROLLBACK-PHASE4.bat. It checks installed file hashes and restores
both original entry points and removes only the files created by Phase 4. If you
edited files after installing, it refuses rollback to avoid destroying your work.
Restart Apache and hard refresh. Originals are saved in installer/backup/original.

WHAT CHANGES
Cabinet designer (assets/js/cabinet-designer/):
  designer.js                         existing entry point, reduced
  designer-utils.js                   generic utility functions
  designer-room-catalogue.js          room families, wardrobe/TV/etc metadata
  designer-product-catalogue.js       appliance and furniture profiles
  designer-geometry.js                overlap, wall outline, snap calculations
  designer-space-geometry.js          polygon validation and room edge editing
  designer-space-finishes.js          floor/wall catalogue factory
  designer-backsplash.js              palette, swatches and texture cache
Home configurator (assets/js/home-configurator/):
  home-configurator.js                existing entry point, reduced
  home-plan-geometry.js               snapping, roof links, lot transforms
  home-estimate.js                    built-up area and project estimate
  home-plan-validation.js             saved plan validation
  Existing 3D, catalogue, collision and units modules remain unchanged.
Documentation: docs/javascript-phase4.md (generated with actual byte counts).

SCOPE AND LIMITATIONS
This is an incremental modularization, not a full rewrite of the configurators.
The cabinet engine has many shared state variables and ordered override layers;
rendering, boot, event wiring, state, and persistence orchestration are left in
place. No SQL, PHP loader, styling, or storage schema changes are needed. New
modules stay beside their original entry point to preserve relative asset paths.
New imports are content-versioned; the existing entry-point cache strategy is kept.
The exact repository source was inspected through GitHub. The installer refuses
unexpected source versions rather than guessing at extraction locations. LF and
Windows CRLF checkouts are accepted if the original Git blob matches after LF
normalization. The installer itself is tested on simulated source files; full
production JavaScript/browser testing must happen on your local checkout.
If Node is unavailable the preflight cannot perform JavaScript parser checks.

PHASE 4 REGRESSION CHECKLIST
Cabinet: open new and saved designs; change room shape/dimensions; drag, rotate,
resize and undo; choose wardrobe/appliance, floor/wall, backsplash; preview doors;
verify save/load and PDF; verify texture requests in browser developer tools.
Home: create land; draw grid-snapped walls and rooms; verify collision rules,
roof links, house/lot rotate/move, units, budget estimate, save/refresh, My Library.
Both: verify dark/light mode, viewport resize and no module 404 or console errors.

Commit: Modularize configurators
