<?php
declare(strict_types=1);
if (session_status() !== PHP_SESSION_ACTIVE) session_start();
require_once __DIR__.'/../../config/db.php';
require_once __DIR__.'/../../includes/security/request.php';
function id3_json(array $out, int $status=200): never {
  http_response_code($status); header('Content-Type: application/json; charset=utf-8');
  header('Cache-Control: no-store'); echo json_encode($out, JSON_INVALID_UTF8_SUBSTITUTE); exit;
}
function id3_db(): PDO { $pdo=db(); if(!$pdo) id3_json(['ok'=>false,'error'=>'Database unavailable. Check ideare_db and XAMPP.'],503); return $pdo; }
function id3_csrf(): void {
  if (!ideare_secure_token($_SESSION['id3_csrf']??null, $_SERVER['HTTP_X_CSRF_TOKEN']??null))
    id3_json(['ok'=>false,'error'=>'Session token expired. Reload the designer.'],419);
  if (!ideare_same_origin($_SERVER)) id3_json(['ok'=>false,'error'=>'Invalid request origin.'],403);
}
function id3_request(): array {
  if(($_SERVER['REQUEST_METHOD']??'')!=='POST') id3_json(['ok'=>false,'error'=>'POST required.'],405);
  id3_csrf();
  if(!ideare_json_content_type($_SERVER)) id3_json(['ok'=>false,'error'=>'JSON content type required.'],415);
  if((int)($_SERVER['CONTENT_LENGTH']??0)>2400000) id3_json(['ok'=>false,'error'=>'Design payload too large.'],413);
  $raw=file_get_contents('php://input',false,null,0,2400001);
  if($raw===false) id3_json(['ok'=>false,'error'=>'Unable to read request.'],400);
  if(strlen($raw)>2400000) id3_json(['ok'=>false,'error'=>'Design payload too large.'],413);
  $p=json_decode($raw,true,128);
  if(!is_array($p)) id3_json(['ok'=>false,'error'=>'Invalid JSON.'],422);
  // Current caller is save.php. Validate shapes before its count(), casts and DB transaction.
  $scene=$p['scene']??null; $info=$p['contact']??null;
  if(!is_array($scene)||!is_array($info)||!is_array($scene['room']??null)) id3_json(['ok'=>false,'error'=>'Incomplete design data.'],422);
  if(($info['consent']??null)!==true) id3_json(['ok'=>false,'error'=>'Consent is required to save.'],422);
  if(!ideare_list($scene['cabinets']??null,100,1)) id3_json(['ok'=>false,'error'=>'Please add between 1 and 100 cabinets.'],422);
  if(!ideare_list($scene['vertices']??null,16,3)) id3_json(['ok'=>false,'error'=>'Invalid room outline.'],422);
  foreach($scene['vertices'] as $v){if(!is_array($v)) id3_json(['ok'=>false,'error'=>'Invalid room vertex.'],422);}
  foreach(['features'=>40,'shared'=>40,'extras'=>500] as $key=>$limit){
    if(!ideare_list($scene[$key]??[],$limit)) id3_json(['ok'=>false,'error'=>'Invalid '.$key.' list.'],422);
    foreach($scene[$key]??[] as $entry) if(!is_array($entry)) id3_json(['ok'=>false,'error'=>'Invalid '.$key.' entry.'],422);
  }
  if(isset($scene['room']['backsplashes'])){
    if(!ideare_list($scene['room']['backsplashes'],500)) id3_json(['ok'=>false,'error'=>'Invalid backsplash list.'],422);
    foreach($scene['room']['backsplashes'] as $b) if(!is_array($b)) id3_json(['ok'=>false,'error'=>'Invalid backsplash entry.'],422);
  }
  foreach($scene['cabinets'] as $c){
    if(!is_array($c)||filter_var($c['templateId']??null,FILTER_VALIDATE_INT,['options'=>['min_range'=>1]])===false) id3_json(['ok'=>false,'error'=>'Invalid cabinet template.'],422);
    foreach(['width','height','depth'] as $key) id3_num($c[$key]??null,100,10000,'cabinet '.$key);
    foreach(['thickness'=>[10,50],'x'=>[-20000,20000],'z'=>[-20000,20000],'rotation'=>[-360,360],'mountHeightMm'=>[0,8000],'plinthHeight'=>[0,10000]] as $key=>$range){
      if(isset($c[$key])) id3_num($c[$key],$range[0],$range[1],$key);
    }
    foreach(['shelfPositions','bayShelves','drawerRatios'] as $key) if(isset($c[$key])&&!is_array($c[$key])) id3_json(['ok'=>false,'error'=>'Invalid cabinet configuration.'],422);
  }
  foreach($scene['shared']??[] as $entry){
    if(!ideare_list($entry['cabinetUids']??[],100)) id3_json(['ok'=>false,'error'=>'Invalid cabinet links.'],422);
    foreach($entry['cabinetUids']??[] as $uid) if(!is_string($uid)) id3_json(['ok'=>false,'error'=>'Invalid cabinet link.'],422);
  }
  return $p;
}
function id3_str($v,int $max=255): string { return mb_substr(trim(is_scalar($v)?(string)$v:''),0,$max); }
function id3_num($v, float $low, float $high, string $field): float {
  if(!is_numeric($v)||!is_finite((float)$v)||(float)$v<$low||(float)$v>$high) id3_json(['ok'=>false,'error'=>"Invalid $field."],422);
  return round((float)$v,2);
}
function id3_token_owner(PDO $pdo, int $designId, string $token): bool {
  if(strlen($token)!==64||!ctype_xdigit($token))return false;
  $s=$pdo->prepare('SELECT token_hash FROM designer_access_tokens WHERE design_id=? AND revoked_at IS NULL AND (expires_at IS NULL OR expires_at>NOW())');
  $s->execute([$designId]);$hash=hash('sha256',$token);
  foreach($s->fetchAll(PDO::FETCH_COLUMN) as $valid){if(hash_equals($valid,$hash))return true;}
  return false;
}
