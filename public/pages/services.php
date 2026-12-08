<?php
/** IDEARE | Services. Three process stages per service, with optional local photography. */
$pageTitle = 'Services | IDEARE Creation';
$pageStyles = ['assets/css/pages/services.css?v=20261203-ui-cleanup', 'assets/css/pages/section-chapters.css?v=20261204-chapters1', 'assets/css/pages/services-swap.css?v=20261207-swap1', 'assets/css/pages/services-premium.css?v=1'];
$pageScripts = ['assets/js/pages/services.js?v=20261203-ui-cleanup', 'assets/js/pages/section-chapters.js?v=20261204-chapters1', 'assets/js/pages/services-premium.js?v=1'];
require __DIR__ . '/../../includes/customer/header.php';

$siteRoot = dirname(__DIR__, 2);
$siteAsset = static function (string $path) use ($siteRoot, $customerRoot): ?string {
    return is_file($siteRoot . '/' . $path) ? $customerRoot . $path : null;
};
$processDir = 'assets/images/Services/Process/';
$services = [
    'consulting' => [
        'name' => 'Consulting', 'eyebrow' => 'Discover the possibilities',
        'description' => 'We listen to your ideas, understand your requirements and help you determine the most suitable direction for your project.',
        'coverPath' => 'assets/images/editorial-optimized/Services/Consultation.webp',
        'steps' => [
            ['title' => 'Brief', 'file' => 'Consulting/01-brief.webp', 'subject' => 'Client consultation or project discussion',
             'doing' => 'We discuss your goals, preferences, requirements and budget.', 'expect' => 'A clear starting brief and shared priorities.'],
            ['title' => 'Analysis', 'file' => 'Consulting/02-analysis.webp', 'subject' => 'Site inspection, measurements or project evaluation',
             'doing' => 'We assess the project site, practical needs and available possibilities.', 'expect' => 'An understanding of the opportunities and any constraints.'],
            ['title' => 'Plan', 'file' => 'Consulting/03-plan.webp', 'subject' => 'Proposed layouts, project planning or design documentation',
             'doing' => 'We recommend an appropriate direction and outline the next steps.', 'expect' => 'A practical path forward for your project.'],
        ],
    ],
    'architecture' => [
        'name' => 'Architecture', 'eyebrow' => 'Planning with purpose',
        'description' => 'We develop thoughtful architectural solutions that combine spatial functionality, technical planning and design.',
        'coverPath' => 'assets/images/Services/Process/Architecture/00-overview.webp',
        'steps' => [
            ['title' => 'Research', 'file' => 'Architecture/01-research.webp', 'subject' => 'Architectural site study or preliminary drawings',
             'doing' => 'We study the site, building requirements and overall project objectives.', 'expect' => 'A clear design brief and understanding of site considerations.'],
            ['title' => 'Design', 'file' => 'Architecture/02-design.webp', 'subject' => 'Architectural concepts, floor plans or design models',
             'doing' => 'We develop concepts, spatial layouts and drawings within the agreed scope.', 'expect' => 'Design options that explain how the space could work.'],
            ['title' => 'Development', 'file' => 'Architecture/03-development.webp', 'subject' => 'Technical drawings or architectural coordination',
             'doing' => 'We refine technical details and coordinate the relevant next stages.', 'expect' => 'A coordinated design direction and next steps.'],
        ],
        'note' => 'Regulated architectural services and statutory submissions require appropriately qualified professionals and a separately agreed scope.',
    ],
    'interior-design' => [
        'name' => 'Interior Design', 'eyebrow' => 'Spaces shaped for living',
        'description' => 'We create functional and beautiful interiors through thoughtful space planning, carefully selected materials, refined finishes and custom cabinetry.',
        'coverPath' => 'assets/images/editorial-optimized/Services/Interior.webp',
        'steps' => [
            ['title' => 'Conceptualization', 'file' => 'Interior-Design/01-conceptualization.webp', 'subject' => 'Interior inspiration, moodboards and design concepts',
             'doing' => 'We explore interior styles, layouts, your preferences and design possibilities.', 'expect' => 'A shared creative direction for your space.'],
            ['title' => 'Ideation', 'file' => 'Interior-Design/02-ideation.webp', 'subject' => '3D visuals, material samples and custom cabinetry design',
             'doing' => 'We develop design concepts, 3D visualizations, material choices and custom cabinetry designs.', 'expect' => 'A clearer view of the interior and the details to refine.'],
            ['title' => 'Transformation', 'file' => 'Interior-Design/03-transformation.webp', 'subject' => 'Finished interior featuring refined finishes and custom cabinetry',
             'doing' => 'We finalize the interior direction and coordinate its realization, including cabinetry fabrication and installation where included.',
             'expect' => 'An agreed design and a coordinated route to its completion.'],
        ],
        'note' => 'Cabinet design, manufacturing and installation are part of our Interior Design offering where included in the agreed project scope.',
    ],
    'construction' => [
        'name' => 'Construction', 'eyebrow' => 'Built with care',
        'description' => 'We undertake building construction and renovation works, transforming approved plans into completed spaces through careful coordination, skilled workmanship and quality execution.',
        'coverPath' => 'assets/images/editorial-optimized/Services/Construction.webp',
        'steps' => [
            ['title' => 'Preparation', 'file' => 'Construction/01-preparation.webp', 'subject' => 'Construction site assessment and preparation',
             'doing' => 'We assess site conditions, confirm construction requirements, establish the agreed scope and plan the work.',
             'expect' => 'A clear construction plan and coordinated site preparations.'],
            ['title' => 'Construction', 'file' => 'Construction/02-construction.webp', 'subject' => 'Actual building construction, structural work or renovation in progress',
             'doing' => 'We carry out the building, renovation and associated construction works within the agreed scope.',
             'expect' => 'A project taking shape through coordinated site work.'],
            ['title' => 'Completion', 'file' => 'Construction/03-completion.webp', 'subject' => 'Completed building or renovated space ready for handover',
             'doing' => 'We inspect the completed work, address outstanding items and prepare the project for handover.',
             'expect' => 'A final review and a coordinated handover.'],
        ],
        'note' => 'The precise construction works and any specialist services depend on the agreed scope and applicable project requirements.',
    ],
];
foreach ($services as &$service) {
    $service['cover'] = $siteAsset($service['coverPath']);
    foreach ($service['steps'] as $stepIndex => &$step) {
        $step['imagePath'] = $processDir . $step['file'];
        $step['image'] = $siteAsset($step['imagePath']) ?? ($service['cover'] ?? $siteAsset('assets/images/editorial-optimized/Services/Consultation.webp'));
    }
    unset($step);
}
unset($service);
$choice = $_GET['service'] ?? 'consulting';
$activeKey = is_string($choice) && isset($services[$choice]) ? $choice : 'consulting';
$activeService = $services[$activeKey];
$stepQuery = filter_input(INPUT_GET, 'step', FILTER_VALIDATE_INT);
$activeStep = max(0, min(2, ($stepQuery ?: 1) - 1));
$h = static fn ($s) => htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8');
$contactUrl = 'https://wa.me/60122267004?text=Hi%20IDEARE%21%20I%20have%20a%20project%20in%20mind%20and%20would%20love%20to%20discuss%20it%20with%20your%20team.';
$designerUrl = $customerRoot . 'cabinet-designer/cabinet-designer.php';
?>
<main class="sx-page sp-page" id="main-content"><section class="sp-hero sp-section" aria-labelledby="sp-title">
 <div class="sp-hero-image"><img src="<?= $h($customerRoot) ?>assets/images/editorial-optimized/Services/Interior.webp" alt="Interior design inspiration" fetchpriority="high"></div>
 <div class="sp-wrap sp-hero-copy" data-sp-reveal><p class="sp-kicker">IDEARE Creation / Our services</p><h1 id="sp-title">From vision<br>to <em>reality.</em></h1><p>Thoughtful design, practical construction and carefully considered finishes. Bring your ideas together with one team.</p><div class="sp-actions"><a class="sp-button sp-primary" href="#services-overview">Explore our expertise <span aria-hidden="true">↓</span></a><a class="sp-button" href="<?= $h($contactUrl) ?>">Discuss your project ↗</a></div></div>
 <div class="sp-hero-foot sp-wrap"><span>Design · Build · Refine</span><a href="#services-overview">Discover what we do ↓</a></div>
