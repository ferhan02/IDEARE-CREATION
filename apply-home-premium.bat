@echo off
setlocal
set "IDEARE_PATCH_ROOT=%~dp0"
set "IDEARE_PATCH_FILE=%~f0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$s=[IO.File]::ReadAllText($env:IDEARE_PATCH_FILE);$m='#'+' IDEARE_PAYLOAD'; & ([scriptblock]::Create($s.Substring($s.IndexOf($m)+$m.Length)))"
if errorlevel 1 (echo Patch failed. Check the error above.) else (echo Done. You may delete this BAT file.)
pause
exit /b
# IDEARE_PAYLOAD
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $env:IDEARE_PATCH_ROOT
$paths=@('assets/js/home-configurator-3d.js','assets/js/home-configurator.js')
$utf8=New-Object System.Text.UTF8Encoding($false)
$src=@{}
foreach($p in $paths){if(!(Test-Path -LiteralPath $p)){throw "Missing $p. Extract into the website root."};$src[$p]=[IO.File]::ReadAllText((Join-Path $PWD $p))}
function Swap($p,$old,$new){$s=$src[$p];$i=$s.IndexOf($old,[StringComparison]::Ordinal);if($i -lt 0 -or $s.IndexOf($old,$i+$old.Length,[StringComparison]::Ordinal) -ge 0){throw "Unexpected source in $p : $old"};$src[$p]=$s.Substring(0,$i)+$new+$s.Substring($i+$old.Length)}
$p=$paths[0]
Swap $p 'Math.min(devicePixelRatio||1,1.75)' 'Math.min(devicePixelRatio||1,2)'
Swap $p 'handles=[],frame=0' 'handles=[],labels=[],frame=0'
Swap $p 'pick=[];handles=[];for(const m' 'pick=[];handles=[];labels=[];for(const m'
# Replace exact function using a bounded single-line match, verified against known signature.
$old=[regex]::Match($src[$p],'(?m)^ function label\(parent,text,x,y,z\)\{[^\r\n]*\}').Value
if(!$old.Contains('c.width=512;c.height=128')){throw 'Unexpected label renderer'}
$new=@'
 function label(parent,text,x,y,z){
  const caption=String(text).slice(0,64),c=document.createElement('canvas'),ctx=c.getContext('2d'),font='600 48px system-ui, sans-serif';
  ctx.font=font;const width=Math.max(180,Math.min(1600,Math.ceil(ctx.measureText(caption).width+88))),height=112;
  c.width=width*2;c.height=height*2;ctx.scale(2,2);ctx.font=font;
  const dark=themeDark();ctx.fillStyle=dark?'#292522':'#fffaf2';ctx.strokeStyle=dark?'#b49a78':'#c5b49c';ctx.lineWidth=2;
  ctx.beginPath();ctx.roundRect(3,5,width-6,height-10,23);ctx.fill();ctx.stroke();
  ctx.fillStyle=dark?'#f5eee4':'#392f26';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(caption,width/2,height/2,width-60);
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.minFilter=THREE.LinearFilter;tex.magFilter=THREE.LinearFilter;tex.generateMipmaps=false;
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,depthWrite:false,transparent:true,toneMapped:false}));
  sprite.position.set(x,y+.10,z);sprite.userData.labelAspect=width/height;parent.add(sprite);labels.push(sprite);
 }
 function updateLabels(){
  const height=Math.max(1,host.clientHeight),tan=Math.tan(THREE.MathUtils.degToRad(camera.fov/2)),view=new THREE.Vector3();
  for(const sprite of labels){view.copy(sprite.position).applyMatrix4(camera.matrixWorldInverse);const depth=-view.z; sprite.visible=depth>0; if(!sprite.visible)continue;
   const h=clamp(depth*2*tan*30/height,.13,1.45);sprite.scale.set(h*sprite.userData.labelAspect,h,1);
  }
 }
