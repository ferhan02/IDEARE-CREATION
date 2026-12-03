# Parking reference vehicles

Copy your two GLB files into this directory, with these exact names:

- `2020_audi_rs6_avant.glb`
- `nissan_gt-r_r35_gt_v2.glb`

Use self-contained static glTF 2.0 GLB files with Y up. A model with its longest horizontal axis along X is automatically turned to align with Z. The loader recentres the model, places its lowest point on the parking surface and uniformly scales it to fit the fixed reference envelope. The 0-degree direction is the model's normalized orientation; if the model faces backwards it may be turned 180 degrees in the editor. The approximate envelopes are 1.95 × 5.00 × 1.46 m (Audi) and 1.90 × 4.71 × 1.37 m (Nissan). These are planning references, not certified manufacturer dimensions, and exclude door-opening clearance. The GLBs' original materials are preserved. Ensure you have rights to distribute them before committing to GitHub or publishing.

In Home Configurator > Build > Vehicles, choose a vehicle and click on the ground or parking surface. Select (hand tool), then click a vehicle and choose Rotate vehicle (circular arrow). Move the angle slider through 360 degrees; angles are gently attracted to 0, 90, 180 and 270 degrees. Disable snapping for exact custom angles. Apply rotation commits it to undo/history and browser storage. Drag selected vehicles to move them, duplicate via the existing object menu, and delete via the Sledgehammer. Rotated footprints are collision-tested; cars may overlap floor finishes and car porches but not walls, pools, other vehicles or raised foundations. Vehicles are ground-floor-only, fixed-size and excluded from the construction estimate.

The installer does not contain the models themselves. A simple vehicle proxy is displayed while loading or if the file cannot load; an error label and console diagnostic identify failed assets. Reload after adding/fixing a model. The loader uses the existing Three.js 0.160.1 CDN and optionally DRACO/Meshopt support; unusual GLBs (e.g. KTX2 textures, animated rigs or non-Y-up exports) may need conversion. Actual model appearance, orientation and rendering performance must be checked using your files.
