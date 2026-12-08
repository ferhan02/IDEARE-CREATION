<?php
/** IDEARE | Services: four customer-facing chapters. */
$pageTitle = 'Services | IDEARE Creation';
$pageStyles = ['assets/css/pages/services.css?v=20261203-ui-cleanup', 'assets/css/pages/section-chapters.css?v=20261204-chapters1', 'assets/css/pages/services-swap.css?v=20261207-swap1', 'assets/css/pages/services-premium.css?v=20261208-four1'];
$pageScripts = ['assets/js/pages/section-chapters.js?v=20261204-chapters1', 'assets/js/pages/services-four.js?v=20261208-four1'];
require __DIR__ . '/../../includes/customer/header.php';
$h = static fn ($s) => htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8');
$contactUrl = 'https://wa.me/60122267004?text=Hi%20IDEARE%21%20I%20have%20a%20project%20in%20mind%20and%20would%20love%20to%20discuss%20it%20with%20your%20team.';
$designerUrl = $customerRoot . 'cabinet-designer/cabinet-designer.php';
$portfolioUrl = $customerRoot . 'public/pages/portfolio.php';
$photoRoot = $customerRoot . 'assets/images/editorial-optimized/Services/';
$offerings = [
    ['Consultation.webp', 'Client consultation', '3D Design & Consultation', 'Visual planning and design advice tailored to your layout, priorities and budget.'],
    ['Construction.webp', 'Construction site', 'Construction', 'Building and development works, from project preparation to practical completion.'],
    ['Cabinetry.webp', 'Custom cabinetry installation', 'Custom Cabinetry', 'Kitchen cabinets, built-in storage and made-to-measure furniture produced for each space.'],
    ['Aluminium.webp', 'Aluminium, glass and metal fabrication', 'Aluminium, Glass & Metal', 'Aluminium and glass works alongside welding and related fabrication.'],
    ['Flooring.webp', 'Flooring materials and installation', 'Flooring', 'Timber-look and other flooring options selected to suit the use and character of each space.'],
    ['Interior.webp', 'Completed interior and wall finishes', 'Wall Finishes', 'Wallpaper and decorative wall treatments as part of a coordinated interior scheme.'],
    ['Sofas.webp', 'Custom sofas and upholstery', 'Sofas & Upholstery', 'Custom sofa and seating design with a focus on comfort, function and interior coordination.'],
    ['Blinds.webp', 'Window blinds and curtains', 'Blinds & Curtains', 'Roller and automated blinds, curtains and other window-covering solutions.'],
    ['Pool%20Installation.webp', 'Completed swimming pool', 'Pool Installation', 'Swimming pool planning and installation coordinated with the outdoor space.'],
    ['Electrical.webp', 'Electrical installation work', 'Electrical Works', 'Electrical installation and lighting coordination for functional, well-planned spaces.'],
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
      <p>Thoughtful design, practical construction and carefully considered finishes. Bring your ideas together with one team.</p>
      <div class="sp-actions"><a class="sp-button sp-primary" href="#services-overview">Explore our expertise <span aria-hidden="true">↓</span></a><a class="sp-button" href="<?= $h($contactUrl) ?>">Discuss your project ↗</a></div>
    </div>
    <div class="sp-hero-foot sp-wrap"><span>Design · Build · Refine</span><a href="#services-overview">Discover what we do ↓</a></div>
  </section>

  <section class="service-story ideare-services-grid" id="services-overview" data-services-cards aria-labelledby="service-story-heading">
    <div class="site-wrap service-story-header" data-sp-reveal>
      <div><p class="service-story-eyebrow">Our services</p><h2 id="service-story-heading">Everything you need.<br><em>One team.</em></h2><p class="sp-intro">From the first conversation to the finishing touches, explore the expertise that shapes your space.</p></div>
    </div>
    <div class="site-wrap service-story-grid" aria-label="Our ten services">
      <?php foreach ($offerings as [$file,$alt,$title,$description]): ?>
      <article class="service-card"><div class="service-card-media"><img src="<?= $h($photoRoot . $file) ?>" alt="<?= $h($alt) ?>" loading="lazy" decoding="async"></div><div class="service-card-body"><h3><?= $h($title) ?></h3><p><?= $h($description) ?></p></div></article>
      <?php endforeach; ?>
    </div>
  </section>

  <section class="sx-guidance" id="services-guidance" aria-labelledby="sx-guidance-title">
    <div class="site-wrap sx-guidance-inner">
      <header data-sp-reveal><p class="sx-overline"><span class="sx-overline-rule"></span> YOUR STARTING POINT</p><h2 id="sx-guidance-title">What are <em>you planning?</em></h2><p>Not every project needs every service. Tell us what you are planning and explore a suitable starting point.</p></header>
      <div class="sx-guidance-grid">
        <div class="sx-choice-list" role="group" aria-label="What are you planning?">
          <?php foreach ($choices as $key => $item): ?>
          <button type="button" class="sx-choice<?= $key === $selected ? ' is-selected' : '' ?>" data-sx-choice="<?= $h($key) ?>" aria-pressed="<?= $key === $selected ? 'true' : 'false' ?>"><strong><?= $h($item['label']) ?></strong><small><?= $h($item['hint']) ?></small></button>
          <?php endforeach; ?>
        </div>
        <aside class="sx-guidance-result" aria-live="polite" aria-atomic="true"><p class="sx-mini-label">SUGGESTED STARTING POINT</p><span class="sx-result-mark" aria-hidden="true">↗</span><h3 data-sx-result-title><?= $h($choice['title']) ?></h3><p data-sx-result-copy><?= $h($choice['copy']) ?></p><div class="sx-result-actions"><a data-sx-result-primary class="sx-btn sx-btn-primary" href="<?= $h($choice['primary'][1]) ?>"><?= $h($choice['primary'][0]) ?> <span aria-hidden="true">↗</span></a><a data-sx-result-secondary class="sx-btn sx-btn-quiet" href="<?= $h($choice['secondary'][1]) ?>"><?= $h($choice['secondary'][0]) ?> <span aria-hidden="true">↗</span></a></div><p class="sx-result-note">Your project can begin at the stage that suits you.</p></aside>
      </div>
    </div>
  </section>

  <section class="sp-section sp-close" id="services-contact" aria-labelledby="sp-contact-title"><div class="sp-wrap" data-sp-reveal><p class="sp-kicker">Let's work together</p><h2 id="sp-contact-title">Something beautiful<br>starts with <em>a conversation.</em></h2><p class="sp-intro">Tell us what you have in mind. We can explore the possibilities and discuss a suitable next step.</p><div class="sp-actions"><a class="sp-button sp-primary" href="<?= $h($contactUrl) ?>">Start a conversation ↗</a><a class="sp-button" href="<?= $h($portfolioUrl) ?>">Explore our portfolio ↗</a></div></div></section>
</main>
<script type="application/json" id="sx-services-data"><?= json_encode(['choices'=>$choices], JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT|JSON_UNESCAPED_SLASHES|JSON_INVALID_UTF8_SUBSTITUTE) ?></script>
<?php require __DIR__ . '/../../includes/customer/footer.php'; ?>
