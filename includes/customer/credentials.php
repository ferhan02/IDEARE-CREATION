<?php
/* Shared informational component. No loan application or submission fields. */
$credRoot = htmlspecialchars($customerRoot ?? '../', ENT_QUOTES, 'UTF-8');
$credAbout = ($idearePage ?? '') === 'about';
$credCabinet = ($idearePage ?? '') === 'designer';
?>
<div class="ideare-credentials<?= $credAbout ? ' ideare-credentials-editorial' : ' ideare-credentials-compact' ?>">
  <?php if (!$credAbout): ?><h3 class="ic-heading">Contractor &amp; financing information</h3><?php endif; ?>
  <div class="ic-grid"<?= $credAbout ? ' data-ae-reveal' : '' ?>>
    <article class="ic-item">
      <div class="ic-logo"><img src="<?= $credRoot ?>assets/images/credentials/cidb.png" alt="CIDB Malaysia" width="738" height="210" loading="lazy" decoding="async"></div>
      <div class="ic-copy">
        <?php if ($credAbout): ?><p class="ic-eyeline">Contractor registration</p><?php endif; ?>
        <h4>CIDB registered contractor</h4>
        <p>IDEARE is a CIDB-registered contractor. Discuss the applicable registration scope and project requirements with our team.</p>
        <a href="https://mcp.cidb.gov.my/mcp/contractorsearch" target="_blank" rel="noopener noreferrer">Check contractor registration <span aria-hidden="true">↗</span><span class="ic-sr-only"> (opens in a new tab)</span></a>
      </div>
    </article>
    <article class="ic-item">
      <div class="ic-logo"><img src="<?= $credRoot ?>assets/images/credentials/lppsa.png" alt="LPPSA — Lembaga Pembiayaan Perumahan Sektor Awam" width="800" height="338" loading="lazy" decoding="async"></div>
      <div class="ic-copy">
        <?php if ($credAbout): ?><p class="ic-eyeline">Housing financing</p><?php endif; ?>
        <h4>LPPSA housing financing</h4>
        <?php if ($credCabinet): ?>
        <p>Eligible public sector employees can ask about LPPSA financing for qualifying housing renovation projects. Standalone cabinetry and furnishings are not automatically eligible; confirm the scope with LPPSA.</p>
        <?php else: ?>
        <p>Eligible public sector employees can explore LPPSA housing financing for qualifying home construction or renovation. Ask IDEARE about your project scope and quotation requirements.</p>
        <?php endif; ?>
        <a href="https://www.lppsa.gov.my/en/jenis-pembiayaan" target="_blank" rel="noopener noreferrer">Explore financing types <span aria-hidden="true">↗</span><span class="ic-sr-only"> (opens in a new tab)</span></a>
      </div>
    </article>
  </div>
  <p class="ic-disclaimer"<?= $credAbout ? ' data-ae-reveal' : '' ?>>Financing is subject to LPPSA eligibility, permitted works and approval. IDEARE does not issue or approve loans.</p>
</div>
<?php unset($credRoot, $credAbout, $credCabinet); ?>
