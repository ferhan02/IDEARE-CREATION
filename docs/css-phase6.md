# CSS organization (Phase 6)

Repository audit baseline: `d8368365e337c1d7ff95992ffbd0907947e7a0f2`.
Migration uses local Phase 5.2 source files. Responsive styles remain in `assets/css/responsive/`.

## Layout

- `assets/css/core/` — site, ui-polish, theme-icons, global-ui, logo-theme, ideare-unified-theme.
- `assets/css/pages/` — about, booking, services, where-we-are, customer-projects.
- `assets/css/homepage/` — homepage, home-services-story, home-portfolio, home-motion, home-project-journey, homepage-compact, homepage-editorial-fix, homepage-viewport, home-gallery-navigation.
- `assets/css/inspiration/` — concept-orbit, concept-orbit-premium, concept-orbit-theme, concept-showroom, inspiration-refined, inspiration-showroom, orbit-browser-fix.
- `assets/css/portfolio/` — portfolio-exhibition, portfolio-pov, portfolio-showcase, portfolio-showcase-overrides, portfolio-theme.
- `assets/css/studio/` — design-studio-popups, design-studio-spacing.
- `assets/css/cabinet-designer/` — designer.
- `assets/css/home-configurator/` — home-configurator, home-configurator-header.
- `assets/css/materials/` — material-catalogue, material-library.
- `assets/css/staff/` — style, staff-alerts.

## Consolidation

The three homepage pageStyles sheets were concatenated into `assets/css/homepage/homepage.css` in original cascade order. The old two secondary files were removed.

No selector or theme changes, no database changes. Staff/legacy styles retained. CSS imports and relative URLs preserved. Do not reorder links: late overrides are intentional. Designer inline split marker retained.

## Migration map

| Old | New |
| --- | --- |
| `assets/css/site.css` | `assets/css/core/site.css` |
| `assets/css/ui-polish.css` | `assets/css/core/ui-polish.css` |
| `assets/css/theme-icons.css` | `assets/css/core/theme-icons.css` |
| `assets/css/global-ui.css` | `assets/css/core/global-ui.css` |
| `assets/css/logo-theme.css` | `assets/css/core/logo-theme.css` |
| `assets/css/ideare-unified-theme.css` | `assets/css/core/ideare-unified-theme.css` |
| `assets/css/about.css` | `assets/css/pages/about.css` |
| `assets/css/booking.css` | `assets/css/pages/booking.css` |
| `assets/css/services.css` | `assets/css/pages/services.css` |
| `assets/css/where-we-are.css` | `assets/css/pages/where-we-are.css` |
| `assets/css/customer-projects.css` | `assets/css/pages/customer-projects.css` |
| `assets/css/homepage.css` | `assets/css/homepage/homepage.css` |
| `assets/css/home-services-story.css` | `assets/css/homepage/homepage.css` |
| `assets/css/home-portfolio.css` | `assets/css/homepage/homepage.css` |
| `assets/css/home-motion.css` | `assets/css/homepage/home-motion.css` |
| `assets/css/home-project-journey.css` | `assets/css/homepage/home-project-journey.css` |
| `assets/css/homepage-compact.css` | `assets/css/homepage/homepage-compact.css` |
| `assets/css/homepage-editorial-fix.css` | `assets/css/homepage/homepage-editorial-fix.css` |
| `assets/css/homepage-viewport.css` | `assets/css/homepage/homepage-viewport.css` |
| `assets/css/home-gallery-navigation.css` | `assets/css/homepage/home-gallery-navigation.css` |
| `assets/css/concept-orbit.css` | `assets/css/inspiration/concept-orbit.css` |
| `assets/css/concept-orbit-premium.css` | `assets/css/inspiration/concept-orbit-premium.css` |
| `assets/css/concept-orbit-theme.css` | `assets/css/inspiration/concept-orbit-theme.css` |
| `assets/css/concept-showroom.css` | `assets/css/inspiration/concept-showroom.css` |
| `assets/css/inspiration-refined.css` | `assets/css/inspiration/inspiration-refined.css` |
| `assets/css/inspiration-showroom.css` | `assets/css/inspiration/inspiration-showroom.css` |
| `assets/css/orbit-browser-fix.css` | `assets/css/inspiration/orbit-browser-fix.css` |
| `assets/css/portfolio-exhibition.css` | `assets/css/portfolio/portfolio-exhibition.css` |
| `assets/css/portfolio-pov.css` | `assets/css/portfolio/portfolio-pov.css` |
| `assets/css/portfolio-showcase.css` | `assets/css/portfolio/portfolio-showcase.css` |
| `assets/css/portfolio-showcase-overrides.css` | `assets/css/portfolio/portfolio-showcase-overrides.css` |
| `assets/css/portfolio-theme.css` | `assets/css/portfolio/portfolio-theme.css` |
| `assets/css/design-studio-popups.css` | `assets/css/studio/design-studio-popups.css` |
| `assets/css/design-studio-spacing.css` | `assets/css/studio/design-studio-spacing.css` |
| `assets/css/designer.css` | `assets/css/cabinet-designer/designer.css` |
| `assets/css/home-configurator.css` | `assets/css/home-configurator/home-configurator.css` |
| `assets/css/home-configurator-header.css` | `assets/css/home-configurator/home-configurator-header.css` |
| `assets/css/material-catalogue.css` | `assets/css/materials/material-catalogue.css` |
| `assets/css/material-library.css` | `assets/css/materials/material-library.css` |
| `assets/css/style.css` | `assets/css/staff/style.css` |
| `assets/css/staff-alerts.css` | `assets/css/staff/staff-alerts.css` |

Run the unchanged 72-case browser suite and manually inspect animations, portfolio, navigation, theme, and other pages before release.
