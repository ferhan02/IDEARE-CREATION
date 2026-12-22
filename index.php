<?php
$pageTitle = 'Interior Design & Renovation | IDEARE Design & Build';
$pageSeo = [
    'description' => 'IDEARE Creation Design & Build offers architecture, interior design, renovation and construction across Negeri Sembilan, Kuala Lumpur and Selangor.',
    'path' => '/',
    'image' => '/assets/images/editorial-optimized/Homepage%20Hero.webp',
    'business' => true,
    'website' => true,
];
$pageStyles = ['assets/css/homepage/homepage.css?v=phase6-1', 'assets/css/pages/services.css?v=20261203-ui-cleanup', 'assets/css/pages/services-swap.css?v=20261207-label-cleanup', 'assets/css/homepage/hero-exit.css?v=20261204-exit1', 'assets/css/homepage/home-motion.css?v=20261207-premium-p1', 'assets/css/homepage/premium-cinematic.css?v=20261208-studio-share1', 'assets/css/homepage/premium-architecture.css?v=20261208-studio-share1'];
$pageScripts = ['assets/js/pages/homepage.js?v=20261208-journey-scroll1']; // One homepage presentation controller.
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
                <p class="home-hero-lead">Based in Seremban 2, we bring interior design, architecture and construction together across Negeri Sembilan, Kuala Lumpur and Selangor.</p>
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

    

    <!-- IDEARE HOMEPAGE LABEL CLEANUP 20261207 -->
    <!-- SERVICES: Introduction; detailed service cards are on the Services page. -->
    <section class="sx-hero sx-page home-section ideare-services-intro" id="services-overview" aria-labelledby="sx-title">
    <div class="sx-hero-inner site-wrap">
      <div class="sx-hero-copy">
        <p class="sx-overline">IDEARE / OUR SERVICES</p>
        <h2 id="sx-title">From concept<br><em>to completion.</em></h2>
        <p class="sx-hero-lead">Every space begins with an idea. Discover how IDEARE brings planning, design and construction together to create carefully considered spaces.</p>
        <div class="sx-hero-actions"><a class="sx-btn sx-btn-primary" href="public/pages/services.php">Explore our services <span aria-hidden="true">↘</span></a><a class="sx-btn sx-btn-quiet" href="https://wa.me/60122267004?text=Hi%20IDEARE%21%20I%20have%20a%20project%20in%20mind%20and%20would%20love%20to%20discuss%20it%20with%20your%20team.">Chat on WhatsApp <span aria-hidden="true">↗</span></a></div>
        <div class="sx-hero-signature"><span>CONSULTING</span><i></i><span>ARCHITECTURE</span><i></i><span>INTERIOR DESIGN</span><i></i><span>CONSTRUCTION</span></div>
      </div>
      <div class="sx-hero-visual" aria-label="Illustrative visual of building and interior work">
        <img class="sx-hero-image" src="assets/images/editorial-optimized/Services/Construction.webp" alt="Illustrative construction site visual" loading="lazy" decoding="async" width="870" height="1060">
        <span class="sx-hero-visual-wash" aria-hidden="true"></span>
        <div class="sx-hero-vertical" aria-hidden="true">DESIGN · BUILD · CREATE</div>
        <div class="sx-hero-visual-label"><span>FROM THE IDEA<br>TO THE BUILT SPACE</span></div>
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
    <?php else: ?>
    <section class="home-section" id="inspiration" aria-label="Interior Inspirations"></section>
    <?php endif; ?>

    <!-- The header lists Materials before Cabinet Designer; the homepage now follows that sequence. -->
    <section class="section home-section home-materials" id="materials-overview" hidden>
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

    <?php require __DIR__ . '/home-configurator/homepage-section.php'; ?>

    <section class="home-section eh-connect" id="home-connect" aria-labelledby="eh-connect-title">
        <img class="eh-connect-image" src="assets/images/editorial-optimized/home-connect-dining.webp" alt="" loading="lazy" decoding="async">
        <div class="eh-copy">
            <p class="eh-overline">Let's create together</p>
            <h2 class="eh-display" id="eh-connect-title"><em>Spaces for<br>a better everyday.</em></h2>
            <p>Tell us about your project, and let's shape a space that fits your life, your vision and your future.</p>
            <div class="actions">
                <a class="btn primary" href="https://wa.me/60122267004?text=Hi%20IDEARE%21%20I%20would%20like%20to%20discuss%20my%20project." target="_blank" rel="noopener noreferrer">Start a conversation <span aria-hidden="true">↗</span></a>
                <a class="btn home-hero-ghost" href="public/pages/about.php#portfolio">View projects</a>
            </div>
        </div>
    </section>

</main>
<?php require __DIR__ . '/includes/customer/footer.php'; ?>
