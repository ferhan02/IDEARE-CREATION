<?php
$pageTitle = 'IDEARE | Architecture, Interior Design & Build';
$pageStyles = ['assets/css/homepage/homepage.css?v=phase6-1', 'assets/css/homepage/service-cards-ten.css?v=20261203-ten-services', 'assets/css/homepage/hero-exit.css?v=20261204-exit1'];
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
// IDEARE: selected works are part of the About page.

require __DIR__ . '/includes/customer/header.php';
?>
<script>
(() => {
  const routes = {'#portfolio':'public/pages/about.php#portfolio','#about':'public/pages/about.php'};
  if (routes[location.hash]) location.replace(routes[location.hash]);
})();
</script>
<main>
    <!-- HOME: Full-bleed photograph is loaded from assets/images/editorial-optimized/Homepage Hero.webp. -->
    <section class="home-hero" id="home" aria-labelledby="home-hero-title">
        <div class="site-wrap home-hero-inner">
            <div class="home-hero-copy">
                <p class="home-hero-kicker">Creation Design &amp; Build</p>
                <h1 id="home-hero-title">Spaces that inspire.<br><span>Built to belong.</span></h1>
                <p class="home-hero-lead">Architecture, interiors and build solutions that bring design, function and life together.</p>
                <div class="actions home-hero-actions">
                    <a class="btn primary" href="public/pages/about.php#portfolio">Explore Our Projects</a>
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
                <p class="service-story-eyebrow">Our services</p><h2 id="service-story-heading">Everything you need.<br><em>One team.</em></h2>
            </div>
            <div class="service-story-header-side">
                <p>From concept to completion, our integrated design and build services bring every detail together.</p><a class="eh-service-link" href="public/pages/services.php">Explore all services <span aria-hidden="true">↗</span></a>
            </div>
        </div>

        <div class="site-wrap service-story-grid" aria-label="Our ten services">
            <article class="service-card">
                <div class="service-card-media" aria-label="Service photography"><img src="assets/images/editorial-optimized/Services/Consultation.webp" alt="Client consultation" loading="lazy" decoding="async"></div>
                <div class="service-card-body">
                    <h3>3D Design &amp; Consultation</h3>
                    <p>Visual planning and design advice tailored to your layout, priorities and budget.</p>
                </div>
            </article>
            <article class="service-card">
                <div class="service-card-media" aria-label="Service photography"><img src="assets/images/editorial-optimized/Services/Construction.webp" alt="Construction site" loading="lazy" decoding="async"></div>
                <div class="service-card-body">
                    <h3>Construction</h3>
                    <p>Building and development works, from project preparation to practical completion.</p>
                </div>
            </article>
            <article class="service-card">
                <div class="service-card-media" aria-label="Service photography"><img src="assets/images/editorial-optimized/Services/Cabinetry.webp" alt="Custom cabinetry installation" loading="lazy" decoding="async"></div>
                <div class="service-card-body">
                    <h3>Custom Cabinetry</h3>
                    <p>Kitchen cabinets, built-in storage and made-to-measure furniture produced for each space.</p>
                </div>
            </article>
            <article class="service-card">
                <div class="service-card-media" aria-label="Service photography"><img src="assets/images/editorial-optimized/Services/Aluminium.webp" alt="Aluminium, glass and metal fabrication" loading="lazy" decoding="async"></div>
                <div class="service-card-body">
                    <h3>Aluminium, Glass &amp; Metal</h3>
                    <p>Aluminium and glass works alongside welding and related fabrication.</p>
                </div>
            </article>
            <article class="service-card">
                <div class="service-card-media" aria-label="Service photography"><img src="assets/images/editorial-optimized/Services/Flooring.webp" alt="Flooring materials and installation" loading="lazy" decoding="async"></div>
                <div class="service-card-body">
                    <h3>Flooring</h3>
                    <p>Timber-look and other flooring options selected to suit the use and character of each space.</p>
                </div>
            </article>
            <article class="service-card">
                <div class="service-card-media" aria-label="Service photography"><img src="assets/images/editorial-optimized/Services/Interior.webp" alt="Completed interior and wall finishes" loading="lazy" decoding="async"></div>
                <div class="service-card-body">
                    <h3>Wall Finishes</h3>
                    <p>Wallpaper and decorative wall treatments as part of a coordinated interior scheme.</p>
                </div>
            </article>
            <article class="service-card">
                <div class="service-card-media" aria-label="Service photography"><img src="assets/images/editorial-optimized/Services/Sofas.webp" alt="Custom sofas and upholstery" loading="lazy" decoding="async"></div>
                <div class="service-card-body">
                    <h3>Sofas &amp; Upholstery</h3>
                    <p>Custom sofa and seating design with a focus on comfort, function and interior coordination.</p>
                </div>
            </article>
            <article class="service-card">
                <div class="service-card-media" aria-label="Service photography"><img src="assets/images/editorial-optimized/Services/Blinds.webp" alt="Window blinds and curtains" loading="lazy" decoding="async"></div>
                <div class="service-card-body">
                    <h3>Blinds &amp; Curtains</h3>
                    <p>Roller and automated blinds, curtains and other window-covering solutions.</p>
                </div>
            </article>
            <article class="service-card">
                <div class="service-card-media" aria-label="Service photography"><img src="assets/images/editorial-optimized/Services/Pool%20Installation.webp" alt="Completed swimming pool" loading="lazy" decoding="async"></div>
                <div class="service-card-body">
                    <h3>Pool Installation</h3>
                    <p>Swimming pool planning and installation coordinated with the outdoor space.</p>
                </div>
            </article>
            <article class="service-card">
                <div class="service-card-media" aria-label="Service photography"><img src="assets/images/editorial-optimized/Services/Electrical.webp" alt="Electrical installation work" loading="lazy" decoding="async"></div>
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
    <section class="home-section eh-approach" id="home-approach" aria-labelledby="eh-approach-title">
        <div class="eh-approach-inner">
            <figure class="eh-approach-photo">
                <img src="assets/images/editorial-optimized/Concepts/Japandi/Japandi%20Living%20Room.webp" alt="Warm natural materials and restrained interior styling" loading="lazy" decoding="async">
                <figcaption>Interior design inspiration</figcaption>
            </figure>
            <div class="eh-copy">
                <p class="eh-overline">Our approach</p>
                <h2 class="eh-display" id="eh-approach-title">Design with <em>purpose.</em></h2>
                <p>Thoughtful spaces begin with understanding the people who use them. We bring design, construction and craftsmanship together to create spaces that feel right for everyday life.</p>
                <a class="eh-text-link" href="public/pages/about.php">Discover IDEARE <span aria-hidden="true">↗</span></a>
            </div>
        </div>
    </section>

    <?php require __DIR__ . '/home-configurator/homepage-section.php'; ?>

    <section class="home-section eh-connect" id="home-connect" aria-labelledby="eh-connect-title">
        <img class="eh-connect-image" src="assets/images/editorial-optimized/Concepts/Wabi%20Sabi/Wabi-Sabi%20Living%20Room.webp" alt="" loading="lazy" decoding="async">
        <div class="eh-copy">
            <p class="eh-overline">Let's create together</p>
            <h2 class="eh-display" id="eh-connect-title"><em>Spaces for<br>a better everyday.</em></h2>
            <p>Tell us about your project, and let's shape a space that fits your life, your vision and your future.</p>
            <div class="actions">
                <a class="btn primary" href="https://wa.me/60122267004?text=Hi%20IDEARE%21%20I%20would%20like%20to%20discuss%20my%20project." target="_blank" rel="noopener noreferrer">Start a conversation <span aria-hidden="true">↗</span></a>
                <a class="btn home-hero-ghost" href="public/pages/about.php#portfolio">View projects</a>
            </div>
        </div>
        <span class="eh-image-note">Interior design inspiration</span>
    </section>

</main>
<?php require __DIR__ . '/includes/customer/footer.php'; ?>
