IDEARE — Room-specific cabinet catalogues r1
Repository baseline: ferhan02/IDEARE-CREATION
Reviewed designer.js Git blob: 2c3a5c3cc51fe734b444c338db0dbe8408f21a2f
Reviewed designer.css Git blob: 6c3117df446b949a286c36d59324807c4a98bc85

INSTALL
1. Export ideare_db in phpMyAdmin as a backup. Start Apache and MySQL.
2. Extract this ZIP into the ACTUAL website root (the folder containing assets,
   designer, config and api). Do not extract into a backup or nested folder.
3. Run UPDATE-ROOM-CATALOGUES.bat. It uses C:\xampp\php\php.exe when available,
   otherwise php on PATH. Read the displayed root and the final SUCCESS line.
4. Refresh the live designer using Ctrl+Shift+R. In Define space select a room,
   then open Make it yours. In Bedrooms & Walk-in Closets open Wardrobes.
5. If there is a failure, retain ROOM-CATALOGUE-UPDATE-LOG.txt and the installer.

WHAT IT DOES
Updates the existing consolidated assets/js/designer.js, assets/css/designer.css
and designer/index.php in place. It checks exact source anchors rather than
requiring identical whole-file hashes. Files are backed up to an adjacent
IDEARE-designer-backups directory. The existing placement extension is preserved
if installed; this package does not reinstall it.

Adds 46 active cabinet templates to the existing cabinet_templates table,
using the existing base, wall and tall cabinet categories so the existing
save API and mounting-height rules recognize their IDs. The installer connects
through the site's config/db.php. It uses a transaction and only adds missing
slugs; no new tables, existing data deletions or schema changes. SQL seed file
is included for fresh imports or manual deployment to the same schema. Do not
run it separately when the installer succeeds. Keep the seed file in your
repository or re-export the database for future fresh installs.

FEATURES
10 room types, room-specific menus, 18 wardrobe concepts in five installation
categories, 6 visual quick filters, combinable facets and descriptive tags.
Fridge surround and matching storage cards use the same theme and thumbnail
presentation. New visual cards are local SVG concept illustrations, not photos.
Wardrobe 3D models include conceptual hanging rails, drawers, shelving, lofts,
sliding/bifold door motion, fabric/rack, bridge, vanity and desk units. Existing
corner geometry is reused for L-shaped wardrobes. TV and bathroom concepts
reuse existing geometry where applicable; mirrors are indicative metallic
surfaces rather than true reflected environments. Detailed hardware, material
and manufacturing clearance verification is still required. No new sales or
inventory system is introduced.

TESTS AND LIMITATIONS
All 11 exact JavaScript source anchors checked on GitHub. Extension JS and
installer PHP syntax checked. Metadata, 6 quick-filter targets, combined filters,
46 thumbnail functions, LF/CRLF patch fixtures and mismatch/idempotence source
checks passed. Full combined module, live MySQL, browser/WebGL interaction and
XAMPP integration are NOT verified in this environment. Actual production
photos and fully engineered geometry for every special cabinet are not included.

After successful install and verification, remove the BAT, PHP updater, patch
JSON, README and log from the public root. Retain SQL separately for future
imports. Existing installed files and newly added database rows must remain.

Commit: Add room-specific cabinet catalogues
