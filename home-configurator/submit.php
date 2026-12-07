<?php
/* IDEARE_ROOF_OVERHANG_CAP_MEASURE_20261204 */
/* IDEARE_PREVIEW_READY_DIMENSIONS_20261204 */
/* IDEARE_SOFT_DRAG_ROOM_LABEL_NO_PRICING_20261204 */
declare(strict_types=1);
/* IDEARE WALL EDIT 20261202 */
require_once __DIR__.'/../includes/security/request.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
function fail(string $message,int $code=400): never {http_response_code($code);echo json_encode(['error'=>$message]);exit;}
if(($_SERVER['REQUEST_METHOD']??'')!=='POST')fail('POST required',405);
if(!ideare_same_origin($_SERVER))fail('Invalid request origin',403);
if(!ideare_json_content_type($_SERVER))fail('JSON content type required',415);
if((int)($_SERVER['CONTENT_LENGTH']??0)>500000)fail('Plan too large',413);
$raw=file_get_contents('php://input',false,null,0,500001);
if($raw===false)fail('Unable to read plan');
if(strlen($raw)>500000)fail('Plan too large',413);
$d=json_decode($raw,true,128);
if(!is_array($d)||!is_array($d['contact']??null)||!is_array($d['plan']??null))fail('Invalid concept',422);
$c=$d['contact'];
foreach(['name'=>120,'phone'=>50,'location'=>200] as $k=>$max){if(!is_string($c[$k]??null)||trim($c[$k])===''||strlen($c[$k])>$max)fail('Invalid contact details',422);}
if(($c['consent']??'')!=='on')fail('Consent required',422);
$plan=$d['plan'];$floors=$plan['floors']??null;
if(!ideare_list($floors,8,1)||!is_array($plan['settings']??null))fail('Invalid floor plan',422);
if(!in_array($plan['version']??null,[1,2],true))fail('Unsupported plan version',422);
if(!is_int($plan['level']??null)||$plan['level']<0||$plan['level']>=count($floors))fail('Invalid floor selection',422);
$allowed=['Room','Wet kitchen','Ground-floor suite','Door','Window','Wall','Fence','Tiles','Patio','Car porch','Pool','Foundation','Stairs','Roof','Column','Plant','Vehicle'];
$ground=['Pool','Foundation','Fence','Car porch','Patio','Ground-floor suite','Plant','Vehicle'];
$count=0;
foreach($floors as $level=>$floor){
    if(!ideare_list($floor,1500))fail('Invalid floor objects',422);
    foreach($floor as $o){
        if(!is_array($o)||!in_array($o['type']??null,$allowed,true))fail('Invalid construction object',422);
        if($level>0&&in_array($o['type'],$ground,true))fail('Ground-level object on upper floor',422);
        foreach(['x','y','w','h'] as $k){$v=$o[$k]??null;if((!is_int($v)&&!is_float($v))||!is_finite((float)$v)||abs($v)>100)fail('Invalid construction geometry',422);}
        if(in_array($o['type'],['Wall','Fence'],true)){
            if(hypot($o['w'],$o['h'])<.15||min(abs($o['w']),abs($o['h']))>=.006)fail('Invalid wall or fence geometry',422);
        }else{ $min=in_array($o['type'],['Pool','Stairs'],true)?.5:.15;if($o['w']<$min||$o['h']<$min)fail('Invalid construction size',422); }
        if($o['type']==='Vehicle'){
            $specs=['audi-rs6'=>[1.95,5.00,1.46],'nissan-gtr'=>[1.90,4.71,1.37]];
            $id=$o['vehicleId']??null;$angle=$o['angle']??null;
            if(!is_string($id)||!isset($specs[$id])||(!is_int($angle)&&!is_float($angle))||!is_finite((float)$angle)||$angle<0||$angle>=360)fail('Invalid vehicle model or angle',422);
            foreach(['w','h','height'] as $i=>$k){$v=$o[$k]??null;if((!is_int($v)&&!is_float($v))||!is_finite((float)$v)||abs($v-$specs[$id][$i])>=.00001)fail('Invalid vehicle dimensions',422);}
        }
        // IDEARE_WALL_MAGNET_QUARTER_TURN_20261203
        foreach(['roofWest','roofEast','roofNorth','roofSouth'] as $key){if(array_key_exists($key,$o)){$v=$o[$key];if($o['type']!=='Roof'||(!is_int($v)&&!is_float($v))||!is_finite((float)$v)||$v<.09||$v>1.2)fail('Invalid roof overhang',422);}}
        if(array_key_exists('roofCap',$o)&&($o['type']!=='Roof'||!in_array($o['roofCap'],['rounded','angular','folded'],true)))fail('Invalid roof capping',422);
        if(array_key_exists('roofCapColor',$o)&&($o['type']!=='Roof'||!is_string($o['roofCapColor'])||!preg_match('/^#[0-9a-f]{6}$/i',$o['roofCapColor'])))fail('Invalid roof capping colour',422);
        if(array_key_exists('roofRise',$o)){ $rise=$o['roofRise']; if($o['type']!=='Roof'||($o['style']??'')!=='gable'||(!is_int($rise)&&!is_float($rise))||!is_finite((float)$rise)||$rise<.55||$rise>2.6)fail('Invalid roof rise',422); }
        if(array_key_exists('stairAxis',$o)&&($o['type']!=='Stairs'||!in_array($o['stairAxis'],['x','z'],true)))fail('Invalid stair direction',422);
        if(array_key_exists('stairReverse',$o)&&($o['type']!=='Stairs'||!is_bool($o['stairReverse'])))fail('Invalid stair direction',422);
        if(array_key_exists('floorTurn',$o)&&($o['type']!=='Tiles'||!is_int($o['floorTurn'])||$o['floorTurn']<0||$o['floorTurn']>3))fail('Invalid floor orientation',422);
        foreach(['doorOpen','hingeRight','swingReverse'] as $key){if(array_key_exists($key,$o)&&(!(($o['type']==='Door'&&in_array($o['style']??'single',$key==='doorOpen'?['','single','double','sliding','folding']:['','single','double'],true))||($key==='doorOpen'&&$o['type']==='Fence'&&($o['style']??'')==='gate'&&preg_match('/^gate-my-(0[1-9]|1[0-8])$/',(string)($o['catalogueId']??'')))||($key==='doorOpen'&&$o['type']==='Window'&&in_array($o['catalogueId']??'',['window-reference-002','window-reference-006','window-reference-031','window-reference-032','window-reference-033','window-reference-034','window-reference-038','window-reference-043','window-reference-044','window-reference-050','window-reference-052','window-reference-054','window-reference-056','window-reference-063','window-reference-064','window-reference-065','window-reference-073','window-reference-074','window-reference-080','window-reference-081','window-reference-084','window-reference-086','window-reference-092','window-reference-094','window-reference-096','window-reference-100','window-reference-102'],true)))||!is_bool($o[$key])))fail('Invalid door pose',422);}
        if(array_key_exists('sill',$o)){ $sill=$o['sill']; $height=$o['height']??1.2; if($o['type']!=='Window'||(!is_int($sill)&&!is_float($sill))||!is_finite((float)$sill)||$sill<0||(!is_int($height)&&!is_float($height))||!is_finite((float)$height)||$sill+max(.4,min(1.85,$height))>2.806)fail('Invalid window elevation',422); }
        $count++;
    }
}
if($count===0)fail('Add at least one construction object before submitting',422);
// Session-based throttling is a basic safeguard; production also needs edge/IP limits.
if(session_status()!==PHP_SESSION_ACTIVE&&!session_start())fail('Session unavailable',503);
$now=time();$recent=$_SESSION['ideare_home_lead_times']??[];
$recent=is_array($recent)?array_values(array_filter($recent,fn($t)=>is_int($t)&&$t>$now-600)):[];
if(count($recent)>=5||($recent&&$now-max($recent)<15)){header('Retry-After: 60');fail('Please wait before submitting again',429);}
// Ignore obsolete pricing fields from older clients; retain the submitted design.
unset($d['estimate'],$d['plan']['settings']['budget'],$d['plan']['settings']['tier']);
$docroot=realpath($_SERVER['DOCUMENT_ROOT']??'');
if($docroot===false)fail('Lead storage unavailable',503);
$dir=getenv('IDEARE_HOME_LEAD_DIR')?:dirname($docroot).DIRECTORY_SEPARATOR.'ideare-home-leads';
if(!is_dir($dir)&&!@mkdir($dir,0700,true)&&!is_dir($dir))fail('Lead storage unavailable',503);
$resolved=realpath($dir);if($resolved===false)fail('Lead storage unavailable',503);
$norm=static fn($p)=>rtrim(str_replace('\\','/',$p),'/');
$a=$norm($resolved);$b=$norm($docroot);if(PHP_OS_FAMILY==='Windows'){$a=strtolower($a);$b=strtolower($b);}
if($a===$b||str_starts_with($a,$b.'/'))fail('Lead storage must be outside the public web root',503);
$ref=bin2hex(random_bytes(12));$d['received_at']=gmdate('c');$d['reference']=$ref;
$json=json_encode($d,JSON_UNESCAPED_UNICODE|JSON_PRETTY_PRINT|JSON_INVALID_UTF8_SUBSTITUTE);
$path=$resolved.DIRECTORY_SEPARATOR.$ref.'.json';
if($json===false)fail('Invalid concept data',422);
if(@file_put_contents($path,$json,LOCK_EX)!==strlen($json)){@unlink($path);fail('Unable to store concept',503);}
$_SESSION['ideare_home_lead_times']=[...$recent,$now];session_write_close();
echo json_encode(['reference'=>$ref]);
