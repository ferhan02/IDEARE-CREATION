<?php
$pageTitle = 'Visit IDEARE | Seremban Office & Cabinetry Workshop';
$pageSeo = [
    'description' => 'Visit IDEARE Creation Design & Build at 16520 Jalan Kuala Sawah, Kampung Puchong, 70300 Seremban, Negeri Sembilan. Get directions to our office and workshop.',
    'path' => '/pages/where-we-are.php',
    'image' => '/assets/images/ideare-logo.png',
    'business' => true,
];
require __DIR__ . '/../includes/customer/header.php';
?>
<main class="visit-page" aria-labelledby="visit-title">
  <section class="visit-info">
    <p class="eyebrow">VISIT IDEARE</p>
    <h1 id="visit-title">Where we are<span>.</span></h1>
    <p class="visit-intro">Visit our office and cabinetry workshop in Seremban.</p>
    <div class="visit-address">
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>
      <div><strong>IDEARE Creation Design &amp; Build</strong><address>16520 Jalan Kuala Sawah, Kampung Puchong,<br>70300 Seremban, Negeri Sembilan</address></div>
    </div>
    <div class="visit-actions">
      <a class="btn primary" href="https://www.google.com/maps/dir/?api=1&amp;destination=2.645643821113305%2C101.93519266151304" target="_blank" rel="noopener noreferrer">Get directions <span aria-hidden="true">↗</span></a>
    </div>
  </section>
  <section class="visit-map" aria-label="IDEARE location map">
    <iframe title="Google Maps showing IDEARE in Seremban" src="https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d350.29385447195887!2d101.93519266151304!3d2.645643821113305!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e1!3m2!1sen!2smy!4v1792573849984!5m2!1sen!2smy" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
  </section>
</main>
<?php require __DIR__ . '/../includes/customer/footer.php'; ?>
