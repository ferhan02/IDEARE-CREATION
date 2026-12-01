# JavaScript Phase 4: configurator modularization

Audited Git tree: `d1ce334250ae3368af6e013c07b35700a7d4925b`.

- `assets/js/cabinet-designer/designer.js`: 443321 bytes before; 407426 bytes after.
- `assets/js/home-configurator/home-configurator.js`: 43798 bytes before; 40564 bytes after.

## Extracted modules

- `assets/js/cabinet-designer/designer-utils.js` (696 bytes).
- `assets/js/cabinet-designer/designer-room-catalogue.js` (16702 bytes).
- `assets/js/cabinet-designer/designer-product-catalogue.js` (6117 bytes).
- `assets/js/cabinet-designer/designer-geometry.js` (2183 bytes).
- `assets/js/cabinet-designer/designer-space-geometry.js` (2147 bytes).
- `assets/js/cabinet-designer/designer-space-finishes.js` (5247 bytes).
- `assets/js/cabinet-designer/designer-backsplash.js` (5391 bytes).
- `assets/js/home-configurator/home-plan-geometry.js` (2679 bytes).
- `assets/js/home-configurator/home-estimate.js` (1253 bytes).
- `assets/js/home-configurator/home-plan-validation.js` (654 bytes).

The entry points, PHP paths, existing Three.js imports, module import maps, storage schemas, units and API contracts remain unchanged. New modules are siblings so relative texture URLs retain their meaning. New imports use content hashes. Shared editor state, startup sequence, event handlers, rendering wrappers and asynchronous persistence remain in the existing entry points. Further architectural splitting should follow browser regression testing.
