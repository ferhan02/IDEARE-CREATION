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
    'assets/js/pages/about-story.js?v=about-merge1',
    'assets/js/portfolio/portfolio-showcase.js?v=about-merge1',
];
$pageStyles[] = 'assets/css/core/ideare-credentials.css?v=20261204-credentials1';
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
    <nav class="ae-chapter-nav" aria-label="About page chapters">
        <a href="#about" data-ae-nav>About us</a><a href="#our-story" data-ae-nav>Our story</a><a href="#our-expertise" data-ae-nav>Expertise</a><a href="#our-values" data-ae-nav>Our values</a><a href="#credentials" data-ae-nav>Credentials</a><a href="#portfolio" data-ae-nav>Selected works</a><a href="#connect" data-ae-nav>Connect</a>
    </nav>
    <section id="about" class="ae-chapter ae-hero" aria-labelledby="ae-title">
        <div class="ae-hero-image ae-diagonal" aria-hidden="true"><img src="<?= $aeImage('editorial-optimized/Concepts/Wabi Sabi/Wabi-Sabi Living Room.webp') ?>" alt="" fetchpriority="high" decoding="async"></div>
        <div class="ae-hero-plane" aria-hidden="true"></div>
        <div class="ae-wrap ae-hero-copy">
            <p class="ae-kicker ideare-about-brand" data-ae-reveal><span class="ideare-brand-lockup"><img class="ideare-combined-logo" src="<?= $aeImage('ideare-combined.png') ?>" alt="IDEARE Creation Design &amp; Build"></span></p>
            <h1 id="ae-title" class="ae-display" data-ae-reveal>Crafted by people,<br><em>not process.</em></h1>
            <p class="ae-lead" data-ae-reveal>Construction, interior design and in-house manufacturing, brought together to create spaces that belong to you.</p>
            <div class="ae-actions" data-ae-reveal><a class="ae-button" href="#our-story">Discover our story <span aria-hidden="true">↘</span></a><a class="ae-link" href="#portfolio">Selected works <span aria-hidden="true">↗</span></a></div>
        </div>
        <a class="ae-next" href="#our-story" aria-label="Explore our story"><span></span> Discover IDEARE</a>
    </section>
    <section id="our-story" class="ae-chapter ae-story" aria-labelledby="ae-story-title">
        <div class="ae-wrap ae-story-grid">
            <div class="ae-history" data-ae-reveal>
                <p class="ae-kicker">Our story</p>
                <div class="ae-year" aria-label="Established in 2007">2007<span>.</span></div>
                <p class="ae-date">27 September 2007</p>
                <div class="ae-history-line" aria-hidden="true"></div>
                <p class="ae-small">From a small awarded contract to a wider range of construction and interior design work.</p>
            </div>
            <div class="ae-story-copy">
                <h2 id="ae-story-title" class="ae-display" data-ae-reveal>From small beginnings.<br><em>To bigger possibilities.</em></h2>
                <p class="ae-lead" data-ae-reveal>IDEARE began as a construction and interior design company and has grown steadily into medium and large scale contracts.</p>
                <p data-ae-reveal>Our project management consultancy, design expertise and in-house manufacturing help us connect the details from planning through to execution. We focus on practical solutions shaped around each client's space, requirements and budget.</p>
                <a class="ae-link" href="#our-expertise" data-ae-reveal>Discover our integrated approach <span aria-hidden="true">↘</span></a>
            </div>
        </div>
    </section>
    <section id="our-expertise" class="ae-chapter ae-expertise" aria-labelledby="ae-expertise-title">
        <div class="ae-wrap ae-expertise-wrap">
            <header class="ae-expertise-heading" data-ae-reveal><p class="ae-kicker">Our integrated expertise</p><h2 id="ae-expertise-title" class="ae-display">Different disciplines.<br><em>One shared vision.</em></h2></header>
            <div class="ae-expertise-grid" data-ae-reveal>
                <article class="ae-discipline"><div class="ae-discipline-image ae-diagonal"><img src="<?= $aeImage('editorial-optimized/Services/Construction.webp') ?>" alt="Construction work illustration" loading="lazy" decoding="async"></div><div class="ae-discipline-copy"><h3>Build.</h3><p>Construction, development and coordinated project implementation.</p></div></article>
                <article class="ae-discipline"><div class="ae-discipline-image ae-diagonal"><img src="<?= $aeImage('editorial-optimized/Services/Consultation.webp') ?>" alt="Design and consultation illustration" loading="lazy" decoding="async"></div><div class="ae-discipline-copy"><h3>Design.</h3><p>Space planning, interior design and thoughtful material decisions.</p></div></article>
                <article class="ae-discipline"><div class="ae-discipline-image ae-diagonal"><img src="<?= $aeImage('editorial-optimized/Services/Cabinetry.webp') ?>" alt="Cabinetry manufacturing illustration" loading="lazy" decoding="async"></div><div class="ae-discipline-copy"><h3>Create.</h3><p>Custom cabinetry, furnishings and in-house manufacturing.</p></div></article>
            </div>
            <div class="ae-expertise-foot" data-ae-reveal><p>One team, with project management and maintenance expertise connecting the disciplines.</p><a class="ae-link" href="services.php">Explore our services <span aria-hidden="true">↗</span></a></div>
        </div>
    </section>
    <section id="our-values" class="ae-chapter ae-values" aria-labelledby="ae-values-title">
        <div class="ae-wrap ae-values-grid">
            <div><p class="ae-kicker" data-ae-reveal>Our philosophy</p><h2 id="ae-values-title" class="ae-display" data-ae-reveal>Good design deserves<br><em>good execution.</em></h2><p class="ae-lead" data-ae-reveal>Innovation, creativity and professionalism guide how we approach the work entrusted to us.</p><p data-ae-reveal>We believe in careful planning, responsible use of resources and modern construction methods where practical, creating lasting value for our clients and the communities we serve.</p></div>
            <div class="ae-value-list" data-ae-reveal>
                <details open><summary>Time.<span aria-hidden="true"></span></summary><p>We work towards completing each project in line with the agreed schedule.</p></details>
                <details><summary>Quality.<span aria-hidden="true"></span></summary><p>We strive for high standards of workmanship and considered finishes.</p></details>
                <details><summary>Progress.<span aria-hidden="true"></span></summary><p>We embrace relevant technology and modern project management methods to improve results.</p></details>
            </div>
        </div>
    </section>
    <section id="credentials" class="ae-chapter ae-credentials" aria-labelledby="ae-credentials-title">
        <div class="ae-wrap">
            <header class="ic-intro" data-ae-reveal>
                <p class="ae-kicker">Credentials &amp; financing</p>
                <h2 id="ae-credentials-title" class="ae-display">Build with <em>confidence.</em></h2>
                <p class="ae-lead">Contractor registration and housing financing information for your next project.</p>
            </header>
            <?php /* IDEARE CREDENTIALS V1 */ require __DIR__.'/../../includes/customer/credentials.php'; ?>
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
            <dl class="ae-company" data-ae-reveal><div><dt>Company</dt><dd>IDEARE Creation Design and Build</dd></div><div><dt>Registration</dt><dd>PG0559039-W <small>(company profile)</small></dd></div><div><dt>Established</dt><dd>27 September 2007</dd></div><div><dt>Contact</dt><dd><a href="tel:+60122267004">012-226 7004</a><br><a href="mailto:idearecreation27@gmail.com">idearecreation27@gmail.com</a></dd></div></dl>
        </div>
    </section>
</main>
<?php require __DIR__ . '/../../includes/customer/footer.php'; ?>
