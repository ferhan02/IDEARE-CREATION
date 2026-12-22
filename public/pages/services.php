<?php
/** IDEARE | Services: four customer-facing chapters. */
$pageTitle = 'Renovation, Construction & Kitchen Cabinets | IDEARE';
$pageSeo = [
    'description' => 'Home and commercial renovation, construction, kitchen cabinets and custom wardrobes. Serving Negeri Sembilan, Kuala Lumpur and Selangor.',
    'path' => '/public/pages/services.php',
    'image' => '/assets/images/editorial-optimized/Services/Interior.webp',
];
$pageStyles = ['assets/css/pages/services.css?v=20261203-ui-cleanup', 'assets/css/pages/section-chapters.css?v=20261204-chapters1', 'assets/css/pages/services-swap.css?v=20261207-swap1', 'assets/css/pages/services-premium.css?v=20261208-hero-tint1', 'assets/css/homepage/premium-cinematic.css?v=20261208-studio-share1', 'assets/css/homepage/premium-architecture.css?v=20261208-studio-share1', 'assets/css/pages/services-studio.css?v=20261208-studio-share1', 'assets/css/pages/services-contact-reference.css?v=20261208-contact1'];
$pageStyles[] = 'assets/css/pages/services-refinement.css?v=20261208-phase1';
$pageScripts = ['assets/js/pages/section-chapters.js?v=20261204-chapters1', 'assets/js/pages/services-four.js?v=20261208-four1', 'assets/js/pages/homepage.js?v=20261208-studio-share1'];
$pageStyles[] = 'assets/css/pages/services-cinematic.css?v=20261208-phase2';
$pageScripts[] = 'assets/js/pages/services-cinematic.js?v=20261208-phase2';
$pageStyles[] = 'assets/css/pages/services-interactive-cards.css?v=20261208-phase3';
$pageScripts[] = 'assets/js/pages/services-interactive-cards.js?v=20261208-phase3';
require __DIR__ . '/../../includes/customer/header.php';
$h = static fn ($s) => htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8');
$contactUrl = 'https://wa.me/60122267004?text=Hi%20IDEARE%21%20I%20have%20a%20project%20in%20mind%20and%20would%20love%20to%20discuss%20it%20with%20your%20team.';
$designerUrl = $customerRoot . 'cabinet-designer/cabinet-designer.php';
$portfolioUrl = $customerRoot . 'public/pages/portfolio.php';
$photoRoot = $customerRoot . 'assets/images/editorial-optimized/Services/';
$offerings = [
    ['Consultation.webp', 'Client consultation', '3D Design & Consultation'],
    ['Construction.webp', 'Construction site', 'Construction'],
    ['Cabinetry.webp', 'Custom cabinetry installation', 'Custom Cabinetry'],
    ['Aluminium.webp', 'Aluminium, glass and metal fabrication', 'Aluminium, Glass & Metal'],
    ['Flooring.webp', 'Flooring materials and installation', 'Flooring'],
    ['Interior.webp', 'Completed interior and wall finishes', 'Wall Finishes'],
    ['Sofas.webp', 'Custom sofas and upholstery', 'Sofas & Upholstery'],
    ['Blinds.webp', 'Window blinds and curtains', 'Blinds & Curtains'],
    ['Pool%20Installation.webp', 'Completed swimming pool', 'Pool Installation'],
    ['Electrical.webp', 'Electrical installation work', 'Electrical Works'],
];
/* IDEARE_SERVICES_PHASE3 — discussion prompts, not fixed package inclusions. */
$serviceDetails = [
    '3D Design & Consultation' => ['preview'=>'See your ideas take shape.', 'description'=>'Explore layouts, materials and the direction of your space before work begins. A design conversation helps turn your ideas into a clearer plan.', 'topics'=>['Space planning and layout ideas','3D visualization and design direction','Material and finish preferences','Project requirements and next steps'], 'secondaryLabel'=>'Open Home Designer','secondaryUrl'=>$customerRoot.'home-configurator/build.php'],
    'Construction' => ['preview'=>'Build with a clearer vision.', 'description'=>'From a proposed new build to a renovation, discuss your site, requirements and the scope of construction with our team.', 'topics'=>['New builds and renovations','Site requirements and feasibility','Construction scope and sequencing','Project planning and coordination'], 'secondaryLabel'=>'Open Home Designer','secondaryUrl'=>$customerRoot.'home-configurator/build.php'],
    'Custom Cabinetry' => ['preview'=>'Storage made for your space.', 'description'=>'Make everyday spaces work better with kitchen cabinets and custom wardrobes produced in our own woodworking workshop, planned around your layout and preferred finishes.', 'topics'=>['Kitchen cabinets','Wardrobes and built-in storage','TV consoles and living spaces','Materials, finishes and hardware'], 'secondaryLabel'=>'Open Cabinet Designer','secondaryUrl'=>$designerUrl],
    'Aluminium, Glass & Metal' => ['preview'=>'Details that define a space.', 'description'=>'Explore how aluminium, glass and metal can complement the architecture, functionality and finishing details of your project.', 'topics'=>['Frames and profiles','Glazing and partitions','Metal detailing','Material and finish choices']],
    'Flooring' => ['preview'=>'A foundation for everyday living.', 'description'=>'Choose a floor direction that complements your interior and the way you use each room. Discuss suitable materials, finishes and installation requirements.', 'topics'=>['Flooring material preferences','Surface textures and colours','Room-specific requirements','Preparation and installation scope']],
    'Wall Finishes' => ['preview'=>'Give your walls character.', 'description'=>'Bring texture, colour and depth to your interior through carefully considered wall finishes that complement the surrounding space.', 'topics'=>['Paint and colour direction','Decorative textures','Feature wall ideas','Surface preparation and finishing']],
    'Sofas & Upholstery' => ['preview'=>'Comfort with a personal touch.', 'description'=>'Explore seating and upholstery choices that work with your room proportions, everyday needs and interior style.', 'topics'=>['Seating layouts and dimensions','Fabric and colour preferences','Upholstery finishes','Comfort and everyday use']],
    'Blinds & Curtains' => ['preview'=>'Shape the light in your home.', 'description'=>'Consider how window treatments can balance privacy, daylight and the overall mood of your space.', 'topics'=>['Blinds and curtain styles','Light control and privacy','Fabric and colour choices','Window measurements and fitting']],
    'Pool Installation' => ['preview'=>'Create a place to unwind.', 'description'=>'Discuss the possibilities for a pool that fits your property, outdoor layout and the experience you want to create.', 'topics'=>['Pool location and size','Outdoor layout and access','Finishing preferences','Site requirements and installation scope']],
    'Electrical Works' => ['preview'=>'Thoughtfully planned connections.', 'description'=>'Discuss electrical requirements in the context of your building or interior project, from lighting preferences to practical everyday connections.', 'topics'=>['Lighting layout and preferences','Power point requirements','Wiring and installation scope','Site coordination and applicable requirements']],
];
$choices = [
    'cabinetry' => ['label'=>'Custom Cabinetry', 'hint'=>'Kitchen cabinets, wardrobes or storage.', 'title'=>'Explore your cabinetry layout.', 'copy'=>'Start with a custom layout in the Cabinet Designer, then discuss materials, measurements and the details with our team.', 'primary'=>['Open Cabinet Designer',$designerUrl], 'secondary'=>['Chat on WhatsApp',$contactUrl]],
    'interior' => ['label'=>'Interior Design', 'hint'=>'A new direction for my interior.', 'title'=>'Start with Interior Design.', 'copy'=>'Discuss your space and the design direction with our team. We can explore material choices, layouts and custom cabinetry as needed.', 'primary'=>['Chat on WhatsApp',$contactUrl], 'secondary'=>['Explore our portfolio',$portfolioUrl]],
    'construction' => ['label'=>'Renovation and Construction', 'hint'=>'Building or renovation work.', 'title'=>'Begin with a site discussion.', 'copy'=>'We can review your renovation or building requirements, discuss the site and establish an appropriate scope before work begins.', 'primary'=>['Chat on WhatsApp',$contactUrl], 'secondary'=>['View our services','#services-overview']],
    'unsure' => ['label'=>'Not Sure Yet', 'hint'=>'Help deciding where to begin.', 'title'=>'Start with Consulting.', 'copy'=>'Share what you have in mind. We can help you understand your options and choose the right next step.', 'primary'=>['Chat on WhatsApp',$contactUrl], 'secondary'=>['View our services','#services-overview']],
];
$selected = 'cabinetry';
$choice = $choices[$selected];
?>
<main class="sx-page sp-page sp-four" id="main-content">
  <section class="sp-hero sp-section" id="services-hero" aria-labelledby="sp-title">
    <div class="sp-hero-image"><img src="<?= $h($photoRoot) ?>Interior.webp" alt="Interior design inspiration" fetchpriority="high"></div>
    <div class="sp-wrap sp-hero-copy" data-sp-reveal>
      <p class="sp-kicker">IDEARE Creation / Our services</p>
      <h1 id="sp-title">From vision<br>to <em>reality.</em></h1>
      <p>From interior design and renovation to custom kitchen cabinets and construction, bring your ideas together with one team.</p>
      <div class="sp-actions"><a class="sp-button sp-primary" href="#services-overview">Explore our expertise <span aria-hidden="true">↓</span></a><a class="sp-button" href="<?= $h($contactUrl) ?>">Discuss your project ↗</a></div>
    </div>
    <div class="sp-hero-foot sp-wrap"><span>Design · Build · Refine</span></div>
  </section>

  <section class="service-story ideare-services-grid" id="services-overview" data-services-cards aria-labelledby="service-story-heading">
    <div class="site-wrap service-story-header" data-sp-reveal>
      <div><p class="service-story-eyebrow">Our services</p><h2 id="service-story-heading">Everything you need.<br><em>One team.</em></h2><p class="sp-intro">From home and commercial renovation to custom cabinetry, our team serves Negeri Sembilan, Kuala Lumpur and Selangor.</p></div>
    </div>
    <div class="site-wrap service-story-grid" aria-label="Our ten services">
      <?php foreach ($offerings as [$file,$alt,$title]): ?>
      <?php
        $detail = $serviceDetails[$title] ?? ['preview'=>'Explore this service.', 'description'=>'Discuss your requirements with our team.', 'topics'=>['Your project requirements']];
        $detail['title'] = $title;
        $detail['secondaryLabel'] = $detail['secondaryLabel'] ?? 'Explore our portfolio';
        $detail['secondaryUrl'] = $detail['secondaryUrl'] ?? $portfolioUrl;
        $serviceContact = explode('?', $contactUrl, 2)[0] . '?text=' . rawurlencode('Hi IDEARE! I would like to discuss ' . $title . ' for my project.');
      ?>
      <article class="service-card">
        <div class="service-card-media"><img src="<?= $h($photoRoot . $file) ?>" alt="<?= $h($alt) ?>" loading="lazy" decoding="async"></div>
        <div class="service-card-body"><h3><?= $h($title) ?></h3><span class="sp-card-preview" aria-hidden="true"><?= $h($detail['preview']) ?></span></div>
        <a class="sp-card-trigger" href="<?= $h($serviceContact) ?>" aria-label="<?= $h('Explore ' . $title) ?>" data-sp-service="<?= $h(json_encode($detail, JSON_INVALID_UTF8_SUBSTITUTE | JSON_UNESCAPED_SLASHES)) ?>"><span class="sp-card-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="M6 18 18 6M8 6h10v10"/></svg></span></a>
      </article>
      <?php endforeach; ?>
    </div>
  </section>

  <section class="sx-guidance" id="services-guidance" aria-labelledby="sx-guidance-title">
    <div class="site-wrap sx-guidance-inner sx-guidance-split">
      <div class="sx-guidance-planning">
        <header data-sp-reveal><p class="sx-overline"><span class="sx-overline-rule"></span> YOUR STARTING POINT</p><h2 id="sx-guidance-title">What are <em>you planning?</em></h2><p>Tell us your goal and we will guide you to a suitable service and next step.</p></header>
        <?php
        $choiceIcons = [
          'cabinetry' => '<rect x="3" y="3" width="18" height="18" rx="1.5"/><path d="M12 3v18M9 10v4m6-4v4"/>',
          'interior' => '<path d="M5 12V8a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v4M5 12a2 2 0 1 0-3 2v3a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-3a2 2 0 1 0-3-2v2H5v-2zM5 19v2m14-2v2"/>',
          'construction' => '<path d="M3 17v-3a9 9 0 0 1 6-8.5M15 5.5A9 9 0 0 1 21 14v3M9 12V4h6v8M2 17h20v3H2z"/>',
          'unsure' => '<path d="M21 11.5a9 9 0 0 1-9 9 10 10 0 0 1-4.2-.9L3 21l1.4-4.5A9 9 0 1 1 21 11.5z"/>',
        ];
        ?>
        <div class="sx-choice-list" role="group" aria-label="What are you planning?">
          <?php foreach ($choices as $key => $item): ?>
          <button type="button" class="sx-choice<?= $key === $selected ? ' is-selected' : '' ?>" data-sx-choice="<?= $h($key) ?>" aria-pressed="<?= $key === $selected ? 'true' : 'false' ?>"><svg class="sx-choice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><?= $choiceIcons[$key] ?? '' ?></svg><strong><?= $h($item['label']) ?></strong><small><?= $h($item['hint']) ?></small></button>
          <?php endforeach; ?>
        </div>
        <aside class="sx-guidance-result" aria-live="polite" aria-atomic="true"><h3 data-sx-result-title><?= $h($choice['title']) ?></h3><p data-sx-result-copy><?= $h($choice['copy']) ?></p><div class="sx-result-actions"><a data-sx-result-primary class="sx-btn sx-btn-primary" href="<?= $h($choice['primary'][1]) ?>"><?= $h($choice['primary'][0]) ?> <span aria-hidden="true">↗</span></a><a data-sx-result-secondary class="sx-btn sx-btn-quiet" href="<?= $h($choice['secondary'][1]) ?>"><?= $h($choice['secondary'][0]) ?> <span aria-hidden="true">↗</span></a></div></aside>
      </div>
      <div class="sx-guidance-visual">
        <?php $ideareStudioEmbedded = true; require __DIR__ . '/../../home-configurator/homepage-section.php'; unset($ideareStudioEmbedded, $ideareStudioTag, $ideareStudioPrefix); ?>
      </div>
    </div>
  </section>

  <section class="sp-section sp-close" id="services-contact" aria-labelledby="sp-contact-title">
    <div class="sp-wrap sp-contact-wrap">
      <div class="sp-contact-copy" data-sp-reveal>
        <h2 id="sp-contact-title">Something beautiful<br>starts with a<br><em>conversation.</em></h2>
        <p class="sp-intro">Share your ideas with us and let's bring<br class="sp-contact-desktop-break"> them to life together.</p>
        <div class="sp-actions">
          <a class="sp-button sp-primary" href="<?= $h($contactUrl) ?>">Start a conversation <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m9 6 6 6-6 6"/></svg></a>
          <a class="sp-button" href="<?= $h($portfolioUrl) ?>">Explore our portfolio <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m9 6 6 6-6 6"/></svg></a>
        </div>
      </div>
    </div>
  </section>
  <dialog id="sp-service-dialog" aria-modal="true" aria-labelledby="sp-detail-title" aria-describedby="sp-detail-description" data-scroll-native>
    <div class="sp-detail-top"><p class="sp-detail-kicker">IDEARE / Our expertise</p><button class="sp-detail-close" type="button" aria-label="Close service details" autofocus><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div>
    <div class="sp-detail-layout">
      <figure class="sp-detail-photo"><img alt="" decoding="async"></figure>
      <div class="sp-detail-content">
        <h2 id="sp-detail-title">Service details</h2>
        <p id="sp-detail-description"></p>
        <p class="sp-detail-topics-label">Ideas to discuss</p>
        <ul class="sp-detail-topics"></ul>
        <div class="sp-detail-actions">
          <a class="sp-detail-action sp-detail-action--primary" data-sp-detail-primary href="<?= $h($contactUrl) ?>"><span data-sp-detail-label>Discuss this service</span><span aria-hidden="true">↗</span></a>
          <a class="sp-detail-action" data-sp-detail-secondary href="<?= $h($portfolioUrl) ?>"><span data-sp-detail-label>Explore our portfolio</span><span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </div>
  </dialog>
</main>
<script type="application/json" id="sx-services-data"><?= json_encode(['choices'=>$choices], JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT|JSON_UNESCAPED_SLASHES|JSON_INVALID_UTF8_SUBSTITUTE) ?></script>
<?php require __DIR__ . '/../../includes/customer/footer.php'; ?>
