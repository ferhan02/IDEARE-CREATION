<?php
// CLI-only, offline migration. No dependency downloads or database changes.
if (PHP_SAPI !== 'cli') { http_response_code(403); exit; }
const TREE = 'd1ce334250ae3368af6e013c07b35700a7d4925b';
const CAB = 'assets/js/cabinet-designer/';
const HOME = 'assets/js/home-configurator/';
const BASE = [CAB.'designer.js'=>'74a4db85c8418310f0bae5439536bd594da10612', HOME.'home-configurator.js'=>'df18b5ea5d38edd09b40aab717c858a13fd00621'];
function fail(string $s): never { throw new RuntimeException($s); }
function read(string $p): string { $s=@file_get_contents($p); if($s===false)fail('Cannot read '.$p); return $s; }
function put(string $p,string $s): void { if(!is_dir(dirname($p))&&!mkdir(dirname($p),0777,true))fail('Cannot create '.dirname($p)); if(file_put_contents($p,$s,LOCK_EX)!==strlen($s))fail('Cannot write '.$p); }
function gitsha(string $s): string {return sha1('blob '.strlen($s)."\0".$s);}
function lf(string $s): string {return str_replace("\r\n","\n",$s);}
function replaceOne(string $s,string $from,string $to): string {if(substr_count($s,$from)!==1)fail('Unexpected extraction anchor: '.substr($from,0,100)); return str_replace($from,$to,$s);}
function segment(string $s,string $a,string $b): string {$i=strpos($s,$a);if($i===false)fail('Missing start: '.$a);$j=strpos($s,$b,$i+strlen($a));if($j===false)fail('Missing end: '.$b);return substr($s,$i,$j-$i);}
function lines(array $a,int $start,int $end): string {return implode("\n",array_slice($a,$start-1,$end-$start+1))."\n";}
function patchLines(array $a,array $edits): string {usort($edits,fn($x,$y)=>$y[0]<=>$x[0]);foreach($edits as [$start,$end,$replacement])array_splice($a,$start-1,$end-$start+1,$replacement===''?[]:explode("\n",rtrim($replacement,"\n")));return implode("\n",$a);}
function versioned(string $name,string $body): string {return './'.$name.'?v='.substr(hash('sha256',$body),0,16);}
function moduleBody(string $description,string $body,string $exports): string {return "/* IDEARE Phase 4: $description. Extracted from the audited implementation. */\n".$body."\nexport { $exports };\n";}
function makeCab(string $source): array {
 $a=explode("\n",$source);if(count($a)!==3081)fail('Unexpected cabinet line count');
 $mods=[];
 $mods['designer-utils.js']=moduleBody('shared numeric, escaping and identity helpers',lines($a,24,29),'safe, n, clamp, uuid, deep, roomShapes');
 $mods['designer-room-catalogue.js']=moduleBody('room families, templates and navigation metadata',lines($a,481,485).lines($a,488,491),'ideareRoomTypes, ideareRoomFamilies, ideareRoomRows, ideareRoomMeta, ideareNormalizeRoom, ideareRoomMenus, ideareRoomMenu, ideareRoomIcon');
 $mods['designer-product-catalogue.js']=moduleBody('appliance, dining and accessory profiles',lines($a,1007,1092),'products, productById, findProfile');
 $mods['designer-geometry.js']=moduleBody('footprint transforms, polygon overlap, joined wall outlines and magnetic snap',lines($a,381,388).lines($a,2549,2560).lines($a,2577,2578),'v6World, v6ConvexOverlap, ideareSolidWall, ideareWallPolygon, ideareMagnet');
 $mods['designer-space-geometry.js']=moduleBody('room outline validation and edge editing',lines($a,2315,2315).lines($a,2320,2326),'MIN, MAX, EDGE, round, limit, area, cross, validPoly, intersect, moveEdge, bounds, candidate');
 $mods['designer-space-finishes.js']=moduleBody('floor and wall finish catalogue factory',"function createSpaceFinishes(){\n".lines($a,2331,2346)."return {floors,wallFinishes,all,byId,legacyFloor};\n}\n",'createSpaceFinishes');
 $mods['designer-backsplash.js']=moduleBody('backsplash palette, swatches and texture cache',lines($a,1,1).lines($a,6,6).lines($a,2054,2073),'v7Splash, ideareSplashPreview, v7Swatch, v7SplashMaterial');
 // Keep original dependencies and version strings. Three.js is imported by the original line 6.
 if(!str_contains($mods['designer-backsplash.js'],"import * as THREE from 'three';"))fail('Unexpected Three.js import');
 $imports=[
 'designer-utils.js'=>'{ safe, n, clamp, uuid, deep, roomShapes }',
 'designer-room-catalogue.js'=>'{ ideareRoomTypes, ideareRoomFamilies, ideareRoomRows, ideareRoomMeta, ideareNormalizeRoom, ideareRoomMenus, ideareRoomMenu, ideareRoomIcon }',
 'designer-product-catalogue.js'=>'* as productCatalogue',
 'designer-geometry.js'=>'{ v6World, v6ConvexOverlap, ideareSolidWall, ideareWallPolygon, ideareMagnet }',
 'designer-space-geometry.js'=>'* as spaceGeometry',
 'designer-space-finishes.js'=>'{ createSpaceFinishes }',
 'designer-backsplash.js'=>'{ v7Splash, ideareSplashPreview, v7Swatch, v7SplashMaterial }'];
 $header="/* IDEARE Phase 4: explicit, independently maintained modules. */\n";
 foreach($imports as $name=>$spec)$header.="import $spec from '".versioned($name,$mods[$name])."';\n";
 $new=patchLines($a,[ [1,1,$header],[24,29,''],[381,388,''],[481,485,''],[488,491,''],[1007,1092,'const {products,productById,findProfile}=productCatalogue;'],[2054,2073,''],[2315,2315,'const {MIN,MAX,EDGE,round,limit,area,cross,validPoly,intersect,moveEdge,bounds,candidate}=spaceGeometry;'],[2320,2326,''],[2331,2346,'const {floors,wallFinishes,all,byId,legacyFloor}=createSpaceFinishes();'],[2549,2560,''],[2577,2578,''] ]);
 $out=[CAB.'designer.js'=>$new];foreach($mods as $n=>$s)$out[CAB.$n]=$s;return $out;
}
function makeHome(string $source): array {
 $a=explode("\n",$source);if(count($a)!==185)fail('Unexpected home configurator line count');
 $money=segment($source,'money=n=>',',copy=');
 $copy=segment($source,'copy=o=>',';let floors=');
 $snap=segment($source,'snap=n=>',', list=');
 $rect=segment($source,'rect=(type,', ';const models=');
 $roomType=segment($source,'const roomType=t=>',"\nconst fixedStructure=");
 $area=segment($source,'function area(){','function costs(){');
 $costs=segment($source,'function costs(){','const roomType=');
 $estimate=replaceOne($area,'function area(){','function area(floors){');
 $estimate.=replaceOne($costs,'function costs(){let a=area(),','function costs(floors,tier,terrain,siteCondition,utilities){let a=area(floors),');
 foreach(['tier'=>'tier','terrain'=>'terrain','site'=>'siteCondition','utilities'=>'utilities'] as $key=>$param)$estimate=replaceOne($estimate,"\$('{$key}').value",$param);
 $validation=segment($source,'function restore(s){','floors=s.floors.map(');
 $validation=replaceOne($validation,'function restore(s){','function validatePlan(s,knownType){')."}\n";
 $roof=lines($a,115,118);
 $lot=lines($a,161,163);
 $lot=replaceOne($lot,'function transformLot(source,mode,dx,dy,rotate){','function transformLot(source,mode,dx,dy,rotate,bounds,checkTransition){');
 $mods=[
 'home-plan-geometry.js'=>moduleBody('grid snapping, room footprints, linked roofs and lot transformations',"const $copy;\nconst $snap;\nconst $rect;\n$roomType\n".$roof.$lot,'copy, snap, rect, roomType, resizeRoofWalls, included, transformLot'),
 'home-estimate.js'=>moduleBody('built-up area and project estimate calculations',"const $money;\n".$estimate,'money, area, costs'),
 'home-plan-validation.js'=>moduleBody('saved plan validation without DOM or storage side effects',$validation,'validatePlan')];
 $new=$source;
 $new=replaceOne($new,','.$money.','.$copy,'');
 $new=replaceOne($new,', '.$snap,'');
 $new=replaceOne($new,', '.$rect,'');
 $new=replaceOne($new,$roomType,'');
 $new=replaceOne($new,$area.$costs,"function area(){return planArea(floors)}function costs(){return estimateCosts(floors,\$('tier').value,\$('terrain').value,\$('site').value,\$('utilities').value)}");
 $originalValidation=segment($source,'function restore(s){','floors=s.floors.map(');
 $new=replaceOne($new,$originalValidation,'function restore(s){validatePlan(s,knownType);');
 $new=replaceOne($new,$roof,'');
 $new=replaceOne($new,lines($a,161,163),"function transformLot(source,mode,dx,dy,rotate){return transformPlanLot(source,mode,dx,dy,rotate,bounds,checkTransition);}\n");
 $header="/* IDEARE Phase 4: pure plan operations are imported rather than embedded in editor state. */\n";
 foreach(['home-plan-geometry.js'=>'{ copy, snap, rect, roomType, resizeRoofWalls, included, transformLot as transformPlanLot }','home-estimate.js'=>'{ money, area as planArea, costs as estimateCosts }','home-plan-validation.js'=>'{ validatePlan }'] as $name=>$spec)$header.="import $spec from '".versioned($name,$mods[$name])."';\n";
 $out=[HOME.'home-configurator.js'=>$header.$new];foreach($mods as $n=>$s)$out[HOME.$n]=$s;return $out;
}
function build(array $original): array {return makeCab(lf($original[CAB.'designer.js']))+makeHome(lf($original[HOME.'home-configurator.js']));}
function loadOriginal(string $root): array {
 $o=[];foreach(BASE as $p=>$hash){$s=read($root.'/'.$p);if(gitsha($s)!==$hash&&gitsha(lf($s))!==$hash)fail("Source differs from audited GitHub version: $p. No changes made. Restore the audited version or request a new migration.");$o[$p]=$s;}return $o;
}
function checkImports(array $out,string $root): void {
 foreach($out as $p=>$s){if(!preg_match_all('/\bfrom\s+[\x27\x22](\.\/[^\x27\x22]+)[\x27\x22]/',$s,$matches))continue;
 foreach($matches[1] as $rel){$target=dirname($p).'/'.explode('?',substr($rel,2),2)[0];if(!isset($out[$target])&&!is_file($root.'/'.$target))fail('Missing module: '.$target);}}
}
function checkNode(array $out): void {
 // Optional: PHP/XAMPP is sufficient for installation, Node adds local JS parser checks.
 if(!function_exists('exec')){echo "Node checks skipped (exec unavailable).\n";return;}
 $cmd=PHP_OS_FAMILY==='Windows'?'where node 2>NUL':'command -v node 2>/dev/null';$result=[];$code=1;exec($cmd,$result,$code);if($code!==0||!$result){echo "Node not installed: JavaScript parser checks skipped.\n";return;}
 $node=trim($result[0]);$tmp=tempnam(sys_get_temp_dir(),'ideare4-');if($tmp===false)fail('Cannot create syntax-check temporary file');$file=$tmp.'.mjs';
 try{foreach($out as $p=>$s){put($file,$s);$log=[];$rc=0;exec(escapeshellarg($node).' --check '.escapeshellarg($file).' 2>&1',$log,$rc);if($rc!==0)fail("JS syntax check failed for $p:\n".implode("\n",$log));}echo "Node syntax checks passed for ".count($out)." scripts.\n";}finally{@unlink($tmp);@unlink($file);}
}
function report(array $original,array $out): string {
 $r="# JavaScript Phase 4: configurator modularization\n\nAudited Git tree: `".TREE."`.\n\n";
 foreach(BASE as $p=>$sha)$r.="- `$p`: ".strlen($original[$p])." bytes before; ".strlen($out[$p])." bytes after.\n";
 $r.="\n## Extracted modules\n\n";foreach($out as $p=>$s)if(!isset(BASE[$p]))$r.="- `$p` (".strlen($s)." bytes).\n";
 $r.="\nThe entry points, PHP paths, existing Three.js imports, module import maps, storage schemas, units and API contracts remain unchanged. New modules are siblings so relative texture URLs retain their meaning. New imports use content hashes. Shared editor state, startup sequence, event handlers, rendering wrappers and asynchronous persistence remain in the existing entry points. Further architectural splitting should follow browser regression testing.\n";return $r;
}
function run(string $mode,string $root,string $backup): void {
 if(!is_file($root.'/index.php')||!is_file($root.'/designer/index.php')||!is_file($root.'/home-configurator/build.php'))fail('Place this installer folder directly inside the IDEARE website root.');
 $manifest=$backup.'/manifest.json';
 if($mode==='rollback'){
  if(!is_file($manifest))fail('No Phase 4 backup found.');$m=json_decode(read($manifest),true,512,JSON_THROW_ON_ERROR);
  foreach($m['after'] as $p=>$hash){if(!is_file($root.'/'.$p)||hash('sha256',read($root.'/'.$p))!==$hash)fail("Rollback refused: $p has changed or is missing. Back up your newer work before restoring manually.");}
  foreach($m['before'] as $p=>$hash){$s=read($backup.'/original/'.$p);if(hash('sha256',$s)!==$hash)fail('Backup corrupted: '.$p);}
  foreach($m['before'] as $p=>$hash)put($root.'/'.$p,read($backup.'/original/'.$p));
  foreach($m['after'] as $p=>$hash)if(!isset($m['before'][$p])&&!unlink($root.'/'.$p))fail('Could not remove '.$p);
  if(!rename($manifest,$backup.'/rolled-back-'.date('Ymd-His').'.json'))fail('Rollback completed, but unable to archive manifest.');echo "Original entry points restored. New modules removed.\n";return;
 }
 if(!in_array($mode,['check','apply'],true))fail('Use check, apply or rollback.');
 if(is_file($manifest))fail('A Phase 4 backup already exists. Roll back first if necessary.');
 $original=loadOriginal($root);$out=build($original);
 $out['docs/javascript-phase4.md']=report($original,$out);
 foreach($out as $p=>$s)if(!isset($original[$p])&&file_exists($root.'/'.$p))fail('New file already exists: '.$p);
 checkImports($out,$root);checkNode(array_filter($out,fn($p)=>str_ends_with($p,'.js'),ARRAY_FILTER_USE_KEY));
 foreach($out as $p=>$s)echo (isset($original[$p])?'UPDATE ':'CREATE ').$p.' ('.strlen($s)." bytes)\n";
 if($mode==='check'){echo "Preflight passed. No website files modified.\n";return;}
 echo "Apply migration? Type YES: ";if(trim((string)fgets(STDIN))!=='YES'){echo "Cancelled.\n";return;}
 // Recheck the source and all target paths after confirmation.
 if(loadOriginal($root)!==$original)fail('Source changed during confirmation.');foreach($out as $p=>$s)if(!isset($original[$p])&&file_exists($root.'/'.$p))fail('Target appeared during confirmation: '.$p);
 $m=['before'=>[],'after'=>[]];put($backup.'/.htaccess',"Require all denied\n");foreach($original as $p=>$s){put($backup.'/original/'.$p,$s);$m['before'][$p]=hash('sha256',$s);}foreach($out as $p=>$s)$m['after'][$p]=hash('sha256',$s);
 // Write new dependencies first; entry points last. Restore originals on any write failure.
 $written=[];try{foreach($out as $p=>$s)if(!isset($original[$p])){$written[]=$p;put($root.'/'.$p,$s);}foreach($original as $p=>$s)put($root.'/'.$p,$out[$p]);put($manifest,json_encode($m,JSON_PRETTY_PRINT|JSON_UNESCAPED_SLASHES|JSON_THROW_ON_ERROR));}catch(Throwable $e){foreach($original as $p=>$s)put($root.'/'.$p,$s);foreach($written as $p)if(is_file($root.'/'.$p))unlink($root.'/'.$p);if(is_file($manifest))unlink($manifest);throw $e;}
 echo "Phase 4 applied. Backup saved inside installer folder.\n";
}
if(realpath($_SERVER['SCRIPT_FILENAME']??'')===__FILE__){try{$root=realpath(__DIR__.'/..');if($root===false)fail('Root not found.');echo 'IDEARE Phase 4 | '.$root."\nAudited tree: ".TREE."\n\n";run($argv[1]??'check',$root,__DIR__.'/backup');}catch(Throwable $e){fwrite(STDERR,'ERROR: '.$e->getMessage()."\n");exit(1);}}
