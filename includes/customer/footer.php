<?php
$customerRoot = $customerRoot ?? '';
$pageScripts = $pageScripts ?? [];
?>
<?php /* IDEARE_EXPANDED_FOOTER_V1 */ if (in_array(($idearePage ?? ''), ['designer', 'home-configurator'], true)): ?>
<footer class="site-footer">
  <div class="site-wrap footer-wrap location-footer-wrap">
    <span class="location-footer-copy">Copyright &copy; <?= date('Y') ?> IDEARE</span>
    <a class="footer-location-link" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>pages/where-we-are.php" aria-label="Find our location on Google Maps">
      <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/></svg>
      <span>Find Our Location</span>
      <svg class="footer-location-arrow" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>
    </a>
    <span class="location-footer-copy">Architecture &amp; Interior Design · <a href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>pages/privacy.php">Privacy Notice</a></span>
  </div>
</footer>
<?php else: require __DIR__ . '/expanded-footer.php'; endif; ?>
<!-- Shared palette loaded last for every customer page and the 3D Designer. -->
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/css/core/ideare-unified-theme.css?v=20261202-no-booking">
<script src="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/js/core/theme-icons.js?v=20261205-dark-only"></script>
<script src="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/js/core/site.js?v=20261202-cleanup"></script>
<?php foreach ($pageScripts as $script): ?>
<?php if (preg_match("~^assets/js/pages/section-chapters\.js(?:\?|$)~", $script)) continue; ?>
<script src="<?= htmlspecialchars($customerRoot . ltrim($script, '/'), ENT_QUOTES, 'UTF-8') ?>"></script>
<?php endforeach; ?>
<?php if (($idearePage ?? '') === 'home'): ?>
<!-- Shared circular 3D Cabinet Inspirations gallery; independent of staff-published records. -->
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/css/inspiration/concept-orbit.css">
<!-- Compact five-stage project journey, separate from the Services disciplines. -->
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/css/homepage/home-project-journey.css">
<!-- Homepage-only section sizing and spacing, loaded last to respect device CSS. -->
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/css/homepage/homepage-compact.css?v=20261207-premium-p1">
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/css/inspiration/premium-orbit.css?v=20261207-premium-p6">
<script src="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/js/inspiration/concept-orbit.js?v=20261208-quick-resume1"></script>
<!-- Orbit link-drag suppression and Firefox compositing optimizations. -->
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/css/inspiration/orbit-browser-fix.css?v=20261117">
<script src="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/js/pages/home-project-journey.js?v=20261207-swap1"></script>

