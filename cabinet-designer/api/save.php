<?php
// The legacy 2D writer trusted client pricing and lacked current designer safeguards.
// The active 3D designer uses api/designer3d/save.php instead.
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
if (($_SERVER['REQUEST_METHOD']??'') !== 'POST') {
    header('Allow: POST'); http_response_code(405);
    echo json_encode(['ok'=>false,'error'=>'POST required.']); exit;
}
http_response_code(410);
echo json_encode(['ok'=>false,'error'=>'Legacy design saving is retired. Please use the current IDEARE 3D designer.']);
