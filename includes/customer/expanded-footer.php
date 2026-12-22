<?php
/* Shared single-row marketing footer; full credentials remain on About. */
$footerRoot = htmlspecialchars($customerRoot ?? '', ENT_QUOTES, 'UTF-8');
?>
<footer class="site-footer ideare-expanded-footer">
  <div class="ief-shell">
    <span class="ief-copyright">&copy; <?= date('Y') ?> IDEARE</span>
    <a class="ief-credential" href="<?= $footerRoot ?>public/pages/about.php#credentials" aria-label="CIDB registration — view credentials" title="View contractor credentials">
      <img src="<?= $footerRoot ?>assets/images/credentials/cidb.png" alt="CIDB Malaysia" width="738" height="210" loading="lazy" decoding="async">
    </a>
    <div class="ief-contacts" role="group" aria-label="Contact information">
      <a class="ief-contact-link" href="tel:+60122267004" aria-label="Call IDEARE at 012-2267004" title="Call IDEARE"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.1-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.6 3.1a2 2 0 0 1-.6 2.1L7.8 10a16 16 0 0 0 6.2 6.2l1.1-1.3a2 2 0 0 1 2.1-.6l3.1.6a2 2 0 0 1 1.7 2z"/></svg><span class="ief-link-text">012-2267004</span></a>
      <a class="ief-contact-link" href="https://mail.google.com/mail/?view=cm&amp;fs=1&amp;to=idearecreation27%40gmail.com" target="_blank" rel="noopener noreferrer" aria-label="Email idearecreation27@gmail.com using Gmail (opens in a new tab)" title="Email IDEARE"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg><span class="ief-link-text">idearecreation27@gmail.com</span></a>
      <?php if (($idearePage ?? '') === 'location'): ?>
      <a class="ief-contact-link" href="https://www.google.com/maps/search/?api=1&amp;query=Seremban%202%2C%20Negeri%20Sembilan%2C%20Malaysia" target="_blank" rel="noopener noreferrer" aria-label="View Seremban 2 on Google Maps (opens in a new tab)" title="View Seremban 2"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg><span class="ief-link-text">Location</span></a>
      <?php else: ?>
      <a class="ief-contact-link" href="<?= $footerRoot ?>pages/where-we-are.php" aria-label="Find our location" title="Find our location"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg><span class="ief-link-text">Location</span></a>
      <?php endif; ?>
    </div>
    <div class="ief-socials">
          <a href="https://www.facebook.com/share/1CpYmp8dzo/?mibextid=wwXIfr" target="_blank" rel="noopener noreferrer" aria-label="Facebook (opens in a new tab)" title="Facebook"><span class="ief-social-icon"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 21v-8h2.8l.5-3H14V8.1c0-.9.3-1.5 1.6-1.5H17V3.9c-.4-.1-1.5-.2-2.6-.2-2.7 0-4.4 1.6-4.4 4.5V10H7v3h3v8z"/></svg></span></a>
          <a href="https://www.instagram.com/ideare.cd/" target="_blank" rel="noopener noreferrer" aria-label="Instagram (opens in a new tab)" title="Instagram"><span class="ief-social-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".85" fill="currentColor" stroke="none"/></svg></span></a>
          <a href="https://www.tiktok.com/@ideare.cd" target="_blank" rel="noopener noreferrer" aria-label="TikTok (opens in a new tab)" title="TikTok"><span class="ief-social-icon"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M15 3h3c.2 2.3 1.6 3.7 4 4v3.1a8 8 0 0 1-4-1.3v6.4a6.1 6.1 0 1 1-6.8-6.1v3.2a3 3 0 1 0 3.8 2.9V3z" transform="translate(-1 0)"/></svg></span></a>
        </div>
    <a class="ief-privacy" href="<?= $footerRoot ?>pages/privacy.php" aria-label="Privacy Notice / Notis Privasi" title="Privacy Notice / Notis Privasi">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 20 6v6c0 5-4 8-8 10-4-2-8-5-8-10V6l8-3Z"/><path d="m9 12 2 2 4-4"/></svg><span class="ief-link-text">Privacy Notice</span>
    </a>
  </div>
</footer>
<?php unset($footerRoot); ?>
