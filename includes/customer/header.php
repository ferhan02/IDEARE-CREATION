<?php
if (session_status() !== PHP_SESSION_ACTIVE) {
    session_start();
}

$pageTitle = $pageTitle ?? 'IDEARE';
$pageStyles = $pageStyles ?? [];
// Approach A: one PHP document and one set of image assets, with tailored layouts.
// Classify the customer route only; staff pages do not include this header.
$currentRoute = str_replace('\\', '/', $_SERVER['SCRIPT_NAME'] ?? $_SERVER['PHP_SELF'] ?? '');
$idearePage = match (true) {
    str_contains($currentRoute, '/home-configurator/') => 'home-configurator',
    str_contains($currentRoute, '/cabinet-designer/') => 'designer',
    str_contains($currentRoute, '/public/pages/about.php') => 'about',
    str_contains($currentRoute, '/public/pages/portfolio.php') => 'portfolio',
    str_contains($currentRoute, '/public/pages/services.php') => 'services',
    str_contains($currentRoute, '/pages/where-we-are.php') => 'location',
    str_ends_with($currentRoute, '/material-catalogue.php'),
    str_ends_with($currentRoute, '/hpl-catalogue.php'),
    str_ends_with($currentRoute, '/stone-catalogue.php') => 'materials',
    str_ends_with($currentRoute, '/index.php') => 'home',
    default => 'general',
};