'@
Swap $p $old $new
# Low-wall meshes represent actual base geometry, not vertically squashed openings.
Swap $p 'let side=sideFor({...o,x:axis' @'
  const baseGroup=new THREE.Group();baseGroup.position.y=y;content.add(baseGroup);baseGroup.visible=false;
  if(!opening||opening.o.type!=="Door"||wallHeight<2.1){const h=wallHeight*.10;register(box(baseGroup,axis==='x'?(a+b)/2:coord,h/2,axis==='x'?coord:(a+b)/2,axis==='x'?b-a:THICK,h,axis==='x'?THICK:b-a,color,opacity),i,active&&!ghost);}
  let side=sideFor({...o,x:axis
'@
Swap $p 'axis,side,active,ghost});' 'axis,side,active,ghost,baseGroup});'
Swap $p 'wall.group.visible=true;wall.group.scale.y=1;' 'wall.group.visible=true;wall.group.scale.y=1;if(wall.baseGroup)wall.baseGroup.visible=false;'
Swap $p 'wall.group.visible=!!wall.ghost;wall.group.scale.y=1;' 'wall.group.visible=!!wall.ghost;wall.group.scale.y=1;if(wall.baseGroup)wall.baseGroup.visible=!wall.ghost;'
Swap $p 'wall.group.visible=true;wall.group.scale.y=wall.ghost' 'wall.group.visible=true;if(wall.baseGroup)wall.baseGroup.visible=false;wall.group.scale.y=wall.ghost'
Swap $p 'frame=0;renderer.render(scene,camera)' 'frame=0;updateLabels();renderer.render(scene,camera)'
Swap $p 'renderer.setSize(w,h,false);' 'renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.setSize(w,h,false);'
Swap $p "()=>renderer.render(scene,camera)" "()=>{updateLabels();renderer.render(scene,camera)}"
$p=$paths[1]
Swap $p 'home-configurator-3d.js?v=pool-collision-1' 'home-configurator-3d.js?v=premium-wall-base-1'

# Do not pass a stale upper-storey tool/ghost into the renderer.
$old=@'
function render(){let [w,h,s,e]=bounds();scene?.setModel({floors,level,selected,ghost,ghostValid:!ghost||validShape(ghost),bounds:[w,h,s,e],wallMode,tool});updateHeld();
if(level>0&&['Pool','Foundation','Fence','Car porch','Patio','Ground-floor suite'].includes(tool)){tool='Select';variant=null;ghost=null;catalogue?.clear();}
'@
# Normalize only the match for CRLF source files.
$old=$old.TrimEnd("`r","`n");$actual=$old.Replace("`n","`r`n");if(!$src[$p].Contains($actual)){$actual=$old}
$new=@'
function render(){let [w,h,s,e]=bounds();if(level>0&&['Pool','Foundation','Fence','Car porch','Patio','Ground-floor suite'].includes(tool)){tool='Select';variant=null;ghost=null;catalogue?.clear();stage.style.cursor='grab';}scene?.setModel({floors,level,selected,ghost,ghostValid:!ghost||validShape(ghost),bounds:[w,h,s,e],wallMode,tool});updateHeld();
'@
Swap $p $actual $new.TrimEnd("`r","`n")
# All replacements validated before any file is written; preserve originals outside website tree.
$backup=Join-Path ([IO.Path]::GetTempPath()) ('IDEARE-home-backup-'+[Guid]::NewGuid().ToString('N'));New-Item -ItemType Directory -Path $backup | Out-Null
foreach($p in $paths){Copy-Item -LiteralPath $p -Destination (Join-Path $backup ([IO.Path]::GetFileName($p)))}
try{foreach($p in $paths){[IO.File]::WriteAllText((Join-Path $PWD $p),$src[$p],$utf8)}}catch{foreach($p in $paths){Copy-Item -LiteralPath (Join-Path $backup ([IO.Path]::GetFileName($p))) -Destination $p -Force};throw}
Write-Host "Applied. Original files backed up to $backup"
