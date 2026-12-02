<?php
$pageTitle = 'Cabinet Designer | IDEARE Creation';
$pageStyles = [
    'assets/css/inspiration/concept-orbit.css',
    'assets/css/inspiration/orbit-browser-fix.css?v=20261117',
    'assets/css/cabinet-designer/cabinet-landing.css?v=phase2-1',
];
$pageScripts = [
    'assets/js/inspiration/concept-orbit.js?v=20261202-cabinet-phase2',
    'assets/js/pages/cabinet-landing.js?v=phase2-1',
];
require __DIR__ . '/includes/customer/header.php';
?>
<main class="cd-landing" id="main-content">
    <section class="cd-hero" aria-labelledby="cd-title">
        <div class="site-wrap cd-hero-grid">
            <div class="cd-hero-copy">
                <a class="cd-back" href="index.php">← Back to IDEARE</a>
                <p class="cd-kicker">IDEARE / DESIGN STUDIO</p>
                <h1 id="cd-title">Cabinet design.<br><em>Made for your space.</em></h1>
                <p class="cd-lead">Plan your room, build made-to-measure cabinetry and explore materials in our interactive 3D studio. Your design is a starting point for our team to bring to life.</p>
                <div class="cd-actions">
                    <a class="cd-action cd-primary" id="cd-start" href="designer/index.php?intent=new">Start New Design <span aria-hidden="true">↗</span></a>
                    <a class="cd-action cd-secondary" id="cd-resume" href="designer/index.php?intent=resume">Continue Previous Design <span aria-hidden="true">→</span></a>
                </div>
                <p class="cd-draft-status" id="cd-draft-status" role="status">Continue a draft saved in this browser, or reopen a private saved-design link.</p>
                <a class="cd-explore" href="#inspiration">Explore design inspirations ↓</a>
            </div>
            <figure class="cd-hero-media">
                <img src="assets/images/Services/Cabinetry.png" alt="Custom cabinetry by IDEARE" fetchpriority="high" decoding="async">
                <figcaption>Custom cabinetry &amp; interiors</figcaption>
            </figure>
        </div>
    </section>
    <section class="cd-process" aria-labelledby="cd-process-title">
        <div class="site-wrap">
            <h2 id="cd-process-title">From first idea to final concept.</h2>
            <ol class="cd-steps">
                <li><span>01</span><strong>Room shape</strong><p>Choose a floor plan that fits your space.</p></li>
                <li><span>02</span><strong>Define space</strong><p>Enter measurements and room features.</p></li>
                <li><span>03</span><strong>Make it yours</strong><p>Arrange cabinets, finishes and details in 3D.</p></li>
                <li><span>04</span><strong>Finalize</strong><p>Review and share your concept with IDEARE.</p></li>
            </ol>
            <p class="cd-note">Concept visualisation only. Final dimensions, materials and construction will be verified by IDEARE.</p>
        </div>
    </section>
    <section id="inspiration" class="cd-inspiration-fallback" aria-label="Cabinet inspirations">
        <div class="site-wrap"><h2>Explore design inspirations</h2><p role="status" id="cd-inspiration-status">Loading our interior design collections…</p><a href="index.php#inspiration">Browse the original inspiration gallery</a></div>
    </section>
    <section class="cd-materials">
        <div class="site-wrap cd-materials-row"><div><p class="cd-kicker">Materials &amp; finishes</p><h2>Find your palette.</h2><p>Explore HPL and stone surfaces before making your design your own.</p></div><a class="cd-action cd-secondary" href="material-catalogue.php">Explore Materials <span aria-hidden="true">↗</span></a></div>
    </section>
</main>
<?php require __DIR__ . '/includes/customer/footer.php'; ?>
