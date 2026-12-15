import { customerChallenge } from "../studio/customer-challenge.js?v=1";
/* IDEARE_CAMERA_KEY_RELEASE_20261204 */
/* IDEARE_ROOF_OVERHANG_CAP_MEASURE_20261204 */
/* IDEARE_FAST_ROOF_MIXED_UNITS_20261204 */
/* IDEARE_PREVIEW_READY_DIMENSIONS_20261204 */
/* IDEARE_ROOF_STARTUP_HOVER_20261204 */
/* IDEARE_SOFT_DRAG_ROOM_LABEL_NO_PRICING_20261204 */
/* IDEARE_OBJECT_DRAG_ARROWS_20261204 */
/* IDEARE_STAIR_COLLECTION_STACKED_WALLS_20261203 */
/* IDEARE Phase 4: pure plan operations are imported rather than embedded in editor state. */
import { copy, snap, rect, roomType, resizeRoofWalls, included, transformLot as transformPlanLot, snapWallStart, snapWallEnd, rotatePlacedQuarter } from './home-plan-geometry.js?v=4bfc90c15089e1f7';
import { validatePlan } from './home-plan-validation.js?v=single-doors-1';
import {mountViewportControls} from '../studio/viewport-controls.js?v=20261203-1';
import { createHomeScene } from './home-configurator-3d.js?v=single-doors-1';
import {checkCandidate,checkTransition,openingSupported,geometryValid,knownType,openingHost,openingSill,openingHeight,demolitionCell,demolishSelection,demolitionTargets,roofMargins,ROOF_OVERHANG_MIN,ROOF_OVERHANG_MAX,ROOF_MARGIN_KEYS,roofCapColour} from './home-configurator-collision.js?v=single-doors-1';
import {isGate,gateHeight} from './home-gate-styles.js?v=1';
import { mountBuildCatalogue, buildIcon } from './home-configurator-catalogue.js?v=single-doors-1';
import {validUnit,unitLabel,toMetres,inputValue,formatLength,formatArea} from './home-configurator-units.js?v=1';
import {isVehicle,snapVehicleAngle} from './home-vehicles.js?v=vehicles-1';
import {hingedDoor,operableDoor,validDoorPose,doorLeaves,doorSweep,actionsFor,actionLayout,rotatablePlaced,resizablePlaced} from './home-object-actions.js?v=single-doors-1';
(()=>{'use strict';const $=id=>document.getElementById(id),stage=$('plan'),fields=['lw','lh','side','end','shape','terrain','site','utilities','finish'];let floors=[[]],level=0,selected=-1,tool='Select',drag=null,ghost=null,undo=[],redo=[],settings={},wallMode='cutaway',roofView=false,scene=null,cameraDrag=null,touchPoints=new Map();const val=id=>+$(id).value, list=()=>floors[level];
/* IDEARE ROOF LEVEL 20261202 */
const roofItem=(t,item)=>t==='Roof'||item?.target==='Roof';
const roofToolAllowed=(t,item)=>roofItem(t,item)||['Select','Delete','Eyedropper','Move house','Move lot'].includes(t)||(t==='Design'&&!item?.target);
function resetLevelTool(){resizeMode=false;tool='Select';variant=null;ghost=null;selected=-1;catalogue?.clear();stage.style.cursor='grab';}
function changeLevel(dir){cancelEdit();resetLevelTool();if(roofView){if(dir<0){roofView=false;level=floors.length-1;}}else if(dir>0&&level===floors.length-1){roofView=true;}else{level=Math.max(0,Math.min(floors.length-1,level+dir));}render();}const models=[['Compact 2 bed',7,9,2,1],['Family 3 bed',9,12,3,1],['Wide 4 bed',13,12,4,1],['Double storey 4 bed',9,11,4,2],['Courtyard 3 bed',12,12,3,1],['Double storey 5 bed',12,13,5,2]];let lotMode=null;let catalogue=null,variant=null,finalizing=false,activeStage='land',lastPointer=null;const movement=new Set(),cameraKeys=new Set(['w','a','s','d']),cameraKeyCodes=new Map();const modules=[['Wet kitchen',3,4],['Car porch',5,5],['Ground-floor suite',4,5],['Patio',4,3]];function state(){return {version:2,floors,level,roofLevel:roofView,settings:Object.fromEntries(fields.map(k=>[k,$(k).value])),editor:{stage:activeStage,wallMode}}}function restore(s,restoreEditor=false){validatePlan(s,knownType);floors=s.floors.map(f=>{if(!Array.isArray(f)||f.length>1500)throw Error('Invalid floor');return f.filter(o=>o&&typeof o.type==='string'&&['x','y','w','h'].every(k=>Number.isFinite(o[k])&&Math.abs(o[k])<=100)).map(o=>({...o,color:/^#[0-9a-f]{6}$/i.test(o.color)?o.color:'#d9c7ac'}))});level=Math.max(0,Math.min(floors.length-1,+s.level||0));roofView=s.roofLevel===true;resetLevelTool();fields.forEach(k=>{if(s.settings&&s.settings[k]!=null){if(k==='finish'&&/^#[0-9a-f]{6}$/i.test(s.settings[k])&&![...$(k).options].some(o=>o.value===s.settings[k])){let opt=new Option('Custom colour',s.settings[k]);opt.dataset.custom='1';$(k).add(opt)}$(k).value=s.settings[k];if(k==='finish')$('custom-finish').value=$(k).value}});if(s.version!==2)floors.forEach(f=>f.filter(o=>roomType(o.type)).forEach(o=>addRoomWalls(f,o)));selected=-1;refreshMeasurements();if(restoreEditor){if(wallModes.includes(s.editor?.wallMode))wallMode=s.editor.wallMode;syncWallToggle();const savedStage=s.editor?.stage;const next=['land','build','finalize'].includes(savedStage)?savedStage:(floors.some(f=>f.length)?'build':'land');setStage(next);}render()}function record(){undo.push(copy(state()));if(undo.length>80)undo.shift();redo=[]}function bounds(){return [Math.max(6,Math.min(100,val('lw')||20)),Math.max(6,Math.min(100,val('lh')||30)),Math.max(0,val('side')),Math.max(0,val('end'))]}function fits(o){return geometryValid(o,0,bounds())}
let rotationPreview=null,resizeMode=false,dimensionSession=null,dimensionKey='';
const fixedStructure=t=>roomType(t)||['Wall','Tiles','Foundation','Patio','Car porch'].includes(t);
// Autosave only committed geometry; a reload during a drag restores the last committed state.
const staffHomeRef=new URL(location.href).searchParams.get('staff_design');
let autosaveReady=false,saveTimer=0,lastSaved=null,saveFailed=false,recoveryLocked=false,failedRaw=null;
function saveDraft(manual=false){clearTimeout(saveTimer);saveTimer=0;if(staffHomeRef!==null||!autosaveReady)return false;if(recoveryLocked){if(!manual)return false;if(!confirm('The previous draft could not be restored. Replace it with the current plan? Export the recovery copy from My Library first if needed.'))return false;}try{const committed=drag?.snapshot||state();const raw=JSON.stringify({...committed,editor:{stage:activeStage,wallMode}});if(raw!==lastSaved||manual){localStorage.setItem('ideare-home-plan',raw);lastSaved=raw;}recoveryLocked=false;if(manual||saveFailed){clearPersistentNotice();$('status').textContent='Saved on this device.';}saveFailed=false;return true;}catch(_){if(!saveFailed||manual)showEditorNotice('Browser storage unavailable. Use Share or My Library.');saveFailed=true;return false;}}
function queueSave(){if(autosaveReady&&!drag&&!saveTimer)saveTimer=setTimeout(saveDraft,120);}
// IDEARE STUDIO RESUME 20261202: flush committed pending drafts before leaving.
window.addEventListener('pagehide',()=>{if(autosaveReady&&saveTimer)saveDraft();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&autosaveReady&&saveTimer)saveDraft();});
window.addEventListener('pagehide',()=>saveDraft());
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')saveDraft()});
// Unit changes never rewrite the canonical metre values or recorded geometry.
let measurementUnit='mm';
try{measurementUnit=validUnit(localStorage.getItem('ideare-home-units'));}catch(_){}
const measurementFields=['lw','lh','side','end'];
const lengthText=n=>formatLength(n,measurementUnit),areaText=n=>formatArea(n,measurementUnit);
function limits(id){return id==='lw'||id==='lh'?[6,100]:[0,100];}
function refreshMeasurements(){
 $('hc-units').value=measurementUnit;
 document.querySelectorAll('[data-hc-unit]').forEach(e=>e.textContent=unitLabel(measurementUnit));
 for(const id of measurementFields){const el=$(id+'-display'),[min,max]=limits(id);el.type=measurementUnit==='mm'?'number':'text';el.inputMode=measurementUnit==='mm'?'decimal':'text';el.min=measurementUnit==='mm'?inputValue(min,measurementUnit):'';el.max=measurementUnit==='mm'?inputValue(max,measurementUnit):'';el.placeholder=measurementUnit==='mm'?'mm':`7' 6"`;el.value=inputValue(val(id),measurementUnit);el.setCustomValidity('');}
 document.querySelectorAll('#presets button').forEach((b,i)=>{const m=models[i];b.textContent=`${m[0]} · ${areaText(m[1]*m[2]*m[4])}`;});
}
for(const id of measurementFields){
 const el=$(id+'-display');
 function readMeasurement(commit){
  const [min,max]=limits(id),previous=val(id),shown=inputValue(previous,measurementUnit);
  if(el.value.trim()===shown){el.setCustomValidity('');return;}
  const metres=toMetres(el.value,measurementUnit);
  if(!Number.isFinite(metres)||metres<min||metres>max){
   if(commit){el.value=shown;el.setCustomValidity('');}
   else el.setCustomValidity(`Enter ${inputValue(min,measurementUnit)} – ${inputValue(max,measurementUnit)}.`);
   return;
  }
  el.setCustomValidity('');if(Math.abs(metres-previous)>1e-9){$(id).value=String(metres);render();}
  if(commit)el.value=inputValue(val(id),measurementUnit);
 }

 el.addEventListener('input',()=>readMeasurement(false));el.addEventListener('change',()=>readMeasurement(true));el.addEventListener('blur',()=>readMeasurement(true));
}
$('hc-units').addEventListener('change',()=>{measurementUnit=validUnit($('hc-units').value);try{localStorage.setItem('ideare-home-units',measurementUnit);}catch(_){}refreshMeasurements();catalogue?.refreshUnits();render();});
const wallModes=['cutaway','full','hidden'];
function syncWallToggle(){const b=$('view'),labels={cutaway:'Cutaway mode',full:'Show all walls',hidden:'Hide all walls'},next=wallModes[(wallModes.indexOf(wallMode)+1)%wallModes.length];b.dataset.wallMode=wallMode;b.title=labels[wallMode]+' · Click for '+labels[next];b.setAttribute('aria-label',b.title);$('wall-mode-label').textContent=labels[wallMode];}
let roomCounter=0;
function addRoomWalls(f,o){
 if(!roomType(o.type))return;
 o.roomId=o.roomId||('room-'+Date.now().toString(36)+'-'+(++roomCounter));
 let {x,y,w,h}=o;[[x,y,w,0],[x+w,y,0,h],[x,y+h,w,0],[x,y,0,h]].forEach(([x,y,w,h])=>f.push({...rect('Wall',x,y,w,h,'#d5c9b9'),owner:o.roomId,height:2.8}));
}
function place(o){let f=list();f.push(o);selected=f.length-1;addRoomWalls(f,o)}
const guideTools=new Set(['Wall','Room','Tiles','Foundation','Patio','Car porch','Ground-floor suite','Wet kitchen','Pool','Roof']);
function placementGuide(valid){
 if(activeStage!=='build'||!ghost||!guideTools.has(tool)||isStamp()||cameraDrag||ghost.type!==tool)return null;
 const o=ghost,stamp=isStamp(),drawing=!!drag&&!drag.orig&&!drag.lot&&!drag.demolish&&!stamp;
 let x=o.x,y=o.y,anchor=null;
 if(stamp){x+=o.w/2;y+=o.h/2;}
 else if(drawing){
  anchor={x:drag.p.x,y:drag.p.y};
  if(o.type==='Wall'){x=o.x+o.w;y=o.y+o.h;}
  else{x=Math.abs(anchor.x-o.x)<.0001?o.x+o.w:o.x;y=Math.abs(anchor.y-o.y)<.0001?o.y+o.h:o.y;}
 }
 return {x,y,anchor,draw:drawing||stamp,roofPreview:o.type==='Roof'&&drawing&&o.w>=.15&&o.h>=.15,valid:!(drawing||stamp)||valid,height:o.type==='Wall'?Math.max(.5,Math.min(2.8,Number(o.height)||2.8)):2.8};
}
function pushScene(){const ghostValid=!ghost||validShape(ghost);const displayFloors=rotationPreview?floors.map((f,l)=>l===rotationPreview.level?f.map((o,i)=>i===rotationPreview.i?rotationPreview.object:o):f):floors;scene?.setModel({floors:displayFloors,level,selected,ghost,ghostValid,placement:placementGuide(ghostValid),bounds:bounds(),wallMode,roofView,tool,resizeMode,liveEdit:drag?.objectEdit&&drag.moved?{i:drag.i,handle:drag.handle,linkedWalls:drag.link&&['w','e','n','s'].includes(drag.handle)}:null,drawMeasure:activeStage==='build'&&isBuild()&&!!ghost&&((!!drag&&!drag.orig&&!drag.lot&&!drag.marquee)||isStamp()),selectionMenu:activeStage==='build'&&!drag&&!cameraDrag,showClearances:activeStage==='build'&&!cameraDrag,formatLength:lengthText});if(tool==='Select')updateDimensionBar();return ghostValid;}
function renderMotion(){
 if(activeStage!=='build'||!guideTools.has(tool)||isStamp()){render();return;}
 const valid=pushScene();
 const hint=$('hint'),message=drag&&ghost?(valid?dimensions(ghost)+' · Release to build':'Drag to position · Esc to cancel'):'Drag from the guide to draw '+(tool==='Tiles'?'a floor':tool.toLowerCase())+' · '+lengthText(.1)+' fine grid · Esc to cancel';
 const warning='';
 if(hint.textContent!==warning+message)hint.textContent=warning+message;
 updateHeld();
}
function render(){let [w,h,s,e]=bounds();
if(roofView&&!roofToolAllowed(tool,variant))resetLevelTool();
if(level>0&&['Pool','Foundation','Fence','Car porch','Patio','Ground-floor suite','Plant','Vehicle'].includes(tool)){tool='Select';variant=null;ghost=null;catalogue?.clear();} pushScene();updateHeld();$('floorLabel').textContent=roofView?'Roof level':level===0?'Ground floor':'Floor '+level;$('prev').disabled=!roofView&&level===0;$('next').disabled=roofView;$('next').title=level===floors.length-1?'Go to roof level':'Go up one storey';$('prev').title=roofView?'Return to highest storey':'Go down one storey';$('next').setAttribute('aria-label',$('next').title);$('prev').setAttribute('aria-label',$('prev').title);$('addFloor').disabled=floors.length>=8;$('undo').disabled=!undo.length;$('redo').disabled=!redo.length;let o=list()[selected];updateDimensionBar();$('eyedropper').setAttribute('aria-pressed',String(tool==='Eyedropper'));$('hc-select').setAttribute('aria-pressed',String(tool==='Select'));$('hc-delete-tool').setAttribute('aria-pressed',String(tool==='Delete'));$('hc-paint-tool').setAttribute('aria-pressed',String(tool==='Paint'||tool==='Design'));$('hc-move').setAttribute('aria-pressed',String(tool==='Move lot'||tool==='Move house'));catalogue?.refresh();$('hint').textContent=(activeStage!=='build'?'Drag to pan · Right drag to orbit · Scroll to zoom':tool==='Select'?(resizeMode?'Pull an arrow to resize · Esc to exit':roofView?'Roof level · Select or resize a roof, or use the Roofs catalogue. Go down to edit interiors.':'Click to select · Drag an object to move · Use Resize arrows for dimensions. Walls and rooms stay fixed.'):tool==='Eyedropper'?'Click any element to pick up a copy.':tool==='Design'?(variant?.target?'Click an existing '+variant.target.toLowerCase()+' · Esc to cancel':'Click an element to recolour it.'):tool==='Move house'||tool==='Move lot'?'Drag to reposition the '+lotMode+' across all storeys; Esc exits.':tool==='Paint'?'Click a wall to apply the chosen paint.':isStamp()?'Move the item to position · Left click to place · Esc to cancel':tool==='Break wall'?`Click a wall to remove a ${lengthText(1)} segment.`:tool==='Delete'?'Click to delete immediately; drag a selection box for multiple elements. Click a wall to remove 500 mm; Shift-click for a whole wall side or room floor. Drag to preview the selection.':guideTools.has(tool)?(drag&&ghost?(validShape(ghost)?dimensions(ghost)+' · Release to build':'Drag to position · Esc to cancel'):'Drag from the guide to draw '+(tool==='Tiles'?'a floor':tool.toLowerCase())+' · '+lengthText(.1)+' fine grid · Esc to cancel'):'Drag on the grid to place '+tool.toLowerCase()+'.');document.querySelectorAll('#presets button').forEach((b,i)=>{let m=models[i];b.disabled=m[1]+.18>w-2*s||m[2]+.18>h-2*e});document.querySelectorAll('#modules button').forEach((b,i)=>b.disabled=!moduleSpot(modules[i]));queueSave();}
// Finance is a review-only concern: it never changes the design or catalogue availability.

function setStage(next){
 if(!['land','build','finalize'].includes(next)||next===activeStage)return;
 stopKeyboardMovement();cancelEdit();if(cameraDrag){const id=cameraDrag.id;cameraDrag=null;if(stage.hasPointerCapture?.(id))stage.releasePointerCapture(id)}tool='Select';variant=null;catalogue?.clear();selected=-1;
 activeStage=next;finalizing=next==='finalize';
 const main=$('hc');main.dataset.stage=next;main.classList.toggle('hc-finalizing',finalizing);
 for(const b of main.querySelectorAll('[data-hc-stage]')){if(b.dataset.hcStage===next)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');}
 $('hc-land-settings').hidden=next!=='land';$('hc-build-settings').hidden=next!=='build';
 $('hc-land-inspector').hidden=next!=='land';$('hc-build-panel').hidden=next!=='build';$('hc-final-panel').hidden=!finalizing;
 const action=$('stage-next');action.textContent=next==='land'?'Build home →':next==='build'?'Finalize →':'← Keep designing';
 
 document.querySelectorAll('#hc .hc-panel').forEach(p=>p.scrollTop=0);
 render();fitDock();
 if(autosaveReady)saveDraft();
}
function setFinalize(open){setStage(open?'finalize':'build')}
document.querySelectorAll('[data-hc-stage]').forEach(b=>b.onclick=()=>setStage(b.dataset.hcStage));
$('stage-next').onclick=()=>setStage(activeStage==='land'?'build':activeStage==='build'?'finalize':'build');
$('land-next').onclick=()=>setStage('build');$('edit-land').onclick=()=>setStage('land');
$('finalize-inspector').onclick=()=>setFinalize(true);$('back-build').onclick=()=>setFinalize(false);
function button(parent,label,fn){let b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;$(parent).append(b);return b}function selectTool(t,item=null){cancelEdit();tool=t;variant=item;if(roofItem(t,item)){roofView=true;level=floors.length-1;selected=-1;}else if(roofView&&!roofToolAllowed(t,item)){tool='Select';variant=null;t='Select';item=null;}if(!item)catalogue?.clear();stage.style.cursor=t==='Select'?'grab':'crosshair';render();if(lastPointer&&activeStage==='build'){updatePreview(lastPointer);render();updateToolHover(lastPointer);}}function room(x,y,w,h,name){let o=rect('Room',x,y,w,h);o.label=name;return o}function makePreset(m){let [W,H,s,e]=bounds(),x=s+.09,y=e+.09,w=m[1],h=m[2];if(w+.18>W-2*s||h+.18>H-2*e){showEditorNotice('Starter needs clearance for wall thickness.');return;}record();floors=Array.from({length:m[4]},(_,i)=>{let f=[room(x,y,w,h*.45,i?'Family area':'Living / dining')],n=Math.ceil(m[3]/m[4]);for(let j=0;j<n;j++)f.push(room(x+j*w/n,y+h*.45,w/n,h*.55,'Bedroom '+(i*n+j+1)));return f});level=0;roofView=false;resetLevelTool();floors.forEach(f=>f.slice().forEach(o=>addRoomWalls(f,o)));wallMode='full';syncWallToggle();render()}models.forEach(m=>button('presets',`${m[0]} · ${areaText(m[1]*m[2]*m[4])}`,()=>{if(floors.some(f=>f.length)){showEditorNotice('Clear the current build with the Sledgehammer before choosing a starter.');return;}makePreset(m)}));function moduleSpot(m){if(roofView)return null;let [w,h,s,e]=bounds(),f=list();if(level>0&&m[0]!=='Wet kitchen')return null;let occupied=f.filter(o=>!['Wall','Door','Window','Tiles'].includes(o.type));let candidates=occupied.length?occupied.flatMap(o=>[[o.x+o.w,o.y],[o.x,o.y+o.h],[o.x-m[1],o.y],[o.x,o.y-m[2]]]):[[s+.09,e+.09]];for(let [x,y] of candidates){let o=rect(m[0],x,y,m[1],m[2]);if(canPlace(o))return o}return null}modules.forEach(m=>button('modules',m[0],()=>{let o=moduleSpot(m);if(o){record();place(o);render()}}));/* IDEARE_WALL_MAGNET_QUARTER_TURN_20261203 */
// Use the lower storey as an additional magnetic reference, never as editable geometry.
function wallSnapReferences(){return level>0?[...list(),...(floors[level-1]||[]).filter(o=>o.type==='Wall'&&(Number(o.height)||2.8)>=2.794)]:list();}
function point(ev,height=0){let p=scene?.point(ev,height);if(!p)return null;if(tool==='Wall'&&!isStamp()&&activeStage==='build'){return drag?p:snapWallStart(p,wallSnapReferences());}return {x:snap(p.x),y:snap(p.y)};}
const dimensions=o=>isVehicle(o)?`${lengthText(o.w)} × ${lengthText(o.h)} · ${Math.round(o.angle)}°`:['Wall','Fence'].includes(o.type)?`${lengthText(Math.hypot(o.w,o.h))} long × ${lengthText(o.height||(o.type==='Fence'?1.1:2.8))} high`:['Door','Window'].includes(o.type)?`${lengthText(Math.max(o.w,o.h))} × ${lengthText(o.height||(o.type==='Door'?2.1:1.2))} (W × H)`:`${lengthText(Math.abs(o.w))} × ${lengthText(Math.abs(o.h))}`+(o.type==='Foundation'?` · ${lengthText(o.height||.18)} high`:o.type==='Stairs'?` · ${lengthText(3.2)} rise`:'');
const isStamp=()=>tool!=='Roof'&&(!!variant?.template||['Door','Window'].includes(tool)||!!variant&&['Stairs','Tiles'].includes(tool));
const isBuild=()=>!['Select','Eyedropper','Delete','Break wall','Paint','Design','Move house','Move lot'].includes(tool);
function updateHeld(){let h=$('hc-held');let show=activeStage==='build'&&tool!=='Select'&&(!guideTools.has(tool)||isStamp())&&lastPointer&&!cameraDrag;h.hidden=!show;if(!show)return;let r=stage.getBoundingClientRect();h.style.left=Math.max(4,Math.min(r.width-150,lastPointer.clientX-r.left+15))+'px';h.style.top=Math.max(4,Math.min(r.height-43,lastPointer.clientY-r.top+15))+'px';let text=(variant?.name||tool)+(ghost&&!canPlace(ghost)?' · Invalid position':' · Esc to cancel');let key=text+'|'+(variant?.color||'')+'|'+(variant?.frameColor||'');if(h.dataset.text!==key){h.dataset.text=key;h.replaceChildren();if(variant){let art=document.createElement('span');art.innerHTML=buildIcon(variant);h.append(art)}let label=document.createElement('span');label.textContent=text;h.append(label)}h.classList.toggle('invalid',!!ghost&&!canPlace(ghost));}
/* Snap roof footprints to nearby wall centre lines; the renderer retains its eaves. */
function snapRoofToWalls(o, floor, handle=null){
 if(o.type!=='Roof'||o.w<.15||o.h<.15)return o;
 const result={...o}, threshold=.35, eps=.001;
 const edges=[['w','x','w','y','h',false],['e','x','w','y','h',true],['n','y','h','x','w',false],['s','y','h','x','w',true]];
 for(const [side,axis,size,other,otherSize,high] of edges){
  if(handle&&side!==handle)continue;
  const edge=result[axis]+(high?result[size]:0),far=result[axis]+(high?0:result[size]);
  let best=edge,dist=threshold+eps;
  for(const wall of floor){
   if(wall.type!=='Wall'||(wall.height||2.8)<2.1||Math.abs(wall[size])>eps)continue;
   const lo=Math.min(wall[other],wall[other]+wall[otherSize]),hi=Math.max(wall[other],wall[other]+wall[otherSize]);
   if(Math.min(hi,result[other]+result[otherSize])-Math.max(lo,result[other])<.12)continue;
   const target=wall[axis],d=Math.abs(target-edge);
   if(d<dist&&(high?target-far:far-target)>=.15){best=target;dist=d;}
  }
  if(high)result[size]=Number((best-result[axis]).toFixed(6));else{result[axis]=best;result[size]=Number((far-best).toFixed(6));}
 }
 return result;
}
function newShape(a,b){if(tool==='Wall'&&!isStamp())b=snapWallEnd(a,b,wallSnapReferences());let dx=Number((b.x-a.x).toFixed(3)),dy=Number((b.y-a.y).toFixed(3)),c=variant?.color||$('finish').value;let o;if(['Wall','Fence'].includes(tool)){o=Math.abs(dx)>=Math.abs(dy)?rect(tool,a.x,a.y,dx,0,c):rect(tool,a.x,a.y,0,dy,c)}else{o=rect(tool,Math.min(a.x,b.x),Math.min(a.y,b.y),Math.abs(dx),Math.abs(dy),c)}if(variant){for(const key of ['height','style','frameColor','label'])if(variant[key]!=null)o[key]=variant[key];o.catalogueId=variant.id;if(o.type==='Roof'&&variant.template)for(const key of [...ROOF_MARGIN_KEYS,'roofRise','roofCap','roofCapColor','fascia'])if(variant.template[key]!=null)o[key]=variant.template[key];}return o.type==='Roof'?snapRoofToWalls(o,list()):o;}
// Openings use an actual wall hit (not its ground-plane projection), then snap along its length.
function openingAt(ev,p){let h=scene.hit(ev,true),q=list()[h?.i];if(!q||q.type!=='Wall'||(q.height||2.8)<2.1)return null;let horizontal=Math.abs(q.w)>=Math.abs(q.h),a=Math.min(horizontal?q.x:q.y,horizontal?q.x+q.w:q.y+q.h),b=Math.max(horizontal?q.x:q.y,horizontal?q.x+q.w:q.y+q.h),width=variant?.width|| (tool==='Door'?.9:1.2);if(b-a<width)return null;let hp=h.point||p,along=Math.max(a+width/2,Math.min(b-width/2,Math.round((horizontal?hp.x:hp.y)*10)/10));let o=horizontal?rect(tool,along-width/2,q.y-.09,width,.18,variant?.color):rect(tool,q.x-.09,along-width/2,.18,width,variant?.color);o.height=variant?.height||(tool==='Door'?2.1:1.2);if(tool==='Window')o.sill=Math.max(0,Math.min((q.height||2.8)-openingHeight(o),variant?.template?.sill??.9));o.frameColor=variant?.frameColor||'#765b46';o.catalogueId=variant?.id;if(tool==='Door'&&variant?.style)o.style=variant.style;if(hingedDoor(o)&&variant?.template){for(const k of ['hingeRight','swingReverse'])if(typeof variant.template[k]==='boolean')o[k]=variant.template[k];}if(variant?.template?.label)o.label=variant.template.label;return o;}
function stampAt(ev,p){if(['Door','Window'].includes(tool))return openingAt(ev,p);if(variant?.template){let o=copy(variant.template);delete o.owner;delete o.roomId;if(!o.catalogueId&&variant.id)o.catalogueId=variant.id;let line=['Wall','Fence'].includes(o.type);o.x=line?p.x:p.x-o.w/2;o.y=line?p.y:p.y-o.h/2;return o;}if(variant&&['Stairs','Tiles'].includes(tool)){const w=1,d=tool==='Stairs'?3.2:1;return newShape({x:snap(p.x-w/2),y:snap(p.y-d/2)},{x:snap(p.x-w/2)+w,y:snap(p.y-d/2)+d});}return null;}
function updatePreview(ev){if(!scene||activeStage!=='build'||!isBuild()||drag||cameraDrag){if(!drag)ghost=null;return;}let p=point(ev);if(!p&&['Door','Window'].includes(tool))p=scene.hit(ev,true)?.point;if(!p){ghost=null;return}ghost=tool==='Roof'?newShape(p,p):isStamp()?stampAt(ev,p):newShape(p,{x:p.x+(tool==='Wall'||tool==='Fence'?1:2),y:p.y+(tool==='Wall'||tool==='Fence'?0:2)});}
function canPlace(o){if(!o||(roofView?o.type!=='Roof':o.type==='Roof')||!checkCandidate(o,level,floors,bounds(),o))return false;
 if(roomType(o.type)&&!list().includes(o)){const f=[...list()],id='preview-room',edges=[[o.x,o.y,o.w,0],[o.x+o.w,o.y,0,o.h],[o.x,o.y+o.h,o.w,0],[o.x,o.y,0,o.h]];const temp=floors.map((v,i)=>i===level?f:v);for(const [x,y,w,h] of edges){const wall={type:'Wall',x,y,w,h,owner:id};if(!checkCandidate(wall,level,temp,bounds()))return false;f.push(wall);}}
 return true;}
function validShape(o){return canPlace(o)&&(['Wall','Fence'].includes(o.type)?Math.hypot(o.w,o.h)>=.5:o.w>=(['Pool','Stairs'].includes(o.type)?.5:.15)&&o.h>=(['Pool','Stairs'].includes(o.type)?.5:.15))}
function eyedrop(o){let template=copy(o);delete template.owner;delete template.roomId;selectTool(o.type,{id:o.catalogueId||'copied',name:'Copy '+(o.label||o.type),tool:o.type,color:o.color,frameColor:o.frameColor,height:o.height,style:o.style,width:Math.max(o.w,o.h),template});}
function removeAt(i){let f=list(),o=f[i];if(!o)return;const before=f.slice();if(roomType(o.type)&&o.roomId)floors[level]=f.filter((q,j)=>j!==i&&q.owner!==o.roomId);else f.splice(i,1);floors[level]=list().filter(q=>openingSupported(q,list())||!openingSupported(q,before));selected=-1}
function breakWall(i,p){let f=list(),o=f[i];if(!o||o.type!=='Wall')return;let horizontal=Math.abs(o.w)>=Math.abs(o.h),coord=horizontal?o.y:o.x,center=snap(horizontal?p.x:p.y);let lo=center-.5,hi=center+.5;let output=[];
 for(let q of f){if(q.type!=='Wall'||(Math.abs(q.w)>=Math.abs(q.h))!==horizontal||Math.abs((horizontal?q.y:q.x)-coord)>.015){output.push(q);continue}let start=horizontal?q.x:q.y,end=start+(horizontal?q.w:q.h),a=Math.min(start,end),b=Math.max(start,end);if(hi<=a||lo>=b){output.push(q);continue}for(let [u,v] of [[a,Math.min(b,lo)],[Math.max(a,hi),b]])if(v-u>.05)output.push({...q,x:horizontal?u:coord,y:horizontal?coord:u,w:horizontal?v-u:0,h:horizontal?0:v-u});}
 floors[level]=output.filter(q=>openingSupported(q,output)||!openingSupported(q,f));selected=-1;
}
function showEditorNotice(message){
 const parent=stage.parentElement;let toast=parent.querySelector('.hc-editor-notice');
 if(!toast){toast=document.createElement('div');toast.className='hc-editor-notice';toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');parent.append(toast);}
 toast.textContent=message;toast.hidden=false;clearTimeout(showEditorNotice.timer);const persistent=/autosave paused|Browser storage unavailable/i.test(message);toast.dataset.persistent=String(persistent);if(persistent)$('status').textContent='';else showEditorNotice.timer=setTimeout(()=>{toast.hidden=true;},6500);
}
function clearPersistentNotice(){const toast=stage.parentElement.querySelector('.hc-editor-notice[data-persistent="true"]');if(toast){toast.hidden=true;clearTimeout(showEditorNotice.timer);}}
function startCamera(ev,mode){clearToolHover();cameraDrag={id:ev.pointerId,x:ev.clientX,y:ev.clientY,mode};stage.setPointerCapture(ev.pointerId);stage.style.cursor='grabbing';if(guideTools.has(tool))ghost=null;pushScene();updateHeld()}
function cancelEdit(){clearToolHover();scene?.setArrowState(null,null);resizeMode=false;if(drag?.objectFrame)cancelAnimationFrame(drag.objectFrame);marquee.hidden=true;if(drag?.previewFrame)cancelAnimationFrame(drag.previewFrame);scene?.setDemolitionPreview([]);if(drag?.opening&&drag.frame)cancelAnimationFrame(drag.frame);stage.classList.remove('hc-collision-blocked');if(drag?.lot||drag?.demolish){floors=drag.beforeAll;if(roofView&&Number.isInteger(drag.snapshot?.level))level=drag.snapshot.level;}else if(drag?.orig)floors[level]=drag.before;const id=drag?.id;drag=null;ghost=null;if(id!=null&&stage.hasPointerCapture?.(id))stage.releasePointerCapture(id);}
// Soft magnetic grid: free motion outside a narrow attraction band, with a smooth falloff.
 function softDragSnap(n){const grid=Math.round(n*10)/10,d=n-grid,a=Math.abs(d);if(a<=.008)return grid;if(a>=.028)return n;const t=(a-.008)/.020;return grid+d*t*t*(3-2*t);}
 // Object editing: body moves only; resize mode uses explicit axis handles.
 function beginObjectEdit(ev,o,i,hit){
  const handle=resizeMode?hit?.handle:null,base=level*3.2;
  const height=Number.isFinite(hit?.dragHeight)?hit.dragHeight:Number.isFinite(hit?.worldHeight)?hit.worldHeight-base:0;
  const first=scene.objectDragPoint(ev,height);
  drag={id:ev.pointerId,objectEdit:true,handle,anchor:hit?.anchor,axis:hit?.axis,height,first,orig:copy(o),before:copy(list()),snapshot:copy(state()),i,link:$('roof-link').checked,startX:ev.clientX,startY:ev.clientY,lastSnapped:copy(list()),moved:false};
  stage.style.cursor=handle?'grabbing':'grab';scene.setArrowState(handle||null,handle||null);render();stage.setPointerCapture(ev.pointerId);
 }
 function objectCandidate(d,dx,dy,up=0){
  const o={...d.orig},h=d.handle;
  if(!h){o.x+=dx;o.y+=dy;return o;}
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  if(o.type==='Roof'&&h.startsWith('over-')){
   const side=['over-w','over-e','over-n','over-s'].indexOf(h),delta=[-dx,dx,-dy,dy][side];
   if(side>=0)o[ROOF_MARGIN_KEYS[side]]=Number(clamp(roofMargins(d.orig)[side]+delta,ROOF_OVERHANG_MIN,ROOF_OVERHANG_MAX).toFixed(6));
   return o;
  }
  if(h==='up'){
   const opening=['Door','Window'].includes(o.type),host=opening?openingHost(d.orig,d.before):null;
   const max=opening?Math.min(o.type==='Door'?2.7:1.85,(host?.height||2.8)-openingSill(o)):3.2;
   o.height=clamp((Number(o.height)||(o.type==='Door'?2.1:o.type==='Window'?1.2:o.type==='Column'?2.8:1))+up,opening?.4:.15,max);return o;
  }
  if(o.type==='Fence'){
   const xAxis=Math.abs(o.w)>=Math.abs(o.h),pos=xAxis?'x':'y',size=xAxis?'w':'h',delta=xAxis?dx:dy,sign=Math.sign(o[size])||1;
   if(h==='start'){const v=sign*Math.min(sign*delta,Math.abs(o[size])-.5);o[pos]+=v;o[size]-=v;}
   else o[size]=sign*Math.max(.5,Math.abs(o[size])+sign*delta);return o;
  }
  const min=['Pool','Stairs'].includes(o.type)?.5:['Door','Window'].includes(o.type)?.4:.15;
  if(h==='w'){const v=Math.min(dx,o.w-min);o.x+=v;o.w-=v;}
  if(h==='e')o.w=Math.max(min,o.w+dx);
  if(h==='n'){const v=Math.min(dy,o.h-min);o.y+=v;o.h-=v;}
  if(h==='s')o.h=Math.max(min,o.h+dy);
  if(o.type==='Roof')return snapRoofToWalls(o,d.before,h);
  return o;
 }
 function editCandidateFloor(d,o){
  if(d.orig.type==='Roof'&&['w','e','n','s'].includes(d.handle)&&d.link){const f=resizeRoofWalls(d.before,d.orig,o,d.handle);f[d.i]=o;const before=floors.map((v,i)=>i===level?d.before:v),next=floors.map((v,i)=>i===level?f:v);return checkTransition(before,next,bounds())?f:null;}
  if(!checkCandidate(o,level,floors,bounds(),list()[d.i]))return null;
  const f=list().slice();f[d.i]=o;return f;
 }
 function moveObjectEdit(ev){
  const d=drag;if(!d?.objectEdit)return;
  if(!d.moved&&Math.hypot(ev.clientX-d.startX,ev.clientY-d.startY)<(d.handle?1:3))return;
  d.moved=true;let dx=0,dy=0,up=0;
  if(d.handle){const delta=scene.resizeDragDelta(d.anchor,d.axis,ev.clientX-d.startX,ev.clientY-d.startY);if(delta===null)return;dx=delta*d.axis[0];up=delta*d.axis[1];dy=delta*d.axis[2];}
  else {const p=d.first&&scene.objectDragPoint(ev,d.height);if(p){dx=p.x-d.first.x;dy=p.y-d.first.y;}else if(!d.first){const q=scene.screenDragDelta(ev.clientX-d.startX,ev.clientY-d.startY,d.height);dx=q.x;dy=q.y;}else return;}
  const soft=objectCandidate(d,softDragSnap(dx),softDragSnap(dy),softDragSnap(up));
  const raw=objectCandidate(d,dx,dy,up);
  const next=editCandidateFloor(d,soft)||editCandidateFloor(d,raw);
  if(!next){stage.classList.add('hc-collision-blocked');return;}
  stage.classList.remove('hc-collision-blocked');
  if(JSON.stringify(next)===JSON.stringify(list()))return;
  d.lastSnapped=next;floors[level]=next;pushScene();
 }
 function queueObjectEdit(ev){const d=drag;d.pending=ev;if(!d.objectFrame)d.objectFrame=requestAnimationFrame(()=>{d.objectFrame=0;if(drag===d)moveObjectEdit(d.pending);});}
 function endObjectEdit(ev){const d=drag;if(d.objectFrame)cancelAnimationFrame(d.objectFrame);moveObjectEdit(ev);floors[level]=d.lastSnapped;
  if(JSON.stringify(d.before)!==JSON.stringify(list())){undo.push(d.snapshot);if(undo.length>80)undo.shift();redo=[];}
  drag=null;scene.setArrowState(null,null);stage.classList.remove('hc-collision-blocked');stage.style.cursor='grab';lastPointer=ev;render();if(resizeMode)scene.hoverArrow(ev);
 }
 // Wall-plane dragging: continuous valid preview, snapped transaction on release.
function beginOpeningDrag(ev,o,i,hit){
 const host=openingHost(o,list());if(!host)return false;
 const grab=Number.isFinite(hit?.worldHeight)?hit.worldHeight-level*3.2:openingSill(o)+openingHeight(o)/2;
 const first=scene.wallDragPoint(ev,host,grab);if(!first)return false;
 selected=i;drag={id:ev.pointerId,opening:true,orig:copy(o),before:copy(list()),snapshot:copy(state()),i,host,grab,first,snapped:copy(o),startX:ev.clientX,startY:ev.clientY};
 render();stage.setPointerCapture(ev.pointerId);return true;
}
function moveOpening(ev){
 const d=drag;if(!d?.opening)return;
 if(!d.moved&&Math.hypot(ev.clientX-d.startX,ev.clientY-d.startY)<3)return;
 d.moved=true;const at=scene.wallDragPoint(ev,d.host,d.grab,d.first.mode);if(!at)return;
 const h=d.host,o=d.orig,lo=h.a+h.half,hi=h.b-h.half,maxY=Math.max(0,h.height-h.openingHeight);
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const center=clamp(h.along+at.along-d.first.along,lo,hi),sill=o.type==='Window'?clamp(h.sill+(at.mode==='wall'?at.height-d.first.height:0),0,maxY):0;
 function candidate(a,b){const next={...o};if(h.h)next.x=a-h.half;else next.y=a-h.half;if(o.type==='Window')next.sill=b;return next;}
 // Prefer a genuine 100 mm grid point; only use an edge when no grid point fits.
 const gridClamp=(n,a,b)=>clamp(softDragSnap(n),a,b);
 const snapped=candidate(gridClamp(center,lo,hi),o.type==='Window'?gridClamp(sill,0,maxY):0),raw=candidate(center,sill),current=list()[d.i];
 const next=checkCandidate(snapped,level,floors,bounds(),current)?snapped:checkCandidate(raw,level,floors,bounds(),current)?raw:null;
  if(!next){stage.classList.add('hc-collision-blocked');return;}d.snapped=next;
 stage.classList.remove('hc-collision-blocked');if(JSON.stringify(current)!==JSON.stringify(next)){list()[d.i]=next;if(!d.frame)d.frame=requestAnimationFrame(()=>{d.frame=0;if(drag===d)pushScene();});}
}
function endOpening(ev){const d=drag;moveOpening(ev);if(d.frame)cancelAnimationFrame(d.frame);list()[d.i]=d.snapped;
 if(JSON.stringify(d.before)!==JSON.stringify(list())){undo.push(d.snapshot);if(undo.length>80)undo.shift();redo=[];}
 drag=null;stage.classList.remove('hc-collision-blocked');render();}
// Explorer-style marquee; preview and confirmation share exactly the same targets.
/* IDEARE_SLEDGEHAMMER_SELECTION_20261203 */
let pickedWallPoint=null;
const marquee=document.createElement('div');marquee.className='hc-demolition-marquee';marquee.hidden=true;marquee.setAttribute('aria-hidden','true');stage.append(marquee);
function prepareDemolition(hits,whole=false){
 const seen=new Set(),items=[];for(const h of hits){const l=Number.isInteger(h.floor)?h.floor:level;if(!floors[l])continue;for(const t of demolitionTargets(floors[l],h,whole)){const key=t.cut?JSON.stringify([l,t.cut]):JSON.stringify([l,t.i,t.floorCut||null]);if(seen.has(key))continue;seen.add(key);items.push({...t,floor:l});}}return items;
}
function sampleDemolition(d,ev){const a=d.start,b=d.end,click=Math.hypot(a.x-b.x,a.y-b.y)<4;const h=click?scene.hit(ev):null;return prepareDemolition(click?(h?[h]:[]):scene.marqueeHits(a,b),click&&d.whole);}
function updateMarquee(ev,immediate=false){
 const d=drag,r=stage.getBoundingClientRect(),clamp=(n,max)=>Math.max(0,Math.min(max,n));const x=clamp(ev.clientX-r.left,r.width),y=clamp(ev.clientY-r.top,r.height);d.end={x,y};const a=d.start;marquee.hidden=Math.hypot(x-a.x,y-a.y)<4;
 Object.assign(marquee.style,{left:Math.min(x,a.x)+'px',top:Math.min(y,a.y)+'px',width:Math.abs(x-a.x)+'px',height:Math.abs(y-a.y)+'px'});d.pointer={clientX:ev.clientX,clientY:ev.clientY};
 const update=()=>{d.previewFrame=0;if(drag!==d)return;d.items=sampleDemolition(d,d.pointer);scene.setDemolitionPreview(d.items);};
 if(immediate){if(d.previewFrame)cancelAnimationFrame(d.previewFrame);update();}else if(!d.previewFrame)d.previewFrame=requestAnimationFrame(update);
}
function confirmDemolition(hits,prepared=false){
 const items=prepared?hits:prepareDemolition(hits),grouped=new Map();for(const item of items){if(!grouped.has(item.floor))grouped.set(item.floor,[]);grouped.get(item.floor).push(item);}
 if(!items.length)return;
 const next=floors.slice();let dependent=0;for(const [l,targets] of grouped){const result=demolishSelection(floors[l],targets);if(result.invalid){showEditorNotice('This selection would leave a floor fragment smaller than 150 mm. Select a larger area.');return;}next[l]=result.floor;dependent+=result.dependent;}
 if(next.some(f=>f.length>1500)){showEditorNotice('Too many wall or floor sections. Remove a larger selection.');return;}
 const extra=dependent?' '+dependent+' unsupported door/window opening(s) will also be removed.':'';
 const commit=()=>{record();floors=next;selected=-1;resizeMode=false;clearToolHover();if(dialog.open)dialog.close();render();$('status').textContent='Selection removed. Undo restores it.'+(dependent?' '+dependent+' unsupported opening(s) also removed.':'');};
 // One explicitly selected item or wall section is an immediate, undoable edit.
 if(items.length===1){commit();return;}
 openDialog('Confirm demolition');dialogText('Delete '+items.length+' selected element(s) or section(s)?'+extra+' You can undo this action.');
 dialogButton('Cancel',()=>dialog.close());dialogButton('Confirm deletion',commit);
}
function endMarquee(ev){updateMarquee(ev,true);const items=drag.items||[];marquee.hidden=true;drag=null;scene.setDemolitionPreview([]);render();confirmDemolition(items,true);}

 function touchPair(){let [a,b]=[...touchPoints.values()];return a&&b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}:null}
let pair=null,roomEditor=null;
 // Idle hover never selects or changes geometry. Demolition uses the same targets as its click handler.
 function clearToolHover(){scene?.setToolHover(null);if(!drag?.marquee)scene?.setDemolitionPreview([]);}
 function updateToolHover(ev,whole=ev?.shiftKey===true){
  if(!scene||!ev||drag||cameraDrag||dialog.open||roomEditor||activeStage!=='build'||!autosaveReady){clearToolHover();return;}
  const r=stage.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom){clearToolHover();return;}
  if(tool==='Select'&&(resizeMode||scene.roomLabelAt(ev))){clearToolHover();return;}
  const wallOnly=['Door','Window','Paint','Break wall'].includes(tool);
  const h=scene.hit(ev,wallOnly),l=h?.floor??level,o=floors[l]?.[h?.i];
  if(!h||!o||h.handle||(wallOnly&&o.type!=='Wall')||(tool==='Design'&&variant?.target&&o.type!==variant.target)){clearToolHover();return;}
  if(tool==='Delete'){
   scene.setToolHover(null);scene.setDemolitionPreview(prepareDemolition([{...h,floor:l,point:h.point||point(ev)||{x:o.x+o.w/2,y:o.y+o.h/2}}],tool==='Delete'&&whole));return;
  }
  scene.setDemolitionPreview([]);scene.setToolHover({i:h.i,floor:l});
 }
 document.addEventListener('keydown',e=>{if(e.key==='Shift'&&tool==='Delete'&&lastPointer&&!drag)updateToolHover(lastPointer,true);});
 document.addEventListener('keyup',e=>{if(e.key==='Shift'&&tool==='Delete'&&lastPointer&&!drag)updateToolHover(lastPointer,false);});
 function editRoomLabel(hit){
  const floor=level,i=hit.i,o=floors[floor]?.[i];if(!o||!roomType(o.type))return;
  roomEditor?.blur();stopKeyboardMovement();const input=document.createElement('input');roomEditor=input;
  input.type='text';input.className='hc-inline-room-name';input.maxLength=64;input.value=o.label||o.type;input.setAttribute('aria-label','Room name');
  const width=Math.min(Math.max(140,hit.w+24),Math.max(140,stage.clientWidth-16));
  Object.assign(input.style,{left:Math.max(8,Math.min(stage.clientWidth-width-8,hit.x-width/2))+'px',top:Math.max(8,hit.y-15)+'px',width:width+'px'});
  let finished=false;function close(save){if(finished)return;finished=true;const name=input.value.trim();input.remove();roomEditor=null;if(save&&name&&floors[floor]?.[i]===o&&name!==(o.label||o.type)){record();o.label=name;render();}stage.focus({preventScroll:true});}
  for(const event of ['pointerdown','pointerup','pointermove','click','dblclick','wheel','contextmenu'])input.addEventListener(event,e=>e.stopPropagation());
  input.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'||e.key==='Escape'){e.preventDefault();close(e.key==='Enter');}});
  input.addEventListener('keyup',e=>e.stopPropagation());input.addEventListener('blur',()=>close(true));stage.append(input);input.focus({preventScroll:true});input.select();
 }
 
stage.addEventListener('contextmenu',e=>e.preventDefault());
stage.addEventListener('pointerdown',ev=>{if(!scene)return;stage.focus({preventScroll:true});lastPointer=ev;if(ev.pointerType==='touch'){touchPoints.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});if(touchPoints.size>=2){cancelEdit();cameraDrag=null;pair=touchPair();stage.setPointerCapture(ev.pointerId);render();return}}
 if(drag||cameraDrag)return;clearToolHover();if(ev.button===2||(ev.button===0&&ev.shiftKey&&!(activeStage==='build'&&tool==='Delete'))){startCamera(ev,ev.button===2?'orbit':'pan');return}if(ev.button!==0)return;
 if(activeStage==='build'&&tool==='Select'&&!resizeMode){const badge=scene.roomLabelAt(ev);if(badge){touchPoints.delete(ev.pointerId);editRoomLabel(badge);return;}}
 if(activeStage==='build'&&tool==='Delete'){const r=stage.getBoundingClientRect();drag={id:ev.pointerId,marquee:true,whole:ev.shiftKey,start:{x:ev.clientX-r.left,y:ev.clientY-r.top}};updateMarquee(ev,true);stage.setPointerCapture(ev.pointerId);return;}
 let hit=scene.hit(ev,tool==='Break wall'||tool==='Paint');if(roofView&&['Select','Delete','Eyedropper','Design'].includes(tool)&&Number.isInteger(hit?.floor)){if(level!==hit.floor){resizeMode=false;level=hit.floor;selected=-1;}}let i=hit?.i??-1,o=list()[i];if(activeStage!=='build'||tool==='Select'&&!o){if(tool==='Select'&&selected!==-1){resizeMode=false;selected=-1;render();}startCamera(ev,'pan');return}let p=point(ev);if(!p&&['Door','Window'].includes(tool))p=scene.hit(ev,true)?.point;if(!p&&!(tool==='Select'&&o)){if(tool==='Select'&&o){selected=i;render();}return;}
 if(tool==='Move house'||tool==='Move lot'){drag={id:ev.pointerId,p,lot:true,beforeAll:copy(floors),snapshot:copy(state()),mode:lotMode};stage.setPointerCapture(ev.pointerId);return;}
 if(tool==='Design'){if(variant?.target){if(!o||o.type!==variant.target){showEditorNotice('Choose an existing '+variant.target.toLowerCase()+'.');return;}record();if(variant.modifier){if(variant.removeModifier)delete o[variant.modifier];else o[variant.modifier]=variant.color;}else{o.color=variant.color;}selected=i;render();$('status').textContent=variant.name+' applied.';}else if(o){selected=i;render();showDesign(i)}return;}
 if(tool==='Delete')return;
 if(['Break wall','Eyedropper','Paint'].includes(tool)){if(o){if(tool==='Eyedropper'){eyedrop(o);return}if(tool==='Paint'&&o.type!=='Wall')return;record();if(tool==='Delete')removeAt(i);else if(tool==='Paint'){o.color=variant?.color||$('finish').value;o.paintId=variant?.id;selected=i}else if(o.type==='Wall')breakWall(i,hit?.point||p);render()}return}
 if(tool==='Select'){
   if(selected!==i)resizeMode=false;selected=i;
   pickedWallPoint=o?.type==='Wall'&&hit?.point?{object:o,level,point:hit.point}:null;
   const handle=resizeMode&&resizablePlaced(o)?hit?.handle:null;
   if(handle){beginObjectEdit(ev,o,i,hit);return;}
   if(resizeMode||fixedStructure(o.type)||o.type==='Roof'){render();startCamera(ev,'pan');return;}
   if(['Door','Window'].includes(o.type)){if(!beginOpeningDrag(ev,o,i,hit))render();return;}
   beginObjectEdit(ev,o,i,hit);return;
  }else if(isStamp()){drag={id:ev.pointerId,p,stamp:true,x:ev.clientX,y:ev.clientY};ghost=stampAt(ev,p)}else{drag={id:ev.pointerId,p};ghost=newShape(p,p)}render();if(drag)stage.setPointerCapture(ev.pointerId);
});
stage.addEventListener('pointermove',ev=>{if(!scene)return;lastPointer=ev;if(touchPoints.has(ev.pointerId)){touchPoints.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});if(pair&&touchPoints.size>=2){let n=touchPair();scene.pan(n.x-pair.x,n.y-pair.y);if(n.d>0&&pair.d>0)scene.zoom(pair.d/n.d);pair=n;return}}
 if(cameraDrag&&cameraDrag.id===ev.pointerId){let dx=ev.clientX-cameraDrag.x,dy=ev.clientY-cameraDrag.y;cameraDrag.x=ev.clientX;cameraDrag.y=ev.clientY;if(cameraDrag.mode==='orbit')scene.orbit(dx,dy);else scene.pan(dx,dy);return}
 if(!drag){if(tool==='Select'&&activeStage==='build'){const arrow=resizeMode?scene.hoverArrow(ev):null;const room=!arrow&&!resizeMode&&scene.roomLabelAt(ev);stage.style.cursor=arrow?'grab':room?'text':'grab';}let old=JSON.stringify(ghost);updatePreview(ev);if(old!==JSON.stringify(ghost))renderMotion();else updateHeld();updateToolHover(ev);return;}if(drag.id!==ev.pointerId)return;
 if(drag.marquee){updateMarquee(ev);return;}if(drag.objectEdit){queueObjectEdit(ev);return;}if(drag.opening){moveOpening(ev);return;}
 if(drag.lot){let p=point(ev);if(!p||drag.last?.x===p.x&&drag.last?.y===p.y)return;drag.last=p;let next=transformLot(drag.beforeAll,drag.mode,p.x-drag.p.x,p.y-drag.p.y,false);if(next){floors=next;stage.classList.remove('hc-collision-blocked');render()}else{stage.classList.add('hc-collision-blocked');/* Invalid geometry: retain the last valid position and red cursor. */}return;}
 if(drag.stamp){if(Math.hypot(ev.clientX-drag.x,ev.clientY-drag.y)>5){let dx=ev.clientX-drag.x,dy=ev.clientY-drag.y;drag=null;ghost=null;startCamera(ev,'pan');scene.pan(dx,dy);render()}return}
 let p=point(ev,drag.height||0);if(!p)return;if(drag.last&&drag.last.x===p.x&&drag.last.y===p.y)return;drag.last=p;let a=drag.p;
 ghost=newShape(a,p);renderMotion();
});
function finish(ev,cancel=false){stage.classList.remove('hc-collision-blocked');if(touchPoints.has(ev.pointerId)){touchPoints.delete(ev.pointerId);if(pair){if(touchPoints.size<2)pair=null;return}}if(cameraDrag&&cameraDrag.id===ev.pointerId){cameraDrag=null;stage.style.cursor=tool==='Select'?'grab':'crosshair';if(!cancel){lastPointer=ev;updatePreview(ev)}render();return}if(!drag||drag.id!==ev.pointerId)return;if(cancel){cancelEdit();render();return}if(drag.marquee){endMarquee(ev);return;}if(drag.objectEdit){endObjectEdit(ev);return;}if(drag.opening){endOpening(ev);return;}if(drag.lot||drag.demolish){if(JSON.stringify(floors)!==JSON.stringify(drag.beforeAll)){undo.push(drag.snapshot);if(undo.length>80)undo.shift();redo=[]}drag=null;render();return;}if(!drag.orig){if(drag.stamp){const p=point(ev)||(['Door','Window'].includes(tool)?scene.hit(ev,true)?.point:null);ghost=p?stampAt(ev,p):null;}else if(guideTools.has(tool)||tool==='Roof'){const p=point(ev);ghost=p?newShape(drag.p,p):null;}if(validShape(ghost)){record();place(ghost)}else { /* Invalid placement: no header error; the preview already indicates invalid geometry. */ }ghost=null;}else{if(!checkTransition(floors.map((v,i)=>i===level?drag.before:v),floors,bounds()))floors[level]=drag.before;else if(JSON.stringify(drag.before)!==JSON.stringify(list())){undo.push(drag.snapshot);if(undo.length>80)undo.shift();redo=[]}}drag=null;lastPointer=ev;updatePreview(ev);render()}
stage.addEventListener('pointerup',e=>finish(e));stage.addEventListener('pointercancel',e=>finish(e,true));stage.addEventListener('lostpointercapture',e=>{if(drag?.id===e.pointerId||cameraDrag?.id===e.pointerId)finish(e,true)});stage.addEventListener('pointerleave',()=>{if(!drag&&!cameraDrag){clearToolHover();scene?.setArrowState(null,null);lastPointer=null;ghost=null;render()}});stage.addEventListener('wheel',e=>{e.preventDefault();if(drag?.objectEdit||drag?.opening)return;scene?.zoom(Math.exp(Math.max(-150,Math.min(150,e.deltaY))*.0025));lastPointer=e;if(!drag&&!cameraDrag){updatePreview(e);render()}},{passive:false});
// The renderer owns the only camera animation clock. Key events change the
// desired direction; no per-frame scene rebuild or grid-snapped ghost update.
// The existing onCameraSettled callback refreshes placement/hover once stopped.
function syncKeyboardMovement(){
 const x=Number(movement.has('d'))-Number(movement.has('a'));
 const z=Number(movement.has('w'))-Number(movement.has('s'));
 scene?.walk(x,z);
}
fields.forEach(k=>$(k).addEventListener('input',render));$('prev').onclick=()=>changeLevel(-1);$('next').onclick=()=>changeLevel(1);$('addFloor').onclick=()=>{if(floors.length>=8)return;cancelEdit();record();const top=floors.length-1,roof=floors[top].filter(o=>o.type==='Roof');floors[top]=floors[top].filter(o=>o.type!=='Roof');floors.push(roof);level=floors.length-1;roofView=false;resetLevelTool();render()};$('undo').onclick=()=>{cancelEdit();if(undo.length){redo.push(copy(state()));restore(undo.pop())}};$('redo').onclick=()=>{cancelEdit();if(redo.length){undo.push(copy(state()));restore(redo.pop())}};$('custom-finish').addEventListener('input',()=>{let c=$('custom-finish').value,sel=$('finish');let opt=sel.querySelector('[data-custom]');if(!opt){opt=new Option('Custom colour',c);opt.dataset.custom='1';sel.add(opt)}opt.value=c;sel.value=c;render()});$('finish').addEventListener('change',()=>{$('custom-finish').value=$('finish').value});$('applyFinish').onclick=()=>{if(list()[selected]){record();list()[selected].color=$('finish').value;if(['Door','Window'].includes(list()[selected].type))list()[selected].frameColor=$('finish').value;render()}};syncWallToggle();$('view').onclick=()=>{wallMode=wallModes[(wallModes.indexOf(wallMode)+1)%wallModes.length];syncWallToggle();render()};$('fit').onclick=()=>scene?.recenter();$('save').onclick=()=>saveDraft(true);$('share').onclick=async()=>{if(staffHomeRef!==null)return;let url=location.href.split('#')[0]+'#plan='+encodeURIComponent(JSON.stringify(state()));try{await navigator.clipboard.writeText(url);$('status').textContent='Share link copied.'}catch(e){prompt('Copy your share link',url)}};$('report').onclick=()=>{if(!$('lead').reportValidity()){$('lead').scrollIntoView({behavior:'smooth'});return}window.print()};$('lead').onsubmit=async e=>{e.preventDefault();if(staffHomeRef!==null)return;let data=Object.fromEntries(new FormData(e.target));const form=e.target,button=form.querySelector('button[type=submit]');if(form.dataset.submitting==='1')return;form.dataset.submitting='1';button.disabled=true;try{const challenge=await customerChallenge('home-submit',form);let r=await fetch('submit.php',{method:'POST',headers:{'Content-Type':'application/json',...challenge},body:JSON.stringify({contact:data,plan:state()})});let j=await r.json();if(!r.ok)throw Error(j.error||'Submission failed');$('leadStatus').textContent='Concept received. Reference: '+j.reference}catch(err){$('leadStatus').textContent=err.message}finally{delete form.dataset.submitting;button.disabled=false}};const layout=document.querySelector('#hc .hc-layout');const fitDock=()=>{layout.style.setProperty('--hc-workspace-top',Math.ceil(layout.getBoundingClientRect().top+window.scrollY)+'px');layout.style.setProperty('--hc-footer-height',Math.ceil(document.querySelector('.site-footer')?.getBoundingClientRect().height||0)+'px');};fitDock();window.addEventListener('resize',fitDock);const dockObserver=new ResizeObserver(fitDock);dockObserver.observe(document.querySelector('#hc .hc-head'));dockObserver.observe(document.querySelector('#hc .hc-steps'));if(document.querySelector('.site-footer'))dockObserver.observe(document.querySelector('.site-footer'));refreshMeasurements();catalogue=mountBuildCatalogue({getUnit:()=>measurementUnit,activate:i=>selectTool(i.tool,i),cancel:()=>selectTool('Select'),onAction:id=>$(id)?.click(),available:i=>i.action==='addFloor'?floors.length<8:roofItem(i.tool,i)||(roofView?roofToolAllowed(i.tool,i):level===0||!['Pool','Foundation','Fence','Car porch','Patio','Ground-floor suite','Plant','Vehicle'].includes(i.tool))});$('eyedropper').onclick=()=>selectTool(tool==='Eyedropper'?'Select':'Eyedropper');$('hc-select').onclick=()=>selectTool('Select');$('hc-delete-tool').onclick=()=>selectTool(tool==='Delete'?'Select':'Delete');$('hc-paint-tool').onclick=()=>{if(activeStage==='build'){selectTool('Design');if(list()[selected])showDesign(selected)}};
// Lot tools use the same model and history as the ordinary editor.
const dialog=$('hc-lot-dialog'), content=$('hc-dialog-content');
function dialogButton(label,fn){let b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;content.append(b);return b}
function dialogText(t){let p=document.createElement('p');p.textContent=t;content.append(p)}
function openDialog(title){stopKeyboardMovement();cancelEdit();$('hc-lot-title').textContent=title;content.replaceChildren();if(!dialog.open)dialog.showModal();}
$('hc-dialog-close').onclick=()=>dialog.close();
function showDesign(i){const o=list()[i];if(!o)return;if(isVehicle(o)){showEditorNotice('Vehicle colours come from the imported GLB.');return;}openDialog('Style / colours');dialogText('Choose colours for '+(o.label||o.type)+'.');const colorField=(text,value)=>{const label=document.createElement('label');label.textContent=text;const input=document.createElement('input');input.type='color';input.value=/^#[0-9a-f]{6}$/i.test(value||'')?value:'#d9c7ac';label.append(input);content.append(label);return input;};const opening=['Door','Window'].includes(o.type),panel=!(o.type==='Door'&&o.style==='arch')?colorField(o.type==='Window'?'Glass colour':o.type==='Door'?'Door panel colour':'Surface colour',o.color):null,frame=opening?colorField('Frame colour',o.frameColor||'#765b46'):null;dialogButton('Apply colours',()=>{if(list()[i]!==o){dialog.close();return;}const next={...o};if(panel)next.color=panel.value;if(frame)next.frameColor=frame.value;if(JSON.stringify(next)!==JSON.stringify(o)){record();list()[i]=next;}dialog.close();render();});}

function rotateVehicle(i){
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
function windowElevation(i){
 const original=list()[i],floor=level,host=openingHost(original,list());if(original?.type!=='Window'||!host){showEditorNotice('Select a supported window.');return;}
 const max=Math.max(0,host.height-host.openingHeight),unit=measurementUnit;openDialog('Window elevation');dialogText('Adjust the sill height from the floor. The window must stay within its supporting wall.');
 const label=document.createElement('label');label.textContent='Sill height ('+unitLabel(unit)+')';const field=document.createElement('input');field.type=unit==='mm'?'number':'text';field.min='0';field.max=unit==='mm'?inputValue(max,unit):'';field.step='any';field.value=inputValue(openingSill(original),unit);label.append(field);content.append(label);
 const range=document.createElement('input');range.type='range';range.min='0';range.max=String(max);range.step='any';range.value=String(openingSill(original));range.setAttribute('aria-label','Drag to raise or lower window');content.append(range);
 const status=document.createElement('p');status.setAttribute('role','status');content.append(status);let next=original;
 function preview(value){const n=Number(value);const valid=Number.isFinite(n)&&n>=-.00005&&n<=max+.00005;const candidate={...original,sill:Math.min(max,Math.max(0,n))};const ok=valid&&checkCandidate(candidate,floor,floors,bounds(),original);apply.disabled=!ok;status.textContent=ok?lengthText(candidate.sill)+' above floor':'Blocked or outside the supporting wall.';if(ok){next=candidate;rotationPreview={level:floor,i,object:next};pushScene();}else if(rotationPreview){rotationPreview=null;pushScene();}}
 const apply=dialogButton('Apply elevation',()=>{if(level!==floor||list()[i]!==original||!checkCandidate(next,floor,floors,bounds(),original))return;if(Math.abs(next.sill-openingSill(original))>1e-7){record();list()[i]=next;}rotationPreview=null;dialog.close();render();});
 dialogButton('Cancel',()=>dialog.close());field.addEventListener('input',()=>{const value=toMetres(field.value,unit);if(Number.isFinite(value))range.value=String(value);preview(value);});range.addEventListener('input',()=>{field.value=inputValue(range.valueAsNumber,unit);preview(range.valueAsNumber);});status.textContent=lengthText(openingSill(original))+' above floor';
}
function changeDoorPose(i,action){const o=list()[i];if(!operableDoor(o)||(action!=='door'&&!hingedDoor(o)))return;const next={...o};if(action==='door')next.doorOpen=o.doorOpen!==true;else if(action==='swing')next.swingReverse=o.swingReverse!==true;else if(action==='hinge'&&o.style!=='double')next.hingeRight=o.hingeRight!==true;else return;if(!checkCandidate(next,level,floors,bounds(),o)){showEditorNotice(hingedDoor(o)?'Door swing blocked by another element or the land boundary.':'Door movement blocked by another element or the land boundary.');return;}record();list()[i]=next;render();}
// A wall-mounted opening may turn onto a nearby perpendicular wall, but never float.
function rotatedOpeningCandidate(original,turned){
 const horizontal=turned.w>=turned.h,cx=original.x+original.w/2,cy=original.y+original.h/2,span=horizontal?turned.w:turned.h,half=span/2;
 const options=[];for(const wall of list()){
  if(wall.type!=='Wall'||(wall.height||2.8)<2.1||(Math.abs(wall.w)>=Math.abs(wall.h))!==horizontal)continue;
  const coord=horizontal?wall.y:wall.x,start=horizontal?wall.x:wall.y,end=start+(horizontal?wall.w:wall.h),a=Math.min(start,end)+half,b=Math.max(start,end)-half;
  if(a>b+1e-7||Math.abs(coord-(horizontal?cy:cx))>1.25)continue;
  const at=horizontal?cx:cy;for(let k=-13;k<=13;k++){
   const along=Math.max(a,Math.min(b,at+k*.1)),x=horizontal?along:coord,y=horizontal?coord:along,dist=Math.hypot(x-cx,y-cy);
   if(dist<=1.25+1e-7)options.push({dist,object:{...turned,x:x-turned.w/2,y:y-turned.h/2}});
  }
 }
 options.sort((a,b)=>a.dist-b.dist);return options.find(q=>checkCandidate(q.object,level,floors,bounds(),original))?.object||null;
}
// Live dimension inspector; all geometry remains in metres.
function dimensionSpecs(o){
 const type=o.type,opening=['Door','Window'].includes(type),line=['Wall','Fence'].includes(type),editable=resizablePlaced(o),out=[];
 const add=(key,label,value,min,max,locked=false,angle=false)=>out.push({key,label,value,min,max,locked,angle});
 if(line){add('length','Length',Math.hypot(o.w,o.h),.5,100,!editable);add('height','Height',type==='Wall'?Number(o.height)||2.8:isGate(o)?gateHeight(o):1.1,isGate(o)?.8:0,isGate(o)?2.6:3.2,!isGate(o));}
 else if(opening){add('openingWidth','Width',Math.max(o.w,o.h),.4,100);add('height','Height',openingHeight(o),.4,type==='Door'?2.7:1.85);if(type==='Window')add('sill','Elevation',openingSill(o),0,2.4);}
 else {const min=['Stairs','Pool'].includes(type)?.5:.15;add('w',type==='Roof'?'Wall span W':'Width',o.w,min,100,!editable);add('h',type==='Roof'?'Wall span D':'Depth',o.h,min,100,!editable);
  if(type==='Roof'){add('roofRise','Height (rise)',o.style==='gable'?Math.min(2.6,Math.max(.55,Number(o.roofRise)||Math.min(o.w,o.h)*.30)):.18,.55,2.6,o.style!=='gable');add('roofBase','Elevation',2.84,0,3.2,true);roofMargins(o).forEach((m,i)=>add(ROOF_MARGIN_KEYS[i],['Overhang W','Overhang E','Overhang N','Overhang S'][i],m,ROOF_OVERHANG_MIN,ROOF_OVERHANG_MAX));}
  else if(['Column','Plant'].includes(type))add('height','Height',Number(o.height)||(type==='Column'?2.8:1),.15,3.2);
  else if(type==='Stairs')add('height','Rise',3.2,0,3.2,true);
  else if(type==='Foundation')add('height','Height',Number(o.height)||.18,0,.6,true);
  else if(isVehicle(o)){add('height','Height',o.height,0,3.2,true);add('angle','Angle',o.angle||0,0,359.999999,false,true);}
 }
 return out;
}
function dimensionCandidate(o,key,value,link){
 const n={...o},horizontal=Math.abs(o.w)>=Math.abs(o.h);
 if(key==='length'){if(horizontal)n.w=(Math.sign(o.w)||1)*value;else n.h=(Math.sign(o.h)||1)*value;}
 else if(key==='openingWidth'){const k=horizontal?'w':'h',p=horizontal?'x':'y';n[p]+=(o[k]-value)/2;n[k]=value;}
 else if(key==='w'||key==='h'){const p=key==='w'?'x':'y';if(!(o.type==='Roof'&&link))n[p]+=(o[key]-value)/2;n[key]=value;}
 else n[key]=value;
 return n;
}
function dimensionDisplay(spec){return spec.angle?String(Number(spec.value.toFixed(3))):inputValue(spec.value,measurementUnit);}
function updateDimensionBar(){
 const bar=$('hc-context'),fieldsEl=$('hc-dimension-fields'),status=$('hc-dimension-status'),o=list()[selected];
 const show=activeStage==='build'&&tool==='Select'&&!!o;
 bar.hidden=!show;if(!show){dimensionKey='';dimensionSession=null;return;}
 const specs=dimensionSpecs(o),key=[level,selected,o.type,o.style,measurementUnit,specs.map(s=>s.key+':'+s.locked).join(',')].join('|');
 $('selection').textContent=o.label||o.type;$('roof-options').hidden=o.type!=='Roof';
  if(o.type==='Roof'){
   const cap=$('hc-roof-cap'),colour=$('hc-roof-cap-color'),auto=$('hc-roof-cap-auto');
   cap.value=o.roofCap||'angular';colour.value=roofCapColour(o);
   cap.disabled=colour.disabled=auto.disabled=!!drag||!!cameraDrag;
   auto.title=o.roofCapColor?'Reset to automatic matching colour':'Automatic matching colour active';
   const setFinish=(key,value)=>{const q=list()[selected];if(q?.type!=='Roof'||drag||cameraDrag)return;const next={...q};if(value===null)delete next[key];else next[key]=value;if(JSON.stringify(next)===JSON.stringify(q))return;if(!checkCandidate(next,level,floors,bounds(),q)){showEditorNotice('Roof finish blocked by another element or boundary.');return;}record();list()[selected]=next;render();};
   cap.onchange=()=>setFinish('roofCap',cap.value);colour.onchange=()=>setFinish('roofCapColor',colour.value);auto.onclick=()=>setFinish('roofCapColor',null);
  }
 if(key!==dimensionKey){dimensionSession=null;dimensionKey=key;fieldsEl.replaceChildren();status.textContent='';
  for(const spec of specs){const label=document.createElement('label'),caption=document.createElement('span'),input=document.createElement('input');caption.textContent=spec.label+' ('+(spec.angle?'°':unitLabel(measurementUnit))+')';input.type=spec.angle||measurementUnit==='mm'?'number':'text';input.inputMode=spec.angle||measurementUnit==='mm'?'decimal':'text';input.step='any';if(!spec.angle&&measurementUnit==='ft-in')input.placeholder=`7' 6"`;input.dataset.dimension=spec.key;input.readOnly=spec.locked;input.setAttribute('aria-label',caption.textContent);label.append(caption,input);fieldsEl.append(label);
   input.addEventListener('focus',()=>{dimensionSession={input,key,recorded:false};stopKeyboardMovement();clearToolHover();});
   input.addEventListener('input',()=>{
    if(dimensionKey!==key||drag||cameraDrag||input.readOnly)return;
    const current=list()[selected],s=dimensionSpecs(current).find(v=>v.key===spec.key);if(!s)return;
    const value=s.angle?input.valueAsNumber:toMetres(input.value,measurementUnit);
    const fail=message=>{input.setAttribute('aria-invalid','true');status.textContent=message;};
    if(!Number.isFinite(value)||value<s.min-1e-8||value>s.max+1e-8){fail('Enter a valid '+s.label.toLowerCase()+'.');return;}
    const v=Math.max(s.min,Math.min(s.max,value));if(Math.abs(v-s.value)<1e-8){input.removeAttribute('aria-invalid');status.textContent='';return;}
    const link=current.type==='Roof'&&$('roof-link').checked,next=dimensionCandidate(current,s.key,v,link);
    let updated=null;
    if(link&&(s.key==='w'||s.key==='h')){const f=resizeRoofWalls(list(),current,next,s.key==='w'?'e':'s');f[selected]=next;const after=floors.map((row,l)=>l===level?f:row);if(checkTransition(floors,after,bounds()))updated=f;}
    else if(checkCandidate(next,level,floors,bounds(),current)){updated=list().slice();updated[selected]=next;}
    if(!updated){fail('Blocked by another element, supporting wall or boundary.');return;}
    if(!dimensionSession||dimensionSession.input!==input)dimensionSession={input,key,recorded:false};
    if(!dimensionSession.recorded){record();dimensionSession.recorded=true;}
    floors[level]=updated;input.removeAttribute('aria-invalid');status.textContent='';render();
   });
   input.addEventListener('blur',()=>{if(dimensionSession?.input===input)dimensionSession=null;input.removeAttribute('aria-invalid');status.textContent='';if(dimensionKey===key){const current=list()[selected],s=current&&dimensionSpecs(current).find(v=>v.key===spec.key);if(s)input.value=dimensionDisplay(s);} });
   input.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'||e.key==='Escape'){e.preventDefault();input.blur();}});
  }
 }
 for(const s of specs){const input=fieldsEl.querySelector('[data-dimension="'+s.key+'"]');if(!input)continue;input.disabled=!!drag||!!cameraDrag;input.min=s.angle?String(s.min):measurementUnit==='mm'?inputValue(s.min,measurementUnit):'';input.max=s.angle?String(s.max):measurementUnit==='mm'?inputValue(s.max,measurementUnit):'';if(document.activeElement!==input)input.value=dimensionDisplay(s);}
}
function focusDimension(key){updateDimensionBar();const field=(key&&$('hc-dimension-fields').querySelector('[data-dimension="'+key+'"]'))||$('hc-dimension-fields').querySelector('input:not([readonly]):not([disabled])');if(field){field.focus();field.select();}}

function selectionAction(action){
 if(activeStage!=='build'||tool!=='Select'||drag||cameraDrag)return;
 const i=selected,o=list()[i];if(action==='rotate-fine'&&isVehicle(o)){rotateVehicle(i);return;}if(!o||!actionsFor(o).includes(action))return;
 if(['door','swing','hinge'].includes(action)){changeDoorPose(i,action);return;}
 if(action==='resize'){resizeMode=!resizeMode;render();return;}
  if(action==='elevation'){focusDimension('sill');return;}
 if(action==='focus'){scene?.focusSelected();return;}
 if(action==='colour'){showDesign(i);return;}
 if(action==='rotate'&&rotatablePlaced(o)){
 let next=rotatePlacedQuarter(o);const opening=['Door','Window'].includes(o.type);
 if(!checkCandidate(next,level,floors,bounds(),o))next=opening?rotatedOpeningCandidate(o,next):null;
 if(!next){showEditorNotice(opening?'Rotation needs a nearby supporting perpendicular wall and clear opening.':'Rotation blocked by another element or the land boundary.');return;}
 record();list()[i]=next;render();return;
}
 if(action==='duplicate'){eyedrop(o);return;}
 if(action==='delete'){confirmDemolition([{i,floor:level,point:pickedWallPoint?.object===o&&pickedWallPoint.level===level?pickedWallPoint.point:{x:o.x+o.w/2,y:o.y+o.h/2}}]);return;}
 if(action==='dimensions')focusDimension();
}

function transformLot(source,mode,dx,dy,rotate){return transformPlanLot(source,mode,dx,dy,rotate,bounds,checkTransition);}
function startLot(mode){lotMode=mode;selected=-1;selectTool(mode==='lot'?'Move lot':'Move house');$('status').textContent='Drag to move '+mode+'. Esc to finish.';}
function rotateLot(mode){
 cancelEdit();
 if(!floors.flat().some(o=>included(o,mode))){showEditorNotice('Nothing to rotate.');render();return;}
 let next=transformLot(floors,mode,0,0,true);
 if(!next){showEditorNotice('Rotation blocked by a structure or land clearance.');render();return;}
 record();floors=next;selected=-1;
 if(!['Move house','Move lot'].includes(tool)){tool='Select';variant=null;catalogue?.clear();stage.style.cursor='grab';}
 render();$('status').textContent=(mode==='lot'?'Whole lot':'House')+' rotated 90°.';
}
$('hc-move').onclick=e=>{if(activeStage!=='build')return;const mode=e.shiftKey?'lot':'house';if(tool===(mode==='lot'?'Move lot':'Move house'))selectTool('Select');else startLot(mode);};
$('hc-rotate').onclick=e=>{if(activeStage==='build')rotateLot(e.shiftKey||tool==='Move lot'?'lot':'house');};
$('hc-bulldoze').onclick=()=>{openDialog('Bulldoze');dialogText('Choose what to clear. Both actions can be undone.');dialogButton('Use Sledgehammer to remove structures',()=>{dialog.close();selectTool('Delete')});dialogButton('Flatten terrain — keep buildings',()=>{if(!confirm('Reset terrain to Flat?'))return;record();$('terrain').value='Flat';dialog.close();render()});};
function readLibrary(){try{let data=JSON.parse(localStorage.getItem('ideare-home-library')||'[]');return Array.isArray(data)?data:[]}catch(e){return []}}
function writeLibrary(data){if(staffHomeRef!==null)return false;try{localStorage.setItem('ideare-home-library',JSON.stringify(data));return true}catch(e){showEditorNotice('Library storage unavailable or full.');return false}}
function libraryMenu(){openDialog('My Library');let recovery=failedRaw;try{recovery=recovery||localStorage.getItem('ideare-home-plan-recovery');}catch(_){}if(recovery){dialogButton('Export recovery draft',()=>{const url=URL.createObjectURL(new Blob([recovery],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='ideare-home-recovery.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});} dialogText('Saved on this browser only. Save named copies or restore a previous build.');let label=document.createElement('label');label.textContent='Design name';let input=document.createElement('input');input.maxLength=80;input.value='My home';label.append(input);content.append(label);dialogButton('Save current lot',()=>{let name=input.value.trim();if(!name)return;let data=readLibrary();if(data.length>=20){showEditorNotice('Library full. Delete an old design first.');return}data.push({name,plan:copy(state())});if(writeLibrary(data)){ $('save').click();libraryMenu()}});readLibrary().forEach((entry,index)=>{let row=document.createElement('div');row.className='hc-library-entry';let name=document.createElement('span');name.textContent=entry.name;row.append(name);for(let action of ['Load','Delete']){let b=document.createElement('button');b.type='button';b.textContent=action;b.onclick=async()=>{if(action==='Load'){if(!confirm('Replace current design with this library copy?'))return;try{validatePlan(entry.plan,knownType);dialog.close();loading(true,'Opening your design…');record();restore(entry.plan,true);selectTool('Select');scene?.fit();const unavailable=await scene.waitForPreview((done,total)=>{$('hc-load-message').textContent=total?'Loading 3D models · '+done+' of '+total:'Opening your design…';});loading(false);saveDraft();if(unavailable)showEditorNotice('Some vehicle models could not load. Reference placeholders are shown; reload to retry.');}catch(e){loading(false);showEditorNotice('Library design could not be loaded.');}}else{if(!confirm('Delete this library copy?'))return;let data=readLibrary();data.splice(index,1);if(writeLibrary(data))libraryMenu()}};row.append(b)}content.append(row)});}
$('hc-library').onclick=libraryMenu;
const editingTarget=el=>el?.isContentEditable||el?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable=false])');
// Camera keys are tracked independently of whichever element receives keyup.
function cameraKeyId(e){return e.code&&e.code!=='Unidentified'?e.code:null;}
function keyboardMovementAllowed(){
 return !!scene&&autosaveReady&&!document.hidden&&document.hasFocus()&&!$('hc').inert&&!dialog.open&&!editingTarget(document.activeElement)&&!roomEditor;
}
function stopKeyboardMovement(force=false){
 const wasMoving=movement.size>0;movement.clear();cameraKeyCodes.clear();
 if(wasMoving||force)scene?.stopCamera();else scene?.stopWalk();
}
function pressCameraKey(e,k){
 if(!keyboardMovementAllowed()||editingTarget(e.target)||e.ctrlKey||e.metaKey||e.altKey||e.isComposing){stopKeyboardMovement();return;}
 e.preventDefault();
 // A repeat from a key held during a focus change must not restart navigation.
 if(e.repeat)return;
 const id=cameraKeyId(e);if(id)cameraKeyCodes.set(id,k);
 movement.add(k);syncKeyboardMovement();
}
function releaseCameraKey(e){
 const id=cameraKeyId(e),k=(id&&cameraKeyCodes.get(id))||e.key?.toLowerCase();
 if(id)cameraKeyCodes.delete(id);
 if(!cameraKeys.has(k)||!movement.has(k))return;
 if(![...cameraKeyCodes.values()].includes(k))movement.delete(k);
 // Releasing the last key decelerates briefly; focus/visibility loss hard-stops.
 syncKeyboardMovement();
}
// Capture phase runs even when inputs or another UI component stop propagation.
window.addEventListener('keyup',releaseCameraKey,true);
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)stopKeyboardMovement();
},true);
document.addEventListener('focusin',e=>{if(editingTarget(e.target)||dialog.open||!$('hc').contains(e.target))stopKeyboardMovement();},true);
// Pointer clicks, selection and orbit/pan do not clear held WASD keys.
// Only editable controls and modal/focus safety paths stop keyboard motion.
document.addEventListener('pointerdown',e=>{if(editingTarget(e.target)||dialog.open)stopKeyboardMovement();},true);
document.addEventListener('visibilitychange',()=>stopKeyboardMovement(),true);
window.addEventListener('pagehide',()=>stopKeyboardMovement(),true);
window.addEventListener('pageshow',()=>stopKeyboardMovement(),true);
for(const event of ['fullscreenchange','webkitfullscreenchange','pointerlockchange'])document.addEventListener(event,()=>stopKeyboardMovement(),true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(dialog.open)return;if(drag||tool!=='Select'||cameraDrag){e.preventDefault();cancelEdit();if(cameraDrag){let id=cameraDrag.id;cameraDrag=null;if(stage.hasPointerCapture?.(id))stage.releasePointerCapture(id)}selectTool('Select');return}if(resizeMode){resizeMode=false;render();return}if(selected!==-1&&activeStage==='build'){selected=-1;render();return}if(finalizing&&$('hc-final-panel').contains(document.activeElement))setFinalize(false);return}if(editingTarget(e.target)||dialog.open||e.altKey)return;const k=e.key.toLowerCase();if(e.ctrlKey||e.metaKey){if(activeStage==='build'&&['z','y'].includes(k)){e.preventDefault();$(k==='y'||e.shiftKey?'redo':'undo').click()}return;}if(cameraKeys.has(k)){pressCameraKey(e,k)}else if(k==='delete'&&activeStage==='build'){
 if(e.repeat||e.isComposing||e.defaultPrevented||editingTarget(document.activeElement)||!autosaveReady||$('hc').inert||tool!=='Select'||drag||cameraDrag||roomEditor||!list()[selected])return;
 e.preventDefault();cancelEdit();record();removeAt(selected);render();$('status').textContent='Selection removed. Undo restores it.';
}else if(activeStage==='build'&&['e','i','h','r','k','u','y'].includes(k)){e.preventDefault();if(e.repeat)return;if(k==='e'||k==='i')$('eyedropper').click();else if(k==='h')$('hc-select').click();else if(k==='r')$('hc-paint-tool').click();else if(k==='k')$('hc-delete-tool').click();else startLot(k==='u'?'house':'lot')}});
window.addEventListener('blur',()=>{stopKeyboardMovement(true);cancelEdit();const id=cameraDrag?.id;cameraDrag=null;if(id!=null&&stage.hasPointerCapture?.(id))stage.releasePointerCapture(id);touchPoints.clear();pair=null;render()});
const loader=$('hc-load'),studio=$('hc');loader.dataset.started='1';
 function loading(show,message='Preparing your design studio…'){if(show)stopKeyboardMovement();loader.hidden=!show;loader.setAttribute('aria-busy',String(show));$('hc-load-message').textContent=message;studio.inert=show;}
 function loadError(e){console.error('IDEARE startup',e);studio.inert=false;loader.hidden=false;loader.dataset.error='1';loader.setAttribute('aria-busy','false');$('hc-load-message').textContent='The 3D editor could not start. Check WebGL and your internet connection, then reload.';$('hc-load-retry').hidden=false;}
 try{scene=createHomeScene(stage,()=>{if(!lastPointer||drag||cameraDrag||activeStage!=='build')return;if(isBuild()){const previous=JSON.stringify(ghost);updatePreview(lastPointer);if(previous!==JSON.stringify(ghost))renderMotion();}updateToolHover(lastPointer);},selectionAction);}catch(e){loadError(e);return}
 mountViewportControls(stage.parentElement,{recenter:()=>scene.recenter(),zoomIn:()=>scene.zoom(.85),zoomOut:()=>scene.zoom(1/.85),legacy:['#fit']});
 // Never overwrite an unreadable or declined draft before the user has made a choice.
 function preserveDraft(plan){
  try{const raw=localStorage.getItem('ideare-home-library'),entries=raw?JSON.parse(raw):[];if(!Array.isArray(entries))throw Error('Unreadable library');
   if(entries.some(e=>JSON.stringify(e.plan)===JSON.stringify(plan)))return true;
   if(entries.length>=20)throw Error('Library full');
   entries.push({name:'Previous design · '+new Date().toLocaleString(),plan});localStorage.setItem('ideare-home-library',JSON.stringify(entries));return true;
  }catch(e){console.warn('Cannot archive draft',e);return false;}
 }
 function chooseSaved(draft,entries){return new Promise(resolve=>{
  openDialog('Welcome back');dialogText('A saved home design was found in this browser. Continue building or start a new design.');
  const closeButton=$('hc-dialog-close');closeButton.hidden=true;
  const stopCancel=e=>e.preventDefault();dialog.addEventListener('cancel',stopCancel);
  const finish=choice=>{dialog.removeEventListener('cancel',stopCancel);closeButton.hidden=false;dialog.close();resolve(choice);};
  const continueButton=dialogButton('Continue saved design',()=>finish({plan:draft||entries.at(-1)?.plan}));continueButton.classList.add('hc-resume-primary');
  if(draft)dialogText('Continue where you left off, including your saved design stage.');
  if(entries.length){const field=document.createElement('label');field.textContent='Or choose a design from My Library';const select=document.createElement('select');for(const [i,e] of entries.entries()){const option=new Option(String(e.name||'Saved design'),String(i));select.add(option);}select.value=String(entries.length-1);field.append(select);content.append(field);dialogButton('Open selected library design',()=>{if(draft&&!preserveDraft(draft)){notice.textContent='The current draft could not be archived. Free space in My Library before replacing it, or continue the current draft.';return;}finish({plan:entries[Number(select.value)]?.plan});});}
  dialogButton('Start a new design',()=>{if(draft&&!preserveDraft(draft)){notice.textContent='Your previous draft could not be archived. Continue it and free space in My Library before starting a new design.';return;}finish({plan:null});});
  const notice=document.createElement('p');notice.setAttribute('role','status');content.append(notice);continueButton.focus();
 });}
 async function boot(){
  let restored=false,shared=location.hash.startsWith('#plan='),raw=null;
  try{
   render();scene.fit();await scene.nextFrame();
   if(staffHomeRef!==null){
    if(!/^[a-f0-9]{24}$/.test(staffHomeRef))throw Error('Invalid staff concept reference.');
    const response=await fetch('/staff/home/'+staffHomeRef+'/viewer-data',{credentials:'same-origin',cache:'no-store',redirect:'error'});
    if(!response.ok)throw Error('Unable to open private concept. Return to the staff dashboard and sign in.');
    const data=await response.json();validatePlan(data.plan,knownType);restore(data.plan,true);setStage('build');restored=true;
   }else{
   let saved=null;raw=shared?decodeURIComponent(location.hash.slice(6)):localStorage.getItem('ideare-home-plan');
   if(raw){saved=JSON.parse(raw);validatePlan(saved,knownType);}
   // Do not prompt for a completely untouched default autosave.
   if(!shared&&saved&&!saved.floors.some(f=>f.length)&&saved.floors.length===1&&!saved.roofLevel&&(saved.editor?.stage||'land')==='land'&&Object.entries(state().settings).every(([k,v])=>String(saved.settings[k]??v)===String(v)))saved=null;
   const entries=readLibrary().filter(e=>{try{validatePlan(e?.plan,knownType);return true;}catch(_){return false;}});
   if(shared&&saved){const local=localStorage.getItem('ideare-home-plan');if(local&&local!==raw){let archived=false;try{const old=JSON.parse(local);validatePlan(old,knownType);archived=preserveDraft(old);}catch(_){}if(!archived){recoveryLocked=true;failedRaw=local;}}restore(saved,true);restored=true;}
   else if(saved||entries.length){loading(false);const choice=await chooseSaved(saved,entries);loading(true,'Opening your design…');if(choice.plan){restore(choice.plan,true);restored=true;}}
   }
  }catch(e){if(staffHomeRef!==null){loadError(e);$('hc-load-message').textContent='Unable to open this private concept. Return to the staff dashboard and sign in.';return;}failedRaw=raw??(shared?location.hash:null);recoveryLocked=true;try{if(failedRaw&&!localStorage.getItem('ideare-home-plan-recovery'))localStorage.setItem('ideare-home-plan-recovery',failedRaw);}catch(_){}console.warn('IDEARE draft recovery',e);}
  render();scene.fit();const unavailable=await scene.waitForPreview((done,total)=>{$('hc-load-message').textContent=total?'Loading 3D models · '+done+' of '+total:'Preparing your design studio…';});loading(false);autosaveReady=true;
  if(staffHomeRef!==null){$('status').textContent='Staff preview · changes are temporary and not saved.';if(unavailable)showEditorNotice('Some models could not load. Reference placeholders are shown.');return;}
  if(!recoveryLocked&&saveDraft()&&shared&&restored){try{history.replaceState(null,'',location.pathname+location.search)}catch(_){}}
  if(recoveryLocked)showEditorNotice('Draft recovery needed · autosave paused. Export from My Library or use Save to replace.');else if(restored&&!saveFailed)$('status').textContent='Design restored · autosave on.';else if(!saveFailed)$('status').textContent='Autosave on.';
   if(unavailable&&!recoveryLocked)showEditorNotice('Some vehicle models could not load. Reference placeholders are shown; reload to retry.');
 }
 if(staffHomeRef!==null){
  studio.classList.add('ideare-staff-preview');
  for(const id of ['save','share','hc-library','report']){const b=$(id);if(b){b.disabled=true;b.hidden=true;}}
  $('lead').hidden=true;
  const back=document.createElement('a');back.href='/staff/';back.className='ideare-staff-return';back.textContent='Staff · Back to enquiries';studio.querySelector('.hc-head-actions')?.prepend(back);
  const exit=studio.querySelector('.hc-studio-exit');if(exit)exit.href='/staff/home/'+encodeURIComponent(staffHomeRef);
 }
 boot().catch(loadError);})();

/* IDEARE WALL EDIT 20261202 */

/* IDEARE JUNCTION HUD 20261202 */