</section>

  <section class="service-story ideare-services-grid" id="services-overview" data-services-cards aria-labelledby="service-story-heading">
        <div class="site-wrap service-story-header">
            <div>
                <p class="service-story-eyebrow">Our services</p><h2 id="service-story-heading">Everything you need.<br><em>One team.</em></h2><p class="sp-intro">From the first conversation to the finishing touches, explore the expertise that shapes your space.</p>
            </div>
            
        </div>

        <div class="site-wrap service-story-grid" aria-label="Our ten services">
            <article class="service-card">
                <div class="service-card-media" aria-label="Service photography"><img src="../../assets/images/editorial-optimized/Services/Consultation.webp" alt="Client consultation" loading="lazy" decoding="async"></div>
                <div class="service-card-body">
                    <h3>3D Design &amp; Consultation</h3>
                    <p>Visual planning and design advice tailored to your layout, priorities and budget.</p>
                </div>
            </article>
            <article class="service-card">
                <div class="service-card-media" aria-label="Service photography"><img src="../../assets/images/editorial-optimized/Services/Construction.webp" alt="Construction site" loading="lazy" decoding="async"></div>
                <div class="service-card-body">
                    <h3>Construction</h3>
                    <p>Building and development works, from project preparation to practical completion.</p>
                </div>
            </article>
            <article class="service-card">
                <div class="service-card-media" aria-label="Service photography"><img src="../../assets/images/editorial-optimized/Services/Cabinetry.webp" alt="Custom cabinetry installation" loading="lazy" decoding="async"></div>
                <div class="service-card-body">
                    <h3>Custom Cabinetry</h3>
                    <p>Kitchen cabinets, built-in storage and made-to-measure furniture produced for each space.</p>
                </div>
            </article>
            <article class="service-card">
                <div class="service-card-media" aria-label="Service photography"><img src="../../assets/images/editorial-optimized/Services/Aluminium.webp" alt="Aluminium, glass and metal fabrication" loading="lazy" decoding="async"></div>
                <div class="service-card-body">
                    <h3>Aluminium, Glass &amp; Metal</h3>
                    <p>Aluminium and glass works alongside welding and related fabrication.</p>
                </div>
            </article>
            <article class="service-card">
                <div class="service-card-media" aria-label="Service photography"><img src="../../assets/images/editorial-optimized/Services/Flooring.webp" alt="Flooring materials and installation" loading="lazy" decoding="async"></div>
                <div class="service-card-body">
                    <h3>Flooring</h3>
                    <p>Timber-look and other flooring options selected to suit the use and character of each space.</p>
                </div>
            </article>
            <article class="service-card">
                <div class="service-card-media" aria-label="Service photography"><img src="../../assets/images/editorial-optimized/Services/Interior.webp" alt="Completed interior and wall finishes" loading="lazy" decoding="async"></div>
                <div class="service-card-body">
                    <h3>Wall Finishes</h3>
                    <p>Wallpaper and decorative wall treatments as part of a coordinated interior scheme.</p>
                </div>
            </article>
            <article class="service-card">
                <div class="service-card-media" aria-label="Service photography"><img src="../../assets/images/editorial-optimized/Services/Sofas.webp" alt="Custom sofas and upholstery" loading="lazy" decoding="async"></div>
                <div class="service-card-body">
                    <h3>Sofas &amp; Upholstery</h3>
                    <p>Custom sofa and seating design with a focus on comfort, function and interior coordination.</p>
                </div>
            </article>
            <article class="service-card">
                <div class="service-card-media" aria-label="Service photography"><img src="../../assets/images/editorial-optimized/Services/Blinds.webp" alt="Window blinds and curtains" loading="lazy" decoding="async"></div>
                <div class="service-card-body">
                    <h3>Blinds &amp; Curtains</h3>
                    <p>Roller and automated blinds, curtains and other window-covering solutions.</p>
                </div>
            </article>
            <article class="service-card">
                <div class="service-card-media" aria-label="Service photography"><img src="../../assets/images/editorial-optimized/Services/Pool%20Installation.webp" alt="Completed swimming pool" loading="lazy" decoding="async"></div>
                <div class="service-card-body">
                    <h3>Pool Installation</h3>
                    <p>Swimming pool planning and installation coordinated with the outdoor space.</p>
                </div>
            </article>
            <article class="service-card">
                <div class="service-card-media" aria-label="Service photography"><img src="../../assets/images/editorial-optimized/Services/Electrical.webp" alt="Electrical installation work" loading="lazy" decoding="async"></div>
                <div class="service-card-body">
                    <h3>Electrical Works</h3>
                    <p>Electrical installation and lighting coordination for functional, well-planned spaces.</p>
                </div>
            </article>
        </div>

        
    </section>

  <section class="sx-showcase" id="services-presentation" aria-labelledby="sx-showcase-heading">
    <div class="site-wrap sx-showcase-inner">
      <header class="sx-showcase-heading">
        <div class="sx-showcase-heading-main"><p class="sx-overline"><span class="sx-overline-rule"></span> WHAT WE DO</p>
          <h2 id="sx-showcase-heading">The work behind <em>every space.</em></h2></div>
        <p>Choose a service and discover how we bring it to life.</p>
      </header>
      <nav class="sx-service-nav" aria-label="Choose a service" data-sx-services>
        <?php foreach ($services as $key => $service): ?>
        <a href="?service=<?= $h($key) ?>#services-presentation" data-sx-service="<?= $h($key) ?>" class="sx-service-tab<?= $key === $activeKey ? ' is-active' : '' ?>" <?= $key === $activeKey ? 'aria-current="true"' : '' ?>><?= $h($service['name']) ?></a>
        <?php endforeach; ?>
      </nav>
      <div class="sx-service-stage" data-sx-stage>
        <aside class="sx-service-aside" aria-live="polite" aria-atomic="true">
          <p class="sx-mini-label" data-sx-eyebrow><?= $h($activeService['eyebrow']) ?></p>
          <h3 data-sx-name><?= $h($activeService['name']) ?></h3>
          <p class="sx-service-description" data-sx-description><?= $h($activeService['description']) ?></p>
          <a class="sx-aside-link" href="<?= $h($activeKey === 'interior-design' ? $designerUrl : $contactUrl) ?>" data-sx-aside-link><?= $activeKey === 'interior-design' ? 'Open Cabinet Designer' : 'Discuss on WhatsApp' ?> <span aria-hidden="true">↗</span></a>
        </aside>
        <div class="sx-process-area">
          <div class="sx-process-cards" data-sx-cards aria-label="Three steps in <?= $h($activeService['name']) ?>">
          <?php foreach ($activeService['steps'] as $i => $step): ?>
            <button class="sx-process-card<?= $i === $activeStep ? ' is-selected' : '' ?>" type="button" data-sx-card="<?= $i ?>" aria-pressed="<?= $i === $activeStep ? 'true' : 'false' ?>" aria-label="<?= $h($step['title']) ?>">
              <span class="sx-card-media">
                <?php if ($step['image']): ?><img src="<?= $h($step['image']) ?>" alt="<?= $h($step['title']) ?> service illustration" loading="lazy" decoding="async" width="600" height="800"><?php else: ?>
                <span class="sx-image-pending" aria-hidden="true"><span class="sx-placeholder-grid"></span><span class="sx-placeholder-arch"></span><span class="sx-placeholder-note">PHOTOGRAPH COMING SOON</span></span>
                <?php endif; ?>
              </span>
              <span class="sx-card-shade"></span>
              <span class="sx-card-top" aria-hidden="true">↗</span>
              <span class="sx-card-bottom"><strong><?= $h($step['title']) ?></strong></span>
            </button>
          <?php endforeach; ?>
          </div>
          <div class="sx-process-toolbar">
            <div class="sx-current-detail" aria-live="polite"><div><strong data-sx-detail-title><?= $h($activeService['steps'][$activeStep]['title']) ?></strong><p data-sx-detail-expect><?= $h($activeService['steps'][$activeStep]['doing']) ?></p></div></div>
            <div class="sx-controls"><button type="button" class="sx-control" data-sx-prev-step aria-label="Previous process step" <?= $activeStep === 0 ? 'disabled' : '' ?>>←</button><button type="button" class="sx-control" data-sx-next-step aria-label="Next process step" <?= $activeStep === 2 ? 'disabled' : '' ?>>→</button></div>
          </div>
        </div>
      </div>

    </div>
  </section>

