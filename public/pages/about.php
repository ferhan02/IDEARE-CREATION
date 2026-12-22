<?php
/* IDEARE ABOUT REDESIGN V1 */
$pageTitle = 'About IDEARE Creation Design & Build | Since 2007';
$pageSeo = [
    'description' => 'Established in 2007, IDEARE combines architecture, interior design, construction and in-house cabinetry. Explore our craftsmanship and selected projects.',
    'path' => '/public/pages/about.php',
    'image' => '/assets/images/editorial-optimized/Homepage%20Hero.webp',
];
$pageStyles = [
    'assets/css/pages/section-chapters.css?v=20261204-chapters1',
    'assets/css/portfolio/portfolio-showcase.css',
    'assets/css/portfolio/portfolio-showcase-overrides.css',
    'assets/css/portfolio/portfolio-theme.css',
    'assets/css/pages/separated-pages.css?v=about-merge1',
    'assets/css/portfolio/portfolio-pov.css?v=about-merge1',
    'assets/css/pages/about-editorial.css?v=about-merge1',
];
$pageScripts = [
    'assets/js/pages/about-story.js?v=sticky-nav1',
    'assets/js/portfolio/portfolio-showcase.js?v=about-merge1',
];
$pageStyles[] = 'assets/css/core/ideare-credentials.css?v=20261208-transparent1';
$pageStyles[] = 'assets/css/pages/about-reference.css?v=sticky-nav1';
$pageStyles[] = 'assets/css/pages/about-story-reference.css?v=story-reference1';
$pageStyles[] = 'assets/css/pages/about-values-reference.css?v=20261208-values-photo1';
$pageStyles[] = 'assets/css/pages/about-credentials-reference.css?v=20261215-ssm1';
$pageStyles[] = 'assets/css/pages/about-connect-reference.css?v=d8bf3ced55a0';
$pageStyles[] = 'assets/css/pages/about-backgrounds.css?v=a7e0f70049c5';
$pageStyles[] = 'assets/css/pages/about-story-values-backgrounds.css?v=1cca6bb9cb17';
$pageStyles[] = 'assets/css/pages/about-story-revamp.css?v=20261208-heritage1';
$pageScripts[] = 'assets/js/pages/about-story-revamp.js?v=20261208-heritage1';
$pageStyles[] = 'assets/css/pages/about-replay.css?v=20261208-phase2';
$pageScripts[] = 'assets/js/pages/about-replay.js?v=20261208-phase4';
$pageStyles[] = 'assets/css/pages/about-refinement.css?v=20261208-phase4';
$pageScripts[] = 'assets/js/pages/about-refinement.js?v=20261208-phase4';
require __DIR__ . '/../../includes/customer/header.php';
$aeRoot = htmlspecialchars($customerRoot, ENT_QUOTES, 'UTF-8');
$aeImage = static function (string $name) use ($customerRoot): string {
    return htmlspecialchars($customerRoot . 'assets/images/' . implode('/', array_map('rawurlencode', explode('/', $name))), ENT_QUOTES, 'UTF-8');
};
// A lightweight server-rendered fallback if the portfolio feed is unavailable.
$aeFallback = [];
$aeBase = dirname(__DIR__, 2) . '/assets/images/Portfolio';
foreach (['Design & Build', 'Property'] as $group) {
    foreach (glob($aeBase . '/' . $group . '/*', GLOB_ONLYDIR) ?: [] as $folder) {
        if (is_link($folder)) continue;
        $files = array_values(array_filter(glob($folder . '/*') ?: [], static fn($f) => is_file($f) && !is_link($f) && preg_match('/\.(jpe?g|png|webp|avif|jfif)$/i', $f)));
        if (!$files) continue;
        usort($files, static fn($a,$b) => strnatcasecmp(basename($a),basename($b)));
        $aeFallback[] = ['title'=>basename($folder), 'image'=>'Portfolio/'.$group.'/'.basename($folder).'/'.basename($files[0])];
    }
}
?>
<main class="ideare-about-page ae-page">
    <section id="about" class="ae-chapter ae-hero ae-reference-hero" aria-labelledby="ae-title">
        <!-- IDEARE ABOUT REFERENCE V1 -->
        <div class="ae-wrap ae-hero-copy">
            <p class="ae-kicker" data-ae-reveal>About IDEARE</p>
            <h1 id="ae-title" class="ae-display" data-ae-reveal>Crafted by people,<br>not process.</h1>
            <p class="ae-reference-paragraph" data-ae-reveal>We are a design and build studio that believes meaningful spaces come from human insight, thoughtful design and meticulous execution.</p>
            <p class="ae-reference-paragraph" data-ae-reveal>At IDEARE, we bring together architecture, interior design and construction in one seamless journey, with a focus on spaces that truly belong to the people who live, work and grow in them.</p>
        </div>
    </section>
    <section id="our-story" class="ae-chapter ae-story ae-reference-story ae-story-revamp" aria-labelledby="ae-story-title">
        <?php
        $storyEstablished = new DateTimeImmutable('2007-09-27', new DateTimeZone('Asia/Kuala_Lumpur'));
        $storyYears = max(0, $storyEstablished->diff(new DateTimeImmutable('today', $storyEstablished->getTimezone()))->y);
        ?>
        <div class="ae-wrap ae-reference-story-wrap">
            <div class="ae-story-revamp-main">
                <div class="ae-story-revamp-copy">
                    <p class="ae-kicker" data-story-reveal>Our story</p>
                    <h2 id="ae-story-title" class="ae-display"><span data-story-reveal>Rooted in craftsmanship.</span><em data-story-reveal>Driven by possibilities.</em></h2>
                    <div class="ae-reference-story-prose">
                        <p data-story-reveal>What began in 2007 with a passion for building and design has grown into a studio that brings ideas, craftsmanship and expertise together under one roof.</p>
                        <p data-story-reveal>From the first sketch to the final finishing touch, we believe that creating a space should be as meaningful as living in it.</p>
                        <p class="ae-story-revamp-signoff" data-story-reveal>Because every space we create is more than a project. It's part of someone's story.</p>
                    </div>
                </div>
                <div class="ae-story-experience" data-story-reveal>
                    <span class="ae-story-sr-only"><?= $storyYears ?> years of creating, since 2007.</span>
                    <div class="ae-story-experience-visual" aria-hidden="true">
                        <span class="ae-story-experience-number" data-story-counter data-years="<?= $storyYears ?>"><?= $storyYears ?></span>
                        <span class="ae-story-experience-label">Years of creating</span>
                        <span class="ae-story-experience-rule"></span>
                        <span class="ae-story-experience-since">Since 2007</span>
                    </div>
                </div>
            </div>
            <ul class="ae-story-promises" aria-label="Our approach">
                <li data-story-reveal><strong>Thoughtfully designed</strong><span>Ideas with purpose.</span></li>
                <li data-story-reveal><strong>Expertly built</strong><span>Craftsmanship in every detail.</span></li>
                <li data-story-reveal><strong>Made for you</strong><span>Spaces that feel personal.</span></li>
            </ul>
        </div>
    </section>
    <section id="our-values" class="ae-chapter ae-values ae-reference-values" aria-labelledby="ae-values-title">
        <div class="ae-wrap ae-reference-values-wrap">
            <div class="ae-reference-values-copy">
                <p class="ae-kicker" data-ae-reveal>Our values</p>
                <h2 id="ae-values-title" class="ae-display" data-ae-reveal>What we believe.</h2>
                <p class="ae-values-intro" data-ae-reveal>The principles that guide our work, our people, and the spaces we create.</p>
                <ul class="ae-reference-values-list" aria-label="Our core values">
                    <li data-ae-reveal>
                        <span class="ae-value-icon" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="13" r="7"/><path d="M3 38v-5a12 12 0 0 1 12-12h6a12 12 0 0 1 12 12v5M31 6a7 7 0 0 1 0 14M36 23a12 12 0 0 1 9 12v3"/></svg></span>
                        <div><h3>People First</h3><p>Spaces for real lives and lasting value.</p></div>
                    </li>
                    <li data-ae-reveal>
                        <span class="ae-value-icon" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M24 3v4"/><circle cx="24" cy="11" r="3.5"/><path d="M21.3 13.4 6 45l7-6 11-23 11 23 7 6-15.3-31.6M8 31q16 10 32 0"/></svg></span>
                        <div><h3>Thoughtful Design</h3><p>Purposeful, functional and timeless.</p></div>
                    </li>
                    <li data-ae-reveal>
                        <span class="ae-value-icon" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M24 24c-4-6-7-9-12-9a9 9 0 0 0 0 18c5 0 8-3 12-9s7-9 12-9a9 9 0 0 1 0 18c-5 0-8-3-12-9Z"/></svg></span>
                        <div><h3>Enduring Quality</h3><p>Built with care, detail and responsibility.</p></div>
                    </li>
                </ul>
            </div>
            </div>
    </section>
    <section id="portfolio" class="ae-chapter ae-portfolio home-section" aria-labelledby="portfolio-heading" data-portfolio-gallery>
        <div class="ae-wrap ae-fallback">
            <p class="ae-kicker">Selected works</p><h2 id="portfolio-heading" class="ae-display">Spaces made memorable.</h2>
            <p>Explore our project collection.</p>
            <div class="ae-fallback-track" aria-label="Project photographs" data-scroll-native>
                <?php foreach ($aeFallback as $item): ?>
                    <a href="<?= $aeImage($item['image']) ?>" target="_blank" rel="noopener"><img src="<?= $aeImage($item['image']) ?>" alt="<?= htmlspecialchars($item['title'], ENT_QUOTES, 'UTF-8') ?>" loading="lazy" decoding="async"><span><?= htmlspecialchars($item['title'], ENT_QUOTES, 'UTF-8') ?></span></a>
                <?php endforeach; ?>
            </div>
            <?php if (!$aeFallback): ?><p>Project photographs are being prepared.</p><?php endif; ?>
        </div>
    </section>
    <section id="connect" class="ae-chapter ae-connect" aria-labelledby="ae-connect-title">
        <div class="ae-wrap ae-connect-grid">
            <div><p class="ae-kicker" data-ae-reveal>Build with IDEARE</p><h2 id="ae-connect-title" class="ae-display" data-ae-reveal>Let's build something<br><em>that belongs to you.</em></h2><p class="ae-lead" data-ae-reveal>From the first conversation to the finished space, let's bring your ideas to life.</p><div class="ae-actions" data-ae-reveal><a class="ae-button" href="https://wa.me/60122267004?text=Hi%20IDEARE%21%20I%20have%20a%20project%20in%20mind%20and%20would%20love%20to%20discuss%20it%20with%20your%20team.">Discuss your project <span aria-hidden="true">↗</span></a><a class="ae-link" href="<?= $aeRoot ?>pages/where-we-are.php">Visit us <span aria-hidden="true">↗</span></a></div></div>
        </div>
    </section>
    <section id="credentials" class="ae-chapter ae-credentials ae-reference-credentials" aria-labelledby="ae-credentials-title">
        <div class="ae-wrap ae-reference-credentials-wrap">
            <div class="ae-credentials-meta" data-ae-reveal>
                <p class="ae-kicker">Credentials</p>
                
            </div>
            <header class="ic-intro" data-ae-reveal>
                <h2 id="ae-credentials-title" class="ae-display">Build with<br><em>confidence.</em></h2>
                <p class="ae-lead">Professional credentials and financing information for your next project.</p>
                <dl class="ae-credentials-company" aria-label="Company profile">
                    <div class="ae-credentials-company-wide"><dt>Registered name</dt><dd>IDEARE CREATION DESIGN AND BUILD</dd></div>
                    <div class="ae-credentials-registration"><dt>SSM registration number</dt><dd><span>202403196389</span> <span>(PG0559039-W)</span></dd></div>
                    <div class="ae-credentials-established"><dt>Established</dt><dd>27 September 2007</dd></div>
                    <div class="ae-credentials-company-wide"><dt>Contact</dt><dd><a href="tel:+60122267004">012-226 7004</a><br><a href="mailto:idearecreation27@gmail.com">idearecreation27@gmail.com</a></dd></div>
                </dl>
            </header>
            <?php /* IDEARE CREDENTIALS V1 */ require __DIR__.'/../../includes/customer/credentials.php'; ?>
            <a class="ae-credentials-top" href="#about" data-ae-reveal>Return to top <span aria-hidden="true">↑</span></a>
        </div>
    </section>
</main>
<?php require __DIR__ . '/../../includes/customer/footer.php'; ?>
