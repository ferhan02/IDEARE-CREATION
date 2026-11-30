IDEARE Phase 2 | Functionality and stability
Source reviewed: main 9fee8618b4a8cdc3d30d23e5f3d2580a8d291175

1. Extract these files into the existing IDEARE CREATION root (next to index.php).
2. Double-click Apply_Phase_2.bat. PHP CLI from XAMPP applies the targeted edits.
3. Check for the success message; it gives the backup path in your Windows TEMP folder.
4. Delete Apply_Phase_2.bat, Phase_2_Update.php and this instruction file after success.
5. Ctrl+F5 in the home configurator and stone catalogue.

The installer modifies five existing source files. It refuses missing patterns before writing, lints PHP changes, and backs up originals outside the website. No database writes, downloads, or changes to the Phase 1 security files.

Room catalogues: the existing room-catalogue-seed.sql on main has 46 additive template entries. If you have not already imported this file, select ideare_db in phpMyAdmin and import it. Keep it for future clean installs, or consolidate it into a clean release seed separately. Do not reimport the full database dump into your live database. The installer does not seed rooms automatically.

Casero: the repository contains no actual Casero product rows or matching supplier image collection. The patch fixes quartz identifiers, names, availability flags, thickness, series and image mappings; it also fixes sintered image and slab size mappings and empty catalogue messaging. It cannot populate genuine products without the original supplier export and images. No invented products are included.

Home: physical roof and wall/fence envelopes are constrained to setbacks for new placements and changed geometry. Existing plans remain editable; invalid legacy geometry is not silently removed. Starter presets account for wall thickness. Corrupt/unsupported drafts pause autosave and can be exported from My Library. Save explicitly replaces the failed draft after confirmation. Browser storage remains device-local. This is not a full collision-engine rewrite or engineering certification.

Testing: 12 isolated geometry assertions on the repository module with the new validator passed. Installer PHP syntax checked. Live application, database, recovery UI and WebGL interactions not tested in this environment. Review all five source changes in GitHub Desktop after running. Do not commit the temporary installer files.
