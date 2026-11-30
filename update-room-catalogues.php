<?php
if (PHP_SAPI !== 'cli') { http_response_code(403); exit; }
$root=__DIR__; $check=in_array('--check',$argv,true); $plans=[]; $written=[]; $staged=[]; $pdo=null;
function stopUpdate(string $msg): never { throw new RuntimeException($msg); }
function readSource(string $path): string { $s=@file_get_contents($path); if($s===false)stopUpdate('Missing '.$path); return $s; }
function patchOnce(string $src,string $old,string $new): string {
    if(substr_count($src,$new)===1)return $src;
    if(substr_count($src,$old)!==1)stopUpdate('Missing or ambiguous source anchor: '.substr($old,0,140));
    return str_replace($old,$new,$src);
}
function addPlan(string $rel,string $raw,string $out): void {global $plans,$root;if($raw!==$out)$plans[$rel]=[$root.DIRECTORY_SEPARATOR.$rel,$raw,$out];}
function gitHash(string $s): string {return sha1('blob '.strlen($s)."\0".$s);}
try {
    echo "IDEARE room catalogues r1\nWebsite root: $root\n";
    $m=json_decode(readSource($root.'/room-catalogue-patch.json'),true,512,JSON_THROW_ON_ERROR);
    $rel='assets/js/designer.js';$raw=readSource($root.'/'.$rel);$src=str_replace("\r\n","\n",$raw);$out=$src;
    echo "$rel: ".gitHash($src)."\n";
    foreach($m['js'] as [$old,$new])$out=patchOnce($out,$old,$new);
    foreach(['const ideareRoomTypes=','const ideareRoomRows=','function ideareRoomRenderCatalogue(','function ideareWardrobeModel(','function ideareRoomFridgeCards('] as $v)if(substr_count($out,$v)!==1)stopUpdate('JS verification failed: '.$v);
    addPlan($rel,$raw,$out===$src?$raw:(str_contains($raw,"\r\n")?str_replace("\n","\r\n",$out):$out));
    $rel='assets/css/designer.css';$raw=readSource($root.'/'.$rel);$src=str_replace("\r\n","\n",$raw);$out=$src;$block=$m['css'];
    if(!str_contains($src,$block)){if(str_contains($src,'/* IDEARE room-specific catalogue 2026-11-30 r1 */'))stopUpdate('Room catalogue CSS already exists but was modified.');$out=rtrim($src)."\n\n".$block;}
    addPlan($rel,$raw,$out===$src?$raw:(str_contains($raw,"\r\n")?str_replace("\n","\r\n",$out):$out));
    $rel='designer/index.php';$raw=readSource($root.'/'.$rel);$out=preg_replace_callback('~(<script\s+type="module"\s+src="\.\./assets/js/designer\.js\?v=)([^"\r\n]+)("></script>)~',function($a){return $a[1].'<?= (int) @filemtime(__DIR__.\'/../assets/js/designer.js\') ?>-room-catalogue-r1'.$a[3];},$raw,-1,$count);
    if($count!==1)stopUpdate('Expected exactly one designer.js module tag in designer/index.php.');
    // Marker is rendered by the live page, not the installer. It confirms the actual server path.
    addPlan($rel,$raw,$out);
    echo 'Source checks passed. '.count($plans)." file(s) to update.\n";
    if($check){echo "CHECK ONLY: no database or file changes.\n";exit(0);}
    require_once $root.'/config/db.php';$pdo=db();if(!$pdo instanceof PDO)stopUpdate('Database unavailable. Start MySQL in XAMPP and check config/db.php. Nothing has been changed.');
    $pdo->beginTransaction();
    $categories=$pdo->query('SELECT id,slug FROM cabinet_categories WHERE is_active=1')->fetchAll(PDO::FETCH_KEY_PAIR);$categoryIds=array_flip($categories);
    $find=$pdo->prepare('SELECT id,category_id,is_active FROM cabinet_templates WHERE slug=?');
    $insert=$pdo->prepare('INSERT INTO cabinet_templates (category_id,name,slug,description,geometry_type,construction_type,default_width,default_height,default_depth,min_width,max_width,min_height,max_height,min_depth,max_depth,sort_order,is_active) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)');
    $added=0;$present=0;
    foreach($m['rows'] as $i=>$r){$cat=$categoryIds[$r['category']]??null;if(!$cat)stopUpdate('Missing active category '.$r['category']);$find->execute([$r['slug']]);$old=$find->fetch(PDO::FETCH_ASSOC);if($old){if((int)$old['category_id']!==(int)$cat||!(int)$old['is_active'])stopUpdate('Existing template conflicts: '.$r['slug']);$present++;continue;}
        $insert->execute([$cat,$r['name'],$r['slug'],'IDEARE configurable '.$r['family'].' concept. Site and workshop verification required.',$r['geometry'],'carcass',$r['width'],$r['height'],$r['depth'],200,max(3000,$r['width']),150,max(3500,$r['height']),120,max(1400,$r['depth']),100+$i]);$added++;
    }
    $backup=dirname($root).DIRECTORY_SEPARATOR.'IDEARE-designer-backups'.DIRECTORY_SEPARATOR.'room-catalogue-'.date('Ymd-His').'-'.bin2hex(random_bytes(3));
    foreach($plans as $rel=>[$path,$raw,$out]){$dest=$backup.'/'.$rel;if(!is_dir(dirname($dest))&&!mkdir(dirname($dest),0777,true))stopUpdate('Cannot create backup folder');if(file_put_contents($dest,$raw)!==strlen($raw))stopUpdate('Cannot back up '.$rel);$tmp=$path.'.room-update-'.bin2hex(random_bytes(4)).'.tmp';$staged[$rel]=$tmp;if(file_put_contents($tmp,$out)!==strlen($out))stopUpdate('Cannot stage '.$rel);}
    foreach($plans as $rel=>[$path,$raw,$out]){if(!rename($staged[$rel],$path))stopUpdate('Cannot replace '.$rel);$written[]=$rel;unset($staged[$rel]);if(file_get_contents($path)!==$out)stopUpdate('Post-write check failed: '.$rel);}
    $pdo->commit();
    foreach($written as $rel)echo "UPDATED AND VERIFIED: $rel\n";
    echo "SUCCESS: ".count($written)." file(s) updated; $added templates added, $present already present.\n";
    if($written)echo "Backup: $backup\n";
    echo "Open the live designer, then Ctrl+Shift+R. Select Bedrooms & Walk-in Closets in Define space.\n";
}catch(Throwable $e){if($pdo instanceof PDO&&$pdo->inTransaction())$pdo->rollBack();foreach($written as $rel){[$path,$raw]=$plans[$rel];if(file_put_contents($path,$raw)!==strlen($raw))fwrite(STDERR,"Manual restore required: $path\n");}foreach($staged as $tmp)@unlink($tmp);fwrite(STDERR,"UPDATE STOPPED: ".$e->getMessage()."\n");exit(1);}
