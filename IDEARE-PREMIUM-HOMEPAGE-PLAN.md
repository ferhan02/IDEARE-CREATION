# IDEARE — Premium homepage motion plan

Planning only. No source files are changed by this archive. Reviewed against ferhan02/IDEARE-CREATION main, index.php blob 4425954781c6fe60b922af1fc1631434176f8b03.

## Direction
Luxury architectural editorial with restrained cinematic motion. Preserve espresso, parchment, champagne, the existing type system, dark/light modes, navigation and homepage content. Use static grain sparingly. Keep desktop sections viewport-aware and mobile layouts naturally scrollable.

## Section plan
| Section | Core treatment | Optional signature |
|---|---|---|
| #home | one-shot image settling, masked headline lines, staggered copy, coordinated existing hero exit | subtle pointer parallax |
| #services-overview | framed photo reveal, border trace, staggered text and service signature | matching blueprint-to-photo dissolve (requires new asset) |
| #project-journey | SVG icon draw, stage progress rail, selected-stage crossfade | faint static technical grid |
| #inspiration | refine inertia, perspective, centre settling, active card and caption crossfade | low-cost concept-based ambient tint |
| #cabinet-designer | SVG assembly, material fill, stable link cards, hover arrow | controlled exploded view and dimension lines |
| #home-connect | one-shot photo settling, smoke tint, staggered CTA, footer seam | subtle scroll parallax |

## Global motion
- Header: stable geometry, restrained surface transition, animated active underline; no moving navigation hit targets.
- Buttons: 180–260ms hover, arrow travel 3–5px, 1px press response, visible focus ring.
- Editorial reveals: 500–850ms, 60–100ms stagger; no artificial loading delay or repeated text typing.
- Section motion: use current continuous wheel controller as sole scroll owner; animate inner layers, not section geometry.
- Theme: transition selected colour properties only, 200–300ms; no page-wide transition: all.
- WhatsApp: subtle hover, preserve recognizable green; no perpetual pulsing.

## Implementation phases
1. Audit and consolidate overlapping homepage.js, hero-exit.js, editorial-motion.js and CSS rules; remove stale homepage service-card selectors after verifying scope; make inspiration placement deterministic even when DB records are absent. Keep materials hidden and portfolio on About.
2. Add shared motion tokens, button/header polish, theme-specific colours, one-shot reveals. Preserve no-JS visibility and reduced motion.
3. Hero, service introduction and closing cinematic treatment; reuse images, keep text legible and existing anchors functional.
4. Project journey and SVG studio illustrations; maintain clickable links and keyboard operation.
5. Refine concept-orbit.js without replacing it; single pointer owner, bounded momentum, pause offscreen/hidden, native touch vertical scroll.
6. Validate Chrome/Firefox/Edge/Safari where available, at 100% and 200% zoom, desktop/tablet/mobile, both themes and reduced motion. Compare performance to baseline; test wheel/drag/keyboard and async gallery placement. Use no mandatory WebGL or animation library.

## Acceptance checks
- No overlapping reveals controlling same transform or opacity.
- No blank content if JS fails or reduced motion is enabled.
- No additional wheel hijack or layout shifts during transitions.
- Desktop chapters fit normal 100% view where content permits; never clip at shorter heights.
- Footer immediately follows #home-connect; materials remain absent unless explicitly restored.
- Carousel works with DB empty and API failure fallback; no card overlap or accidental click on drag.
- Profile actual browser performance; aim for smooth 60Hz motion, not a guaranteed FPS.

## Source files to inspect
index.php; includes/customer/header.php and footer.php; assets/js/pages/homepage.js, hero-exit.js, editorial-motion.js, section-chapters.js, home-project-journey.js; assets/js/inspiration/concept-orbit.js; assets/css/homepage/editorial-home.css, homepage-viewport.css, home-motion.css; assets/css/pages/services-swap.css; assets/css/core/editorial-motion.css; home-configurator/homepage-section.php.

Design proposal only; no live browser validation or implementation has been performed.
