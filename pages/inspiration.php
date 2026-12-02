<?php
if (!isset($_GET['style']) || !is_string($_GET['style']) || trim($_GET['style']) === '') {header('Location: '.(($_GET['from'] ?? null) === 'cabinet' ? '../cabinet-designer.php#inspiration' : '../index.php#inspiration'), true, 302);exit;}
$pageTitle = 'Interior Inspirations | IDEARE Creation';
$pageStyles = ['assets/css/inspiration/concept-orbit.css'];
$pageScripts = ['assets/js/inspiration/concept-orbit.js?v=20261202-cabinet-phase2'];
require __DIR__ . '/../includes/customer/header.php';
?>
<main class="ci-page" id="main-content"><div id="ci-app" class="ci-app"><div class="ci-shell ci-loading" role="status"><h1>Interior Inspirations</h1><p>Loading your collection…</p></div></div></main>
<?php require __DIR__ . '/../includes/customer/footer.php'; ?>
