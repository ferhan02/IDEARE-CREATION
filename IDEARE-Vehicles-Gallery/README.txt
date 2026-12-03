IDEARE — Vehicles and inspiration gallery navigation
Repository baseline: 8788797144ca291d8a47a79ca9611f0c06270a7a (Polish page themes)

INSTALLATION
1. Extract the ZIP outside the repository (e.g. Downloads).
2. Run INSTALL-VEHICLES-AND-GALLERY.bat. Node.js 20+ is required.
3. Enter your IDEARE website root, or accept the default XAMPP path.
   The installer checks all original file hashes and patch anchors first, then
   syntax-checks the resulting JavaScript and PHP (PHP lint if available).
   If anything fails, do not force the patch. No original files are written
   until preflight completes. Backups are kept outside the web root.
4. Copy your actual GLB models into the newly created directory:
   assets\models\vehicles\2020_audi_rs6_avant.glb
   assets\models\vehicles\nissan_gt-r_r35_gt_v2.glb
   Rename your files if their names differ. Do not put the models in the JS folder.
5. Start Apache/MySQL and refresh using Ctrl+F5.

LOCAL TEST CHECKLIST
- Open any concept page, click a room image and try both arrow buttons.
  Verify the image, title, room name and WhatsApp link change together.
  Try keyboard Left/Right and Escape. Try mobile/touch as well.
- Home Configurator > Build > Vehicles. Click each of the two vehicle cards,
  then click a valid location on the ground or a car porch to place it.
  Select the hand tool, click the car, and choose Rotate vehicle.
  Test 45, 90, 135, 180, 270 and 359 degrees; try disabling snapping.
  Apply, undo, redo and cancel. Confirm rotation previews do not save until Apply.
  Drag a car, duplicate it, and use the Sledgehammer to remove it.
  Try a blocked rotation near a wall/another car and a boundary. Try a pool,
  raised foundation and upper floor. The vehicles must not penetrate structures.
  Test browser reload/restore and a disposable local plan submission.
- Confirm both actual GLBs render correctly (scale, direction, textures).
  If a proxy remains, verify names and check the browser console/network tab.
  The model files were not supplied, so this part cannot be verified remotely.
- Run the existing browser compatibility tests before committing.

NOTES
Vehicles are fixed-size, approximate visual planning references, not a parking
compliance or clearance assessment. They are not included in construction cost.
The original GLB materials are retained; the pre-placement ghost is simplified.
The full 360-degree rotation control uses a slider and optional magnetic angles.
No SQL or cabinet editor changes. No GLBs are bundled. Ensure asset licensing
permits distribution before committing or deploying your models.

COMMIT MESSAGE: Add cars and gallery arrows
