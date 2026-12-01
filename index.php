<?php
$pageTitle = 'IDEARE | Architecture, Interior Design & Build';
$pageStyles = ['assets/css/homepage/homepage.css'];
$pageScripts = ['assets/js/pages/homepage.js']; // Service cards are rendered directly in PHP.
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
$portfolioProjects = [
    ['folder' => 'Cafe Shop at Hartamas', 'title' => 'Café Shop at Hartamas', 'category' => 'Food & Beverage', 'place' => 'Hartamas'],
    ['folder' => 'Concorde, Shah Alam', 'title' => 'Concorde Hotel', 'category' => 'Hospitality', 'place' => 'Shah Alam'],
    ['folder' => 'Free Duty Shop at KLIA 2', 'title' => 'Free Duty Shop at KLIA 2', 'category' => 'Retail', 'place' => 'KLIA 2'],
    ['folder' => 'Getthis Cyberjaya', 'title' => 'Getthis Cyberjaya', 'category' => 'Retail & Commercial', 'place' => 'Cyberjaya'],
    ['folder' => 'Kilang Yakult', 'title' => 'Kilang Yakult', 'category' => 'Commercial', 'place' => 'Malaysia'],
    ['folder' => 'Klana Resort, Seremban', 'title' => 'Klana Resort', 'category' => 'Hospitality', 'place' => 'Seremban'],
    ['folder' => 'Kooceng Cat Hotel & Spa', 'title' => 'Kooceng Cat Hotel & Spa', 'category' => 'Hospitality', 'place' => 'Malaysia'],
    ['folder' => "Masjid Dato' Klana Petra Undang Luak Sungai Ujong", 'title' => "Masjid Dato' Klana Petra", 'category' => 'Cultural & Community', 'place' => 'Negeri Sembilan'],
    ['folder' => 'Naelofar Hijab', 'title' => 'Naelofar Hijab', 'category' => 'Retail', 'place' => 'Malaysia'],
    ['folder' => 'Panggung Bangsawan Melaka', 'title' => 'Panggung Bangsawan', 'category' => 'Cultural & Community', 'place' => 'Melaka'],
    ['folder' => 'Subang Jaya Medical Centre', 'title' => 'Subang Jaya Medical Centre', 'category' => 'Healthcare', 'place' => 'Subang Jaya'],
];
foreach ($portfolioProjects as &$portfolioProject) {
    $portfolioProject['photos'] = [];
    $folder = $portfolioProject['folder'];
    $absoluteFolder = __DIR__ . '/assets/images/portfolio/' . $folder;
    if (!is_dir($absoluteFolder)) {
        continue;
    }
    $names = scandir($absoluteFolder);
    if (!is_array($names)) {
        continue;
    }
    natcasesort($names);
    foreach ($names as $file) {
        if ($file === '.' || $file === '..' || !is_file($absoluteFolder . '/' . $file)) {
            continue;
        }
        if (!in_array(strtolower(pathinfo($file, PATHINFO_EXTENSION)), ['jpg','jpeg','png','webp','avif'], true)) {
            continue;
        }
        $portfolioProject['photos'][] = [
            'src' => 'assets/images/portfolio/' . rawurlencode($folder) . '/' . rawurlencode($file),
            'label' => trim(str_replace(['_', '-'], ' ', pathinfo($file, PATHINFO_FILENAME))),
        ];
    }
}
unset($portfolioProject);

