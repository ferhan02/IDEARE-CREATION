<?php
$pageTitle = 'IDEARE | Architecture, Interior Design & Build';
$pageStyles = ['assets/css/homepage/homepage.css', 'assets/css/homepage/service-cards-ten.css?v=20261203-ten-services', 'assets/css/homepage/hero-exit.css?v=20261204-exit1'];
$pageScripts = ['assets/js/pages/homepage.js', 'assets/js/pages/hero-exit.js?v=20261204-exit1']; // Service cards are rendered directly in PHP.
require_once __DIR__ . '/includes/customer/public-tools.php';
$featuredIdeas = [];
// Project exhibition artwork is read from the named image folders below.
// Staff demo gallery entries are intentionally not presented as client projects.

try {
    $featuredIdeas = db_rows(
        public_db(),
        'SELECT id,title,style_name,room_type,description,cover_image,base_design_id
         FROM inspiration_designs
         WHERE is_published=1
         ORDER BY is_featured DESC,sort_order,created_at DESC
         LIMIT 3'
    );
} catch (Throwable $e) {}

// The public exhibition is curated independently of staff demo entries.
// Add images to the named folders; the gallery automatically discovers them.
// IDEARE PAGE SPLIT: portfolio data now belongs to its dedicated page.

require __DIR__ . '/includes/customer/header.php';
?>
<script>
(() => {
  const routes = {'#portfolio':'public/pages/portfolio.php','#about':'public/pages/about.php'};
  if (routes[location.hash]) location.replace(routes[location.hash]);
})();
</script>
<main>
    <!-- HOME: Full-bleed photograph is loaded from assets/images/Homepage Hero.png. -->
    <section class="home-hero" id="home" aria-labelledby="home-hero-title">
        <div class="site-wrap home-hero-inner">
            <div class="home-hero-copy">
                <p class="home-hero-kicker">IDEARE <span aria-hidden="true">/</span> Architecture &amp; Interior Design</p>
                <h1 id="home-hero-title">Spaces that inspire.<br><span>Built to belong.</span></h1>
                <p class="home-hero-lead">From architecture and construction to bespoke interiors and furnishings, we bring every part of your vision together.</p>
                <div class="actions home-hero-actions">
                    <a class="btn primary" href="public/pages/portfolio.php">Explore Our Projects</a>
                    <a class="btn home-hero-ghost" href="public/pages/about.php">Discover IDEARE <span aria-hidden="true">↗</span></a>
                </div>
            </div>
            <a class="home-hero-scroll" href="#services-overview" aria-label="Scroll to explore our services">
                <span class="home-hero-scroll-line" aria-hidden="true"></span>
                <span>Scroll to explore</span>
            </a>
        </div>
    </section>

    <!-- IDEARE LABEL CLEANUP 20261202 -->

    

    <!-- SERVICES: Ten services, presented as a responsive photo grid. -->
    <section class="service-story home-section" id="services-overview" data-services-cards aria-labelledby="service-story-heading">
        <div class="site-wrap service-story-header">
            <div>
                <h2 id="service-story-heading">Everything you need.<br><em>One team.</em></h2>
            </div>
            <div class="service-story-header-side">
                <p>From a first design conversation to the final finishing detail, our expertise brings every part of your space together — thoughtfully and seamlessly.</p>
            </div>
        </div>

        <div class="site-wrap service-story-grid" aria-label="Our ten services">
            <article class="service-card">
                <div class="service-card-media" aria-label="Service photography"><img src="assets/images/Services/Consultation.png" alt="Client consultation" loading="lazy" decoding="async"></div>
                <div class="service-card-body">
                    <h3>3D Design &amp; Consultation</h3>
                    <p>Visual planning and design advice tailored to your layout, priorities and budget.</p>
                </div>
            </article>
            <article class="service-card">
                <div class="service-card-media" aria-label="Service photography"><img src="assets/images/Services/Construction.png" alt="Construction site" loading="lazy" decoding="async"></div>
                <div class="service-card-body">
                    <h3>Construction</h3>
                    <p>Building and development works, from project preparation to practical completion.</p>
                </div>
            </article>
            <article class="service-card">
                <div class="service-card-media" aria-label="Service photography"><img src="assets/images/Services/Cabinetry.png" alt="Custom cabinetry installation" loading="lazy" decoding="async"></div>
                <div class="service-card-body">
                    <h3>Custom Cabinetry</h3>
                    <p>Kitchen cabinets, built-in storage and made-to-measure furniture produced for each space.</p>
                </div>
            </article>
            <article class="service-card">
                <div class="service-card-media" aria-label="Service photography"><img src="assets/images/Services/Aluminium.png" alt="Aluminium, glass and metal fabrication" loading="lazy" decoding="async"></div>
                <div class="service-card-body">
                    <h3>Aluminium, Glass &amp; Metal</h3>
                    <p>Aluminium and glass works alongside welding and related fabrication.</p>
                </div>
            </article>
            <article class="service-card">
                <div class="service-card-media" aria-label="Service photography"><img src="assets/images/Services/Flooring.png" alt="Flooring materials and installation" loading="lazy" decoding="async"></div>
                <div class="service-card-body">
                    <h3>Flooring</h3>
                    <p>Timber-look and other flooring options selected to suit the use and character of each space.</p>
                </div>
            </article>
            <article class="service-card">
                <div class="service-card-media" aria-label="Service photography"><img src="assets/images/Services/Interior.png" alt="Completed interior and wall finishes" loading="lazy" decoding="async"></div>
                <div class="service-card-body">
                    <h3>Wall Finishes</h3>
                    <p>Wallpaper and decorative wall treatments as part of a coordinated interior scheme.</p>
                </div>
            </article>
            <article class="service-card">
                <div class="service-card-media" aria-label="Service photography"><img src="assets/images/Services/Sofas.png" alt="Custom sofas and upholstery" loading="lazy" decoding="async"></div>
                <div class="service-card-body">
                    <h3>Sofas &amp; Upholstery</h3>
                    <p>Custom sofa and seating design with a focus on comfort, function and interior coordination.</p>
                </div>
            </article>
            <article class="service-card">
                <div class="service-card-media" aria-label="Service photography"><img src="assets/images/Services/Blinds.png" alt="Window blinds and curtains" loading="lazy" decoding="async"></div>
                <div class="service-card-body">
                    <h3>Blinds &amp; Curtains</h3>
                    <p>Roller and automated blinds, curtains and other window-covering solutions.</p>
                </div>
            </article>
            <article class="service-card">
                <div class="service-card-media" aria-label="Service photography"><img src="assets/images/Services/Pool%20Installation.png" alt="Completed swimming pool" loading="lazy" decoding="async"></div>
                <div class="service-card-body">
                    <h3>Pool Installation</h3>
                    <p>Swimming pool planning and installation coordinated with the outdoor space.</p>
                </div>
            </article>
            <article class="service-card">
                <div class="service-card-media" aria-label="Service photography"><img src="assets/images/Services/Electrical.png" alt="Electrical installation work" loading="lazy" decoding="async"></div>
                <div class="service-card-body">
                    <h3>Electrical Works</h3>
                    <p>Electrical installation and lighting coordination for functional, well-planned spaces.</p>
                </div>
            </article>
        </div>

        <div class="service-story-footer">
            <div class="site-wrap service-story-footer-inner">
                <p>Have a space in mind? Let's bring it to life.</p>
                <div class="service-story-footer-actions">
                    <a class="btn primary" href="public/pages/services.php">Explore All Services <span aria-hidden="true">↗</span></a>
                </div>
            </div>
        </div>
    </section>

    
    

    <?php if ($featuredIdeas): ?>
    <section class="section home-section" id="inspiration">
        <div class="site-wrap">
            <div class="home-reveal home-section-heading">
                <div>
                    <p class="eyebrow">Get inspired</p>
                    <h2>Cabinet Inspiration</h2>
                </div>
                <p>Start with an IdeaRE concept, then adapt it in the Cabinet Designer.</p>
            </div>
            <div class="card-grid">
                <?php foreach ($featuredIdeas as $p): ?>
                    <article class="card portfolio-card">
                        <?php
                        $cover = ltrim(str_replace('\\', '/', (string)($p['cover_image'] ?? '')), '/');
                        $coverFile = $cover !== '' ? realpath(__DIR__ . '/' . $cover) : false;
                        $coverRoot = realpath(__DIR__);
                        $coverInside = $coverFile !== false && $coverRoot !== false && str_starts_with(str_replace('\\', '/', $coverFile), rtrim(str_replace('\\', '/', $coverRoot), '/') . '/');
                        if ($coverInside && is_file($coverFile) && preg_match('/\.(?:jpe?g|png|webp|gif|avif)$/iD', $cover)):
                        ?><img class="portfolio-image" src="<?= h(ideare_root_url($cover)) ?>" alt=""><?php endif; ?>
                        <small><?= h(($p['style_name'] ?: 'IdeaRE') . ' · ' . ($p['room_type'] ?: '')) ?></small>
                        <h3><?= h($p['title']) ?></h3>
                        <p><?= h($p['description'] ?: '') ?></p>
                        <a class="btn" href="<?= h(ideare_root_url('cabinet-designer/cabinet-designer.php' . ($p['base_design_id'] ? '?design_id=' . $p['base_design_id'] : ''))) ?>">Customize this design</a>
                    </article>
                <?php endforeach; ?>
            </div>
            <div class="actions section-actions"><a class="btn" href="pages/inspiration.php">Browse inspiration</a></div>
        </div>
    </section>
    <?php endif; ?>

    <!-- The header lists Materials before Cabinet Designer; the homepage now follows that sequence. -->
    <section class="section home-section home-materials" id="materials-overview">
        <div class="site-wrap home-materials-grid home-reveal">
            <div>
                <p class="eyebrow">Materials &amp; finishes</p>
                <h2>Every detail starts with the right material.</h2>
                <p>Explore HPL finishes and stone surfaces to find the palette that feels right for your space.</p>
            </div>
            <div class="home-materials-link-wrap">
                <a class="btn" href="material-catalogue.php">Explore Materials <span aria-hidden="true">↗</span></a>
            </div>
        </div>
    </section>

    <!-- Former top hero content moved to the Cabinet Designer position. -->
    <?php require __DIR__ . '/home-configurator/homepage-section.php'; ?>

</main>
<?php require __DIR__ . '/includes/customer/footer.php'; ?>
