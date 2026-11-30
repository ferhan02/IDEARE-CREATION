@echo off
setlocal EnableExtensions DisableDelayedExpansion
cd /d "%~dp0"
set "PHP_EXE=C:\xampp\php\php.exe"
if not exist "%PHP_EXE%" set "PHP_EXE=%~dp0..\..\php\php.exe"
if not exist "%PHP_EXE%" set "PHP_EXE=php.exe"
"%PHP_EXE%" -v >nul 2>&1
if errorlevel 1 (
    echo PHP CLI was not found. Install XAMPP or add its php folder to PATH.
    pause
    exit /b 1
)
if not exist "assets\js\designer.js" (
    echo Put this BAT file in the IDEARE CREATION root folder first.
    pause
    exit /b 1
)
set "PAYLOAD=%TEMP%\ideare-update-%RANDOM%-%RANDOM%.php"
"%PHP_EXE%" -r "$s=file_get_contents($argv[1]); $p=strpos($s,chr(10).'<'.'?php'); if($p===false)exit(1); if(file_put_contents($argv[2],substr($s,$p+1))===false)exit(1);" "%~f0" "%PAYLOAD%"
if errorlevel 1 (
    echo Could not extract installer payload.
    del /q "%PAYLOAD%" 2>nul
    pause
    exit /b 1
)
"%PHP_EXE%" "%PAYLOAD%" "%~dp0." "%~1"
set "RESULT=%ERRORLEVEL%"
del /q "%PAYLOAD%" 2>nul
echo.
if "%RESULT%"=="0" (
    echo Finished. Refresh the designer using Ctrl+F5.
) else (
    echo Installer returned code %RESULT%. Read the message above.
)
echo You may delete this BAT after installation. Keep your backups until verified.
pause
exit /b %RESULT%
<?php
// IDEARE local updater. Executed using XAMPP PHP CLI, not the web server.
error_reporting(E_ALL);
$root = rtrim($argv[1] ?? '', "\\/");
$js = $root . '/assets/js/designer.js';
$index = $root . '/designer/index.php';
$manifest = $root . '/assets/js/ideare-jubin-backsplash.js';
$out = $root . '/assets/images/jubin-backsplash';
function readText($path) {
    $s = file_get_contents($path);
    if ($s === false) throw new RuntimeException('Cannot read '.$path);
    return $s;
}
function putFile($path, $data) {
    $tmp = $path.'.ideare-tmp-'.bin2hex(random_bytes(4));
    if (file_put_contents($tmp, $data, LOCK_EX) !== strlen($data)) { @unlink($tmp); throw new RuntimeException('Cannot write '.$path); }
    if (!rename($tmp, $path)) { @unlink($tmp); throw new RuntimeException('Cannot replace '.$path); }
}
function replaceOnce($s,$from,$to) {
    if (substr_count($s,$from)!==1) throw new RuntimeException('Unexpected designer version: '.$from);
    return str_replace($from,$to,$s);
}
function backup($path) {
    if (!file_exists($path.'.before-ideare-r2') && !copy($path,$path.'.before-ideare-r2')) throw new RuntimeException('Cannot back up '.$path);
}
function setVersion($s,$version) {
    return preg_replace("~(import ideareJubinFinishes from '\\./ideare-jubin-backsplash\\.js)(?:\\?v=[a-zA-Z0-9]+)?(';)?~", '$1?v='.$version."';", $s, 1);
}
function patchDesigner($js,$index,$manifest) {
    if (!is_file($js) || !is_file($index)) throw new RuntimeException('Extract the BAT into the IDEARE CREATION root folder first.');
    $s = str_replace("\r\n","\n",readText($js));
    $old = $s;
    $marker='/* IDEARE room-specific catalogue 2026-11-30 r1 */';
    $fixed='/* IDEARE room catalogue module scope r2 */';
    if (strpos($s,$marker)!==false) {
        $start=strpos($s,$marker); $end=strpos($s,"\n\nconst roomKind=ideareNormalizeRoom;",$start);
        if ($end===false) throw new RuntimeException('Room catalogue end marker not found.');
        $block=substr($s,$start,$end-$start);
        $s=substr($s,0,$start).substr($s,$end);
        $anchor='/* IDEARE Design Studio: extension to the repository';
        $s=replaceOnce($s,$anchor,str_replace($marker,$fixed,$block)."\n\n".$anchor);
    } elseif (strpos($s,$fixed)===false) throw new RuntimeException('Unknown room catalogue version. No changes applied.');
    if (strpos($s,'ideare-floating-remove')===false) {
        $anchor='hud.append(resizeButton);';
        $s=replaceOnce($s,$anchor,$anchor."\n".<<<'JS'
const floatingRemove=document.createElement('button');floatingRemove.type='button';floatingRemove.id='ideare-floating-remove';floatingRemove.title='Remove selected item';floatingRemove.setAttribute('aria-label','Remove selected item');floatingRemove.textContent='⌫';hud.append(floatingRemove);floatingRemove.addEventListener('click',e=>{e.stopPropagation();const target=selected()?$('#remove'):extraSelected()?$('#extra-remove'):null;if(target)target.click();});
JS
        );
    }
    if (strpos($s,'import ideareJubinFinishes')===false) {
        $s="import ideareJubinFinishes from './ideare-jubin-backsplash.js';\n".ltrim($s,"\xEF\xBB\xBF");
        $anchor='const v7SplashImages=new Map(),v7SplashTextures=new Map();';
        $s=replaceOnce($s,$anchor,"v7Splash.push(...ideareJubinFinishes);\n".$anchor."\n".<<<'JS'
function ideareSplashPreview(p){return p.image?new URL(p.image,import.meta.url).href:v7Swatch(p).toDataURL('image/png');}
JS
        );
        $s=str_replace(['${v7Swatch(p).toDataURL(\'image/png\')}','${v7Swatch(f).toDataURL(\'image/png\')}'],['${ideareSplashPreview(p)}','${ideareSplashPreview(f)}'],$s);
        $s=replaceOnce($s,'const tex=new THREE.CanvasTexture(v7Swatch(p));','const tex=p.image?new THREE.TextureLoader().load(new URL(p.image,import.meta.url).href):new THREE.CanvasTexture(v7Swatch(p));');
    }
    $catalog=is_file($manifest)?readText($manifest):"export default [];\n";
    $s=setVersion($s,substr(hash('sha256',$catalog),0,16));
    $p=readText($index); $next=str_replace('-room-catalogue-r1','-room-catalogue-r2',$p);
    // All expected anchors must pass before touching original files.
    if ($s!==$old) backup($js);
    if ($next!==$p) backup($index);
    if (!is_file($manifest)) putFile($manifest,$catalog);
    if ($s!==$old) putFile($js,$s);
    if ($next!==$p) putFile($index,$next);
    echo "Designer patch applied. Original files backed up with .before-ideare-r2 suffix.\n";
}
function getUrl($url) {
    if (parse_url($url,PHP_URL_SCHEME)!=='https') throw new RuntimeException('Non-HTTPS URL rejected');
    $headers=[];
    if (function_exists('curl_init')) {
        $ch=curl_init($url);
        curl_setopt_array($ch,[CURLOPT_RETURNTRANSFER=>true,CURLOPT_FOLLOWLOCATION=>true,CURLOPT_MAXREDIRS=>5,CURLOPT_CONNECTTIMEOUT=>15,CURLOPT_TIMEOUT=>45,CURLOPT_USERAGENT=>'IDEARE partner catalogue importer/1.0',CURLOPT_HEADERFUNCTION=>function($ch,$line)use(&$headers){if(stripos($line,'HTTP/')===0)$headers=[];elseif(strpos($line,':')!==false){[$k,$v]=explode(':',$line,2);$headers[strtolower(trim($k))]=trim($v);}return strlen($line);},CURLOPT_PROTOCOLS=>CURLPROTO_HTTPS,CURLOPT_REDIR_PROTOCOLS=>CURLPROTO_HTTPS]);
        $body=curl_exec($ch);$status=curl_getinfo($ch,CURLINFO_HTTP_CODE);$error=curl_error($ch);curl_close($ch);
        if($body===false||$status<200||$status>=300)throw new RuntimeException('HTTP '.$status.' '.$error.' '.$url);
    } else {
        $ctx=stream_context_create(['http'=>['timeout'=>45,'user_agent'=>'IDEARE partner catalogue importer/1.0','follow_location'=>0,'ignore_errors'=>true]]);
        $body=@file_get_contents($url,false,$ctx);
        $h=$http_response_header??[];
        if($body===false||!preg_match('~^HTTP/\\S+ 2\\d\\d~',$h[0]??''))throw new RuntimeException('Request failed: '.$url);
        foreach($h as $line)if(strpos($line,':')!==false){[$k,$v]=explode(':',$line,2);$headers[strtolower(trim($k))]=trim($v);}
    }
    return [$body,$headers];
}
function pages($endpoint,$params) {
    $base='https://jubincantik.com/wp-json/wc/store/v1/';
    for($page=1;$page<=1000;$page++) {
        [$raw,$headers]=getUrl($base.$endpoint.'?'.http_build_query($params+['page'=>$page,'per_page'=>100]));
        $rows=json_decode($raw,true,512,JSON_THROW_ON_ERROR);
        if(!is_array($rows)||array_values($rows)!==$rows)throw new RuntimeException('Unexpected catalogue response');
        foreach($rows as $row)yield $row;
        if(count($rows)<100||$page>=(int)($headers['x-wp-totalpages']??1000))return;
        usleep(500000);
    }
    throw new RuntimeException('Catalogue pagination limit reached');
}
function jsonText($value) {return json_encode($value,JSON_PRETTY_PRINT|JSON_UNESCAPED_SLASHES|JSON_INVALID_UTF8_SUBSTITUTE|JSON_THROW_ON_ERROR)."\n";}
function importJubin($out,$manifest,$js) {
    echo "Fetching Jubin Cantik backsplash catalogue...\n";
    $cats=iterator_to_array(pages('products/categories',['hide_empty'=>'false']),false);$ids=[];
    foreach($cats as $c)if(($c['slug']??'')==='kitchen-backsplash-tile')$ids[(int)$c['id']]=true;
    if(!$ids)throw new RuntimeException('Supplier category not found. Existing catalogue retained.');
    do{$count=count($ids);foreach($cats as $c)if(isset($ids[(int)($c['parent']??0)]))$ids[(int)$c['id']]=true;}while(count($ids)>$count);
    $products=[];foreach(array_keys($ids) as $id)foreach(pages('products',['category'=>$id]) as $p)$products[(int)$p['id']]=$p;
    if(!$products)throw new RuntimeException('No products returned. Existing catalogue retained.');
    if(!is_dir($out)&&!mkdir($out,0777,true))throw new RuntimeException('Cannot create image folder');
    $finishes=[];$errors=[];$inventory=[];$imageCount=0;
    $exts=['image/jpeg'=>'jpg','image/png'=>'png','image/webp'=>'webp','image/gif'=>'gif','image/avif'=>'avif'];
    foreach($products as $pid=>$p) {
        $name=html_entity_decode(strip_tags($p['name']??('Product '.$pid)),ENT_QUOTES|ENT_HTML5,'UTF-8');$images=[];
        echo 'Product '.$pid.' ('.(count($inventory)+1).'/'.count($products).")\n";
        foreach(($p['images']??[]) as $i=>$im) {
            $url=$im['src']??'';if(!$url)continue;
            try {
                [$data,$h]=getUrl($url);$info=@getimagesizefromstring($data);$mime=$info['mime']??'';
                if(!isset($exts[$mime]))throw new RuntimeException('Unsupported or invalid image');
                $file=$pid.'-'.($i+1).'-'.substr(hash('sha256',$data),0,10).'.'.$exts[$mime];
                if(!is_file($out.'/'.$file))putFile($out.'/'.$file,$data);
                $images[]=$file;$imageCount++;usleep(250000);
            }catch(Throwable $e){$errors[]=['product'=>$pid,'url'=>$url,'error'=>$e->getMessage()];}
        }
        $inventory[]=['id'=>$pid,'name'=>$name,'images'=>$images,'url'=>$p['permalink']??null];
        if($images)$finishes[]=['id'=>'jubin-'.$pid,'name'=>$name,'category'=>'Jubin Cantik','color'=>'#ffffff','accent'=>'#cccccc','style'=>'plain','image'=>'../images/jubin-backsplash/'.$images[0]];
        else $errors[]=['product'=>$pid,'error'=>'No usable image'];
    }
    putFile($out.'/inventory.json',jsonText($inventory));putFile($out.'/download-errors.json',jsonText($errors));
    // Keep previously imported styles if the supplier temporarily omits a product or its image fails.
    $previous=readText($manifest);$old=json_decode(rtrim(trim(substr($previous,strlen('export default '))),';'),true);
    $merged=[];if(is_array($old))foreach($old as $p)if(isset($p['id']))$merged[$p['id']]=$p;
    foreach($finishes as $p)$merged[$p['id']]=$p;
    if($finishes){$data='export default '.rtrim(jsonText(array_values($merged))).";\n";putFile($manifest,$data);putFile($js,setVersion(readText($js),substr(hash('sha256',$data),0,16)));}
    echo count($products).' products; '.$imageCount.' images; '.count($errors)." errors.\n";
    if($errors)throw new RuntimeException('Some images failed. See assets/images/jubin-backsplash/download-errors.json. Rerun to retry.');
}
try{patchDesigner($js,$index,$manifest);}catch(Throwable $e){fwrite(STDERR,"PATCH FAILED: ".$e->getMessage()."\n");exit(1);}
if(in_array('--patch-only',$argv,true))exit(0);
try{importJubin($out,$manifest,$js);}catch(Throwable $e){fwrite(STDERR,"IMPORT INCOMPLETE: ".$e->getMessage()."\nDesigner patch is still installed. Rerun the BAT to retry.\n");exit(2);}
echo "Done. Reload the designer with Ctrl+F5.\n";