<?php endif; ?>
<?php if (($idearePage ?? '') === 'portfolio'): ?>
<script src="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/js/portfolio/portfolio-showcase.js?v=20261204-card-fixes"></script>
<?php endif; ?>
<!-- This loader uses matchMedia, not user-agent strings or a paid detection API. -->
<script src="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/js/responsive/shared.js?v=page-split1"></script>
<style id="ideare-whatsapp-style">
html body a.ideare-whatsapp-float {
  position: fixed; right: max(24px, env(safe-area-inset-right, 0px));
  bottom: max(24px, env(safe-area-inset-bottom, 0px));
  z-index: 10000; display: grid; place-items: center;
  width: 72px; height: 72px; padding: 0; margin: 0;
  border: 0; border-radius: 50%; background: #25d366 !important;
  color: #fff !important; text-decoration: none;
  box-shadow: 0 8px 24px rgba(14, 100, 49, .23);
  transition: transform .2s ease, box-shadow .2s ease;
  -webkit-tap-highlight-color: transparent;
}
.ideare-whatsapp-float svg { width: 61%; height: 61%; display: block; fill: #fff; pointer-events: none; }
@media (hover: hover) { html body a.ideare-whatsapp-float:hover { transform: translateY(-3px) scale(1.06); box-shadow: 0 12px 28px rgba(14,100,49,.3); } }
html body a.ideare-whatsapp-float:focus-visible { outline: 3px solid #fff; outline-offset: 3px; box-shadow: 0 0 0 6px #146b36; }
@media (max-width: 767px) { html body a.ideare-whatsapp-float { width: 58px; height: 58px; right: max(16px, env(safe-area-inset-right, 0px)); bottom: max(16px, env(safe-area-inset-bottom, 0px)); } }
@media (prefers-reduced-motion: reduce) { html body a.ideare-whatsapp-float { transition: none; } }
</style>
<a class="ideare-whatsapp-float" href="https://wa.me/60122267004?text=Hi%20IDEARE%21%20I%20have%20a%20project%20in%20mind%20and%20would%20love%20to%20discuss%20it%20with%20your%20team." target="_blank" rel="noopener noreferrer" aria-label="Chat with IDEARE on WhatsApp (opens in a new tab)" title="Chat with us on WhatsApp">
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.149-.67.149-.197.297-.767.966-.94 1.164-.174.198-.347.223-.644.074-.297-.149-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.297-.496.1-.198.05-.372-.025-.521-.074-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479s1.065 2.876 1.213 3.074c.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.693.625.712.226 1.36.194 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.377l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.248c.002-5.446 4.433-9.878 9.888-9.878 2.64.001 5.122 1.03 6.988 2.898a9.82 9.82 0 0 1 2.893 6.993c-.003 5.446-4.434 9.878-9.885 9.878M20.465 3.45A11.82 11.82 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.587 5.945L.057 24l6.305-1.654a11.9 11.9 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.82 11.82 0 0 0-3.478-8.451"/></svg>
</a>
<?php if (($idearePage ?? '') === 'home'): ?>
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/css/homepage/home-gallery-navigation.css?v=20261124">
<!-- Full-viewport homepage chapters: after compact and device-specific rules. -->
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/css/homepage/homepage-viewport.css?v=20261207-premium-p1">
<script>
(() => {
  const header = document.querySelector('.site-header');
  if (!header) return;
  const update = () => document.documentElement.style.setProperty(
    '--ideare-measured-header', `${header.getBoundingClientRect().height}px`
  );
  update();
  window.addEventListener('resize', update, {passive:true});
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(update);
    observer.observe(header);
    window.addEventListener('pagehide', () => observer.disconnect());
    window.addEventListener('pageshow', event => { if (event.persisted) { observer.observe(header); update(); } });
  }
})();
</script>
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/css/homepage/portfolio-alignment.css?v=20261202-portfolio-only">
<!-- Project exhibition: loaded after existing modal and theme styles; homepage carousel untouched. -->
<script src="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/js/pages/designer-anchor.js?v=20261202-portfolio-only"></script>
<?php endif; ?>
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/css/pages/visit-layout.css?v=20261201-map2">
<?php if (($idearePage ?? '') === 'portfolio'): ?>
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/css/portfolio/portfolio-exhibition.css?v=page-split1">
<script src="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/js/portfolio/portfolio-exhibition.js?v=20261124-exhibition-2"></script>
<?php endif; ?>
<!-- IDEARE continuous customer wheel -->
<?php if (!in_array(($idearePage ?? ''), ['designer', 'home-configurator'], true)): ?>
<script src="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/js/pages/section-chapters.js?v=20261208-about-wheel2"></script>
<?php endif; ?>
<?php if (($idearePage ?? '') === 'home'): ?>
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/css/homepage/editorial-home.css?v=20261207-premium-p1">
<?php endif; ?>
<!-- IDEARE INNER PAGES PHASE 4 BEGIN -->
<?php if (in_array(($idearePage ?? ''), ['about', 'services', 'portfolio', 'materials', 'location'], true) || str_ends_with(($currentRoute ?? ''), '/pages/inspiration.php')): ?>
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/css/pages/editorial-inner.css?v=phase6-1">
<?php endif; ?>
<!-- IDEARE INNER PAGES PHASE 4 END -->
<!-- IDEARE MOTION PHASE 5 BEGIN -->
<?php if (in_array(($idearePage ?? ''), ['home', 'about', 'services', 'portfolio', 'materials', 'location'], true) || str_ends_with(($currentRoute ?? ''), '/pages/inspiration.php')): ?>
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/css/core/editorial-motion.css?v=phase5-1">
<?php if (($idearePage ?? '') !== 'home'): ?>
<script src="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/js/pages/editorial-motion.js?v=20261208-connect1"></script>
<?php endif; ?>
<?php endif; ?>
<!-- IDEARE MOTION PHASE 5 END -->
<!-- IDEARE PHASE 6 POLISH BEGIN -->
<?php if (in_array(($idearePage ?? ''), ['home','about','services','portfolio','materials','location'], true) || str_ends_with(($currentRoute ?? ''), '/pages/inspiration.php')): ?>
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/css/core/editorial-polish.css?v=phase6-1">
<?php endif; ?>
<!-- IDEARE PHASE 6 POLISH END -->
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/css/core/editorial-title-reference.css?v=20261208-service-card-sans1">
<!-- IDEARE PREMIUM HOMEPAGE PHASE 2 -->
<?php if (($idearePage ?? '') === 'home'): ?>
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/css/homepage/premium-global.css?v=20261208-journey-scroll1">
<!-- IDEARE_JOURNEY_GRID_LOCK_20261208 -->
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/css/homepage/journey-grid-lock.css?v=20261208-grid-lock2">
<script src="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/js/pages/journey-grid-lock.js?v=20261208-grid-lock2"></script>
<?php endif; ?>
<!-- IDEARE PREMIUM HOMEPAGE PHASE 2 END -->
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/css/core/customer-nav-hover.css?v=20261207-nav-hover1">
<?php if (!in_array(($idearePage ?? ''), ['designer', 'home-configurator'], true)): ?>
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/css/core/expanded-footer.css?v=20261215-single-row1">
<script>
(() => {
  const footer = document.querySelector('.ideare-expanded-footer');
  const shortcut = document.querySelector('.ideare-whatsapp-float');
  if (!footer || !shortcut) return;
  let frame = 0;
  function update() {
    frame = 0;
    const rect = footer.getBoundingClientRect();
    const bottom = window.innerHeight;
    const overlap = rect.bottom > 0 && rect.top < bottom
      ? Math.max(0, bottom - rect.top + 12) : 0;
    // When the footer is visible, move the existing shortcut above it.
    // Do not change the shortcut's normal position elsewhere on the page.
    shortcut.style.setProperty('--ief-whatsapp-offset', Math.min(bottom / 2, overlap) + 'px');
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(update); }
  window.addEventListener('scroll', schedule, {passive:true, capture:true});
  window.addEventListener('resize', schedule, {passive:true});
  window.addEventListener('pageshow', schedule);
  if ('IntersectionObserver' in window) new IntersectionObserver(schedule, {threshold:[0,.25,.5,.75,1]}).observe(footer);
  if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(footer);
  schedule();
})();
</script>
<?php endif; ?>
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/css/core/section-labels.css?v=20261208-label-colour2">
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/css/core/customer-header-gradient.css?v=20261208-header-gradient1">
</body></html>
