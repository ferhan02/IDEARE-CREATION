<?php
$pageTitle = 'IDEARE Location | Seremban 2, Negeri Sembilan';
$pageSeo = [
    'description' => 'Based in Seremban 2, IDEARE serves Negeri Sembilan, Kuala Lumpur and Selangor. View our general location and contact our team to discuss your project.',
    'path' => '/pages/where-we-are.php',
    'image' => '/assets/images/ideare-logo.png',
    'business' => true,
];
require __DIR__ . '/../includes/customer/header.php';
?>
<main class="visit-page" aria-labelledby="visit-title">
  <section class="visit-info">
    <p class="eyebrow">OUR LOCATION</p>
    <h1 id="visit-title">Where we are<span>.</span></h1>
    <p class="visit-intro">Based in Seremban 2, we serve projects across Negeri Sembilan, Kuala Lumpur and Selangor.</p>
    <div class="visit-address">
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>
      <div><strong>IDEARE Creation Design &amp; Build</strong><address>Seremban 2, Negeri Sembilan</address></div>
    </div>
    <div class="visit-actions">
      <a class="btn primary" href="https://www.google.com/maps/search/?api=1&amp;query=Seremban%202%2C%20Negeri%20Sembilan%2C%20Malaysia" target="_blank" rel="noopener noreferrer">View on Google Maps <span aria-hidden="true">↗</span></a>
    </div>
  </section>
  <section class="visit-map" aria-label="General location map of Seremban 2">
    <iframe title="Google Maps showing Seremban 2, Negeri Sembilan" src="https://www.google.com/maps?q=Seremban%202%2C%20Negeri%20Sembilan%2C%20Malaysia&amp;z=14&amp;t=k&amp;output=embed" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
  </section>
</main>
<?php require __DIR__ . '/../includes/customer/footer.php'; ?>
