<?php
/* Shared marketing footer. Paths use the same customerRoot as the header. */
$footerRoot = htmlspecialchars($customerRoot ?? '', ENT_QUOTES, 'UTF-8');
?>
<footer class="site-footer ideare-expanded-footer">
  <div class="ief-shell">
    <div class="ief-grid">
      <div class="ief-brand">
        <a class="ief-brand-link" href="<?= $footerRoot ?>index.php" aria-label="IDEARE home"><img src="<?= $footerRoot ?>assets/images/ideare-combined.png" alt="IDEARE" width="230" loading="lazy" decoding="async"></a>
        <p>IDEARE Creation Design &amp; Build</p>
        <p class="ief-muted">Architecture &amp; Interior Design</p>
      </div>
      <div class="ief-column" aria-labelledby="ief-credentials">
        <h2 id="ief-credentials">Credentials</h2>
        <div class="ief-credential">
          <img src="<?= $footerRoot ?>assets/images/credentials/cidb.png" alt="CIDB Malaysia" width="738" height="210" loading="lazy" decoding="async"><span>Registered contractor</span>
        </div>
        <div class="ief-credential">
          <img src="<?= $footerRoot ?>assets/images/credentials/lppsa.png" alt="LPPSA" width="800" height="338" loading="lazy" decoding="async"><span>Housing financing information</span>
        </div>
      </div>
      <div class="ief-column" aria-labelledby="ief-contact">
        <h2 id="ief-contact">Contact us</h2>
        <a class="ief-contact-link" href="tel:+60122267004"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.1-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.6 3.1a2 2 0 0 1-.6 2.1L7.8 10a16 16 0 0 0 6.2 6.2l1.1-1.3a2 2 0 0 1 2.1-.6l3.1.6a2 2 0 0 1 1.7 2z"/></svg><span>012-2267004</span></a>
        <a class="ief-contact-link" href="https://mail.google.com/mail/?view=cm&amp;fs=1&amp;to=idearecreation27%40gmail.com" target="_blank" rel="noopener noreferrer" aria-label="Email idearecreation27@gmail.com using Gmail (opens in a new tab)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg><span>idearecreation27@gmail.com</span></a>
        <div class="ief-contact-link"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg><address>16520 Jalan Kuala Sawah, Kampung Puchong,<br>70300 Seremban, Negeri Sembilan</address></div>
        <?php if (($idearePage ?? '') === 'location'): ?>
        <a class="ief-location" href="https://www.google.com/maps/dir/?api=1&amp;destination=2.645643821113305%2C101.93519266151304" target="_blank" rel="noopener noreferrer">Get directions <span aria-hidden="true">↗</span></a>
        <?php else: ?>
        <a class="ief-location" href="<?= $footerRoot ?>pages/where-we-are.php">Find Our Location <span aria-hidden="true">→</span></a>
        <?php endif; ?>
      </div>
      <div class="ief-column" aria-labelledby="ief-social">
        <h2 id="ief-social">Connect with us</h2>
        <div class="ief-socials">
          <a href="https://www.facebook.com/share/1CpYmp8dzo/?mibextid=wwXIfr" target="_blank" rel="noopener noreferrer" aria-label="Facebook (opens in a new tab)" title="Facebook"><span class="ief-social-icon"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 21v-8h2.8l.5-3H14V8.1c0-.9.3-1.5 1.6-1.5H17V3.9c-.4-.1-1.5-.2-2.6-.2-2.7 0-4.4 1.6-4.4 4.5V10H7v3h3v8z"/></svg></span><span>Facebook</span></a>
          <a href="https://www.instagram.com/ideare.cd/" target="_blank" rel="noopener noreferrer" aria-label="Instagram (opens in a new tab)" title="Instagram"><span class="ief-social-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".85" fill="currentColor" stroke="none"/></svg></span><span>Instagram <small>@ideare.cd</small></span></a>
          <a href="https://www.tiktok.com/@ideare.cd" target="_blank" rel="noopener noreferrer" aria-label="TikTok (opens in a new tab)" title="TikTok"><span class="ief-social-icon"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M15 3h3c.2 2.3 1.6 3.7 4 4v3.1a8 8 0 0 1-4-1.3v6.4a6.1 6.1 0 1 1-6.8-6.1v3.2a3 3 0 1 0 3.8 2.9V3z" transform="translate(-1 0)"/></svg></span><span>TikTok <small>@ideare.cd</small></span></a>
        </div>
        <a class="ief-cta" href="https://wa.me/60122267004?text=Hi%20IDEARE%21%20I%20have%20a%20project%20in%20mind." target="_blank" rel="noopener noreferrer">Contact us <span aria-hidden="true">↗</span></a>
      </div>
    </div>
    <div class="ief-bottom"><span>Copyright &copy; <?= date('Y') ?> IDEARE</span><a href="<?= $footerRoot ?>pages/privacy.php">Privacy Notice / Notis Privasi</a><span>Design &amp; Build · Seremban, Malaysia</span></div>
  </div>
</footer>
<?php unset($footerRoot); ?>
