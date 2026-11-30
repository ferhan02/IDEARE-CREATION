<?php
if(PHP_SAPI!=='cli'){http_response_code(404);exit;}
$root=__DIR__;
function swap(string $s,string $a,string $b):string{if(str_contains($s,$b))return $s;if(substr_count($s,$a)!==1)throw new RuntimeException('Expected source pattern missing: '.substr($a,0,100));return str_replace($a,$b,$s);}
function section(string $s,string $start,string $end,string $new):string{ $a=strpos($s,$start);$b=$a===false?false:strpos($s,$end,$a+strlen($start));if($a===false||$b===false)throw new RuntimeException('Missing section '.$start);return substr($s,0,$a).$new.substr($s,$b);}
$patches=[];
try{
foreach(['assets/js/home-configurator-collision.js','assets/js/home-configurator.js','includes/catalogue/catalogue-tools.php','stone-catalogue.php','api/designer3d/materials.php'] as $p){$s=file_get_contents($root.'/'.$p);if($s===false)throw new RuntimeException('Missing '.$p);$patches[$p]=[$s,$s];}
$p='assets/js/home-configurator-collision.js';$s=$patches[$p][0];
$s=swap($s,"const GROUND=new Set(['Pool','Foundation','Fence','Car porch','Patio','Ground-floor suite']);","const GROUND=new Set(['Pool','Foundation','Fence','Car porch','Patio','Ground-floor suite']);\nconst KNOWN=new Set([...SLABS,...OPENINGS,...LINE,...GROUND,'Roof','Stairs']);\nexport const knownType=t=>KNOWN.has(t);");
$s=section($s,'export function geometryValid(','export function pairConflict(', <<<'JS'
export function geometryValid(o,l,bounds){if(!o||!knownType(o.type)||!['x','y','w','h'].every(k=>Number.isFinite(o[k])))return false;if(l>0&&GROUND.has(o.type))return false;const [w,d,s,e]=bounds;if(![w,d,s,e].every(Number.isFinite)||s<0||e<0||w<2*s||d<2*e)return false;const {x,z,r,b}=footprint(o);if(x<s-EPS||z<e-EPS||r>w-s+EPS||b>d-e+EPS)return false;if(LINE.has(o.type))return Math.hypot(o.w,o.h)>=.15&&Math.min(Math.abs(o.w),Math.abs(o.h))<EPS;const min=['Pool','Stairs'].includes(o.type)?.5:.15;return o.w>=min&&o.h>=min;}

JS);
$patches[$p][1]=$s;
$p='assets/js/home-configurator.js';$s=$patches[$p][0];
$s=swap($s,"import {checkCandidate,checkTransition,openingSupported} from './home-configurator-collision.js?v=1';","import {checkCandidate,checkTransition,openingSupported,geometryValid,knownType} from './home-configurator-collision.js?v=phase2';");
$s=section($s,'function fits(o){','function area()', 'function fits(o){return geometryValid(o,0,bounds())}');
$s=swap($s,"x=s,y=e,w=m[1],h=m[2];floors=", "x=s+.09,y=e+.09,w=m[1],h=m[2];if(w+.18>W-2*s||h+.18>H-2*e){\$('status').textContent='Starter needs clearance for wall thickness.';return;}floors=");
$s=swap($s,'m[1]>w-2*s||m[2]>h-2*e','m[1]+.18>w-2*s||m[2]+.18>h-2*e');
$s=swap($s,'occupied.flatMap(o=>[[o.x+o.w,o.y],[o.x,o.y+o.h],[o.x-m[1],o.y],[o.x,o.y-m[2]]]):[[s,e]]','occupied.flatMap(o=>[[o.x+o.w,o.y],[o.x,o.y+o.h],[o.x-m[1],o.y],[o.x,o.y-m[2]]]):[[s+.09,e+.09]]');
$s=swap($s,"function restore(s){if(!s||!Array.isArray(s.floors)||!s.floors.length||s.floors.length>8)throw Error('Invalid plan');", <<<'JS'
function restore(s){if(!s||![1,2].includes(s.version)||!Array.isArray(s.floors)||!s.floors.length||s.floors.length>8||!Number.isInteger(s.level)||s.level<0||s.level>=s.floors.length||!s.settings||typeof s.settings!=='object'||Array.isArray(s.settings))throw Error('Invalid plan');for(const f of s.floors){if(!Array.isArray(f)||f.length>1500||f.some(o=>!o||!knownType(o.type)||!['x','y','w','h'].every(k=>Number.isFinite(o[k])&&Math.abs(o[k])<=100)))throw Error('Invalid floor objects');}
JS);
$s=swap($s,'let autosaveReady=false,saveTimer=0,lastSaved=null,saveFailed=false;','let autosaveReady=false,saveTimer=0,lastSaved=null,saveFailed=false,recoveryLocked=false,failedRaw=null;');
$s=swap($s,'if(!autosaveReady)return false;try{const committed=', <<<'JS'
if(!autosaveReady)return false;if(recoveryLocked){if(!manual)return false;if(!confirm('The previous draft could not be restored. Replace it with the current plan? Export the recovery copy from My Library first if needed.'))return false;}try{const committed=
JS);
$s=swap($s,'lastSaved=raw;}if(manual||saveFailed)', 'lastSaved=raw;}recoveryLocked=false;if(manual||saveFailed)');
$s=swap($s,"function libraryMenu(){openDialog('My Library');", <<<'JS'
function libraryMenu(){openDialog('My Library');let recovery=failedRaw;try{recovery=recovery||localStorage.getItem('ideare-home-plan-recovery');}catch(_){}if(recovery){dialogButton('Export recovery draft',()=>{const url=URL.createObjectURL(new Blob([recovery],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='ideare-home-recovery.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});} 
JS);
$s=section($s,"let restored=false,shared=location.hash.startsWith('#plan=');",'})();', <<<'JS'
let restored=false,shared=location.hash.startsWith('#plan=');let raw=null;try{raw=shared?decodeURIComponent(location.hash.slice(6)):localStorage.getItem('ideare-home-plan');if(raw){const saved=JSON.parse(raw);restore(saved);if(wallModes.includes(saved.editor?.wallMode))wallMode=saved.editor.wallMode;syncWallToggle();if(['land','build','finalize'].includes(saved.editor?.stage))setStage(saved.editor.stage);restored=true;}}catch(e){failedRaw=raw??(shared?location.hash:null);recoveryLocked=true;try{if(failedRaw&&!localStorage.getItem('ideare-home-plan-recovery'))localStorage.setItem('ideare-home-plan-recovery',failedRaw);}catch(_){}console.warn('IDEARE draft recovery',e);}autosaveReady=true;render();scene.fit();if(!recoveryLocked&&saveDraft()&&shared&&restored){try{history.replaceState(null,'',location.pathname+location.search)}catch(_){}}if(recoveryLocked)$('status').textContent='Draft recovery needed · autosave paused. Export from My Library or use Save to replace.';else if(restored&&!saveFailed)$('status').textContent='Design restored · autosave on.';else if(!saveFailed)$('status').textContent='Autosave on.';
JS);
$patches[$p][1]=$s;
$p='includes/catalogue/catalogue-tools.php';$s=$patches[$p][0];$start=strpos($s,'function catalogue_build_stone_base');if($start===false)throw new RuntimeException('Stone helper missing');$head=substr($s,0,$start);$tail=substr($s,$start);
foreach(["['is_active', 'active', 'status']"=>"['is_active', 'available', 'active', 'status']","['id'], 'id'"=>"['id', 'quartz_id'], 'id'","'model_name', 'product']"=>"'model_name', 'product', 'quartz_name']","'thickness_mm', 'thicknesses']"=>"'thickness_mm', 'thicknesses', 'available_thickness']","'slab_dimensions', 'dimensions', 'sheet_size']"=>"'slab_dimensions', 'dimensions', 'sheet_size', 'slab_size_display']","['series', 'collection']"=>"['series', 'collection', 'series_name']","'preview_image', 'zoom_image_path']"=>"'preview_image', 'zoom_image_path', 'primary_image', 'image_file', 'image_preview']"] as $a=>$b)$tail=swap($tail,$a,$b);
$patches[$p][1]=$head.$tail;
$p='stone-catalogue.php';$s=$patches[$p][0];$s=swap($s,'<p>Try a different search term or clear the filters.</p>','<p><?= $totalProducts === 0 ? \'The supplier catalogue has not been populated yet. Contact IDEARE for available stone finishes.\' : \'Try a different search term or clear the filters.\' ?></p>'); // variable checked below
$patches[$p][1]=$s;
$p='api/designer3d/materials.php';$s=$patches[$p][0];$s=swap($s,"id3_json(['ok'=>true,'items'=>\$rows]);","id3_json(['ok'=>true,'items'=>\$rows,'message'=>\$rows?null:'No matching materials. The supplier catalogue may not be populated yet.']);");$patches[$p][1]=$s;
$backup=sys_get_temp_dir().'/ideare-phase2-'.date('Ymd-His').'-'.bin2hex(random_bytes(3));if(!mkdir($backup,0700,true))throw new RuntimeException('Cannot create backup');
foreach($patches as $p=>[$old,$new]){if(!is_writable($root.'/'.$p))throw new RuntimeException('Not writable '.$p);$dest=$backup.'/'.$p;if(!is_dir(dirname($dest)))mkdir(dirname($dest),0700,true);if(file_put_contents($dest,$old)!==strlen($old))throw new RuntimeException('Backup failed');if(str_ends_with($p,'.php')){$tmp=tempnam(sys_get_temp_dir(),'id2');file_put_contents($tmp,$new);exec(escapeshellarg(PHP_BINARY).' -l '.escapeshellarg($tmp),$output,$code);unlink($tmp);if($code!==0)throw new RuntimeException('PHP lint failed '.$p);}}
$written=[];try{foreach($patches as $p=>[$old,$new]){$written[]=$p;if(file_put_contents($root.'/'.$p,$new,LOCK_EX)!==strlen($new))throw new RuntimeException('Write failed '.$p);}}catch(Throwable $e){foreach($written as $p)file_put_contents($root.'/'.$p,$patches[$p][0]);throw $e;}
echo "Phase 2 source changes applied. Backup: $backup\n";
}catch(Throwable $e){fwrite(STDERR,'Update stopped: '.$e->getMessage()."\n");exit(1);}