<section class="sp-section sp-journey" id="services-journey"><div class="sp-wrap"><header data-sp-reveal><p class="sp-kicker">The project journey</p><h2>Good spaces begin<br>with <em>good planning.</em></h2><p class="sp-intro">A clear direction at every stage, with the scope tailored to your project.</p></header><div class="sp-journey-grid" data-sp-reveal>
<article><span>Discover</span><h3>Understand your vision.</h3><p>Share your needs, priorities, budget and the space you have in mind.</p></article><article><span>Design</span><h3>Shape the possibilities.</h3><p>Explore layouts, materials and visual concepts before settling on a direction.</p></article><article><span>Deliver</span><h3>Bring it together.</h3><p>Coordinate the agreed work, review the finishes and prepare for handover.</p></article></div></div></section>
<section class="sp-section sp-studio" id="services-studio"><div class="sp-wrap"><header data-sp-reveal><p class="sp-kicker">The design studio</p><h2>Imagine <em>your space.</em></h2><p class="sp-intro">Explore ideas at your own pace before starting a conversation with our team.</p></header><div class="sp-studio-grid" data-sp-reveal>
<a class="sp-studio-card" href="<?= $h($customerRoot) ?>home-configurator/index.php"><img src="<?= $h($customerRoot) ?>assets/images/editorial-optimized/Services/Construction.webp" alt="Construction inspiration" loading="lazy"><div><h3>Home Configurator</h3><p>Explore layouts and visualize your home.</p><span>Start designing ↗</span></div></a>
<a class="sp-studio-card" href="<?= $h($designerUrl) ?>"><img src="<?= $h($customerRoot) ?>assets/images/editorial-optimized/Services/Cabinetry.webp" alt="Cabinetry inspiration" loading="lazy"><div><h3>Cabinet Designer</h3><p>Plan storage, cabinetry and finishes.</p><span>Start designing ↗</span></div></a></div></div></section>
  <section class="sx-guidance" id="services-guidance" aria-labelledby="sx-guidance-title">
    <div class="site-wrap sx-guidance-inner">
      <header><p class="sx-overline"><span class="sx-overline-rule"></span> YOUR STARTING POINT</p><h2 id="sx-guidance-title">What are <em>you planning?</em></h2><p>Not every project needs every service. Tell us what you are planning and explore a suitable starting point.</p></header>
      <div class="sx-guidance-grid">
        <div class="sx-choice-list" role="group" aria-label="What are you planning?">
          <button type="button" class="sx-choice is-selected" data-sx-choice="cabinetry" aria-pressed="true"><strong>Custom Cabinetry</strong><small>Kitchen cabinets, wardrobes or storage.</small></button>
          <button type="button" class="sx-choice" data-sx-choice="interior" aria-pressed="false"><strong>Interior Design</strong><small>A new direction for my interior.</small></button>
          <button type="button" class="sx-choice" data-sx-choice="construction" aria-pressed="false"><strong>Renovation and Construction</strong><small>Building or renovation work.</small></button>
          <button type="button" class="sx-choice" data-sx-choice="unsure" aria-pressed="false"><strong>Not Sure Yet</strong><small>Help deciding where to begin.</small></button>
        </div>
        <aside class="sx-guidance-result" aria-live="polite" aria-atomic="true"><p class="sx-mini-label">SUGGESTED STARTING POINT</p><span class="sx-result-mark" aria-hidden="true">↗</span><h3 data-sx-result-title>Explore your cabinetry layout.</h3><p data-sx-result-copy>Start with a custom layout in the Cabinet Designer, then discuss materials, measurements and the details with our team.</p><div class="sx-result-actions"><a data-sx-result-primary class="sx-btn sx-btn-primary" href="<?= $h($designerUrl) ?>">Open Cabinet Designer <span aria-hidden="true">↗</span></a><a data-sx-result-secondary class="sx-btn sx-btn-quiet" href="<?= $h($contactUrl) ?>">Chat on WhatsApp <span aria-hidden="true">↗</span></a></div><p class="sx-result-note">Your project can begin at the stage that suits you.</p></aside>
      </div>
    </div>
  </section>
<section class="sp-section sp-close" id="services-contact"><div class="sp-wrap" data-sp-reveal><p class="sp-kicker">Let's work together</p><h2>Something beautiful<br>starts with <em>a conversation.</em></h2><p class="sp-intro">Tell us what you have in mind. We can explore the possibilities and discuss a suitable next step.</p><div class="sp-actions"><a class="sp-button sp-primary" href="<?= $h($contactUrl) ?>">Start a conversation ↗</a><a class="sp-button" href="<?= $h($customerRoot) ?>public/pages/portfolio.php">Explore our portfolio ↗</a></div></div></section>
</main>
<script type="application/json" id="sx-services-data"><?= json_encode(['services'=>$services, 'activeService'=>$activeKey, 'activeStep'=>$activeStep, 'contactUrl'=>$contactUrl, 'designerUrl'=>$designerUrl], JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT|JSON_UNESCAPED_SLASHES|JSON_INVALID_UTF8_SUBSTITUTE) ?></script>
<?php require __DIR__ . '/../../includes/customer/footer.php'; ?>