// Preserve an explicit relative prefix; pages/ is one level below the project root.
$currentScript = str_replace('\\', '/', $_SERVER['SCRIPT_NAME'] ?? $_SERVER['PHP_SELF'] ?? '');
$customerRoot = $customerRoot ?? (
    str_contains($currentScript, '/public/pages/') ? '../../' :
    (str_contains($currentScript, '/cabinet-designer/') || str_contains($currentScript, '/home-configurator/') || str_contains($currentScript, '/pages/') ? '../' : '')
);
?>
<!doctype html>
<html lang="en" data-theme="dark" data-ideare-page="<?= htmlspecialchars($idearePage, ENT_QUOTES, 'UTF-8') ?>">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title><?= htmlspecialchars($pageTitle, ENT_QUOTES, 'UTF-8') ?></title>
<?php if (!empty($pageSeo)): ?>
<?php
$seoOrigin = 'https://idearecd.com';
$seoEscape = static fn ($value) => htmlspecialchars((string) $value, ENT_QUOTES, 'UTF-8');
$seoUrl = $seoOrigin . $pageSeo['path'];
$seoImage = $seoOrigin . $pageSeo['image'];
$seoGraph = [];
if (!empty($pageSeo['business'])) {
    $seoGraph[] = [
        '@type' => 'LocalBusiness',
        '@id' => $seoOrigin . '/#business',
        'name' => 'IDEARE Creation Design & Build',
        'alternateName' => 'IDEARE',
        'description' => 'One-stop architecture, interior design, renovation, construction and custom cabinetry company serving Negeri Sembilan, Kuala Lumpur and Selangor.',
        'url' => $seoOrigin . '/',
        'logo' => $seoOrigin . '/assets/images/ideare-logo.png',
        'image' => $seoOrigin . '/assets/images/editorial-optimized/Homepage%20Hero.webp',
        'telephone' => '+60122267004',
        'email' => 'idearecreation27@gmail.com',
        'address' => [
            '@type' => 'PostalAddress',
            'addressLocality' => 'Seremban 2',
            'addressRegion' => 'Negeri Sembilan',
            'addressCountry' => 'MY',
        ],
        // Service areas are not office addresses; only the general locality is public.
        'areaServed' => [
            ['@type' => 'AdministrativeArea', 'name' => 'Negeri Sembilan'],
            ['@type' => 'AdministrativeArea', 'name' => 'Kuala Lumpur'],
            ['@type' => 'AdministrativeArea', 'name' => 'Selangor'],
        ],
        'sameAs' => ['https://www.instagram.com/ideare.cd/', 'https://www.tiktok.com/@ideare.cd'],
    ];
}
if (!empty($pageSeo['website'])) {
    $seoGraph[] = [
        '@type' => 'WebSite',
        '@id' => $seoOrigin . '/#website',
        'name' => 'IDEARE Creation Design & Build',
        'alternateName' => 'IDEARE',
        'url' => $seoOrigin . '/',
        'publisher' => ['@id' => $seoOrigin . '/#business'],
    ];
}
?>
<meta name="description" content="<?= $seoEscape($pageSeo['description']) ?>">
<link rel="canonical" href="<?= $seoEscape($seoUrl) ?>">
<meta property="og:type" content="website">
<meta property="og:site_name" content="IDEARE Creation Design &amp; Build">
<meta property="og:locale" content="en_MY">
<meta property="og:title" content="<?= $seoEscape($pageTitle) ?>">
<meta property="og:description" content="<?= $seoEscape($pageSeo['description']) ?>">
<meta property="og:url" content="<?= $seoEscape($seoUrl) ?>">
<meta property="og:image" content="<?= $seoEscape($seoImage) ?>">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="<?= $seoEscape($pageTitle) ?>">
<meta name="twitter:description" content="<?= $seoEscape($pageSeo['description']) ?>">
<meta name="twitter:image" content="<?= $seoEscape($seoImage) ?>">
<?php if ($seoGraph): ?>
<script type="application/ld+json"><?= json_encode(['@context' => 'https://schema.org', '@graph' => $seoGraph], JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR) ?></script>
<?php endif; ?>
<?php endif; ?>
<meta name="color-scheme" content="dark">
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot) ?>assets/css/core/site.css">
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot) ?>assets/css/core/ui-polish.css">
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot) ?>assets/css/core/theme-icons.css">
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot) ?>assets/css/core/global-ui.css">
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot) ?>assets/css/core/logo-theme.css">
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot) ?>assets/css/pages/where-we-are.css">
<?php foreach ($pageStyles as $style): ?>
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot . ltrim($style, '/'), ENT_QUOTES, 'UTF-8') ?>">
<?php endforeach; ?>
<!-- Approach A: shared foundations, then ONLY the relevant layout stylesheet. -->
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/css/responsive/base.css">
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/css/responsive/desktop.css" media="(min-width: 1200px)">
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/css/responsive/tablet.css" media="(min-width: 768px) and (width < 1200px)">
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/css/responsive/phone.css?v=phase6-1" media="(width < 768px)">
<?php if (in_array($idearePage, ['designer','home-configurator'], true)): ?>
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/css/studio/design-studio-popups.css?v=20261127-popup1">
<script defer src="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/js/studio/design-studio.js?v=20261201-phase2"></script>
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/css/studio/design-studio-spacing.css?v=20261208-cabinet-row2">
<?php endif; ?>
<?php if (in_array($idearePage, ['home', 'portfolio'], true)): ?>
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/css/portfolio/portfolio-showcase.css">
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/css/responsive/portfolio-desktop.css" media="(min-width: 1200px)">
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/css/responsive/portfolio-tablet.css" media="(min-width: 768px) and (width < 1200px)">
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/css/responsive/portfolio-phone.css" media="(width < 768px)">
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/css/portfolio/portfolio-showcase-overrides.css">
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/css/portfolio/portfolio-theme.css">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght,SOFT,WONK@1,9..144,550,50,1&amp;display=swap">
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/css/homepage/homepage-editorial-fix.css?v=20261124">
<?php endif; ?>
<!-- Homepage presentation cleanup. These selectors also work when the site opens at /. -->
<style id="ideare-home-cleanup">
/* Remove only the decorative content requested; retain actual titles, cards, and actions. */
.home-hero-kicker,
.home-hero-scroll,
.service-story-topline > span:last-child,
.service-story-opening-side,
.pj-footer,
.portfolio-description,
.portfolio-intro-side,
.portfolio-gallery-counter,
.portfolio-gallery-hint,
.portfolio-photo-counter,
.portfolio-photo-count-static,
.portfolio-exhibition-status .portfolio-status-caption,
.ic-intro .ic-eyebrow,
.ic-hero-corner,
.ic-hero-foot,
.ic-feature-kicker,
.ic-preview-heading,
.ic-feature-controls > span,
.ic-endline,
.ic-results { display: none !important; }
/* Cabinet style orbit: headings and orientation text shown in the latest screenshots. */
.ci-home-landing .ci-masthead,
.ci-home-landing .ci-heading > p,
.ci-home-landing .ci-kicker,
.ci-home-landing .ci-active-subtitle,
.ci-home-landing .ci-wheel-hint,
.ci-home-landing .ci-landing-bottom,
/* Portfolio kicker is constructed in portfolio-showcase.js, not index.php. */
.portfolio-showcase .portfolio-kicker,
/* Keep the style title and actual arrow navigation. */
.ci-home-landing .ci-heading > div > .ci-kicker { display: none !important; }
.ci-home-landing .ci-heading { gap: 0 !important; }
.ci-home-landing .ci-orbit-controls { min-height: 0 !important; }
/* Collapse the empty space left behind by removed captions and metadata. */
.portfolio-intro, .portfolio-gallery-footer, .portfolio-exhibition-footer,
.service-story-opening-grid { min-height: 0; }
.portfolio-intro-side, .service-story-opening-side { margin: 0; padding: 0; }
</style>
<script id="ideare-home-cleanup-script">
/* Also handle decorative labels created dynamically by homepage components. */
(function () {
  'use strict';
  if (['designer','home-configurator','materials','location'].includes(document.documentElement.dataset.idearePage)) return;
  const matches = [
    /^IDEARE\s*\/\s*ARCHITECTURE\s*&\s*INTERIOR\s*DESIGN$/i,
    /^SCROLL TO EXPLORE$/i,
    /^FROM A FIRST DESIGN CONVERSATION TO THE FINAL FINISHING DETAIL,/i,
    /^EIGHT SPECIALTIES\s*[·•-]\s*ONE COORDINATED VISION$/i,
    /^SELECT A STAGE TO EXPLORE$/i,
    /^EXPLORE A PROJECT TO SEE THE FULL COLLECTION OF PHOTOGRAPHS/i,
    /^A SELECTION OF PLACES, INTERIORS AND ENVIRONMENTS SHAPED BY THE IDEARE TEAM/i,
    /^IDEARE\s*\/\s*CABINET INSPIRATIONS?$/i,
    /^DESIGN DIRECTIONS$/i,
    /^DESIGN\s*[·•-]\s*BUILD\s*[·•-]\s*CREATE$/i,
    /^ENDLESS POSSIBILITIES$/i
  ];
  function tidy() {
    const main = document.querySelector('main');
    if (!main) return;
    const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
    const toHide = new Set();
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const value = node.textContent.replace(/\s+/g, ' ').trim();
      if (!value || value.length > 350 || !matches.some(r => r.test(value))) continue;
      let el = node.parentElement;
      if (!el) continue;
      /* Hide a decorative caption, never an interactive button or its parent. */
      if (el.closest('button, a, [role="button"], .pj-step')) continue;
      if (el.matches('b, strong, em, small')) el = el.parentElement;
      if (el && !el.matches('main, section, article, header')) toHide.add(el);
    }
    toHide.forEach(el => { if (!el.hidden) { el.hidden = true; el.style.setProperty('display','none','important'); } });
  }
  let queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; tidy(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', schedule, {once:true});
  else schedule();
  const observer = new MutationObserver(schedule);
  document.addEventListener('DOMContentLoaded', () => {
    if (document.querySelector('main')) observer.observe(document.querySelector('main'), {childList:true, subtree:true});
  }, {once:true});
})();
</script>
<link rel="icon" type="image/png" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/images/ideare-favicon.png?v=symbol1">
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/css/core/ideare-symbol.css?v=combined-lockup1">
<!-- IDEARE EDITORIAL TYPE PHASE 1 BEGIN -->
<?php if ((in_array(($idearePage ?? ''), ['home', 'about', 'services', 'portfolio', 'materials', 'location'], true) || str_ends_with(($currentRoute ?? ''), '/pages/inspiration.php'))): ?>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>

