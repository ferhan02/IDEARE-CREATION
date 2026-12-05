<?php
/* IDEARE ABOUT REDESIGN V1 */
$pageTitle = 'About Us & Selected Works | IDEARE Creation Design & Build';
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
$pageStyles[] = 'assets/css/core/ideare-credentials.css?v=20261204-credentials1';
$pageStyles[] = 'assets/css/pages/about-reference.css?v=sticky-nav1';
$pageStyles[] = 'assets/css/pages/about-story-reference.css?v=story-reference1';
$pageStyles[] = 'assets/css/pages/about-values-reference.css?v=values-flat2';
$pageStyles[] = 'assets/css/pages/about-credentials-reference.css?v=company-profile2';
$pageStyles[] = 'assets/css/pages/about-connect-reference.css?v=d8bf3ced55a0';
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
        <div class="ae-hero-image ae-diagonal" aria-hidden="true"><img src="<?= $aeImage('editorial-optimized/about-concept-staircase.webp') ?>?v=eadd37c5c618" alt="" width="1091" height="1402" fetchpriority="high" decoding="async"></div>
    </section>
    <section id="our-story" class="ae-chapter ae-story ae-reference-story" aria-labelledby="ae-story-title">
        <div class="ae-wrap ae-reference-story-wrap">
            <div class="ae-reference-story-meta" data-ae-reveal>
                <p class="ae-kicker">Our story</p>
                <p class="ae-kicker">Since <time datetime="2007-09-27">2007</time></p>
            </div>
            <div class="ae-reference-story-grid">
                <h2 id="ae-story-title" class="ae-display" data-ae-reveal>From small<br>beginnings.<br><em>To bigger<br>possibilities.</em></h2>
                <div class="ae-reference-story-prose" data-ae-reveal>
                    <p>IDEARE began as a construction and interior design company and has grown steadily into medium and large-scale contracts.</p>
                    <p>Our design expertise, project management and in-house manufacturing connect every detail from planning through to execution.</p>
                </div>
            </div>
            <div class="ae-reference-story-rule ae-history-line" aria-hidden="true"></div>
        </div>
    </section>
    <section id="our-values" class="ae-chapter ae-values ae-reference-values" aria-labelledby="ae-values-title">
        <div class="ae-wrap ae-reference-values-wrap">
            <div class="ae-reference-values-copy">
                <p class="ae-kicker" data-ae-reveal>What we believe / Our values</p>
                <h2 id="ae-values-title" class="ae-display" data-ae-reveal><em>What we believe.</em></h2>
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
            <figure class="ae-reference-values-photo ae-diagonal">
                <img src="<?= $aeImage('editorial-optimized/about-values-architecture-original.png') ?>?v=e2d0f089e830" alt="Sunlight and leaf shadows across a warm plaster facade and timber soffit" width="1254" height="1254" loading="lazy" decoding="async">
            </figure>
        </div>
    </section>
    <section id="credentials" class="ae-chapter ae-credentials ae-reference-credentials" aria-labelledby="ae-credentials-title">
        <div class="ae-wrap ae-reference-credentials-wrap">
            <div class="ae-credentials-meta" data-ae-reveal>
                <p class="ae-kicker">Credentials &amp; financing</p>
                <p class="ae-kicker">Company profile / CIDB / LPPSA</p>
            </div>
            <header class="ic-intro" data-ae-reveal>
                <h2 id="ae-credentials-title" class="ae-display">Build with<br><em>confidence.</em></h2>
                <p class="ae-lead">Professional credentials and financing information for your next project.</p>
                <dl class="ae-credentials-company" aria-label="Company profile">
                    <div class="ae-credentials-company-wide"><dt>Company</dt><dd>IDEARE Creation Design and Build</dd></div>
                    <div><dt>Registration</dt><dd>PG0559039-W</dd></div>
                    <div class="ae-credentials-established"><dt>Established</dt><dd>27 September 2007</dd></div>
                    <div class="ae-credentials-company-wide"><dt>Contact</dt><dd><a href="tel:+60122267004">012-226 7004</a><br><a href="mailto:idearecreation27@gmail.com">idearecreation27@gmail.com</a></dd></div>
                </dl>
            </header>
            <?php /* IDEARE CREDENTIALS V1 */ require __DIR__.'/../../includes/customer/credentials.php'; ?>
            <a class="ae-credentials-top" href="#about" data-ae-reveal>Return to top <span aria-hidden="true">↑</span></a>
        </div>
    </section>
    <section id="portfolio" class="ae-chapter ae-portfolio home-section" aria-labelledby="portfolio-heading" data-portfolio-gallery>
        <div class="ae-wrap ae-fallback">
            <p class="ae-kicker">Selected works</p><h2 id="portfolio-heading" class="ae-display">Spaces made memorable.</h2>
            <p>Explore our project collection.</p>
            <div class="ae-fallback-track" aria-label="Project photographs" data-scroll-native>
                <?php foreach ($aeFallback as $item): ?>
                    <a href="<?= $aeImage($item['image']) ?>" target="_blank" rel="noopener"><img src="<?= $aeImage($item['image']) ?>" alt="" loading="lazy" decoding="async"><span><?= htmlspecialchars($item['title'], ENT_QUOTES, 'UTF-8') ?></span></a>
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
</main>
<?php require __DIR__ . '/../../includes/customer/footer.php'; ?>
