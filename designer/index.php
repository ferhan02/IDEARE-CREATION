<?php
// Compatibility route for older IDEARE bookmarks and private design links.
header('Location: ../cabinet-designer/cabinet-designer.php'.(!empty($_SERVER['QUERY_STRING'])?'?'.$_SERVER['QUERY_STRING']:''), true, 302);
exit;