<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/css/core/editorial-type.css?v=20261204-editorial1">
<?php endif; ?>
<!-- IDEARE EDITORIAL TYPE PHASE 1 END -->
<!-- IDEARE PHASE 6 HEAD BEGIN -->
<?php if (in_array(($idearePage ?? ''), ['home','about','services','portfolio','materials','location'], true) || str_ends_with(($currentRoute ?? ''), '/pages/inspiration.php')): ?>
<link rel="stylesheet" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/css/core/editorial-identity.css?v=phase6-1">
<?php endif; ?>
<?php if (($idearePage ?? '') === 'home'): ?>
<link rel="preload" as="image" fetchpriority="high" href="<?= htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8') ?>assets/images/editorial-optimized/Homepage%20Hero.webp">
<?php endif; ?>
<!-- IDEARE PHASE 6 HEAD END -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Tinos:ital,wght@0,400;1,400&amp;display=swap">
</head>
<body>
<header class="site-header">
  <div class="site-wrap nav-wrap">
    <a class="brand logo-link" href="<?= $customerRoot ?>index.php" aria-label="IDEARE home">
      <span class="ideare-brand-lockup"><img class="brand-logo-image site-brand-logo ideare-combined-logo" src="<?= $customerRoot ?>assets/images/ideare-combined.png" alt="IDEARE"></span>
    </a>

    <button class="nav-toggle" type="button" aria-label="Toggle navigation" aria-controls="customer-site-navigation" aria-expanded="false">☰</button>

    <nav class="site-nav" id="customer-site-navigation" aria-label="Customer navigation">
      <a href="<?= $customerRoot ?>index.php"<?= ($idearePage ?? '') === 'home' ? ' aria-current="page"' : '' ?>>Home</a>
      <a data-icon="users" href="<?= $customerRoot ?>public/pages/about.php"<?= ($idearePage ?? '') === 'about' ? ' aria-current="page"' : '' ?>>About Us</a>
      <a href="<?= $customerRoot ?>public/pages/services.php"<?= ($idearePage ?? '') === 'services' ? ' aria-current="page"' : '' ?>>Services</a>
      <a data-icon="cabinet" href="<?= $customerRoot ?>index.php#cabinet-designer">Home/Cabinet Designer</a>
    </nav>
  </div>
  <?php if (($idearePage ?? '') === 'about'): ?>
  <!-- IDEARE ABOUT STICKY NAV V1 -->
  <nav class="ae-header-nav" aria-label="About page chapters">
        <a href="#about" data-ae-nav aria-current="location">About us</a><a href="#our-story" data-ae-nav>Our story</a><a href="#our-values" data-ae-nav>Our values</a><a href="#portfolio" data-ae-nav>Selected works</a><a href="#connect" data-ae-nav>Connect</a><a href="#credentials" data-ae-nav>Credentials</a>
    </nav>
  <?php endif; ?>
</header>
