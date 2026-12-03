// Verified against IDEARE main, commit 8788797144ca291d8a47a79ca9611f0c06270a7a.
const js='assets/js/home-configurator/';
export const files={
 'assets/js/inspiration/concept-orbit.js': ['f0fe2fd59b02273778037e24f3796786bea07ec1',[
 ["function open(item){dialog.replaceChildren();", "function open(item){dialog.replaceChildren();"], // complete replacement below
 ]],
 'assets/css/inspiration/concept-orbit.css':['f24222d69a13131170748e8b05a0c53c5c0aaedf',[
 ['.ci-dialog-photo {display:flex;', '.ci-dialog-photo {position:relative;display:flex;'],
 ['.ci-dialog::backdrop {', `.ci-dialog .ci-image-nav {position:absolute;z-index:2;top:50%;transform:translateY(-50%);display:grid;place-items:center;width:clamp(38px,4.2vw,48px);height:clamp(38px,4.2vw,48px);padding:0;border:1px solid #ffffff80!important;border-radius:50%;background:rgba(20,17,14,.78);color:#fff;font-size:24px;line-height:1;cursor:pointer;box-shadow:0 4px 16px #0004;}
.ci-dialog .ci-image-prev {left:clamp(9px,2vw,20px);}
.ci-dialog .ci-image-next {right:clamp(9px,2vw,20px);}
.ci-dialog .ci-image-nav:hover {background:#4e3b2a;}
.ci-dialog .ci-image-nav[hidden] {display:none!important;}
.ci-dialog::backdrop {`]]],
 'pages/inspiration.php':['0a4cd0ccc393d12e02cf267ad398b8ee630545bb',[
 ['20261203-ui-cleanup','20261203-vehicles-gallery',2]]],
 [js+'home-configurator-catalogue.js']:['9d0aa21bad01fddf270911980a63612a2a723bcb',[
 ["import {catalogueDetail,catalogueSpecs} from './home-configurator-units.js?v=1';", "import {catalogueDetail,catalogueSpecs} from './home-configurator-units.js?v=1';\nimport {vehicleItem} from './home-vehicles.js?v=vehicles-1';"],
 ['const catalogue = {', 'categories.push(["vehicles","Vehicles",vehicleItem("audi-rs6")]);\nconst catalogue = {\n "vehicles": [vehicleItem("audi-rs6"),vehicleItem("nissan-gtr")],'],
 [" case 'Plant':shape=", ` case 'Vehicle':shape=base+\u0060<path d="M9 28 14 20 24 17 31 9 46 9 52 17 58 21 58 31 9 34Z" fill="\u0024{c}"/><path d="M26 17 33 11 45 11 49 17Z" fill="#b1c4c9"/><circle cx="19" cy="32" r="5" fill="#38332e"/><circle cx="49" cy="30" r="5" fill="#38332e"/>\u0060;break;
 case 'Plant':shape=`],
 ["if(!i.action&&!i.removeModifier&&!i.unsupported){", "if(i.tool!=='Vehicle'&&!i.action&&!i.removeModifier&&!i.unsupported){"]]],
 [js+'home-configurator-units.js']:['127dfd8379604f15a10f39d43b9b052de870d3ce',[
 [" if(item.tool==='Wall')return len(item.height||2.8);", " if(item.tool==='Vehicle'&&item.template)return `${len(item.template.w)} × ${len(item.template.h)}`;\n if(item.tool==='Wall')return len(item.height||2.8);"]]],
 [js+'home-configurator-collision.js']:['d3287be1da7b8a1f4a3c9d697a94cde35d3addbc',[
 ['const EPS=.006, STOREY=3.2;', "import {isVehicle,validVehicle,vehicleBounds,vehicleOverlap} from './home-vehicles.js?v=vehicles-1';\nconst EPS=.006, STOREY=3.2;"],
 ["'Ground-floor suite','Plant']);", "'Ground-floor suite','Plant','Vehicle']);"],
 ['export function footprint(o){let x=', 'export function footprint(o){if(isVehicle(o))return vehicleBounds(o);let x='],
 ["switch(o.type){case 'Column':", "switch(o.type){case 'Vehicle':return [y,y+o.height+.075];case 'Column':"],
 ["if(o.type==='Window'&&(!Number.isFinite(openingSill(o))", "if(isVehicle(o)&&!validVehicle(o))return false;if(o.type==='Window'&&(!Number.isFinite(openingSill(o))"],
 ["const same=la===lb,ta=a.type,tb=b.type;", "const same=la===lb,ta=a.type,tb=b.type;\n if((isVehicle(a)||isVehicle(b))&&!vehicleOverlap(a,A,b,B,EPS))return false;"],
 ["if(ta==='Pool'||tb==='Pool')return true;", "if(ta==='Pool'||tb==='Pool')return true;\n if((isVehicle(a)&&SLABS.has(tb))||(isVehicle(b)&&SLABS.has(ta)))return false;"],
 ["a.o.style===a.old.style&&b.o.style===b.old.style&&", "a.o.style===a.old.style&&b.o.style===b.old.style&&a.o.angle===a.old.angle&&b.o.angle===b.old.angle&&"]]],
 [js+'home-plan-geometry.js']:['16f4e969cf5c22166f983a51a751e8e5b5bb7961',[
 ['const copy=o=>', "import {isVehicle,normalizeAngle} from './home-vehicles.js?v=vehicles-1';\nconst copy=o=>"],
 ['if(!rotate)return {...o,x:o.x+dx,y:o.y+dy};let x=', 'if(!rotate)return {...o,x:o.x+dx,y:o.y+dy};if(isVehicle(o)){const ox=o.x+o.w/2,oy=o.y+o.h/2;return {...o,x:cx-(oy-cy)-o.w/2,y:cy+(ox-cx)-o.h/2,angle:normalizeAngle(o.angle+90)};}let x=']]],
 [js+'home-plan-validation.js']:['dc17885c959fed4175b977ad81b8441b7d11b74a',[
 ['function validatePlan(s,knownType)', "import {isVehicle,validVehicle} from './home-vehicles.js?v=vehicles-1';\nfunction validatePlan(s,knownType)"],
 ['!knownType(o.type)||', '!knownType(o.type)||(isVehicle(o)&&(!validVehicle(o)||s.floors.indexOf(f)!==0))||']]],
 [js+'home-configurator-3d.js']:['e57566639b228764fb2f1eb48f39e3717fca1559',[
 ["import * as THREE from 'three';", "import * as THREE from 'three';\nimport {isVehicle,vehicleCorners,vehicleBounds} from './home-vehicles.js?v=vehicles-1';\nimport {vehicleAsset,cloneVehicle} from './home-vehicle-models.js?v=vehicles-1';"],
 ["'Car porch','Patio','Ground-floor suite']);", "'Car porch','Patio','Ground-floor suite','Vehicle']);"],
 ['content.traverse(o=>{if(o.isInstancedMesh)', 'content.traverse(o=>{if(o.userData.ideareSharedVehicle)return;if(o.isInstancedMesh)'],
 ["function corners(o,i,y){if(['Door','Window'].includes(o.type)", "function corners(o,i,y){if(isVehicle(o)||['Door','Window'].includes(o.type)"],
 ["  duplicate:'<rect", "  rotate:'<path d=\"M20 11a8 8 0 1 1-3-6M20 3v8h-8\"/>',\n  duplicate:'<rect"],
 ["['dimensions','Dimensions'],['delete','Delete']", "['dimensions','Dimensions'],['rotate','Rotate vehicle'],['delete','Delete']"],
 ['actionMenu.hidden=false;const mw=', "const vehicle=isVehicle(model.floors[model.level]?.[model.selected]);for(const [id,hide] of [['rotate',!vehicle],['colour',vehicle]]){const button=actionMenu.querySelector('[data-action=\"'+id+'\"]');button.hidden=hide;button.style.display=hide?'none':'';}\n  actionMenu.hidden=false;const mw="],
 [' function floorObject(o,i,y,active,ghost=false){', ` function renderVehicle(o,i,y,active,ghost){
  const cx=o.x+o.w/2,cz=o.y+o.h/2,b=vehicleBounds(o),floor=model.floors[Math.round(y/STOREY)]||[];
  const support=floor.reduce((top,q)=>{if(!['Room','Wet kitchen','Ground-floor suite','Tiles','Patio','Car porch'].includes(q.type)||q.x+q.w<=b.x||q.x>=b.r||q.y+q.h<=b.z||q.y>=b.b)return top;return Math.max(top,q.type==='Tiles'?.075:ROOM.has(q.type)?.035:.025);},0);
  const root=new THREE.Group();root.position.set(cx,y+support,cz);root.rotation.y=-(o.angle||0)*Math.PI/180;content.add(root);
  const asset=vehicleAsset(o,()=>{if(model){staticKey='';rebuild();}});
  if(!ghost&&asset.state==='ready'){const copy=cloneVehicle(asset);root.add(copy);copy.traverse(m=>{if(m.isMesh&&m.geometry)register(m,i,active);});}
  else {
   const c=ghost?(model.ghostValid===false?'#d34b44':'#72c9a2'):(o.color||'#8e9299'),opacity=ghost?.5:1;
   register(box(root,0,o.height*.30,0,o.w*.93,o.height*.48,o.h*.96,c,opacity),i,active&&!ghost);
   register(box(root,0,o.height*.69,-o.h*.04,o.w*.80,o.height*.43,o.h*.50,ghost?c:'#63737c',opacity),i,active&&!ghost);
   for(const x of [-1,1])for(const z of [-1,1]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.32,.32,.18,14),material(ghost?c:'#282522',opacity));wheel.rotation.z=Math.PI/2;wheel.position.set(x*o.w*.43,.32,z*o.h*.31);root.add(wheel);register(wheel,i,active&&!ghost);}
   if(!ghost)label(content,asset.state==='error'?'GLB missing / unreadable':'Loading vehicle GLB',cx,y+support+o.height+.18,cz,o.w,o.h,active&&i===model.selected);
  }
  if(ghost||(active&&i===model.selected)){const p=vehicleCorners(o);line(content,[...p,p[0]].map(v=>[v.x,y+support+.10,v.z]),ghost?(model.ghostValid===false?PREVIEW_BAD:PREVIEW_OK):0xd3944d);}
 }
 function floorObject(o,i,y,active,ghost=false){if(isVehicle(o)){renderVehicle(o,i,y,active,ghost);return;}`]]],
 [js+'home-configurator.js']:['354a6e4d8d8ddd6f06484272c10d2a7e941d8602',[
 ["import {validUnit,toMetres,inputValue,formatLength,formatArea} from './home-configurator-units.js?v=1';", "import {validUnit,toMetres,inputValue,formatLength,formatArea} from './home-configurator-units.js?v=1';\nimport {isVehicle,snapVehicleAngle} from './home-vehicles.js?v=vehicles-1';"],
 ['const fixedStructure=t=>', 'let rotationPreview=null;\nconst fixedStructure=t=>'],
 ['scene?.setModel({floors,level,selected,ghost,ghostValid,', 'const displayFloors=rotationPreview?floors.map((f,l)=>l===rotationPreview.level?f.map((o,i)=>i===rotationPreview.i?rotationPreview.object:o):f):floors;scene?.setModel({floors:displayFloors,level,selected,ghost,ghostValid,'],
 ["'Ground-floor suite','Plant'].includes(", "'Ground-floor suite','Plant','Vehicle'].includes(",2],
 ["function showDesign(i){let o=list()[i];if(!o)return;", "function showDesign(i){let o=list()[i];if(!o)return;if(isVehicle(o)){showEditorNotice('Vehicle colours come from the imported GLB.');return;}"],
 ["if(action==='colour'){showDesign(i);return;}", "if(action==='colour'){showDesign(i);return;}\n if(action==='rotate'&&isVehicle(o)){rotateVehicle(i);return;}"],
 ["if(fixedStructure(o.type)||o.type==='Roof'){", "if(isVehicle(o)){dialogText('Fixed reference vehicle size. Use Rotate vehicle to change its direction.');return;}\n if(fixedStructure(o.type)||o.type==='Roof'){"],
 ["function selectionAction(action){", `function rotateVehicle(i){
 const original=list()[i],floor=level;if(!isVehicle(original))return;
 openDialog('Rotate vehicle');dialogText('Rotate through 360°. Gentle alignment near 0°, 90°, 180° and 270°.');
 const label=document.createElement('label');label.textContent='Angle';const range=document.createElement('input');range.type='range';range.min='0';range.max='360';range.step='0.01';range.value=String(original.angle);label.append(range);content.append(label);
 const snapLabel=document.createElement('label'),snapInput=document.createElement('input');snapInput.type='checkbox';snapInput.checked=true;snapLabel.append(snapInput,document.createTextNode(' Snap softly to right angles'));content.append(snapLabel);
 const status=document.createElement('p');status.setAttribute('aria-live','polite');content.append(status);let next=original;
 function preview(){const angle=snapVehicleAngle(range.valueAsNumber,snapInput.checked);const candidate={...original,angle};const valid=checkCandidate(candidate,floor,floors,bounds(),original);apply.disabled=!valid;status.textContent=Number(angle.toFixed(2))+'°'+(valid?'':' · Blocked by a structure, vehicle or boundary.');if(valid){next=candidate;rotationPreview={level:floor,i,object:next};pushScene();}}
 const apply=dialogButton('Apply rotation',()=>{if(level!==floor||list()[i]!==original||!checkCandidate(next,floor,floors,bounds(),original))return;if(next.angle!==original.angle){record();list()[i]=next;}rotationPreview=null;dialog.close();render();});
 dialogButton('Cancel',()=>dialog.close());range.addEventListener('input',preview);snapInput.addEventListener('change',preview);status.textContent=Number(original.angle.toFixed(2))+'°';
}
dialog.addEventListener('close',()=>{if(rotationPreview){rotationPreview=null;render();}});
function selectionAction(action){`],
 ["const dimensions=o=>['Wall','Fence'].includes(o.type)?", "const dimensions=o=>isVehicle(o)?`${lengthText(o.w)} × ${lengthText(o.h)} · ${Math.round(o.angle)}°`:['Wall','Fence'].includes(o.type)?"]]],
 'home-configurator/build.php':['a90e0df31d1c1e4d0a906f092d0bce03062b31a8',[
 ["$hcImports = ['three' => 'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js'];", "$hcImports = ['three' => 'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js', 'three/addons/' => 'https://cdn.jsdelivr.net/npm/three@0.160.1/examples/jsm/'];"],
 ["    'home-configurator-3d.js' => 'pool-collision-1',", "    'home-configurator-3d.js' => 'pool-collision-1',\n    'home-vehicles.js' => 'vehicles-1',\n    'home-vehicle-models.js' => 'vehicles-1',\n    'home-plan-geometry.js' => '4bfc90c15089e1f7',\n    'home-plan-validation.js' => '4498217a5bf19b37',"]]],
 'home-configurator/submit.php':['9a994eb91fe6422534b9dfd3cc3d3a7ce83a0081',[
 ["'Roof','Column','Plant'];", "'Roof','Column','Plant','Vehicle'];"],
 ["'Ground-floor suite','Plant'];", "'Ground-floor suite','Plant','Vehicle'];"],
 ["        if(array_key_exists('sill',$o)){", `        if($o['type']==='Vehicle'){
            $specs=['audi-rs6'=>[1.95,5.00,1.46],'nissan-gtr'=>[1.90,4.71,1.37]];
            $id=$o['vehicleId']??null;$angle=$o['angle']??null;
            if(!is_string($id)||!isset($specs[$id])||(!is_int($angle)&&!is_float($angle))||!is_finite((float)$angle)||$angle<0||$angle>=360)fail('Invalid vehicle model or angle',422);
            foreach(['w','h','height'] as $i=>$k){$v=$o[$k]??null;if((!is_int($v)&&!is_float($v))||!is_finite((float)$v)||abs($v-$specs[$id][$i])>=.00001)fail('Invalid vehicle dimensions',422);}
        }
        if(array_key_exists('sill',$o)){`]]]
};
// Only the detail dialog changes; the homepage orbit and detail filters stay intact.
files['assets/js/inspiration/concept-orbit.js'][1]=[[
`function open(item){dialog.replaceChildren();const inner=el('div','ci-dialog-inner'),close=el('button','ci-dialog-close','×'),media=el('div','ci-dialog-photo'),copy=el('div','ci-dialog-copy');close.type='button';close.setAttribute('aria-label','Close');close.onclick=()=>dialog.close();photo(media,item.src,item.title);copy.append(el('p','ci-dialog-kicker',current.name+' / '+item.room),el('h2','',item.title),link('ci-detail-consult','Discuss this concept on WhatsApp ↗',inspirationContact(current.name,item.title)));inner.append(close,media,copy);dialog.append(inner);dialog.showModal();}`,
`function open(item){dialog.replaceChildren();const collection=current.concepts.slice(),style=current.name;let index=Math.max(0,collection.indexOf(item));const inner=el('div','ci-dialog-inner'),close=el('button','ci-dialog-close','×'),media=el('div','ci-dialog-photo'),copy=el('div','ci-dialog-copy'),prev=el('button','ci-image-nav ci-image-prev','‹'),next=el('button','ci-image-nav ci-image-next','›');close.type=prev.type=next.type='button';close.setAttribute('aria-label','Close');prev.setAttribute('aria-label','Previous image');next.setAttribute('aria-label','Next image');prev.hidden=next.hidden=collection.length<2;close.onclick=()=>dialog.close();const move=d=>{if(collection.length<2)return;index=(index+d+collection.length)%collection.length;paintImage();};prev.onclick=()=>move(-1);next.onclick=()=>move(1);function paintImage(){const entry=collection[index];media.querySelector('img')?.remove();photo(media,entry.src,entry.title);copy.replaceChildren(el('p','ci-dialog-kicker',style+' / '+entry.room),el('h2','',entry.title),link('ci-detail-consult','Discuss this concept on WhatsApp ↗',inspirationContact(style,entry.title)));dialog.setAttribute('aria-label',entry.title);}media.append(prev,next);inner.append(close,media,copy);dialog.append(inner);dialog.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1);}};paintImage();dialog.showModal();}`]];