require __DIR__ . '/includes/customer/header.php';
?>
<main>
    <!-- HOME: Full-bleed photograph is loaded from assets/images/Homepage Hero.png. -->
    <section class="home-hero" id="home" aria-labelledby="home-hero-title">
        <div class="site-wrap home-hero-inner">
            <div class="home-hero-copy">
                <p class="home-hero-kicker">IDEARE <span aria-hidden="true">/</span> Architecture &amp; Interior Design</p>
                <h1 id="home-hero-title">Spaces that inspire.<br><span>Built to belong.</span></h1>
                <p class="home-hero-lead">From architecture and construction to bespoke interiors and furnishings, we bring every part of your vision together.</p>
                <div class="actions home-hero-actions">
                    <a class="btn primary" href="#portfolio">Explore Our Projects</a>
                    <a class="btn home-hero-ghost" href="#about">Discover IDEARE <span aria-hidden="true">↗</span></a>
                </div>
            </div>
            <a class="home-hero-scroll" href="#about" aria-label="Scroll to learn about IDEARE">
                <span class="home-hero-scroll-line" aria-hidden="true"></span>
                <span>Scroll to explore</span>
            </a>
        </div>
    </section>

    <!-- ABOUT: Matched architectural photographs crossfade via the existing theme toggle. -->
    <section class="home-studio home-section" id="about" aria-labelledby="home-about-title">
        <div class="studio-photo studio-photo-light" aria-hidden="true"></div>
        <div class="studio-photo studio-photo-dark" aria-hidden="true"></div>
        <div class="studio-image-wash" aria-hidden="true"></div>
        <div class="site-wrap studio-content">
            <div class="studio-story home-reveal">
                <p class="studio-eyebrow">Our company <span aria-hidden="true">·</span> Since 2007</p>
                <h2 id="home-about-title">Built on<br>experience.<br><span>Driven by ideas.</span></h2>
                <p class="studio-description">IDEARE Creation Design and Build brings construction, interior design and in-house manufacturing together under one roof — from the first concept to the finished space.</p>
                <div class="actions studio-actions">
                    <a class="btn primary" href="public/pages/about.php">See More <span aria-hidden="true">↗</span></a>
                </div>
            </div>
            <aside class="studio-established home-reveal" aria-label="Established 27 September 2007">
                <span class="studio-established-label">Established</span>
                <strong>2007<span>.</span></strong>
                <p>27 September 2007</p>
                <div class="studio-established-rule"></div>
                <span class="studio-established-detail">Construction <span aria-hidden="true">/</span> Interior Design <span aria-hidden="true">/</span> In-house Manufacturing</span>
            </aside>
        </div>
    </section>

    <!-- SERVICES: Eight disciplines, presented as a native vertical grid. -->
    <section class="service-story home-section" id="services-overview" data-services-cards aria-labelledby="service-story-heading">
        <div class="site-wrap service-story-header">
            <div>
                <p class="service-story-eyebrow">What we do <span aria-hidden="true">/</span> Our expertise</p>
                <h2 id="service-story-heading">Everything you need.<br><em>One team.</em></h2>
            </div>
            <div class="service-story-header-side">
                <p>From a first design conversation to the final finishing detail, our expertise brings every part of your space together — thoughtfully and seamlessly.</p>
                <span class="service-story-meta">Eight specialities · One coordinated vision</span>
            </div>
        </div>

        <div class="site-wrap service-story-grid" aria-label="Our eight services">
            <article class="service-card">
                <span class="service-card-number">1</span>
                <div class="service-card-media" aria-label="Service photography"><img src="assets/images/Services/Consultation.png" alt="Client consultation" loading="lazy" decoding="async"></div>
                <div class="service-card-body">
                    <h3>3D Design &amp; Consultation</h3>
                    <p>Visual planning and design advice tailored to your layout, priorities and budget.</p>
                </div>
            </article>
            <article class="service-card">
                <span class="service-card-number">2</span>
                <div class="service-card-media" aria-label="Service photography"><img src="assets/images/Services/Construction.png" alt="Construction site" loading="lazy" decoding="async"></div>
                <div class="service-card-body">
                    <h3>Construction</h3>
                    <p>Building and development works, from project preparation to practical completion.</p>
                </div>
            </article>
            <article class="service-card">
                <span class="service-card-number">3</span>
                <div class="service-card-media" aria-label="Service photography"><img src="assets/images/Services/Cabinetry.png" alt="Custom cabinetry installation" loading="lazy" decoding="async"></div>
                <div class="service-card-body">
                    <h3>Custom Cabinetry</h3>
                    <p>Kitchen cabinets, built-in storage and made-to-measure furniture produced for each space.</p>
                </div>
            </article>
            <article class="service-card">
                <span class="service-card-number">4</span>
                <div class="service-card-media" aria-label="Service photography"><img src="assets/images/Services/Aluminium.png" alt="Aluminium, glass and metal fabrication" loading="lazy" decoding="async"></div>
                <div class="service-card-body">
                    <h3>Aluminium, Glass &amp; Metal</h3>
                    <p>Aluminium and glass works alongside welding and related fabrication.</p>
                </div>
            </article>
            <article class="service-card">
                <span class="service-card-number">5</span>
                <div class="service-card-media" aria-label="Service photography"><img src="assets/images/Services/Flooring.png" alt="Flooring materials and installation" loading="lazy" decoding="async"></div>
                <div class="service-card-body">
                    <h3>Flooring</h3>
                    <p>Timber-look and other flooring options selected to suit the use and character of each space.</p>
                </div>
            </article>
            <article class="service-card">
                <span class="service-card-number">6</span>
                <div class="service-card-media" aria-label="Service photography"><img src="assets/images/Services/Interior.png" alt="Completed interior and wall finishes" loading="lazy" decoding="async"></div>
                <div class="service-card-body">
                    <h3>Wall Finishes</h3>
                    <p>Wallpaper and decorative wall treatments as part of a coordinated interior scheme.</p>
                </div>
            </article>
            <article class="service-card">
                <span class="service-card-number">7</span>
                <div class="service-card-media" aria-label="Service photography"><img src="assets/images/Services/Sofas.png" alt="Custom sofas and upholstery" loading="lazy" decoding="async"></div>
                <div class="service-card-body">
                    <h3>Sofas &amp; Upholstery</h3>
                    <p>Custom sofa and seating design with a focus on comfort, function and interior coordination.</p>
                </div>
            </article>
            <article class="service-card">
                <span class="service-card-number">8</span>
                <div class="service-card-media" aria-label="Service photography"><img src="assets/images/Services/Blinds.png" alt="Window blinds and curtains" loading="lazy" decoding="async"></div>
                <div class="service-card-body">
                    <h3>Blinds &amp; Curtains</h3>
                    <p>Roller and automated blinds, curtains and other window-covering solutions.</p>
                </div>
            </article>
        </div>

        <div class="service-story-footer">
            <div class="site-wrap service-story-footer-inner">
                <p>Have a space in mind? Let's bring it to life.</p>
                <div class="service-story-footer-actions">
                    <a class="btn primary" href="public/pages/services.php">Explore All Services <span aria-hidden="true">↗</span></a>
                    <a class="btn" href="pages/book-appointment.php">Book a Consultation</a>
                </div>
            </div>
        </div>
    </section>

    <!-- PORTFOLIO: Unpinned horizontal exhibition; photos are discovered from project folders. -->
    <section class="portfolio-exhibition home-section" id="portfolio" aria-labelledby="portfolio-heading" data-portfolio-gallery>
        <div class="portfolio-exhibition-grain" aria-hidden="true"></div>
        <div class="site-wrap portfolio-exhibition-header">
            <div class="portfolio-exhibition-intro home-reveal">
                <p class="portfolio-exhibition-kicker">IDEARE <span aria-hidden="true">/</span> Selected works</p>
                <h2 id="portfolio-heading">Spaces with<br><em>a story to tell.</em></h2>
            </div>
            <div class="portfolio-exhibition-intro-side home-reveal">
                <p>From distinctive destinations to thoughtfully crafted interiors. Explore a selection of spaces we've helped bring to life.</p>
                <div class="portfolio-exhibition-meta"><span>THE PROJECT COLLECTION</span><strong><?= sprintf('%02d', count($portfolioProjects)) ?> PROJECTS</strong></div>
            </div>
        </div>

        <div class="portfolio-exhibition-band" aria-label="Project highlights">
            <div class="portfolio-exhibition-viewport" data-portfolio-viewport>
                <div class="portfolio-exhibition-track" data-portfolio-track>
                    <div class="portfolio-exhibition-group" data-portfolio-group>
                        <?php foreach ($portfolioProjects as $portfolioIndex => $portfolioProject): ?>
                        <?php
                            $portfolioPhotos = $portfolioProject['photos'];
                            $portfolioFirstPhoto = $portfolioPhotos[0] ?? null;
                            $portfolioPhotoCount = count($portfolioPhotos);
                            $portfolioJSON = htmlspecialchars(json_encode($portfolioPhotos, JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_QUOT | JSON_HEX_APOS), ENT_QUOTES, 'UTF-8');
                            $portfolioTitle = htmlspecialchars($portfolioProject['title'], ENT_QUOTES, 'UTF-8');
                        ?>
                        <article class="portfolio-exhibit-card" data-portfolio-card data-project-index="<?= $portfolioIndex ?>" data-project-photos="<?= $portfolioJSON ?>">
                            <div class="portfolio-exhibit-media" data-photo-stage>
                                <?php if ($portfolioFirstPhoto): ?>
                                    <img class="portfolio-exhibit-backdrop" src="<?= htmlspecialchars($portfolioFirstPhoto['src'], ENT_QUOTES, 'UTF-8') ?>" alt="" aria-hidden="true" loading="lazy" decoding="async">
                                    <img class="portfolio-exhibit-image" src="<?= htmlspecialchars($portfolioFirstPhoto['src'], ENT_QUOTES, 'UTF-8') ?>" alt="<?= $portfolioTitle ?> — <?= htmlspecialchars($portfolioFirstPhoto['label'], ENT_QUOTES, 'UTF-8') ?>" loading="lazy" decoding="async">
                                <?php else: ?>
                                    <div class="portfolio-exhibit-empty" aria-label="Project photographs coming soon">
                                        <span class="portfolio-empty-mark" aria-hidden="true">I <b>D</b> E A R E</span>
                                        <span class="portfolio-empty-line" aria-hidden="true"></span>
                                        <span class="portfolio-empty-title">PHOTOGRAPHY<br>COMING SOON</span>
                                    </div>
                                <?php endif; ?>
                                <span class="portfolio-exhibit-photo-name" data-photo-label><?= $portfolioFirstPhoto ? htmlspecialchars($portfolioFirstPhoto['label'], ENT_QUOTES, 'UTF-8') : 'Project highlight' ?></span>
                                <span class="portfolio-exhibit-number" aria-hidden="true"><?= sprintf('%02d', $portfolioIndex + 1) ?></span>
                                <?php if ($portfolioPhotoCount > 1): ?>
                                <div class="portfolio-photo-navigation" aria-label="Photographs for <?= $portfolioTitle ?>">
                                    <button class="portfolio-photo-arrow" type="button" data-photo-direction="-1" aria-label="Previous photo of <?= $portfolioTitle ?>" title="Previous project photo"><span aria-hidden="true">←</span></button>
                                    <span class="portfolio-photo-counter" data-photo-counter aria-live="off">01 / <?= sprintf('%02d', $portfolioPhotoCount) ?></span>
                                    <button class="portfolio-photo-arrow" type="button" data-photo-direction="1" aria-label="Next photo of <?= $portfolioTitle ?>" title="Next project photo"><span aria-hidden="true">→</span></button>
                                </div>
                                <?php else: ?>
                                <span class="portfolio-photo-count-static"><?= $portfolioPhotoCount === 1 ? '01 / 01' : 'AWAITING IMAGES' ?></span>
                                <?php endif; ?>
                            </div>
                            <div class="portfolio-exhibit-caption">
                                <div class="portfolio-exhibit-name-line">
                                    <h3><?= $portfolioTitle ?></h3>
                                    <span aria-hidden="true" class="portfolio-exhibit-decoration">↗</span>
                                </div>
                                <div class="portfolio-exhibit-caption-meta">
                                    <span><?= htmlspecialchars($portfolioProject['category'], ENT_QUOTES, 'UTF-8') ?></span>
                                    <span><?= htmlspecialchars($portfolioProject['place'], ENT_QUOTES, 'UTF-8') ?></span>
                                </div>
                            </div>
                        </article>
                        <?php endforeach; ?>
                    </div>
                </div>
            </div>
        </div>
        <div class="site-wrap portfolio-exhibition-footer">
            <div class="portfolio-exhibition-status" role="status" aria-live="polite">
                <span class="portfolio-status-caption">CURRENT EXHIBIT</span>
                <strong data-portfolio-active>01 <span>/ <?= sprintf('%02d', count($portfolioProjects)) ?></span></strong>
                <span class="portfolio-current-title" data-portfolio-current-title><?= htmlspecialchars($portfolioProjects[0]['title'], ENT_QUOTES, 'UTF-8') ?></span>
            </div>
            <div class="portfolio-exhibition-controls">
                <span class="portfolio-exhibition-motion-label" data-portfolio-motion-label>CONTINUOUS EXHIBITION</span>
                <button class="portfolio-exhibition-btn" type="button" data-portfolio-prev aria-label="Previous project"><span aria-hidden="true">←</span></button>
                <button class="portfolio-exhibition-btn" type="button" data-portfolio-next aria-label="Next project"><span aria-hidden="true">→</span></button>
            </div>
        </div>
        <div class="site-wrap portfolio-exhibition-progress" aria-hidden="true"><span data-portfolio-progress></span></div>
        <div class="portfolio-exhibition-outro" aria-hidden="true"></div>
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
                        <a class="btn" href="<?= h(ideare_root_url('designer/index.php' . ($p['base_design_id'] ? '?design_id=' . $p['base_design_id'] : ''))) ?>">Customize this design</a>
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

    <section class="section home-section contact-section" id="contact">
        <div class="site-wrap contact-grid">
            <div class="contact-copy">
                <p class="eyebrow">Contact us</p>
                <h2>Tell us what you are planning.</h2>
                <p class="lead">Share the room, the type of cabinet or interior work you have in mind, and where you are in the planning process.</p>
                <div class="contact-points">
                    <div><strong>Have measurements already?</strong><span>Bring them into the conversation so the team can move faster.</span></div>
                    <div><strong>Still exploring ideas?</strong><span>Use the Cabinet Designer first and bring your saved concept to the consultation.</span></div>
                </div>
                <div class="actions">
                    <a class="btn primary" href="pages/book-appointment.php">Book Appointment</a>
                    <a class="btn" href="designer/index.php">Open Cabinet Designer</a>
                </div>
            </div>
            <section class="card contact-card" aria-labelledby="contact-form-title">
                <p class="eyebrow">Project enquiry</p>
                <h3 id="contact-form-title">Start the conversation</h3>
                <form>
                    <label>Name<input type="text" autocomplete="name"></label>
                    <div class="two">
                        <label>Email<input type="email" autocomplete="email"></label>
                        <label>Phone<input type="text" autocomplete="tel"></label>
                    </div>
                    <label>Tell us about your project<textarea rows="6" placeholder="Kitchen, wardrobe, room size, preferred style, timeline..."></textarea></label>
                    <button class="btn primary" type="button">Send enquiry</button>
                </form>
                <p class="muted contact-note">Enquiry submission is still a prototype. Use Book Appointment for the current working contact flow.</p>
            </section>
        </div>
    </section>
</main>
<?php require __DIR__ . '/includes/customer/footer.php'; ?>
