/* IDEARE_ROOF_OVERHANG_CAP_MEASURE_20261204 */
/* IDEARE_FAST_ROOF_MIXED_UNITS_20261204 */
/* IDEARE_PREVIEW_READY_DIMENSIONS_20261204 */
/* IDEARE_ROOF_STARTUP_HOVER_20261204 */
/* IDEARE_SOFT_DRAG_ROOM_LABEL_NO_PRICING_20261204 */
/* IDEARE_OBJECT_DRAG_ARROWS_20261204 */
/* IDEARE_STAIR_COLLECTION_STACKED_WALLS_20261203 */
/* IDEARE_WALL_MAGNET_QUARTER_TURN_20261203 */
import * as THREE from 'three';
import {windowReference,windowGeometry} from './home-window-styles.js?v=1';
import {isGate,gateBasis,gateLeaves,gatePanel,gatePosts,gateReference,gateHeight} from './home-gate-styles.js?v=1';
import {hingedLeafWidth,doorLayout,doorParts,slidingGeometry,foldingLeaves,foldingParts,foldingTrackColour,referenceArch,archGeometry,entryReference,entryFixedParts,entryLeafParts,entryLeafHeight} from './home-door-styles.js?v=single-doors-1';
import {hingedDoor,validDoorPose,doorLeaves,doorSweep,actionsFor,actionLayout,resizablePlaced} from './home-object-actions.js?v=single-doors-1';
import {isVehicle,vehicleCorners,vehicleBounds} from './home-vehicles.js?v=vehicles-1';
import {vehicleAsset,cloneVehicle} from './home-vehicle-models.js?v=vehicles-1';
import {openingSill,openingHost,ROOF_OVERHANG,roofMargins,roofOuter,roofCapColour} from './home-configurator-collision.js?v=single-doors-1';
import {ceilingCells} from './home-plan-ceilings.js?v=roof-level-1';
import {upperGridCells,gridSegments} from './home-plan-active-grid.js?v=active-grid-1';
import {floorSpec,floorSurface} from './home-floor-materials.js?v=1';
/* IDEARE_ALIGNED_STOREY_20261203 */
/* IDEARE ACTIVE STOREY GRID 20261202 */

// Coordinates are metres: plan x/y maps to world X/Z, with Y as height.
const STOREY = 3.2, WALL = 2.8, THICK = .18;
const WALL_BASE_RATIO=.10;
const PREVIEW_OK=0x72c9a2, PREVIEW_BAD=0xef6861;
// Independent eaves/rakes. The support triangle and pitch do not depend on the overhang.
function roofParts(o,y){
 const [west,east,north,south]=roofMargins(o),w=o.w,d=o.h,cx=o.x+w/2,cz=o.y+d/2,base=y+WALL+.04,parts=[];
 const outer=roofOuter(o),ow=outer.r-outer.x,od=outer.b-outer.z,ox=(outer.x+outer.r)/2,oz=(outer.z+outer.b)/2;
 const cap=['rounded','angular','folded'].includes(o.roofCap)?o.roofCap:'angular';
 const add=(x,y,z,w,h,d,rx=0,ry=0,rz=0,kind='box',trim=false)=>{if(w>0&&h>0&&d>0)parts.push({x,y,z,w,h,d,rx,ry,rz,kind,trim});};
 if(o.style==='gable'){
  const alongX=w>=d,span=alongX?d:w,run=span/2+ROOF_OVERHANG;
  const rise=Math.min(2.6,Math.max(.55,Number(o.roofRise)||span*.30)),pitch=rise/run,angle=Math.atan(pitch);
  const axisCenter=alongX?ox:oz,axisLength=alongX?ow:od;
  // Both slopes meet at the fixed ridge. Extend the inclined planes past the wall without moving the gable.
  for(const side of [-1,1]){
   const margin=alongX?(side<0?north:south):(side<0?west:east),reach=span/2+margin,slope=Math.hypot(reach,reach*pitch),midY=base+rise-reach*pitch/2+.06;
   const px=alongX?axisCenter:cx+side*reach/2,pz=alongX?cz+side*reach/2:axisCenter;
   const rx=alongX?side*angle:0,rz=alongX?0:-side*angle;
   add(px,midY,pz,alongX?axisLength:slope,.12,alongX?slope:axisLength,rx,0,rz);
   // Barge trim follows the rake at both gable ends. It covers the cut edges of the sloping panels.
   const trimW=Math.min(.08,axisLength/4);
   for(const end of [-1,1]){
    const at=axisCenter+end*(axisLength/2-trimW/2);
    add(alongX?at:px,midY+.035,alongX?pz:at,alongX?trimW:slope,.16,alongX?slope:trimW,rx,0,rz,'box','cap');
   }
   if(/^#[0-9a-f]{6}$/i.test(o.fascia||'')){
    const edge=alongX?cz+side*reach:cx+side*reach,t=.075;
    add(alongX?axisCenter:edge-side*t/2,base+rise-reach*pitch+.015,alongX?edge-side*t/2:axisCenter,alongX?axisLength:t,.11,alongX?t:axisLength,0,0,0,'box',true);
   }
  }
  // The wall-end infill retains the original support width and height at every overhang setting.
  const faceSpan=span+.18,low=rise-faceSpan/2*pitch,tip=rise-low;
  for(const side of [-1,1]){
   const x=cx+(alongX?side*w/2:0),z=cz+(alongX?0:side*d/2);
   add(x,base+low/2-.02,z,alongX?.18:faceSpan,low+.04,alongX?faceSpan:.18);
   add(x,base+low,z,faceSpan,tip,.18,0,alongX?Math.PI/2:0,0,'gable');
  }
  for(const side of [-1,1])add(cx+(alongX?0:side*w/2),base+low/2-.02,cz+(alongX?side*d/2:0),alongX?w:.18,low+.04,alongX?.18:d);
  // A single continuous solid ridge cap masks the seam between the roof panels.
  add(alongX?axisCenter:cx,base+rise-.035,alongX?cz:axisCenter,Math.min(.34,(alongX?od:ow)*.85),.245,axisLength,0,alongX?Math.PI/2:0,0,'cap-'+cap,'cap');
 }else{
  add(ox,base+.07,oz,ow,.22,od);
  const t=Math.min(.14,ow/4,od/4);
  // Flat roofs use perimeter coping, not a pitched ridge cap.
  for(const side of [-1,1]){
   add(ox,base+.165,oz+side*(od/2-t/2),t,.10,ow,0,Math.PI/2,0,'cap-'+cap,'cap');
   add(ox+side*(ow/2-t/2),base+.165,oz,t,.10,od-2*t,0,0,0,'cap-'+cap,'cap');
   if(/^#[0-9a-f]{6}$/i.test(o.fascia||'')){
    add(ox,base+.045,oz+side*(od/2-.0375),ow,.09,.075,0,0,0,'box',true);
    add(ox+side*(ow/2-.0375),base+.045,oz,.075,.09,od,0,0,0,'box',true);
   }
  }
 }
 return parts;
}
function roofCapGeometry(kind){
 const shape=new THREE.Shape();shape.moveTo(-.5,0);shape.lineTo(.5,0);shape.lineTo(.5,.26);
 if(kind==='cap-rounded'){for(let i=1;i<=16;i++){const a=Math.PI*i/16;shape.lineTo(.5*Math.cos(a),.26+.74*Math.sin(a));}}
 else if(kind==='cap-folded'){shape.lineTo(.40,.60);shape.lineTo(.18,1);shape.lineTo(-.18,1);shape.lineTo(-.40,.60);shape.lineTo(-.5,.26);}
 else{shape.lineTo(0,1);shape.lineTo(-.5,.26);}
 shape.closePath();const g=new THREE.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false,curveSegments:8});g.translate(0,0,-.5);return g;
}
function roofPartGeometry(kind){return kind==='gable'?roofGableGeometry():kind.startsWith('cap-')?roofCapGeometry(kind):new THREE.BoxGeometry(1,1,1);}
function roofGableGeometry(){const shape=new THREE.Shape();shape.moveTo(-.5,0);shape.lineTo(.5,0);shape.lineTo(0,1);shape.closePath();const g=new THREE.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false});g.translate(0,0,-.5);return g;}
function applyRoofPart(mesh,p){mesh.position.set(p.x,p.y,p.z);mesh.rotation.set(p.rx,p.ry,p.rz);mesh.scale.set(p.w,p.h,p.d);}

const MAJOR_GRID=.5, MINOR_GRID=.1;
const ease=(dt,seconds)=>1-Math.exp(-dt/seconds);
const near=(a,b,eps=.001)=>Math.abs(a-b)<=eps;
const approach=(a,b,k)=>k>=1||near(a,b)?b:a+(b-a)*k;
const GROUND_ONLY=new Set(['Pool','Foundation','Fence','Car porch','Patio','Ground-floor suite','Vehicle']);
const ROOM = new Set(['Room','Ground-floor suite','Wet kitchen']);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const themeDark=()=>document.documentElement.dataset.theme==='dark';

export function createHomeScene(host,onCameraSettled,onSelectionAction){
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 host.append(renderer.domElement);
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(43,1,.1,1000);
 const hemi=new THREE.HemisphereLight(0xfff6e9,0x9a9387,2.0),sun=new THREE.DirectionalLight(0xfff4e3,2.2);
 scene.add(hemi,sun,sun.target);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0004;sun.shadow.normalBias=.04;
 const content=new THREE.Group();scene.add(content);
 const toolHover=new THREE.Group();scene.add(toolHover);
 const hoverFill=new THREE.MeshBasicMaterial({color:0x4b9dff,transparent:true,opacity:.30,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,side:THREE.DoubleSide,toneMapped:false});
 let toolHoverKey='';
 function setToolHover(target){
  const key=target?`${target.floor}:${target.i}`:'';if(key===toolHoverKey)return;
  toolHover.clear();toolHoverKey=key;
  if(target&&model){scene.updateMatrixWorld(true);for(const m of pick){if(m.userData.i!==target.i||(m.userData.floor??model.level)!==target.floor||!m.geometry)continue;
   let visible=true;for(let p=m;p;p=p.parent)if(!p.visible){visible=false;break;}if(!visible)continue;
   const clone=new THREE.Mesh(m.geometry,hoverFill);clone.matrixAutoUpdate=false;clone.matrix.copy(m.matrixWorld);clone.renderOrder=32;toolHover.add(clone);
  }}schedule();
 }
 /* IDEARE_SLEDGEHAMMER_SELECTION_20261203 */
 // Independent preview group: never registered for raycasting or persisted.
 const demolitionPreview=new THREE.Group();scene.add(demolitionPreview);
 const demolitionFill=new THREE.MeshBasicMaterial({color:0xef5656,transparent:true,opacity:.27,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:THREE.DoubleSide});
 const demolitionEdge=new THREE.LineBasicMaterial({color:0xf06b60,transparent:true,opacity:.95,depthWrite:false});
 let demolitionKey='';
 function clearDemolitionPreview(){for(const m of demolitionPreview.children){if(m.userData.ownedGeometry)m.geometry.dispose();}demolitionPreview.clear();demolitionKey='';}
 function setDemolitionPreview(items){
  const key=JSON.stringify(items);if(key===demolitionKey)return;clearDemolitionPreview();demolitionKey=key;if(!items.length){schedule();return;}
  scene.updateMatrixWorld(true);
  const visible=m=>{for(let p=m;p;p=p.parent)if(!p.visible)return false;return true;};
  const meshBox=m=>{if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();return m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld);};
  function markBox(b){const size=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3());if(size.x<.00001||size.y<.00001||size.z<.00001)return;const g=new THREE.BoxGeometry(size.x+.008,size.y+.008,size.z+.008),m=new THREE.Mesh(g,demolitionFill),e=new THREE.LineSegments(new THREE.EdgesGeometry(g),demolitionEdge);for(const p of [m,e]){p.position.copy(c);p.userData.ownedGeometry=true;p.renderOrder=31;demolitionPreview.add(p);}}
  const byFloor=new Map();for(const t of items){if(!byFloor.has(t.floor))byFloor.set(t.floor,[]);byFloor.get(t.floor).push(t);}
  for(const m of pick){if(!visible(m)||!m.geometry)continue;const l=m.userData.floor??model.level,o=model.floors[l]?.[m.userData.i],targets=byFloor.get(l);if(!o||!targets)continue;
   const direct=targets.some(t=>t.i===m.userData.i&&!t.cut&&!t.floorCut);
   if(direct){const p=new THREE.Mesh(m.geometry,demolitionFill);p.matrixAutoUpdate=false;p.matrix.copy(m.matrixWorld);p.renderOrder=31;demolitionPreview.add(p);continue;}
   if(o.type==='Wall'){const w=wallInfo(o),axis=w.axis;const ranges=targets.filter(t=>t.cut&&(t.cut.h===(axis==='x'))&&Math.abs(t.cut.coord-w.coord)<.006).map(t=>t.cut);if(!ranges.length)continue;const b=meshBox(m);for(const t of ranges){const c=b.clone();c.min[axis]=Math.max(c.min[axis],t.a);c.max[axis]=Math.min(c.max[axis],t.b);if(c.max[axis]-c.min[axis]>1e-6)markBox(c);}}
  }
  // Highlight just the portion of each editable floor scheduled for removal.
  for(const t of items){if(!t.floorCut)continue;const o=model.floors[t.floor]?.[t.i];if(!o)continue;const {x,z,r,b}=t.floorCut,y=t.floor*STOREY+(o.type==='Tiles'?.075:.035);markBox(new THREE.Box3(new THREE.Vector3(x,y+.002,z),new THREE.Vector3(r,y+.012,b)));}
  schedule();
 }
 const target=new THREE.Vector3(),ray=new THREE.Raycaster(),pointer=new THREE.Vector2(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),0);
 let model=null,azimuth=Math.PI*.22,elevation=Math.PI*.34,distance=40,lastLevel=-1,lotKey='',walls=[],roofs=[],pick=[],handles=[],labels=[],frame=0,buildGuide=null,staticKey='',minorGrids=[],lastFrame=0;
 const viewLevel=()=>model.roofView?model.floors.length:model.level;
 const pivotY=()=>model.roofView?(model.floors.length-1)*STOREY+WALL+.70:model.level*STOREY+WALL/2;
 const reducedMotion=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches===true;
 const viewTarget=new THREE.Vector3();
 let viewAzimuth=azimuth,viewElevation=elevation,viewDistance=distance,cameraReady=false,cameraWasMoving=false;
 // Keyboard translation is integrated by the renderer, not a second animation loop.
 let walkX=0,walkZ=0,walkVX=0,walkVZ=0;
 // Persistent preview geometry is separate from the committed building, picks and history.
 const previewGroup=new THREE.Group();scene.add(previewGroup);
 const previewBoxGeometry=new THREE.BoxGeometry(1,1,1),previewEdgeGeometry=new THREE.EdgesGeometry(previewBoxGeometry);
 const previewFill=new THREE.MeshBasicMaterial({color:PREVIEW_OK,transparent:true,opacity:.32,depthWrite:false});
 const previewEdge=new THREE.LineBasicMaterial({color:PREVIEW_OK,transparent:true,opacity:.92,depthWrite:false});
 const previewBoxes=Array.from({length:5},()=>{const m=new THREE.Mesh(previewBoxGeometry,previewFill);m.add(new THREE.LineSegments(previewEdgeGeometry,previewEdge));m.visible=false;m.renderOrder=8;previewGroup.add(m);return m;});
 // Reuse roof geometry throughout the gesture: no house rebuild or mesh allocation per pointer move.
 const roofPreviewGroup=new THREE.Group();scene.add(roofPreviewGroup);
 const roofGableUnit=roofGableGeometry();
 const roofCapUnits=Object.fromEntries(['cap-rounded','cap-angular','cap-folded'].map(k=>[k,roofCapGeometry(k)]));
 const roofPreviewParts=Array.from({length:20},()=>{const m=new THREE.Mesh(previewBoxGeometry,previewFill);m.visible=false;m.renderOrder=8;roofPreviewGroup.add(m);return m;});
 function showRoofPreview(o,y){
  const parts=o?roofParts(o,y):[];
  roofPreviewParts.forEach((m,i)=>{const p=parts[i];m.visible=!!p;if(p){m.geometry=p.kind==='gable'?roofGableUnit:roofCapUnits[p.kind]||previewBoxGeometry;applyRoofPart(m,p);}});
 }
 // A screen-aligned marker never leans with the perspective camera. Its foot follows the world grid.
 const guide=document.createElement('div');guide.setAttribute('aria-hidden','true');
 Object.assign(guide.style,{position:'absolute',left:'0',top:'0',width:'22px',height:'88px',pointerEvents:'none',zIndex:'3',display:'none',willChange:'transform',color:'#fff8eb'});
 guide.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 22 88" width="22" height="88" style="display:block;overflow:visible;filter:drop-shadow(0 1px 2px #0008)"><path d="M11 13V78" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/><circle cx="11" cy="8" r="4.5" fill="none" stroke="currentColor" stroke-width="2.3"/><path d="M7 76L11 82L15 76" fill="currentColor"/><circle cx="11" cy="84" r="3" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
 host.append(guide);
 // Persistent screen-space drawing dimensions, never included in picking or saved geometry.
 const drawMeasureLayer=document.createElementNS('http://www.w3.org/2000/svg','svg');drawMeasureLayer.classList.add('hc-draw-measure');drawMeasureLayer.setAttribute('aria-hidden','true');host.append(drawMeasureLayer);
 const drawMeasureItems=Array.from({length:2},()=>{
  const group=document.createElementNS(drawMeasureLayer.namespaceURI,'g'),line=document.createElementNS(drawMeasureLayer.namespaceURI,'path'),text=document.createElementNS(drawMeasureLayer.namespaceURI,'text');
  group.append(line,text);drawMeasureLayer.append(group);text.setAttribute('text-anchor','middle');return {group,line,text};
 });
 function updateDrawingDimensions(){
  const o=model?.ghost,show=model?.drawMeasure&&o&&model.tool!=='Select';drawMeasureLayer.style.display=show?'block':'none';if(!show)return;
  const W=host.clientWidth,H=host.clientHeight;if(!W||!H)return;drawMeasureLayer.setAttribute('viewBox',`0 0 ${W} ${H}`);
  const floor=model.level*STOREY,y=floor+(o.type==='Roof'?WALL+.06:o.type==='Wall'?Math.min(2.8,Number(o.height)||2.8)+.06:.12);
  const b=o.type==='Roof'?roofOuter(o):{x:o.x,z:o.y,r:o.x+o.w,b:o.y+o.h};
  const cx=(b.x+b.r)/2,cz=(b.z+b.b)/2;
  const proj=([x,y,z])=>{const v=new THREE.Vector3(x,y,z),vCam=v.clone().applyMatrix4(camera.matrixWorldInverse);if(vCam.z>=-camera.near)return null;v.project(camera);return [(v.x+1)*W/2,(1-v.y)*H/2];};
  let specs=[];
  if(['Wall','Fence'].includes(o.type))specs=[[[o.x,y,o.y],[o.x+o.w,y,o.y+o.h],Math.hypot(o.w,o.h)]];
  else if(['Door','Window'].includes(o.type)){
   const horizontal=Math.abs(o.w)>=Math.abs(o.h),lo=floor+openingSill(o),height=clamp(Number(o.height)||(o.type==='Door'?2.1:1.2),.4,o.type==='Door'?2.7:1.85);
   const a=horizontal?[o.x,lo+height,cz]:[cx,lo+height,o.y],end=horizontal?[o.x+o.w,lo+height,cz]:[cx,lo+height,o.y+o.h];specs=[[a,end,Math.max(o.w,o.h)],[end,[end[0],lo,end[2]],height]];
  }else if(isVehicle(o)){
   const v=vehicleCorners(o);specs=[[ [v[0].x,y,v[0].z],[v[1].x,y,v[1].z],Math.hypot(v[1].x-v[0].x,v[1].z-v[0].z) ],[[v[1].x,y,v[1].z],[v[2].x,y,v[2].z],Math.hypot(v[2].x-v[1].x,v[2].z-v[1].z)]];
  }else specs=[[[b.x,y,b.z],[b.r,y,b.z],Math.abs(b.r-b.x)],[[b.r,y,b.z],[b.r,y,b.b],Math.abs(b.b-b.z)]];
  const center=proj([cx,y,cz]);
  for(let i=0;i<drawMeasureItems.length;i++){
   const item=drawMeasureItems[i],s=specs[i];item.group.style.display='none';if(!s||s[2]<.01)continue;
   const a=proj(s[0]),b=proj(s[1]);if(!a||!b)continue;const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);if(len<8)continue;
   let nx=-dy/len,ny=dx/len;const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;
   if(center&&((mx-center[0])*nx+(my-center[1])*ny)<0){nx=-nx;ny=-ny;}else if(!center&&ny>0){nx=-nx;ny=-ny;}
   const off=24+i*3,ax=a[0]+nx*off,ay=a[1]+ny*off,bx=b[0]+nx*off,by=b[1]+ny*off;
   const path=`M${a[0]} ${a[1]}L${ax+nx*5} ${ay+ny*5}M${b[0]} ${b[1]}L${bx+nx*5} ${by+ny*5}M${ax} ${ay}L${bx} ${by}M${ax-nx*5} ${ay-ny*5}L${ax+nx*5} ${ay+ny*5}M${bx-nx*5} ${by-ny*5}L${bx+nx*5} ${by+ny*5}`;
   item.line.setAttribute('d',path);item.text.setAttribute('x',String(Math.max(35,Math.min(W-35,(ax+bx)/2+nx*12))));item.text.setAttribute('y',String(Math.max(14,Math.min(H-8,(ay+by)/2+ny*12+4))));
   item.text.textContent=model.formatLength?.(s[2])||Math.round(s[2]*1000)+' mm';item.group.style.display='';
  }
 }
 const matCache=new Map();
 function material(color,opacity=1){let k=color+'|'+opacity;if(!matCache.has(k))matCache.set(k,new THREE.MeshStandardMaterial({color,roughness:.86,transparent:opacity<1,opacity}));return matCache.get(k)}
 // One reusable set of procedural, seamless ripple maps. No external textures.
 // Normal-map slopes + a bright sky reflection give water a glassy finish.
 let waterMaps=null;const waterMaterials=new Map();
 function makeWaterMaps(){
  if(waterMaps)return waterMaps;const n=256,canvas=document.createElement('canvas'),normal=document.createElement('canvas');canvas.width=canvas.height=normal.width=normal.height=n;
  const ctx=canvas.getContext('2d'),nx=normal.getContext('2d'),img=ctx.createImageData(n,n),nm=nx.createImageData(n,n),tau=Math.PI*2;
  function wave(x,z){return .46*Math.sin(tau*(3*x+2*z)+.8*Math.sin(tau*(z*2-x)))+.24*Math.sin(tau*(5*x-3*z)+.7*Math.sin(tau*2*x))+.13*Math.sin(tau*(9*x+7*z))+.09*Math.sin(tau*(13*x-8*z));}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=i/n,z=j/n,k=(j*n+i)*4,v=wave(x,z),dx=(wave(x+1/n,z)-wave(x-1/n,z))*5,dz=(wave(x,z+1/n)-wave(x,z-1/n))*5,len=Math.hypot(dx,dz,1);const light=Math.pow(Math.max(0,1-Math.abs(v+.13)*9),3),base=210+v*23+light*22;img.data.set([base*.89,base*.98,Math.min(255,base+8),255],k);nm.data.set([128-dx/len*127,128-dz/len*127,128+127/len,255],k);}
  ctx.putImageData(img,0,0);nx.putImageData(nm,0,0);
  const colour=new THREE.CanvasTexture(canvas),norm=new THREE.CanvasTexture(normal);colour.colorSpace=THREE.SRGBColorSpace;for(const tex of [colour,norm]){tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());}
  // A lightweight procedural sky reflection, generated once for all pools.
  const sky=document.createElement('canvas');sky.width=256;sky.height=128;const sc=sky.getContext('2d'),g=sc.createLinearGradient(0,0,0,128);g.addColorStop(0,'#91b8da');g.addColorStop(.43,'#e5f4fc');g.addColorStop(.51,'#b3c7c6');g.addColorStop(1,'#7e8c88');sc.fillStyle=g;sc.fillRect(0,0,256,128);const sunGlow=sc.createRadialGradient(76,35,0,76,35,29);sunGlow.addColorStop(0,'#ffffff');sunGlow.addColorStop(.18,'#fff8d9');sunGlow.addColorStop(1,'#ffffff00');sc.fillStyle=sunGlow;sc.fillRect(47,6,58,58);
  const env=new THREE.CanvasTexture(sky);env.colorSpace=THREE.SRGBColorSpace;env.mapping=THREE.EquirectangularReflectionMapping;waterMaps={colour,norm,env};return waterMaps;
 }
 function poolWaterMaterial(o,ghost){const color=o.catalogueId?o.color||'#76b5c7':'#76b5c7',key=[color,!!ghost].join('|');if(waterMaterials.has(key))return waterMaterials.get(key);const {colour,norm,env}=makeWaterMaps();const mat=new THREE.MeshPhysicalMaterial({color,map:colour,normalMap:norm,normalScale:new THREE.Vector2(.36,.36),envMap:env,envMapIntensity:1.05,roughness:.12,metalness:.06,clearcoat:1,clearcoatRoughness:.065,transparent:!!ghost,opacity:ghost?.55:1,depthWrite:!ghost});mat.userData.cached=true;waterMaterials.set(key,mat);return mat;}
 function disposeContent(){content.traverse(o=>{if(o.userData.ideareSharedVehicle)return;if(o.isInstancedMesh)o.dispose();if(o.geometry)o.geometry.dispose();if(o.material&&!o.material.userData.cached){if(o.material.map)o.material.map.dispose();if(![...matCache.values()].includes(o.material))o.material.dispose()}});content.clear();walls=[];roofs=[];pick=[];handles=[];labels=[];minorGrids=[];for(const m of matCache.values())m.dispose();matCache.clear()}
 function box(parent,x,y,z,w,h,d,color,opacity=1){const m=new THREE.Mesh(new THREE.BoxGeometry(Math.max(.005,w),Math.max(.005,h),Math.max(.005,d)),material(color,opacity));m.position.set(x,y,z);m.castShadow=opacity===1;m.receiveShadow=true;parent.add(m);return m}
 // IDEARE_DOOR_REFINEMENT_V1: finish maps are procedural and shared, not per-object downloads.
 let doorGrainMap=null;
 function doorGrain(){
  if(doorGrainMap)return doorGrainMap;
  const canvas=document.createElement('canvas');canvas.width=128;canvas.height=256;const ctx=canvas.getContext('2d');
  ctx.fillStyle='#e9e9e9';ctx.fillRect(0,0,128,256);let seed=4291;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for(let i=0;i<220;i++){const x=rand()*128,k=rand()*Math.PI*2,w=.35+rand()*1.5,shade=rand()<.75?Math.round(175+rand()*50):245;ctx.strokeStyle=`rgba(${shade},${shade},${shade},${.12+rand()*.27})`;ctx.lineWidth=w;ctx.beginPath();for(let y=0;y<=256;y+=8){const u=x+Math.sin(y*.024+k)*(1+rand()*.6)+Math.sin(y*.006+k)*2;if(y===0)ctx.moveTo(u,y);else ctx.lineTo(u,y);}ctx.stroke();}
  doorGrainMap=new THREE.CanvasTexture(canvas);doorGrainMap.colorSpace=THREE.SRGBColorSpace;doorGrainMap.wrapS=doorGrainMap.wrapT=THREE.RepeatWrapping;doorGrainMap.repeat.set(3,1);doorGrainMap.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return doorGrainMap;
 }
 function doorFinish(o,color,opacity,glass=false,woodEligible=true){
  const c=String(color||'').toLowerCase(),rgb=/^#[0-9a-f]{6}$/.test(c)?[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)):null;
  const match=c===String(o.color||'').toLowerCase()||c===String(o.frameColor||'').toLowerCase();
  const wood=woodEligible&&!glass&&rgb&&match&&rgb[0]-rgb[2]>23&&rgb[1]-rgb[2]>8&&rgb[0]<238;
  const key='door-finish|'+c+'|'+opacity+'|'+(glass?'glass':wood?'wood':'satin');
  if(!matCache.has(key)){
   const m=new THREE.MeshStandardMaterial({color,roughness:glass?.18:wood?.56:.40,metalness:glass?.02:wood?0:.08,transparent:opacity<1,opacity,depthWrite:!glass&&opacity>=1});
   if(wood){m.map=doorGrain();m.userData.cached=true;}
   matCache.set(key,m);
  }
  return matCache.get(key);
 }
 function doorDetailBox(o,parent,x,y,z,w,h,d,color,opacity=1,glass=false,axis='x'){
  w=Math.max(.001,w);h=Math.max(.001,h);d=Math.max(.001,d);
  const b=glass?0:Math.min(.0032,w*.13,h*.13,d*.13);let geo;
  if(b>=.0007&&w>.012&&h>.012&&d>.012){
   // Inset the outline before beveling: the finished component stays inside its nominal dimensions.
   const s=new THREE.Shape(),l=-w/2+b,r=w/2-b,lo=-h/2+b,hi=h/2-b;
   s.moveTo(l,lo);s.lineTo(r,lo);s.lineTo(r,hi);s.lineTo(l,hi);s.closePath();
   geo=new THREE.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:1,steps:1});geo.translate(0,0,-d/2+b);
  }else geo=new THREE.BoxGeometry(w,h,d);
  const m=new THREE.Mesh(geo,doorFinish(o,color,opacity,glass,w>.025&&h>.07));m.position.set(x,y,z);if(axis==='z')m.rotation.y=-Math.PI/2;m.castShadow=!glass&&opacity===1;m.receiveShadow=true;parent.add(m);return m;
 }
 // Extra definition for curved/recessed polygon faces without expanding their cut profiles.
 function doorProfileEdges(mesh,part,opacity){
  if(part.alpha!==1||part.depth<.037||opacity<.99)return;
  const edge=new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry,25),new THREE.LineBasicMaterial({color:new THREE.Color(part.color).multiplyScalar(.62),transparent:true,opacity:.22,depthWrite:false}));mesh.add(edge);
 }
 function doorHingeHardware(o,pivot,span,h,base,i,active,opacity,legacyHandle=false){
  const put=(x,y,z,w,hh,d,c)=>register(doorDetailBox(o,pivot,x,y,z,w,hh,d,c,opacity),i,active);
  for(const t of [.16,.46,.78]){const y=base+t*h;put(.012,y,.032,.022,.055,.013,'#736e63');const pin=new THREE.Mesh(new THREE.CylinderGeometry(.007,.007,.063,10),doorFinish(o,'#a29b8a',opacity,false,false));pin.position.set(.005,y,.045);pin.castShadow=opacity===1;pivot.add(pin);register(pin,i,active);}
  if(legacyHandle){const x=Math.max(.02,hingedLeafWidth(span)-Math.min(.09,span*.17)),y=base+h*.49;for(const side of [-1,1]){put(x,y,side*.034,.042,.070,.012,'#766c59');put(x,y,side*.054,.021,.023,.036,'#b7a88d');put(x-Math.min(.03,span*.08),y,side*.071,Math.min(.085,span*.19),.021,.024,'#c6b79e');}}
 }
 function line(parent,pts,color,opacity=1){const g=new THREE.BufferGeometry().setFromPoints(pts.map(p=>new THREE.Vector3(...p)));const m=new THREE.Line(g,new THREE.LineBasicMaterial({color,transparent:opacity<1,opacity}));parent.add(m);return m}
 function grid(parent,x,z,w,d,y,step,color,opacity){let p=[];for(let i=Math.ceil((x-1e-6)/step);i*step<=x+w+1e-6;i++)p.push(i*step,y,z,i*step,y,z+d);for(let i=Math.ceil((z-1e-6)/step);i*step<=z+d+1e-6;i++)p.push(x,y,i*step,x+w,y,i*step);let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));parent.add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({color,transparent:true,opacity})));}
 function fineGrid(parent,x,z,w,d,y,color){
  const points=[];
  for(let i=Math.ceil((x-1e-6)/MINOR_GRID);i*MINOR_GRID<=x+w+1e-6;i++)if(i%5!==0)points.push(i*MINOR_GRID,y,z,i*MINOR_GRID,y,z+d);
  for(let i=Math.ceil((z-1e-6)/MINOR_GRID);i*MINOR_GRID<=z+d+1e-6;i++)if(i%5!==0)points.push(x,y,i*MINOR_GRID,x+w,y,i*MINOR_GRID);
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  const material=new THREE.LineBasicMaterial({color,transparent:true,opacity:0,depthWrite:false});
  const mesh=new THREE.LineSegments(geometry,material);parent.add(mesh);minorGrids.push({mesh,x:x+w/2,z:z+d/2,y});
 }
 function updateFineGrids(){
  const tan=Math.tan(THREE.MathUtils.degToRad(camera.fov/2)),height=host.clientHeight;
  const view=new THREE.Vector3();
  for(const {mesh,x,z,y} of minorGrids){
   // Fade using camera depth and the projected cell size; avoid dense aliasing at overview scale.
   view.set(x,y,z).applyMatrix4(camera.matrixWorldInverse);
   const depth=Math.max(1,-view.z),pixels=MINOR_GRID*height/(2*tan*depth)*Math.max(.35,Math.sin(viewElevation));
   mesh.material.opacity=.18*clamp((pixels-3)/5,0,1);mesh.visible=mesh.material.opacity>.005;
  }
 }
 function outline(parent,x,z,w,d,y,color){return line(parent,[[x,y,z],[x+w,y,z],[x+w,y,z+d],[x,y,z+d],[x,y,z]],color)}
 function register(m,i,active){if(active){m.userData.i=i;pick.push(m)}return m}
 // Screen-aware badges stay legible without stretching a fixed canvas texture.
 function label(parent,text,x,y,z,w,d,selected,roomIndex=null){
  const caption=String(text).slice(0,64),c=document.createElement('canvas');
  const ctx=c.getContext('2d'),font='600 48px system-ui, sans-serif';
  ctx.font=font;
  const width=clamp(Math.ceil(ctx.measureText(caption).width+88),180,1600),height=100;
  c.width=width*2;c.height=height*2;ctx.scale(2,2);ctx.font=font;
  const dark=themeDark();
  ctx.fillStyle=dark?'#292522':'#fffaf2';
  ctx.strokeStyle=selected?'#c18a4b':dark?'#ab9377':'#c5b49c';ctx.lineWidth=selected?5:3;
  ctx.beginPath();ctx.roundRect(4,5,width-8,height-10,22);ctx.fill();ctx.stroke();
  ctx.fillStyle=dark?'#f5eee4':'#392f26';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(caption,width/2,height/2,width-54);
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
  tex.minFilter=tex.magFilter=THREE.LinearFilter;tex.generateMipmaps=false;
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,depthWrite:false,transparent:true,toneMapped:false}));
  sprite.position.set(x,y,z);sprite.visible=false;parent.add(sprite);
  labels.push({sprite,aspect:width/height,w,d,selected,roomIndex,badge:null});
 }
 // Keep complete badges inside the projected room and away from structural geometry.
 // All coordinates below are CSS pixels, independent of device pixel ratio.
 function updateLabels(){
  const height=host.clientHeight,width=host.clientWidth;
  for(const item of labels){item.sprite.visible=false;item.badge=null;}
  if(!width||!height||!labels.length||model?.ghost||model?.liveEdit)return;
  const tan=Math.tan(THREE.MathUtils.degToRad(camera.fov/2)),view=new THREE.Vector3();
  function screen(v){
   view.copy(v).applyMatrix4(camera.matrixWorldInverse);
   if(-view.z<=camera.near)return null;
   const p=v.clone().project(camera);
   if(!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.z>1)return null;
   return {x:(p.x+1)*width/2,y:(1-p.y)*height/2};
  }
  const cross=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
  function inside(poly,p){
   let sign=0;
   for(let i=0;i<poly.length;i++){
    const n=cross(poly[i],poly[(i+1)%poly.length],p);
    if(Math.abs(n)<.0001)continue;
    if(sign&&Math.sign(n)!==sign)return false;
    sign=Math.sign(n);
   }
   return sign!==0;
  }
  function hull(points){
   const sorted=points.slice().sort((a,b)=>a.x-b.x||a.y-b.y),lo=[],hi=[];
   for(const p of sorted){while(lo.length>1&&cross(lo.at(-2),lo.at(-1),p)<=0)lo.pop();lo.push(p);}
   for(const p of sorted.slice().reverse()){while(hi.length>1&&cross(hi.at(-2),hi.at(-1),p)<=0)hi.pop();hi.push(p);}
   return lo.slice(0,-1).concat(hi.slice(0,-1));
  }
  function rectPoints(r){return [{x:r.left,y:r.top},{x:r.right,y:r.top},{x:r.right,y:r.bottom},{x:r.left,y:r.bottom}];}
  function intersects(a,b){
   // Separating axis test for two convex polygons; touching also hides a badge.
   for(const poly of [a,b])for(let i=0;i<poly.length;i++){
    const p=poly[i],q=poly[(i+1)%poly.length],nx=-(q.y-p.y),ny=q.x-p.x;
    if(Math.abs(nx)+Math.abs(ny)<.0001)continue;
    const ap=a.map(v=>v.x*nx+v.y*ny),bp=b.map(v=>v.x*nx+v.y*ny);
    if(Math.max(...ap)<Math.min(...bp)||Math.max(...bp)<Math.min(...ap))return false;
   }
   return true;
  }
  const occupied=[],candidates=[];
  for(const item of labels){
   const {sprite,aspect,w,d}=item,pos=sprite.position,span=Math.min(w,d);
   view.copy(pos).applyMatrix4(camera.matrixWorldInverse);const depth=-view.z;
   // No labels in the overview, even when a large display has spare pixels.
   if(depth<=camera.near||camera.position.distanceTo(pos)>clamp(span*3.5,12,22))continue;
   const unitsPerPixel=depth*2*tan/height,pxH=22,pxW=pxH*aspect;
   if(span/unitsPerPixel<90)continue;
   const center=screen(pos);if(!center)continue;
   const r={left:center.x-pxW/2-5,right:center.x+pxW/2+5,top:center.y-pxH/2-5,bottom:center.y+pxH/2+5};
   if(r.left<8||r.right>width-8||r.top<8||r.bottom>height-8)continue;
   const quad=rectPoints(r),inset=Math.min(.30,span*.12),hw=w/2-inset,hd=d/2-inset;
   // Project the inner floor rather than a billboard: no crossing room edges.
   const floorY=pos.y-.14;
   const room=[[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd]].map(([dx,dz])=>screen(new THREE.Vector3(pos.x+dx,floorY,pos.z+dz)));
   if(room.some(p=>!p)||!quad.every(p=>inside(room,p)))continue;
   candidates.push({item,quad,h:unitsPerPixel*pxH,depth});
  }
  if(!candidates.length)return;
  // Project the actual visible wall, roof and tall object geometry. A badge
  // must not intersect even a small corner of a wall (not merely its centre).
  content.updateMatrixWorld(true);
  const obstacles=[],meshes=new Set();
  function addGroup(g){if(g?.visible)g.traverseVisible(o=>{if(o.isMesh)meshes.add(o);});}
  for(const wall of walls){addGroup(wall.group);addGroup(wall.baseGroup);}
  for(const roof of roofs)addGroup(roof.group);
  const f=model?.floors[model.level]||[];
  for(const m of pick){
   if(!['Stairs','Fence','Door','Window'].includes(f[m.userData.i]?.type))continue;
   let visible=true;for(let p=m;p;p=p.parent)if(!p.visible){visible=false;break;}
   if(visible)meshes.add(m);
  }
  for(const m of handles)if(m.visible)meshes.add(m);
  for(const mesh of meshes){
   if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox();
   const box=mesh.geometry.boundingBox;if(!box||box.isEmpty())continue;
   const points=[];
   for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){
    const p=screen(new THREE.Vector3(x,y,z).applyMatrix4(mesh.matrixWorld));if(p)points.push(p);
   }
   if(points.length===8){const poly=hull(points);if(poly.length>=3)obstacles.push(poly);}
   // A partly near-clipped obstruction cannot be projected safely; hide badges.
   else if(points.length)return;
  }
  const hostRect=host.getBoundingClientRect();
  for(const element of host.parentElement?.querySelectorAll('.hc-hud-center,.hc-hud-storeys,.hc-context,#hc-held,#hint,#hc-camera-guide,#hc-hud-tooltip,.hc-object-actions')||[]){
   if(element.hidden||!element.getClientRects().length)continue;
   const r=element.getBoundingClientRect();obstacles.push(rectPoints({left:r.left-hostRect.left-4,right:r.right-hostRect.left+4,top:r.top-hostRect.top-4,bottom:r.bottom-hostRect.top+4}));
  }
  candidates.sort((a,b)=>Number(b.item.selected)-Number(a.item.selected)||a.depth-b.depth);
  for(const {item,quad,h} of candidates){
   if(obstacles.some(p=>intersects(quad,p))||occupied.some(p=>intersects(quad,p)))continue;
   item.sprite.scale.set(h*item.aspect,h,1);item.sprite.visible=true;item.badge={x:(quad[0].x+quad[2].x)/2,y:(quad[0].y+quad[2].y)/2,w:quad[2].x-quad[0].x-10,h:22};occupied.push(quad);
  }
 }
 function roomLabelAt(ev){if(!model||model.roofView||model.tool!=='Select'||model.resizeMode)return null;const rect=host.getBoundingClientRect(),x=ev.clientX-rect.left,y=ev.clientY-rect.top;for(const item of labels){const b=item.badge;if(item.sprite.visible&&Number.isInteger(item.roomIndex)&&b&&Math.abs(x-b.x)<=b.w/2+3&&Math.abs(y-b.y)<=b.h/2+3)return {...b,i:item.roomIndex};}return null;}
 function corners(o,i,y){
  if(!model.resizeMode||model.tool!=='Select'||!resizablePlaced(o)||(o.type==='Roof'&&!model.roofView))return;
  const x=o.x,z=o.y,w=o.w,d=o.h,cx=x+w/2,cz=z+d/2;
  const opening=['Door','Window'].includes(o.type),horizontal=Math.abs(w)>=Math.abs(d),sill=opening?openingSill(o):0,openingH=opening?clamp(Number(o.height)||(o.type==='Door'?2.1:1.2),.4,o.type==='Door'?2.7:1.85):0;
  const h=o.type==='Roof'?2.95:opening?sill+openingH*.5:o.type==='Stairs'?.28:o.type==='Fence'?.3:o.type==='Column'?.25:o.type==='Plant'?.25:.14;
  const specs=o.type==='Fence'?[[x,z,'start',horizontal?-(Math.sign(w)||1):0,horizontal?0:-(Math.sign(d)||1)],[x+w,z+d,'end',horizontal?(Math.sign(w)||1):0,horizontal?0:(Math.sign(d)||1)]]:opening?(horizontal?[[x,cz,'w',-1,0],[x+w,cz,'e',1,0]]:[[cx,z,'n',0,-1],[cx,z+d,'s',0,1]]):[[x,cz,'w',-1,0],[x+w,cz,'e',1,0],[cx,z,'n',0,-1],[cx,z+d,'s',0,1]];
  function arrow(px,pz,name,dx,dz,height,dy=0){
   const anchor=[px,y+height,pz],axis=[dx,dy,dz],g=new THREE.Group();g.position.set(...anchor);g.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(...axis));content.add(g);
   const mat=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:1,depthTest:false,depthWrite:false,toneMapped:false});
   const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.075,.09,.52,12),mat),head=new THREE.Mesh(new THREE.ConeGeometry(.20,.36,16),mat.clone());shaft.position.y=.35;head.position.y=.79;
   for(const part of [shaft,head]){part.renderOrder=1000;g.add(part);}
   const target=new THREE.Mesh(new THREE.BoxGeometry(.50,.98,.50),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,colorWrite:false}));target.position.y=.54;target.userData={i,handle:name,dragHeight:height,anchor,axis};g.add(target);handles.push(target);
  }
  for(const [px,pz,name,dx,dz] of specs)arrow(px,pz,name,dx,dz,h);
  if(o.type==='Roof'){
   const [west,east,north,south]=roofMargins(o),alongX=w>=d,span=alongX?d:w,pitch=Math.min(2.6,Math.max(.55,Number(o.roofRise)||span*.30))/(span/2+ROOF_OVERHANG);
   const eaveY=m=>o.style==='gable'?WALL+.04+pitch*(ROOF_OVERHANG-m)+.20:WALL+.30;
   const rakeY=o.style==='gable'?WALL+.04+pitch*(span*.22+ROOF_OVERHANG)+.20:WALL+.30;
   // Distinct positions, not just different sizes: avoid overlapping the wall-span handles.
   const zx=cz+d*.28,xz=cx+w*.28;
   arrow(x-west,zx,'over-w',-1,0,alongX?rakeY:eaveY(west));
   arrow(x+w+east,zx,'over-e',1,0,alongX?rakeY:eaveY(east));
   arrow(xz,z-north,'over-n',0,-1,alongX?eaveY(north):rakeY);
   arrow(xz,z+d+south,'over-s',0,1,alongX?eaveY(south):rakeY);
  }
  if(opening||['Column','Plant'].includes(o.type)){const top=opening?sill+openingH:clamp(Number(o.height)||(o.type==='Column'?2.8:1),.15,3.2);arrow(cx,cz,'up',0,0,top,1);}
 }
 let hoveredArrow=null,heldArrow=null;
 function setArrowState(hover,held){if(hoveredArrow===hover&&heldArrow===held)return;hoveredArrow=hover;heldArrow=held;updateResizeArrows();schedule();}
 function hoverArrow(ev){if(!model?.resizeMode||!setRay(ev)){setArrowState(null,null);return null;}updateResizeArrows();const name=ray.intersectObjects(handles,false)[0]?.object.userData.handle||null;setArrowState(name,null);return name;}
 function updateResizeArrows(){for(const target of handles){const g=target.parent;if(!g)continue;const distance=camera.position.distanceTo(g.position),metresPerPixel=2*distance*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))/Math.max(1,host.clientHeight);const name=target.userData.handle;g.scale.setScalar(clamp(metresPerPixel*(name.startsWith('over-')?29:49),name.startsWith('over-')?.12:.22,name.startsWith('over-')?2:3.4));const colour=name===heldArrow?0x1677ec:name===hoveredArrow?0x4b9dff:0xffffff;for(const part of g.children)if(part!==target&&part.material?.color)part.material.color.setHex(colour);g.updateMatrixWorld(true);}}
 /* IDEARE object selection: screen-space actions, no opaque corner blocks. */
 const selectionBounds=new THREE.Box3();
 const selectionWire=new THREE.Box3Helper(selectionBounds,0x2eaf83);
 selectionWire.material.depthTest=true;selectionWire.material.depthWrite=false;selectionWire.renderOrder=30;selectionWire.visible=false;scene.add(selectionWire);
 const actionMenu=document.createElement('div');actionMenu.className='hc-object-actions';actionMenu.hidden=true;actionMenu.setAttribute('role','group');actionMenu.setAttribute('aria-label','Selected object actions');
 const actionIcons={
   resize:'<path d="M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4M4 4l6 6m10-6-6 6M4 20l6-6m10 6-6-6"/>',
  door:'<path d="M4 21h16M6 21V3h12v18M14 12h.5"/>',
  swing:'<path d="M4 12h16M7 4l5 5 5-5zM7 20l5-5 5 5z"/>',
  hinge:'<path d="M12 4v16M4 7l5 5-5 5zM20 7l-5 5 5 5z"/>',
  elevation:'<path d="m8 7 4-4 4 4M12 3v18m-4-4 4 4 4-4"/>',
  rotate:'<path d="M5 16A8 8 0 1 1 11 20"/><path d="m11 16-5 4 5 3Z" fill="currentColor" stroke="none"/>',
  duplicate:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
  colour:'<rect x="3" y="3" width="14" height="7" rx="2"/><path d="M17 6h3v6h-9v3M9 15h4v6H9z"/>',
  focus:'<circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/>',
  dimensions:'<path d="m3 16 13-13 5 5L8 21zM8 11l3 3m0-6 2 2m1-5 3 3"/>',
  delete:'<path d="M3 6h18M8 6V3h8v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>'
 };
 for(const [id,title] of [['door','Open / close door'],['swing','Reverse swing direction'],['hinge','Swap hinge side'],['elevation','Window elevation'],['rotate','Rotate 90 degrees clockwise (Shift-click for fine vehicle rotation)'],['resize','Resize using arrows'],['dimensions','Dimensions'],['delete','Delete'],['colour','Style / colours'],['duplicate','Duplicate'],['focus','Center view']]){
  const b=document.createElement('button');b.type='button';b.dataset.action=id;b.title=title;b.setAttribute('aria-label',title);b.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${actionIcons[id]}</svg>`;
  b.addEventListener('click',e=>onSelectionAction?.(id==='rotate'&&e.shiftKey?'rotate-fine':id));actionMenu.append(b);
 }
 for(const event of ['pointerdown','pointermove','pointerup','pointercancel','click','dblclick','contextmenu','wheel'])actionMenu.addEventListener(event,e=>{e.stopPropagation();if(event==='contextmenu'||event==='wheel')e.preventDefault();},{passive:false});
 host.append(actionMenu);
 function selectedBounds(){
  if(!model||model.selected<0||model.tool!=='Select'||!model.selectionMenu)return null;
  content.updateMatrixWorld(true);const b=new THREE.Box3();
  for(const m of pick){if(m.userData.i!==model.selected||(model.roofView&&m.userData.floor!==model.level))continue;let visible=true;for(let p=m;p;p=p.parent)if(!p.visible){visible=false;break;}if(!visible)continue;if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();b.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld));}
  return b.isEmpty()?null:b;
 }
 function updateObjectActions(){
  const b=selectedBounds();if(!b){actionMenu.hidden=true;selectionWire.visible=false;return;}
  const center=b.getCenter(new THREE.Vector3()),points=[];
  for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z]){const v=new THREE.Vector3(x,y,z),view=v.clone().applyMatrix4(camera.matrixWorldInverse);if(view.z>=-camera.near)continue;v.project(camera);points.push([(v.x+1)*host.clientWidth/2,(1-v.y)*host.clientHeight/2]);}
  const cp=center.clone().project(camera),W=host.clientWidth,H=host.clientHeight;
  if(!points.length||points.every(p=>p[0]<0)||points.every(p=>p[0]>W)||points.every(p=>p[1]<0)||points.every(p=>p[1]>H)||cp.z>1){actionMenu.hidden=true;selectionWire.visible=false;return;}
  selectionBounds.copy(b).expandByScalar(.012);selectionWire.visible=true;
  const object=model.floors[model.level]?.[model.selected], ids=model.resizeMode?['resize']:actionsFor(object);
  const hud=host.parentElement?.querySelector('.hc-hud'),r=host.getBoundingClientRect(),safe=hud?Math.max(8,hud.getBoundingClientRect().bottom-r.top+6):8;
  const top=Math.min(...points.map(p=>p[1])),bottom=Math.max(...points.map(p=>p[1]));
  const layout=actionLayout(ids.length,W,H,safe,(cp.x+1)*W/2,Math.min(bottom,Math.max(top,(1-cp.y)*H/2)));
  if(!layout){actionMenu.hidden=true;return;}
  actionMenu.hidden=false;actionMenu.style.width=layout.w+'px';actionMenu.style.height=layout.h+'px';
  actionMenu.style.transform=`translate3d(${Math.round(layout.x)}px,${Math.round(layout.y)}px,0)`;
  for(const button of actionMenu.children){const id=button.dataset.action,index=ids.indexOf(id);button.hidden=index<0;if(index<0)continue;const p=layout.positions[index];button.style.left=p.x+'px';button.style.top=p.y+'px';button.style.width=button.style.height=layout.button+'px';if(id==='resize'){const label=model.resizeMode?'Finish resizing':'Resize using arrows';button.title=label;button.setAttribute('aria-label',label);button.setAttribute('aria-pressed',String(!!model.resizeMode));}if(id==='door'){const label=(object.doorOpen===true?'Close ':'Open ')+(isGate(object)?'gate':'door');button.title=label;button.setAttribute('aria-label',label);button.setAttribute('aria-pressed',String(object.doorOpen===true));}if(id==='swing'||id==='hinge')button.setAttribute('aria-pressed',String(id==='swing'?object.swingReverse===true:object.hingeRight===true));}

 }
 function focusSelected(){const b=selectedBounds();if(!b)return;const c=b.getCenter(new THREE.Vector3()),size=b.getSize(new THREE.Vector3()),r=Math.max(.65,size.length()/2);target.set(c.x,c.y,c.z);distance=Math.max(3,r/Math.sin(THREE.MathUtils.degToRad(camera.fov/2))*1.45*Math.max(1,1/camera.aspect));updateCamera();}

 function guideColor(){return model.ghostValid===false?PREVIEW_BAD:PREVIEW_OK;}
 function clearPlacement(){buildGuide=null;guide.style.display='none';for(const m of previewBoxes)m.visible=false;showRoofPreview(null,0);if(!renderer.shadowMap.autoUpdate){renderer.shadowMap.autoUpdate=true;renderer.shadowMap.needsUpdate=true;}}
 function setPlacement(p){
  if(!p){clearPlacement();return;}
  const o=model.ghost,anchor=p.anchor;
  showRoofPreview(p.roofPreview?o:null,model.level*STOREY);
  if(p.roofPreview&&renderer.shadowMap.autoUpdate){renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;}
  else if(!p.roofPreview&&!renderer.shadowMap.autoUpdate){renderer.shadowMap.autoUpdate=true;renderer.shadowMap.needsUpdate=true;}
  const axis=o.type==='Wall'?(Math.abs(o.w)>=Math.abs(o.h)?'x':'z'):'';
  const key=[model.level,model.tool,p.draw,axis,anchor?.x,anchor?.y,anchor?'drag':'stamp'].join('|');
  // Reset on new gesture, axis change or storey change; don't interpolate a diagonal wall.
  const reset=!buildGuide||buildGuide.key!==key;
  const previous=buildGuide;
  const startX=anchor?.x??p.x,startZ=anchor?.y??p.y;
  const fromX=reset?(anchor?startX:p.x):previous.x;
  const fromZ=reset?(anchor?startZ:p.y):previous.z;
  buildGuide={key,x:fromX,z:fromZ,p,o,axis,level:model.level};
  if(axis==='x'&&anchor)buildGuide.z=anchor.y;
  if(axis==='z'&&anchor)buildGuide.x=anchor.x;
  previewFill.color.setHex(p.valid?PREVIEW_OK:PREVIEW_BAD);previewEdge.color.setHex(p.valid?PREVIEW_OK:PREVIEW_BAD);
  guide.style.color=p.draw?(p.valid?'#e9fff0':'#ffb0aa'):'#fff8eb';
 }
 function updatePlacementGuide(dt=1){
  if(!buildGuide)return false;
  const b=buildGuide,{p,o,axis}=b,k=(o.type==='Roof'||reducedMotion())?1:ease(dt,.045),base=b.level*STOREY;
  b.x=approach(b.x,p.x,k);b.z=approach(b.z,p.y,k);
  const anchor=p.anchor;
  if(anchor&&axis==='x')b.z=anchor.y;
  if(anchor&&axis==='z')b.x=anchor.x;
  for(const m of previewBoxes)m.visible=false;
  function block(i,x,y,z,w,h,d){const m=previewBoxes[i];if(w<.005||h<.005||d<.005)return;m.visible=true;m.position.set(x,y,z);m.scale.set(w,h,d);}
  if(p.draw&&o.type!=='Roof'){
   // All geometry here is visual only. The controller's snapped ghost is the only construction candidate.
   if(o.type==='Wall'){
    const ax=anchor?.x??b.x-o.w/2,az=anchor?.y??b.z-o.h/2;
    const ex=anchor?b.x:b.x+o.w/2,ez=anchor?b.z:b.z+o.h/2;
    block(0,(ax+ex)/2,base+p.height/2,(az+ez)/2,axis==='x'?Math.abs(ex-ax):THICK,p.height,axis==='x'?THICK:Math.abs(ez-az));
   }else{
    const x=anchor?Math.min(anchor.x,b.x):b.x-o.w/2,z=anchor?Math.min(anchor.y,b.z):b.z-o.h/2;
    const w=anchor?Math.abs(b.x-anchor.x):o.w,d=anchor?Math.abs(b.z-anchor.y):o.h;
    const h=o.type==='Foundation'?clamp(Number(o.height)||.18,.1,.6):.035;
    block(0,x+w/2,base+h/2+(o.type==='Tiles'?.058:.006),z+d/2,w,h,d);
    if(ROOM.has(o.type)&&w>.01&&d>.01){
     block(1,x+w/2,base+WALL/2,z,w,WALL,THICK);
     block(2,x+w/2,base+WALL/2,z+d,w,WALL,THICK);
     block(3,x,base+WALL/2,z+d/2,THICK,WALL,d);
     block(4,x+w,base+WALL/2,z+d/2,THICK,WALL,d);
    }
   }
  }
  const world=new THREE.Vector3(b.x,base+(o.type==='Roof'?WALL+.045:.085),b.z),view=world.clone().applyMatrix4(camera.matrixWorldInverse),screen=world.project(camera);
  const x=(screen.x+1)*host.clientWidth/2,y=(1-screen.y)*host.clientHeight/2;
  const visible=-view.z>camera.near&&screen.z<=1&&x>=0&&x<=host.clientWidth&&y>=0&&y<=host.clientHeight;
  guide.style.display=visible?'block':'none';
  if(visible)guide.style.transform=`translate3d(${x-11}px,${y-84}px,0)`;
  return b.x!==p.x||b.z!==p.y;
 }
 function renderVehicle(o,i,y,active,ghost){
  const cx=o.x+o.w/2,cz=o.y+o.h/2,b=vehicleBounds(o),floor=model.floors[Math.round(y/STOREY)]||[];
  const support=floor.reduce((top,q)=>{if(!['Room','Wet kitchen','Ground-floor suite','Tiles','Patio','Car porch'].includes(q.type)||q.x+q.w<=b.x||q.x>=b.r||q.y+q.h<=b.z||q.y>=b.b)return top;return Math.max(top,q.type==='Tiles'?.075:ROOM.has(q.type)?.035:.025);},0);
  const root=new THREE.Group();root.position.set(cx,y+support,cz);root.rotation.y=-(o.angle||0)*Math.PI/180;content.add(root);
  const asset=vehicleAsset(o,()=>{if(model){staticKey='';rebuild();}});
  if(asset.state==='ready'){const copy=cloneVehicle(asset);root.add(copy);copy.traverse(m=>{if(m.isMesh&&m.geometry)register(m,i,active&&!ghost);});}
  else {
   const c=ghost?(model.ghostValid===false?'#d34b44':'#72c9a2'):(o.color||'#8e9299'),opacity=ghost?.5:1;
   register(box(root,0,o.height*.30,0,o.w*.93,o.height*.48,o.h*.96,c,opacity),i,active&&!ghost);
   register(box(root,0,o.height*.69,-o.h*.04,o.w*.80,o.height*.43,o.h*.50,ghost?c:'#63737c',opacity),i,active&&!ghost);
   for(const x of [-1,1])for(const z of [-1,1]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.32,.32,.18,14),material(ghost?c:'#282522',opacity));wheel.rotation.z=Math.PI/2;wheel.position.set(x*o.w*.43,.32,z*o.h*.31);root.add(wheel);register(wheel,i,active&&!ghost);}
   if(!ghost)label(content,asset.state==='error'?'GLB missing / unreadable':'Loading vehicle GLB',cx,y+support+o.height+.18,cz,o.w,o.h,active&&i===model.selected);
  }
  if(ghost||(active&&i===model.selected)){const p=vehicleCorners(o);line(content,[...p,p[0]].map(v=>[v.x,y+support+.10,v.z]),ghost?(model.ghostValid===false?PREVIEW_BAD:PREVIEW_OK):0xd3944d);}
 }
 // The slab remains the pickable/collision object; the surface is a material-only mesh.
 function drawFloorFinish(group,o,y,active,i){const p=floorSpec(o);if(!p)return;const key='home-floor|'+p.id+'|'+p.color;
  let mat=matCache.get(key);if(!mat){const map=new THREE.CanvasTexture(floorSurface(p));map.colorSpace=THREE.SRGBColorSpace;map.wrapS=map.wrapT=THREE.RepeatWrapping;map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());mat=new THREE.MeshStandardMaterial({color:0xffffff,map,roughness:p.rough});matCache.set(key,mat);}
  const geo=new THREE.PlaneGeometry(o.w,o.h),uv=geo.attributes.uv,pos=geo.attributes.position;for(let j=0;j<uv.count;j++){const x=(o.x+o.w/2+pos.getX(j))/p.scale,z=(o.y+o.h/2-pos.getY(j))/p.scale;const uvTurn=[[x,z],[z,-x],[-x,-z],[-z,x]][o.floorTurn]||[x,z];uv.setXY(j,...uvTurn);}uv.needsUpdate=true;
  const mesh=new THREE.Mesh(geo,mat);mesh.rotation.x=-Math.PI/2;mesh.position.set(o.x+o.w/2,y+.0755,o.y+o.h/2);mesh.receiveShadow=true;group.add(mesh);register(mesh,i,active);
 }
 function floorObject(o,i,y,active,ghost=false){if(isVehicle(o)){renderVehicle(o,i,y,active,ghost);return;}if(o.type==='Roof'&&!model.roofView)return;let x=o.x,z=o.y,w=o.w,d=o.h;
  if(isGate(o)){
   const b=gateBasis(o);if(b.len<.25)return;
   const group=new THREE.Group();group.position.set(b.x,y,b.z);group.rotation.y=-Math.atan2(b.dz,b.dx);content.add(group);
   const opacity=ghost?.55:1,h=gateHeight(o);
   for(const p of gatePosts(o,b.len))register(doorDetailBox(o,group,p.u,p.y,p.z,p.w,p.h,p.d,p.color,opacity),i,active&&!ghost);
   for(const leaf of gateLeaves(o,b.len)){
    const pivot=new THREE.Group();pivot.position.set(leaf.u,.06,leaf.z);pivot.rotation.y=-Math.atan2(leaf.dz,leaf.du);group.add(pivot);
    for(const p of gatePanel(o,leaf.width,h)){const m=doorDetailBox(o,pivot,p.x,p.y,p.z,p.w,p.h,p.d,p.color,opacity);m.rotation.z=p.angle;register(m,i,active&&!ghost);}
   }
   if(gateReference(o).mechanism==='slide')register(box(group,b.len/2,.018,.22,b.len,.036,.055,'#817d75',opacity),i,active&&!ghost);
   if(active&&i===model.selected&&!ghost)corners(o,i,y);return;
  }
  if(o.type==='Fence'){let horizontal=Math.abs(w)>=Math.abs(d),len=Math.abs(horizontal?w:d),a=Math.min(horizontal?x:z,horizontal?x+w:z+d),coord=horizontal?z:x;if(len<.01)return;let group=new THREE.Group();content.add(group);let color=o.color||'#a98d70',opacity=ghost?.55:1;let n=o.style==='gate'?Math.max(1,Math.ceil(len/.22)):Math.max(1,Math.ceil(len/1.2));for(let k=0;k<=n;k++){let at=a+len*k/n;register(box(group,horizontal?at:coord,y+.55,horizontal?coord:at,.12,1.1,.12,color,opacity),i,active&&!ghost)}for(let h of (o.style==='gate'?[.17,.96]:[.35,.85]))register(box(group,horizontal?a+len/2:coord,y+h,horizontal?coord:a+len/2,horizontal?len:.09,.09,horizontal?.09:len,color,opacity),i,active&&!ghost);if(active&&i===model.selected&&!ghost)corners(o,i,y);return;}
  if(w<.01||d<.01)return;let color=ghost&&model.placement?guideColor():(o.color||'#d9c7ac'),opacity=ghost?(model.placement ? .35 : .55):1,cx=x+w/2,cz=z+d/2;const group=new THREE.Group();content.add(group);
  if(o.type==='Column'){
   const h=clamp(Number(o.height)||2.8,.15,3.2),cap=Math.min(.12,h*.12);register(box(group,cx,y+h/2,cz,w*.82,h,d*.82,color,opacity),i,active&&!ghost);register(box(group,cx,y+cap/2,cz,w,cap,d,color,opacity),i,active&&!ghost);register(box(group,cx,y+h-cap/2,cz,w,cap,d,color,opacity),i,active&&!ghost);
  }else if(o.type==='Plant'){
   const h=clamp(Number(o.height)||1,.15,3.2);const tree=o.style==='tree';if(tree)register(box(group,cx,y+h*.29,cz,Math.min(.18,w*.18),h*.58,Math.min(.18,d*.18),'#80664c',opacity),i,active&&!ghost);const foliage=new THREE.Mesh(new THREE.SphereGeometry(1,16,10),material(color,opacity));foliage.scale.set(w*.5,h*(tree?.36:.5),d*.5);foliage.position.set(cx,y+h*(tree?.64:.5),cz);foliage.castShadow=true;foliage.receiveShadow=true;group.add(foliage);register(foliage,i,active&&!ghost);
  }else if(o.type==='Roof'){
   const bottom=y+WALL+.04;let group2=new THREE.Group();content.add(group2);roofs.push({group:group2,active,ghost,i});
   for(const p of roofParts(o,y)){
    const mesh=new THREE.Mesh(roofPartGeometry(p.kind),material(p.trim==='cap'?roofCapColour(o):p.trim?o.fascia:color,opacity));
    applyRoofPart(mesh,p);mesh.castShadow=opacity===1;mesh.receiveShadow=true;group2.add(mesh);register(mesh,i,active&&!ghost);
   }
  }else if(o.type==='Foundation'){let depth=clamp(Number(o.height)||.18,.1,.6);register(box(group,cx,y+depth/2-.02,cz,w,depth,d,color,opacity),i,active&&!ghost);if(active&&!ghost&&!model.roofView&&model.level===0)grid(group,x,z,w,d,y+depth+.005,.5,0x847564,.3);
  }else if(o.type==='Pool'){
   // Flush stone coping, not raised perimeter walls. The pool surface sits
   // just above the conceptual terrain plane, hiding the grid underneath it.
   const trim=Math.min(.16,w*.18,d*.18),innerW=Math.max(.02,w-2*trim),innerD=Math.max(.02,d-2*trim);
   const coping='#e1d8c9';
   for(const [xx,zz,ww,dd] of [[cx,z+trim/2,w,trim],[cx,z+d-trim/2,w,trim],[x+trim/2,cz,trim,innerD],[x+w-trim/2,cz,trim,innerD]]){
    const rim=box(group,xx,y+.018,zz,ww,.032,dd,coping,opacity);rim.castShadow=false;register(rim,i,active&&!ghost);
   }
   const surface=new THREE.Mesh(new THREE.PlaneGeometry(innerW,innerD),poolWaterMaterial(o,ghost));const uv=surface.geometry.attributes.uv;for(let k=0;k<uv.count;k++)uv.setXY(k,uv.getX(k)*innerW/3,uv.getY(k)*innerD/3);uv.needsUpdate=true;surface.rotation.x=-Math.PI/2;surface.position.set(cx,y+.009,cz);surface.receiveShadow=true;group.add(surface);register(surface,i,active&&!ghost);
  }else if(o.type==='Stairs'){
   const style=o.style||'legacy',modern=['stair-timber','stair-concrete','stair-glass','stair-steel'].includes(style),open=['stair-glass','stair-steel'].includes(style),glass=style==='stair-glass';
   const n=modern?18:12,along=o.stairAxis?o.stairAxis==='z':d>=w,span=along?d:w,width=along?w:d,going=span/n,rise=STOREY/n;
   const railColor=/^#[0-9a-f]{6}$/i.test(o.railing||'')?o.railing:modern?(style==='stair-timber'?'#936943':'#414448'):null;
   const at=(u,v)=>along?[cx+v,z+u]:[x+u,cz+v];
   function localBox(u,v,h,ww,hh,dd,col,alpha=opacity){const [xx,zz]=at(u,v);return register(box(group,xx,y+h,zz,along?ww:dd,hh,along?dd:ww,col,alpha),i,active&&!ghost);}
   function beam(u,v,h,U,V,H,thick,col){const [ax,az]=at(u,v),[bx,bz]=at(U,V),delta=new THREE.Vector3(bx-ax,H-h,bz-az),len=delta.length();if(len<.005)return;const m=register(box(group,(ax+bx)/2,y+(h+H)/2,(az+bz)/2,thick,len,thick,col,opacity),i,active&&!ghost);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());}
   for(let k=0;k<n;k++){const h=(k+1)*rise,u=(k+.5)*going,thick=open?Math.min(.085,rise*.48):h;localBox(u,0,h-thick/2,width,thick,going,color);}
   if(open){const stringer=style==='stair-steel'?[width*.29,-width*.29]:[0];for(const v of stringer)beam(going*.5,v,Math.max(.035,rise-.13),span-going*.5,v,STOREY-.13,style==='stair-steel'?.10:.17,railColor||'#444444');}
   if(railColor){const inset=Math.min(.065,width*.14),postHeight=modern?.9:.8,postWidth=style==='stair-timber'?.06:.042;
    for(const side of [-1,1]){const v=side*(width/2-inset),stepIndices=Array.from({length:n},(_,k)=>k).filter(k=>k%(style==='stair-timber'?1:3)===0||k===n-1);
     for(const k of stepIndices){const h=(k+1)*rise;localBox((k+.5)*going,v,h+postHeight/2,postWidth,postHeight,postWidth,railColor);}
     for(let j=1;j<stepIndices.length;j++){const a=stepIndices[j-1],b=stepIndices[j],u=(a+.5)*going,U=(b+.5)*going,h=(a+1)*rise,H=(b+1)*rise;
      beam(u,v,h+postHeight,U,v,H+postHeight,style==='stair-timber'?.065:.045,railColor);
      if(glass){const [ax,az]=at(u,v),[bx,bz]=at(U,v),pad=.08,positions=[ax,y+h+pad,az,bx,y+H+pad,bz,bx,y+H+postHeight-.07,bz,ax,y+h+postHeight-.07,az];const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals();const gm=new THREE.MeshStandardMaterial({color:'#9fc4cd',roughness:.28,transparent:true,opacity:opacity*.42,side:THREE.DoubleSide,depthWrite:false});const panel=new THREE.Mesh(geo,gm);group.add(panel);register(panel,i,active&&!ghost);}
      else if(style==='stair-steel'||style==='stair-concrete'){for(const h0 of [.30,.58])beam(u,v,h+h0,U,v,H+h0,.025,railColor);}
     }
    }
   }
   if(o.stairReverse===true){group.position.set(2*cx,0,2*cz);group.rotation.y=Math.PI;}}else if(o.type==='Door'||o.type==='Window'){
   let near=findOpening(o,model.floors[Math.round(y/STOREY)]||[]);if(!near){register(box(group,cx,y+.05,cz,w,.1,d,o.type==='Door'?'#ad8261':'#8ab7c0',opacity),i,active&&!ghost)}
   else{let {axis,coord,a,b}=near,len=b-a,mid=(a+b)/2,low=openingSill(o),high=low+clamp(Number(o.height)||(o.type==='Door'?2.1:1.2),.4,o.type==='Door'?2.7:1.85),hh=high-low;const wg=new THREE.Group();wg.position.y=y;content.add(wg);let nearWall=near.wall;let center=axis==='x'?[mid,coord]:[coord,mid];const add=(along,vertical,width,height,dep,col,op=1)=>register(o.type==='Door'?doorDetailBox(o,wg,axis==='x'?along:coord,vertical,axis==='x'?coord:along,width,height,dep,col,op*opacity,op<1,axis):box(wg,axis==='x'?along:coord,vertical,axis==='x'?coord:along,axis==='x'?width:(ghost?Math.max(dep,.25):dep),height,axis==='x'?(ghost?Math.max(dep,.25):dep):width,col,op*opacity),i,active&&!ghost);
    if(o.type==='Window'&&windowReference(o)){
     // Shared reference profile: the surround fills only the cut-out corners.
     const root=new THREE.Group();root.position.set(axis==='x'?a:coord,low,axis==='x'?coord:a);root.rotation.y=axis==='x'?0:-Math.PI/2;wg.add(root);
     const pivots=new Map();
     const path=(p,q,dx,dy)=>{q.forEach(([u,v],j)=>j?p.lineTo(u-dx,v-dy):p.moveTo(u-dx,v-dy));p.closePath();return p;};
     for(const part of windowGeometry(o,len,hh,nearWall?.color||'#d5c9b9')){
      const pose=part.pose,dx=pose?.x||0,dy=pose?.y||0;let parent=root;
      if(pose){const key=JSON.stringify(pose);if(!pivots.has(key)){const pivot=new THREE.Group();pivot.position.set(dx,dy,0);pivot.rotation[pose.axis]=pose.angle;root.add(pivot);pivots.set(key,pivot);}parent=pivots.get(key);}
      const shape=path(new THREE.Shape(),part.points,dx,dy);for(const hole of part.holes)shape.holes.push(path(new THREE.Path(),hole,dx,dy));
      const mesh=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:part.depth,bevelEnabled:false}),material(part.color,part.alpha*opacity));
      mesh.position.z=part.z-part.depth/2;mesh.castShadow=part.alpha*opacity===1;mesh.receiveShadow=true;parent.add(mesh);register(mesh,i,active&&!ghost);
     }
    }else if(o.type==='Door'&&o.style==='arch'&&referenceArch(o)){
     // The reference surround fills the rectangular wall cut itself, so no
     // secondary generic curved wall infill is generated for these designs.
     for(const part of archGeometry(o,len,hh)){
      const shape=new THREE.Shape();part.points.forEach(([u,v],j)=>j?shape.lineTo(u,v):shape.moveTo(u,v));shape.closePath();
      const mesh=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:part.depth,bevelEnabled:false}),doorFinish(o,part.color,part.alpha*opacity,part.alpha<1));doorProfileEdges(mesh,part,opacity);
      if(axis==='x')mesh.position.set(a,low,coord+part.z-part.depth/2);
      else{mesh.rotation.y=-Math.PI/2;mesh.position.set(coord+part.z+part.depth/2,low,a);}
      mesh.castShadow=part.alpha*opacity===1;mesh.receiveShadow=true;wg.add(mesh);register(mesh,i,active&&!ghost);
     }
    }else if(o.type==='Door'&&o.style==='arch'){
     const radius=Math.min(len/2,hh-.3),spring=high-radius,frame=o.frameColor||o.color||'#e7e2d9';
     add(a+.035,spring/2,.07,spring,.20,frame);add(b-.035,spring/2,.07,spring,.20,frame);
     for(let j=0;j<18;j++){const u=a+len*j/18,v=a+len*(j+1)/18,t=(u+v)/2,top=spring+radius*Math.sqrt(Math.max(0,1-((t-mid)/(len/2))**2));add(t,top-.035,(v-u)+.006,.07,.20,frame);}
    }else{add(a+.035,low+hh/2,.07,hh,.20,o.frameColor||'#765b46');add(b-.035,low+hh/2,.07,hh,.20,o.frameColor||'#765b46');add(mid,high-.035,len,.07,.20,o.frameColor||'#765b46');}if(o.type==='Window'&&windowReference(o)){/* already rendered above */}else if(o.type==='Window'){add(mid,low+.035,len,.07,.20,o.frameColor||'#765b46');add(mid,low+hh/2,Math.max(.05,len-.12),Math.max(.05,hh-.12),.055,o.color||'#92c2d1',.55);add(mid,low+hh/2,.045,hh,.16,o.frameColor||'#765b46') }else if(hingedDoor(o)&&entryReference(o)){
     // Entry surround stays in the wall; each shaped leaf follows the existing hinge pose.
     const extrude=(parent,part,position,rotation=0)=>{
      const shape=new THREE.Shape();part.points.forEach(([u,v],j)=>j?shape.lineTo(u,v):shape.moveTo(u,v));shape.closePath();
      const mesh=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:part.depth,bevelEnabled:false}),doorFinish(o,part.color,part.alpha*opacity,part.alpha<1));doorProfileEdges(mesh,part,opacity);
      mesh.position.set(...position);mesh.rotation.y=rotation;mesh.castShadow=part.alpha*opacity===1;mesh.receiveShadow=true;parent.add(mesh);register(mesh,i,active&&!ghost);
     };
     for(const part of entryFixedParts(o,len,hh))extrude(wg,part,axis==='x'?[a,low,coord+part.z-part.depth/2]:[coord+part.z+part.depth/2,low,a],axis==='x'?0:-Math.PI/2);
     for(const leaf of doorLeaves(o)){
      const pivot=new THREE.Group();pivot.position.set(leaf.x,low+.035,leaf.z);pivot.rotation.y=-Math.atan2(leaf.dz,leaf.dx);wg.add(pivot);
      const leafH=entryLeafHeight(o,len,hh);for(const part of entryLeafParts(o,leaf.width,leafH))extrude(pivot,part,[0,0,part.z-part.depth/2]);doorHingeHardware(o,pivot,leaf.width,leafH,0,i,active&&!ghost,opacity);
     }
    }else if(hingedDoor(o)){
     const col=o.color||'#ad8261',leaves=doorLeaves(o),parts=doorParts(o),layout=doorLayout(o),frame=o.frameColor||'#765b46';
     const clear=Math.max(.01,len-.14),left=clear*layout.left,right=clear*layout.right,top=(hh-.09)*layout.top,leafH=Math.max(.05,hh-.09-top);
     for(const [start,width] of [[a+.07,left],[b-.07-right,right]])if(width>.04){add(start+width/2,hh/2,width,hh-.09,.035,'#b9d1d3',.48);add(start===a+.07?start+width:start,hh/2,.045,hh,.15,frame);for(const q of [1,2])add(start+width/2,hh*q/3,width,.035,.07,frame);}
     if(top>.02){add(a+.07+left+(clear-left-right)/2,hh-.07-top/2,clear-left-right,top,.035,'#b9d1d3',.48);add(a+.07+left+(clear-left-right)/2,hh-.07-top,clear-left-right,.045,.15,frame);}
     for(const leaf of leaves){const pivot=new THREE.Group();pivot.position.set(leaf.x,0,leaf.z);pivot.rotation.y=-Math.atan2(leaf.dz,leaf.dx);wg.add(pivot);const span=leaf.width;
      const width=hingedLeafWidth(span);
      if(parts){for(const part of parts)register(doorDetailBox(o,pivot,(part.x+part.w/2)*width,.045+(part.y+part.h/2)*leafH,part.z,part.w*width,part.h*leafH,part.depth,part.color,opacity*part.alpha,part.alpha<1&&part.depth<=.025),i,active&&!ghost);}
      else{register(doorDetailBox(o,pivot,width/2,.045+leafH/2,0,width,leafH,.06,col,opacity),i,active&&!ghost);}
      doorHingeHardware(o,pivot,span,leafH,.045,i,active&&!ghost,opacity,!parts);
     }
    }else if(o.style==='folding'){
      // Every panel rotates around its linked hinge, not a static four-pane wall.
      const track=foldingTrackColour(o);
      add(mid,.017,len-.10,.034,.14,track);
      add(mid,hh-.075,len-.10,.025,.12,track);
      for(const leaf of foldingLeaves(o,len)){
       const along=a+leaf.u,across=coord+leaf.z;
       const pivot=new THREE.Group();pivot.position.set(axis==='x'?along:across,0,axis==='x'?across:along);
       const dx=axis==='x'?leaf.du:leaf.dz,dz=axis==='x'?leaf.dz:leaf.du;
       pivot.rotation.y=-Math.atan2(dz,dx);wg.add(pivot);
       for(const p of foldingParts(o,leaf,hh))register(doorDetailBox(o,pivot,p.x,p.y,p.z,p.w,p.h,p.d,p.color,opacity*p.alpha,p.alpha<1&&p.d<=.025),i,active&&!ghost);
      }
    }else if(o.style==='sliding'&&slidingGeometry(o,len,hh)!==null){
      for(const p of slidingGeometry(o,len,hh)){const along=a+p.u,track=coord+p.z;register(doorDetailBox(o,wg,axis==='x'?along:track,p.y,axis==='x'?track:along,p.w,p.h,p.d,p.color,opacity*p.alpha,p.alpha<1&&p.d<=.025,axis),i,active&&!ghost);}
    }else if(o.style==='sliding'){
      // Two independent glazed panels. The right leaf slides behind the fixed left leaf.
      const frame=o.frameColor||'#765b46',glass=o.color||'#92c2d1',span=Math.max(.05,(len-.14)/2),leafH=Math.max(.05,hh-.09);
      const panelY=.02+leafH/2,panelW=Math.max(.001,span-Math.min(.004,span*.08)),stile=Math.min(.045,panelW*.16),rail=Math.min(.06,leafH*.14);
      const panel=(along,track,moving)=>{
       const put=(u,v,w,h,d,c,alpha=1)=>register(doorDetailBox(o,wg,axis==='x'?along+u:coord+track,v,axis==='x'?coord+track:along+u,w,h,d,c,alpha*opacity,alpha<1,axis),i,active&&!ghost);
       put(0,panelY,Math.max(.001,panelW-2*stile),Math.max(.001,leafH-2*rail),.022,glass,.52);
       for(const edge of [-1,1]){put(edge*(panelW-stile)/2,panelY,stile,leafH,.042,frame);put(0,panelY+edge*(leafH-rail)/2,panelW,rail,.042,frame);put(edge*(panelW/2-stile),panelY,.008,Math.max(.001,leafH-2*rail),.049,frame);}
       if(moving){const x=panelW/2-stile-.035,hy=Math.min(panelY+leafH/2-.09,1.03);put(x,hy,.052,.14,.051,'#77736a');put(x,hy,.027,.11,.085,'#c3ae8b');}
      };
      const left=a+.07+span/2,right=a+.07+span*1.5;
      panel(left,-.042,false);panel(o.doorOpen===true?left:right,.042,true);
      add(mid,.018,len-.10,.036,.17,frame);
     }else if(o.style!=='arch'){
     const frame=o.frameColor||'#765b46',col=o.color||'#ad8261',glass=['sliding','folding'].includes(o.style),n=o.style==='folding'?4:['double','sliding'].includes(o.style)?2:1,span=(len-.14)/n;
     for(let j=0;j<n;j++){const p=a+.07+span*(j+.5);add(p,hh/2,Math.max(.05,span-.025),Math.max(.05,hh-.09),.06,col,glass?.52:1);if(glass){add(p,hh/2,.05,hh,.13,frame);add(p,.06,span,.10,.13,frame);add(p,hh-.06,span,.10,.13,frame);}if(j>0)add(a+.07+span*j,hh/2,.045,hh-.05,.13,frame);}
     if(o.style==='garage'){for(let j=1;j<5;j++){add(mid,hh*j/5,len-.14,.009,.066,'#484541');add(mid,hh*j/5+.014,len-.14,.012,.078,col);}}else if(o.style==='double'){add(mid-.11,1.03,.05,.04,.13,'#c3ae8b');add(mid+.11,1.03,.05,.04,.13,'#c3ae8b');}else add(b-.16,1.03,.07,.04,.13,'#c3ae8b');
    }
    walls.push({group:wg,x:center[0],z:center[1],axis,active,ghost,side:sideFor(nearWall,model.floors[Math.round(y/STOREY)]||[])});
   }
  }else{let top=o.type==='Tiles'?.075:ROOM.has(o.type)?.035:.025,depth=o.type==='Tiles'?.035:.16;register(box(group,cx,y+top-depth/2,cz,w,depth,d,color,opacity),i,active&&!ghost);if(o.type==='Tiles'&&!ghost)drawFloorFinish(group,o,y,active,i);if(active&&!ghost&&!model.roofView&&(o.type==='Tiles'||ROOM.has(o.type))){grid(group,x,z,w,d,y+top+.009,MAJOR_GRID,themeDark()?0x392f27:0x796b57,.28);fineGrid(group,x,z,w,d,y+top+.008,themeDark()?0x392f27:0x796b57);}if(active&&!ghost&&ROOM.has(o.type)&&w>=2&&d>=1.5)label(group,o.label||o.type,cx,y+.19,cz,w,d,i===model.selected,i);}
  if(active&&i===model.selected&&!ghost&&(o.type!=='Roof'||Math.round(y/STOREY)===model.level)){if(!['Door','Window'].includes(o.type))outline(content,x,z,w,d,y+(o.type==='Roof'?WALL+.05:.10),0xd3944d);corners(o,i,y)}
  if(ghost)outline(content,x,z,w,d,y+(o.type==='Roof'?WALL+.05:o.type==='Foundation'?clamp(Number(o.height)||.18,.1,.6)+.025:.12),model.placement?guideColor():model.ghostValid===false?0xd34b44:0xd3944d);
 }
 function wallInfo(o){let axis=Math.abs(o.w)>=Math.abs(o.h)?'x':'z',start=axis==='x'?o.x:o.y,end=start+(axis==='x'?o.w:o.h);return {axis,coord:axis==='x'?o.y:o.x,a:Math.min(start,end),b:Math.max(start,end)}}
 function findOpening(o,f){let cx=o.x+o.w/2,cz=o.y+o.h/2,best=null;for(let wall of f){if(wall.type!=='Wall'||(wall.height||WALL)<2.1)continue;let {axis,coord,a,b}=wallInfo(wall),p=axis==='x'?cx:cz,dist=Math.abs((axis==='x'?cz:cx)-coord);if(axis!==(o.w>=o.h?'x':'z')||dist>Math.max(.65,(axis==='x'?o.h:o.w)/2+.2)||p<a-.2||p>b+.2)continue;let span=Math.max(.15,axis==='x'?o.w:o.h),u=Math.max(a,p-span/2),v=Math.min(b,p+span/2);if(v-u<.4)continue;if(!best||dist<best.dist)best={axis,coord,a:u,b:v,dist,wall}}return best}
 function sideFor(o,f){let {axis,coord,a,b}=wallInfo(o),p=(a+b)/2,inside=(x,z)=>f.some(q=>ROOM.has(q.type)&&x>q.x+.005&&x<q.x+q.w-.005&&z>q.y+.005&&z<q.y+q.h-.005);let pos=axis==='x'?inside(p,coord+.08):inside(coord+.08,p),neg=axis==='x'?inside(p,coord-.08):inside(coord-.08,p);if(pos&&neg)return 0;if(pos)return -1;if(neg)return 1;let rooms=f.filter(q=>ROOM.has(q.type));let center=rooms.length?rooms.reduce((s,q)=>s+(axis==='x'?q.y+q.h/2:q.x+q.w/2),0)/rooms.length:(axis==='x'?model.bounds[1]:model.bounds[0])/2;return coord>=center?1:-1}
 // IDEARE: close physical L/T/cross wall junctions without changing plan coordinates.
 const junctionSolids=[],junctionParts=[];
 function joinedWallSpan(info,a,b,f){
  if(info.axis!=='x'||!f)return [a,b];
  const eps=.006,half=THICK/2;
  const spans=f.filter(o=>o.type==='Wall').map(wallInfo);
  const meets=t=>spans.some(v=>v.axis==='z'&&Math.abs(v.coord-t)<=eps&&v.a<=info.coord+eps&&v.b>=info.coord-eps);
  // Only extend a true end. A collinear continuation already fills that side.
  const continues=(t,dir)=>spans.some(v=>v.axis==='x'&&Math.abs(v.coord-info.coord)<=eps&&v.a<=t+eps&&v.b>=t-eps&&(dir<0?v.a<t-eps:v.b>t+eps));
  return [Math.abs(a-info.a)<=eps&&meets(a)&&!continues(a,-1)?a-half:a,
   Math.abs(b-info.b)<=eps&&meets(b)&&!continues(b,1)?b+half:b];
 }
 // Divide vertical solids into disjoint pieces at intersections with horizontal
 // solids. Only hide an overlap if its owning horizontal group is visible.
 // This preserves both full walls and the existing dynamic cutaway/base modes.
 function joinWallSolids(){
  const eps=1e-7,overlap=(a,b)=>a[0]<b[1]-eps&&a[1]>b[0]+eps;
  const horizontal=junctionSolids.filter(e=>e.axis==='x');
  for(const e of junctionSolids.filter(e=>e.axis==='z')){
   const {mesh,group,ranges}=e;
   const blockers=horizontal.filter(h=>ranges.every((r,k)=>overlap(r,h.ranges[k])));
   if(!blockers.length)continue;
   const cuts=ranges.map((r,k)=>[...new Set([...r,...blockers.flatMap(h=>h.ranges[k]).filter(n=>n>r[0]+eps&&n<r[1]-eps)])].sort((a,b)=>a-b));
   const pickIndex=pick.indexOf(mesh);if(pickIndex>=0)pick.splice(pickIndex,1);
   group.remove(mesh);mesh.geometry.dispose();
   for(let ix=0;ix<cuts[0].length-1;ix++)for(let iy=0;iy<cuts[1].length-1;iy++)for(let iz=0;iz<cuts[2].length-1;iz++){
    const cell=[ix,iy,iz].map((i,k)=>[cuts[k][i],cuts[k][i+1]]),mid=cell.map(r=>(r[0]+r[1])/2),size=cell.map(r=>r[1]-r[0]);
    if(size.some(n=>n<=eps))continue;
    const part=new THREE.Mesh(new THREE.BoxGeometry(...size),mesh.material);part.position.set(...mid);part.castShadow=mesh.castShadow;part.receiveShadow=mesh.receiveShadow;group.add(part);
    if(pickIndex>=0)register(part,mesh.userData.i,true);
    const covering=blockers.filter(h=>h.ranges.every((r,k)=>mid[k]>=r[0]-eps&&mid[k]<=r[1]+eps)).map(h=>h.group);
    if(covering.length)junctionParts.push({part,covering});
   }
  }
  junctionSolids.length=0;
 }
 // Matching wall spans on the storey directly above. Keep saved plan heights unchanged.
function alignedUpperSpans(info,y){const l=Math.round(y/STOREY),last=model.roofView?model.floors.length-1:model.level;if(l>=last)return [];return (model.floors[l+1]||[]).filter(o=>o.type==='Wall').map(wallInfo).filter(w=>w.axis===info.axis&&Math.abs(w.coord-info.coord)<=.003&&w.b>info.a+1e-7&&w.a<info.b-1e-7);}
function wallPiece(o,i,y,active,ghost,a,b,f){let info=wallInfo(o);a=a??info.a;b=b??info.b;if(b-a<.015)return;let {axis,coord}=info,group=new THREE.Group();group.position.y=y;content.add(group);let opacity=ghost?(model.placement?.draw ? .35 : .55):1,color=ghost?(model.placement?guideColor():model.ghostValid===false?'#d34b44':'#c8ac85'):(o.color||'#d5c9b9');let opening=!ghost&&f?.filter(q=>q.type==='Door'||q.type==='Window').map(q=>({o:q,h:findOpening(q,f)})).find(q=>q.h&&q.h.axis===axis&&Math.abs(q.h.coord-coord)<.01&&q.h.a<(a+b)/2&&q.h.b>(a+b)/2);
  function segment(parent,low,high){
   if(high-low<.01)return;
   const [start,end]=ghost?[a,b]:joinedWallSpan(info,a,b,f);
   const m=box(parent,axis==='x'?(start+end)/2:coord,(low+high)/2,axis==='x'?coord:(start+end)/2,axis==='x'?end-start:THICK,high-low,axis==='x'?THICK:end-start,color,opacity);
   register(m,i,active&&!ghost);
   if(!ghost)junctionSolids.push({mesh:m,group:parent,axis,ranges:axis==='x'?[[start,end],[low,high],[coord-THICK/2,coord+THICK/2]]:[[coord-THICK/2,coord+THICK/2],[low,high],[start,end]]});
  }
  const wallHeight=clamp(Number(o.height)||WALL,.5,WALL);
  const visualTop=!ghost&&wallHeight>=WALL-.006&&alignedUpperSpans(info,y).some(w=>(a+b)/2>=w.a-1e-7&&(a+b)/2<=w.b+1e-7)?STOREY:wallHeight;
  const intervals=opening&&wallHeight>=2.1?
   [[0,openingSill(opening.o)],[(openingSill(opening.o))+clamp(Number(opening.o.height)||(opening.o.type==='Door'?2.1:1.2),.4,opening.o.type==='Door'?2.7:1.85),visualTop]]:
   [[0,visualTop]];
  function fill(parent,limit){for(const [low,high] of intervals)segment(parent,low,Math.min(high,limit));}
  fill(group,visualTop);
  if(opening?.o.type==='Door'&&opening.o.style==='arch'&&!referenceArch(opening.o)&&wallHeight>=2.1){
   const lo=opening.h.a,hi=opening.h.b,mid=(lo+hi)/2,high=clamp(Number(opening.o.height)||2.4,.4,2.7),radius=Math.min((hi-lo)/2,high-.3),spring=high-radius;
   // Add the curved infill above the arch, clipped to this wall segment.
   const shape=new THREE.Shape(),topAt=t=>spring+radius*Math.sqrt(Math.max(0,1-((t-mid)/((hi-lo)/2))**2));
   shape.moveTo(a,high);shape.lineTo(a,topAt(a));for(let j=1;j<=24;j++){const t=a+(b-a)*j/24;shape.lineTo(t,topAt(t));}shape.lineTo(b,high);shape.closePath();
   const mesh=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:THICK,bevelEnabled:false}),material(color,opacity));
   if(axis==='x')mesh.position.set(0,0,coord-THICK/2);else{mesh.rotation.y=-Math.PI/2;mesh.position.set(coord+THICK/2,0,0);}group.add(mesh);register(mesh,i,active&&!ghost);
  }
  if(ghost&&model.placement){for(const mesh of group.children.slice()){
   const edge=new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry),new THREE.LineBasicMaterial({color:guideColor(),transparent:true,opacity:.95,depthWrite:false}));mesh.add(edge);
  }}
  function reduced(ratio){const g=new THREE.Group();g.position.y=y;g.visible=false;content.add(g);fill(g,wallHeight*ratio);return g;}
  const baseGroup=ghost?null:reduced(WALL_BASE_RATIO);
  let side=sideFor({...o,x:axis==='x'?a:coord,y:axis==='x'?coord:a,w:axis==='x'?b-a:0,h:axis==='x'?0:b-a},f||[]);
  walls.push({group,baseGroup,x:axis==='x'?(a+b)/2:coord,z:axis==='x'?coord:(a+b)/2,axis,side,active,ghost});
 }
 function floorWalls(f,y,active){junctionSolids.length=0;let groups=new Map(),openings=f.filter(q=>q.type==='Door'||q.type==='Window').map(q=>findOpening(q,f)).filter(Boolean);f.forEach((o,i)=>{if(o.type!=='Wall')return;let h=wallInfo(o);if(h.b-h.a<.015)return;let k=h.axis+':'+h.coord.toFixed(3);if(!groups.has(k))groups.set(k,[]);groups.get(k).push({...h,o,i})});for(let arr of groups.values()){let cuts=arr.flatMap(h=>[h.a,h.b]);for(const h of arr)for(const upper of alignedUpperSpans(h,y))cuts.push(Math.max(h.a,upper.a),Math.min(h.b,upper.b));for(const op of openings)if(op.axis===arr[0].axis&&Math.abs(op.coord-arr[0].coord)<.01)cuts.push(op.a,op.b);cuts=[...new Set(cuts)].sort((a,b)=>a-b);for(let j=0;j<cuts.length-1;j++){let a=cuts[j],b=cuts[j+1],mid=(a+b)/2,cover=arr.filter(h=>h.a<=mid&&h.b>=mid);let h=(active?cover.find(h=>h.i===model.selected):null)||cover.sort((a,b)=>(b.o.height||WALL)-(a.o.height||WALL))[0];if(h)wallPiece(h.o,h.i,y,active,false,a,b,f)}}joinWallSolids();if(model.wallMode!=='hidden'&&active&&f[model.selected]?.type==='Wall'){let o=f[model.selected];line(content,[[o.x,y+.24,o.y],[o.x+o.w,y+.24,o.y+o.h]],0xd3944d);corners(o,model.selected,y)}}
 // A cached ceiling is derived from committed walls and stairs, not stored as
 // hundreds of editable objects. Instanced tiles and batched seams keep it light.
 const ceilingCache=new Map();
 function getCeilingCells(f,l){
  const signature=JSON.stringify(f.filter(o=>o.type==='Wall'||o.type==='Stairs').map(o=>[o.type,o.x,o.y,o.w,o.h,o.height]));
  let cached=ceilingCache.get(l);if(!cached||cached.signature!==signature){cached={signature,cells:ceilingCells(f)};ceilingCache.set(l,cached);}
  return cached.cells;
 }
 function drawAutomaticCeiling(f,y,dark,l){
  const cells=getCeilingCells(f,l);if(!cells.length)return;
  const geometry=new THREE.BoxGeometry(1,1,1),mat=material(dark?'#c2b9aa':'#eee7db');
  const tiles=new THREE.InstancedMesh(geometry,mat,cells.length),matrix=new THREE.Matrix4();
     // Keep the ceiling underside at 2.68 m; extend the inter-storey structure
   // to the next storey's exact datum (3.2 m), including the existing stair holes.
   const top=l<model.floors.length-1?STOREY:WALL,bottom=WALL-.12,thickness=top-bottom;
   for(let i=0;i<cells.length;i++){const {x,z,w,d}=cells[i];matrix.makeScale(w,thickness,d);matrix.setPosition(x+w/2,y+(top+bottom)/2,z+d/2);tiles.setMatrixAt(i,matrix);}
  tiles.instanceMatrix.needsUpdate=true;tiles.castShadow=true;tiles.receiveShadow=true;tiles.computeBoundingSphere();content.add(tiles);
 }
 // Only the active level receives a construction grid. Upper grids follow
 // the supporting walls and current walls, with one major cell of working room.
 let gridMaskCache=null;
 function drawUpperGrid(w,d,dark){
  const l=model.roofView?model.floors.length-1:model.level;
  const levels=model.roofView?[l]:[l-1,l];
  const floors=levels.map(i=>model.floors[i]||[]);
  const signature=JSON.stringify([w,d,levels,floors.map(f=>f.filter(o=>o.type==='Wall'||o.type==='Stairs').map(o=>[o.type,o.x,o.y,o.w,o.h,o.height]))]);
  if(!gridMaskCache||gridMaskCache.signature!==signature){
   const cells=upperGridCells(floors,floors.map((f,i)=>getCeilingCells(f,levels[i])),w,d);
   gridMaskCache={signature,cells};
  }
  const cells=gridMaskCache.cells;if(!cells.length)return;
  const y=l*STOREY+(model.roofView?WALL+.04:.004);
  const color=dark?0xc2b39e:0x796b57;
  const emit=(step,height,opacity)=>{
   const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(gridSegments(cells,w,d,height,step),3));
   const mesh=new THREE.LineSegments(geometry,new THREE.LineBasicMaterial({color,transparent:true,opacity,depthWrite:false}));content.add(mesh);return mesh;
  };
  emit(MAJOR_GRID,y+.003,.42);
  const minor=emit(MINOR_GRID,y+.002,0);
  const minX=Math.min(...cells.map(c=>c[0])),maxX=Math.max(...cells.map(c=>c[0])),minZ=Math.min(...cells.map(c=>c[1])),maxZ=Math.max(...cells.map(c=>c[1]));
  minorGrids.push({mesh:minor,x:(minX+maxX+1)*MAJOR_GRID/2,z:(minZ+maxZ+1)*MAJOR_GRID/2,y});
 }
 let liveRoots=null,liveDirty=false;
 function redrawLive(next){
  const edit=next.liveEdit,o=next.floors[next.level]?.[edit?.i];
  if(!edit||!o||!liveRoots||liveRoots.i!==edit.i||liveRoots.level!==next.level||(!['Column','Plant','Vehicle','Fence','Pool','Stairs','Tiles','Roof'].includes(o.type)||(o.type==='Roof'&&edit.linkedWalls))||model?.resizeMode!==next.resizeMode)return false;
  const removed=new Set(),cached=new Set(matCache.values());
  for(const root of liveRoots.roots){root.traverse(obj=>{removed.add(obj);if(obj.userData.ideareSharedVehicle)return;if(obj.geometry)obj.geometry.dispose();for(const m of Array.isArray(obj.material)?obj.material:[obj.material])if(m&&!cached.has(m)&&!m.userData?.cached){m.map?.dispose();m.dispose();}});content.remove(root);}
  pick=pick.filter(m=>!removed.has(m));handles=handles.filter(m=>!removed.has(m));labels=labels.filter(m=>!removed.has(m.sprite));minorGrids=minorGrids.filter(m=>!removed.has(m.mesh));
  roofs=roofs.filter(r=>!removed.has(r.group));
  if(o.type==='Roof')renderer.shadowMap.autoUpdate=false;
  model=next;const start=content.children.length,first=pick.length;floorObject(o,edit.i,next.level*STOREY,true);if(o.type==='Roof')for(let j=first;j<pick.length;j++)pick[j].userData.floor=next.level;liveRoots={i:edit.i,level:next.level,roots:content.children.slice(start)};liveDirty=true;
  // Render on this pointer animation frame. Avoid a second frame of latency and expensive badge occlusion tests.
  updateResizeArrows();updateObjectActions();updateLabels();renderer.render(scene,camera);return true;
 }
 function rebuild(){if(!model)return;renderer.shadowMap.needsUpdate=true;toolHover.clear();toolHoverKey='';liveRoots=null;liveDirty=false;clearDemolitionPreview();junctionSolids.length=0;junctionParts.length=0;disposeContent();let [w,d,s,e]=model.bounds,dark=themeDark();scene.background=new THREE.Color(dark?'#25221f':'#e9e3da');hemi.intensity=dark?1.7:2.0;sun.intensity=dark?1.8:2.2;
  box(content,w/2,-.23,d/2,w,.4,d,dark?'#575747':'#b8bd9c').castShadow=false;if(!model.roofView&&model.level===0){grid(content,0,0,w,d,.004,MAJOR_GRID,dark?0xb5b6a2:0x747c60,.30);fineGrid(content,0,0,w,d,.003,dark?0xb5b6a2:0x747c60);}outline(content,0,0,w,d,.012,dark?0xd4c5ae:0x5b604d);if(w>2*s&&d>2*e)outline(content,s,e,w-2*s,d-2*e,.018,0xb88b55);
  const last=model.roofView?model.floors.length-1:model.level;
  for(let l=0;l<=last;l++){let f=model.floors[l],y=l*STOREY,active=!model.roofView&&l===model.level;
   f.forEach((o,i)=>{if(o.type==='Wall'||(o.type==='Roof'&&!model.roofView))return;const first=pick.length,start=content.children.length;floorObject(o,i,y,o.type==='Roof'?model.roofView:active);if((active||(o.type==='Roof'&&model.roofView&&l===model.level))&&i===model.selected)liveRoots={i,level:l,roots:content.children.slice(start)};if(o.type==='Roof')for(let j=first;j<pick.length;j++)pick[j].userData.floor=l;});
   floorWalls(f,y,active);
   if(model.roofView||l<model.level)drawAutomaticCeiling(f,y,dark,l);
  }
  if(model.level||model.roofView)drawUpperGrid(w,d,dark);
  if(model.ghost&&!model.placement){let o=model.ghost,y=model.level*STOREY;if(o.type==='Wall')wallPiece(o,-1,y,true,true,null,null,model.floors[model.level]);else{floorObject(o,-1,y,true,true);if(ROOM.has(o.type)){for(let [x,z,ww,dd] of [[o.x,o.y,o.w,0],[o.x+o.w,o.y,0,o.h],[o.x,o.y+o.h,o.w,0],[o.x,o.y,0,o.h]])wallPiece({type:'Wall',x,y:z,w:ww,h:dd},-1,y,true,true,null,null,model.floors[model.level])}}}
  let radius=Math.max(w,d,12);sun.position.set(w/2-radius*.65,radius*1.6,d/2-radius*.55);sun.target.position.set(w/2,0,d/2);Object.assign(sun.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,far:radius*5});sun.shadow.camera.updateProjectionMatrix();updateCutaway();schedule();
 }
 function updateCutaway(){
  if(!model)return;
  const vx=camera.position.x-viewTarget.x,vz=camera.position.z-viewTarget.z;
  for(const wall of walls){
   const facing=(wall.axis==='x'?vz:vx)*wall.side;
   const mode=!wall.active||wall.ghost||model.wallMode==='full'?'full':model.wallMode==='hidden'?'base':
    wall.side===0?'full':facing>viewDistance*.08?'base':'full';
   wall.group.visible=mode==='full';wall.group.scale.y=1;
   if(wall.baseGroup)wall.baseGroup.visible=mode==='base';
  }
  for(const {part,covering} of junctionParts)part.visible=!covering.some(g=>g.visible);
  for(const roof of roofs)roof.group.visible=model.roofView;
 }
 function applyCamera(){
  camera.position.set(viewTarget.x+viewDistance*Math.cos(viewElevation)*Math.sin(viewAzimuth),viewTarget.y+viewDistance*Math.sin(viewElevation),viewTarget.z+viewDistance*Math.cos(viewElevation)*Math.cos(viewAzimuth));
  camera.lookAt(viewTarget);camera.updateMatrixWorld();updateCutaway();
 }
 function updateCamera(immediate=false){
  if(immediate||!cameraReady||reducedMotion()){
   viewTarget.copy(target);viewAzimuth=azimuth;viewElevation=elevation;viewDistance=distance;cameraReady=true;applyCamera();
  }
  schedule();
 }
 // Camera-only motion: floating-point translation, never plan/grid snapping.
 // Integrate exponential velocity exactly over dt for consistent speed at 30/60/144 Hz.
 function advanceWalk(dt){
  const magnitude=Math.hypot(walkX,walkZ),speed=clamp(viewDistance*.85,3.5,65);
  const vx=magnitude?walkX/magnitude*speed:0,vz=magnitude?walkZ/magnitude*speed:0;
  const tau=magnitude?.045:.060;
  const immediate=reducedMotion();
  const blend=immediate?1:-Math.expm1(-dt/tau);
  const dx=immediate?vx*dt:vx*dt+(walkVX-vx)*tau*blend;
  const dz=immediate?vz*dt:vz*dt+(walkVZ-vz)*tau*blend;
  walkVX+=(vx-walkVX)*blend;walkVZ+=(vz-walkVZ)*blend;
  if(!magnitude&&Math.hypot(walkVX,walkVZ)<.015){walkVX=0;walkVZ=0;}
  if(dx||dz){
   const c=Math.cos(viewAzimuth),s=Math.sin(viewAzimuth),mx=dx*c-dz*s,mz=-dx*s-dz*c;
   // Move both the displayed camera pivot and its destination by the same
   // displacement. No second easing pass, grid quantisation or spring-back.
   target.x+=mx;target.z+=mz;viewTarget.x+=mx;viewTarget.z+=mz;
  }
  return !!(magnitude||walkVX||walkVZ);
 }
 function animateCamera(dt){
  const k=reducedMotion()?1:ease(dt,.055);
  viewTarget.set(approach(viewTarget.x,target.x,k),approach(viewTarget.y,target.y,k),approach(viewTarget.z,target.z,k));
  viewAzimuth=approach(viewAzimuth,azimuth,k);viewElevation=approach(viewElevation,elevation,k);viewDistance=approach(viewDistance,distance,k);
  const walking=advanceWalk(dt);
  applyCamera();
  return walking||viewTarget.distanceToSquared(target)>0||viewAzimuth!==azimuth||viewElevation!==elevation||viewDistance!==distance;
 }
 function stopWalk(){const moving=!!(walkX||walkZ||walkVX||walkVZ);walkX=walkZ=walkVX=walkVZ=0;if(moving)schedule();}
 function stopCamera(){stopWalk();target.copy(viewTarget);azimuth=viewAzimuth;elevation=viewElevation;distance=viewDistance;}
 /* Render only while something is changing; no continuous idle WebGL rendering. */
 const frameWaiters=[];
 function nextFrame(){return new Promise((resolve,reject)=>{frameWaiters.push({resolve,reject});schedule();});}
 // Readiness is tied to the visible plan's actual GLB promises, not the first placeholder frame.
 async function waitForPreview(progress){
  if(!model)throw Error('No preview model');
  const last=model.roofView?model.floors.length-1:model.level,vehicles=new Map();
  for(const floor of model.floors.slice(0,last+1))for(const o of floor)if(isVehicle(o)&&!vehicles.has(o.vehicleId))vehicles.set(o.vehicleId,vehicleAsset(o));
  const entries=[...vehicles.values()];let done=0;progress?.(done,entries.length);
  await Promise.all(entries.map(async entry=>{if(entry.promise)await entry.promise;done++;progress?.(done,entries.length);}));
  staticKey='';rebuild();await nextFrame();await nextFrame();
  return entries.filter(entry=>entry.state!=='ready').length;
 }
 function schedule(){if(frame||document.hidden)return;frame=requestAnimationFrame(now=>{
  frame=0;if(document.hidden){lastFrame=0;return;}
  const dt=lastFrame?clamp((now-lastFrame)/1000,.001,.05):1/60;lastFrame=now;
  const cameraMoving=animateCamera(dt),previewMoving=updatePlacementGuide(dt);
  try{updateResizeArrows();updateFineGrids();updateObjectActions();updateWallClearances();updateLabels();updateDrawingDimensions();renderer.render(scene,camera);for(const w of frameWaiters.splice(0))w.resolve();}catch(e){const waiting=frameWaiters.splice(0);for(const w of waiting)w.reject(e);if(!waiting.length)throw e;return;}
  const justSettled=cameraWasMoving&&!cameraMoving;cameraWasMoving=cameraMoving;
  if(cameraMoving||previewMoving)schedule();else lastFrame=0;
  if(justSettled)onCameraSettled?.();
 })}
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule()});
 function resize(){let w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();schedule()}
 function fit(){if(!model)return;let [w,d]=model.bounds;target.set(w/2,pivotY(),d/2);let r=Math.hypot(w,d)/2;distance=Math.max(8,r/Math.sin(THREE.MathUtils.degToRad(camera.fov/2))*Math.max(1,1/camera.aspect));
  for(let i=0;i<6;i++){updateCamera(true);let edge=0;for(const x of [0,w])for(const z of [0,d])for(const y of [0,viewLevel()*STOREY+WALL]){let p=new THREE.Vector3(x,y,z).project(camera);edge=Math.max(edge,Math.abs(p.x),Math.abs(p.y));}if(edge<=.89)break;distance*=Math.max(1.05,edge/.86);}updateCamera(true);}
 // Recenter is a user action; retain the original plot fit for initial load.
 function recenter(){
  if(!model)return;
  const displayed=model.floors.slice(0,model.roofView?model.floors.length:model.level+1).flatMap((f,l)=>f.filter(o=>model.roofView||o.type!=='Roof').map(o=>({o,l})));
  const building=displayed.filter(({o})=>!['Pool','Fence'].includes(o.type));
  const objects=building.length?building:displayed;
  let left=0,right=model.bounds[0],front=0,back=model.bounds[1],top=viewLevel()*STOREY;
  if(objects.length){
   left=front=Infinity;right=back=-Infinity;
   for(const {o,l} of objects){
    const pad=o.type==='Roof'?(o.style==='gable'?.06:0):o.type==='Wall'?.10:o.type==='Fence'?.08:0;const edge=o.type==='Roof'?roofOuter(o):{x:Math.min(o.x,o.x+o.w),r:Math.max(o.x,o.x+o.w),z:Math.min(o.y,o.y+o.h),b:Math.max(o.y,o.y+o.h)};
    left=Math.min(left,edge.x-pad);
    right=Math.max(right,edge.r+pad);
    front=Math.min(front,edge.z-pad);
    back=Math.max(back,edge.b+pad);
    const h=o.type==='Roof'?WALL+.04+(o.style==='gable'?Math.min(2.6,Math.max(.55,Number(o.roofRise)||Math.min(o.w,o.h)*.30))+.23:.27):o.type==='Stairs'?STOREY:o.type==='Wall'?clamp(Number(o.height)||WALL,.5,WALL):o.type==='Fence'?1.1:['Column','Plant'].includes(o.type)?clamp(Number(o.height)||1,.15,3.2):o.type==='Door'||o.type==='Window'?WALL:.6;
    top=Math.max(top,l*STOREY+h);
   }
  }
  azimuth=Math.round(viewAzimuth/(2*Math.PI))*2*Math.PI;elevation=Math.PI/2-.0001;
  target.set((left+right)/2,pivotY(),(front+back)/2);
  const tan=Math.tan(THREE.MathUtils.degToRad(camera.fov/2));
  const hr=host.getBoundingClientRect(),hud=host.parentElement?.querySelector('.hc-hud');
  const reserved=hud?Math.max(0,hud.getBoundingClientRect().bottom-hr.top)+12:0;
  const vertical=clamp(1-2*reserved/Math.max(1,hr.height),.36,.80);
  const halfWidth=Math.max(.5,(right-left)/2),halfDepth=Math.max(.5,(back-front)/2);
  distance=Math.max(5,top-target.y+Math.max(halfWidth/(tan*Math.max(.01,camera.aspect)*.82),halfDepth/(tan*vertical)));
  updateCamera();
 }
 function setModel(next){
  // A roof gesture never mutates the committed floor arrays. Skip serialization and rebuild checks for these pointer-only updates.
  if(staticKey&&!liveDirty&&next.tool==='Roof'&&model?.tool==='Roof'&&next.placement?.draw&&model.placement?.draw&&next.floors===model.floors&&next.level===model.level&&next.selected===model.selected&&next.wallMode===model.wallMode&&next.roofView===model.roofView&&next.bounds.every((n,i)=>n===model.bounds[i])){model=next;setPlacement(next.placement);schedule();return;}

  // Live object edits update only their geometry; rebuild all derived geometry on release.
  if(next.liveEdit&&redrawLive(next))return;
  if(liveDirty){staticKey='';liveDirty=false;}
  // The editor resets ground-only tools after changing storeys. Do not render a stale preview.
  model=next.level>0&&GROUND_ONLY.has(next.tool)?{...next,tool:'Select',ghost:null,placement:null}:next;
  const k=model.bounds.slice(0,2).join(':'),levelChanged=lastLevel!==viewLevel();
  if(levelChanged&&lastLevel!==-1)target.y=pivotY();
  lastLevel=viewLevel();if(k!==lotKey){lotKey=k;fit();}
  const key=JSON.stringify([model.bounds,model.level,model.selected,model.wallMode,model.roofView,model.tool,model.resizeMode,model.floors.slice(0,model.roofView?model.floors.length:model.level+1),model.placement?null:model.ghost,model.placement||!model.ghost?null:model.ghostValid]);
  if(key!==staticKey){staticKey=key;rebuild();}
  setPlacement(model.placement);updateCamera(levelChanged);
 }
 function setRay(ev,syncScene=true){let r=renderer.domElement.getBoundingClientRect();if(!r.width||!r.height)return false;pointer.set((ev.clientX-r.left)/r.width*2-1,-(ev.clientY-r.top)/r.height*2+1);if(syncScene)scene.updateMatrixWorld(true);ray.setFromCamera(pointer,camera);return true}
 function point(ev,height=0){if(!model||!setRay(ev,false))return null;plane.constant=-(model.level*STOREY+(height||(model.roofView?WALL+.04:0)));let p=new THREE.Vector3();return ray.ray.intersectPlane(plane,p)?{x:p.x,y:p.z}:null}
 function hit(ev,wallOnly=false){if(model?.roofView&&wallOnly)return null;if(!setRay(ev))return null;if(!wallOnly&&model?.resizeMode){updateResizeArrows();let h=ray.intersectObjects(handles,false)[0];if(h)return h.object.userData}let visible=m=>{for(let p=m;p;p=p.parent)if(!p.visible)return false;return true};let meshes=pick.filter(m=>visible(m)&&(!wallOnly||model.floors[model.level][m.userData.i]?.type==='Wall'));let result=ray.intersectObjects(meshes,false)[0];if(result)return {...result.object.userData,point:{x:result.point.x,y:result.point.z},worldHeight:result.point.y};if(wallOnly){let p=point(ev),best=null;if(p)model.floors[model.level].forEach((o,i)=>{if(o.type!=='Wall')return;let h=wallInfo(o),along=h.axis==='x'?p.x:p.y,across=h.axis==='x'?p.y:p.x,dist=Math.abs(across-h.coord);if(along>=h.a-.18&&along<=h.b+.18&&dist<.35&&(!best||dist<best.dist))best={i,dist}});return best}return null}
 // Exact grab plane for moving objects; projected axis for deliberate resize handles.
 function objectDragPoint(ev,height){if(!model||!setRay(ev)||Math.abs(ray.ray.direction.y)<.12)return null;const p=new THREE.Vector3(),surface=new THREE.Plane(new THREE.Vector3(0,1,0),-(model.level*STOREY+height));return ray.ray.intersectPlane(surface,p)?{x:p.x,y:p.z}:null;}
 function resizeDragDelta(anchor,axis,dx,dy){if(!anchor||!axis)return null;const a=new THREE.Vector3(...anchor),b=a.clone().add(new THREE.Vector3(...axis));a.project(camera);b.project(camera);const x=(b.x-a.x)*host.clientWidth/2,y=(a.y-b.y)*host.clientHeight/2,sq=x*x+y*y;return sq<4?null:(dx*x+dy*y)/sq;}
 function screenDragDelta(dx,dy,height){const m=viewDistance*2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))/Math.max(1,host.clientHeight),s=Math.sin(viewAzimuth),c=Math.cos(viewAzimuth),v=dy*m/Math.max(.35,Math.sin(viewElevation));return {x:dx*m*c+v*s,y:-dx*m*s+v*c};}
 // Wall-plane pointer coordinates; top-down fallback is horizontal only.
 function wallDragPoint(ev,h,grab,mode){
  if(!setRay(ev))return null;const normal=new THREE.Vector3(h.h?0:1,0,h.h?1:0);
  const kind=mode||(Math.abs(ray.ray.direction.dot(normal))>.12?'wall':'flat');
  const p=new THREE.Vector3(),surface=kind==='wall'?new THREE.Plane(normal,-h.coord):new THREE.Plane(new THREE.Vector3(0,1,0),-(model.level*STOREY+grab));
  if(!ray.ray.intersectPlane(surface,p))return null;return {along:h.h?p.x:p.z,height:p.y-model.level*STOREY,mode:kind};
 }
 // Screen-space selection samples frontmost rendered surfaces, not hidden floors.
 function marqueeHits(a,b){
  const rect=renderer.domElement.getBoundingClientRect(),x0=Math.min(a.x,b.x),x1=Math.max(a.x,b.x),y0=Math.min(a.y,b.y),y1=Math.max(a.y,b.y),out=[];
  if(!rect.width||!rect.height)return out;scene.updateMatrixWorld(true);
  const meshes=pick.filter(m=>{for(let p=m;p;p=p.parent)if(!p.visible)return false;return true;});
  const sample=(x,y)=>{if(x<x0||x>x1||y<y0||y>y1)return;pointer.set(x/rect.width*2-1,1-y/rect.height*2);ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(meshes,false)[0];if(hit)out.push({...hit.object.userData,point:{x:hit.point.x,y:hit.point.z},worldHeight:hit.point.y});};
  const step=Math.max(5,Math.sqrt((x1-x0)*(y1-y0)/1000)),nx=Math.max(1,Math.ceil((x1-x0)/step)),ny=Math.max(1,Math.ceil((y1-y0)/step));
  for(let iy=0;iy<=ny;iy++)for(let ix=0;ix<=nx;ix++)sample(x0+(x1-x0)*ix/nx,y0+(y1-y0)*iy/ny);
  // Also target each visible mesh and wall-cell centre, including narrow objects
  // that fall between sampling points. The nearest ray hit still wins.
  let budget=2400;
  const target=v=>{if(budget<=0)return;const view=v.clone().applyMatrix4(camera.matrixWorldInverse);if(view.z>=-camera.near)return;v.project(camera);const x=(v.x+1)*rect.width/2,y=(1-v.y)*rect.height/2;if(x>=x0&&x<=x1&&y>=y0&&y<=y1){budget--;sample(x,y);}};
  for(const m of meshes){if(budget<=0)break;if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();const b=m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld),c=b.getCenter(new THREE.Vector3()),o=model.floors[m.userData.floor??model.level]?.[m.userData.i];
   if(o?.type!=='Wall'){target(c);continue;}
   const horizontal=Math.abs(o.w)>=Math.abs(o.h),axis=horizontal?'x':'z';
   for(let a=b.min[axis];a<b.max[axis]-1e-7&&budget>0;){const end=Math.min(b.max[axis],(Math.floor((a+1e-7)*2)+1)/2);const v=c.clone();v[axis]=(a+end)/2;target(v);a=end;}
  }
  return out;
 }
 const measureLayer=document.createElementNS('http://www.w3.org/2000/svg','svg');measureLayer.setAttribute('class','hc-wall-clearances');measureLayer.setAttribute('aria-hidden','true');host.append(measureLayer);
 function updateWallClearances(){
  measureLayer.replaceChildren();const o=model?.floors[model.level]?.[model.selected];if(!model?.showClearances||model.tool!=='Select'||!o||!['Door','Window'].includes(o.type))return;
  const h=openingHost(o,model.floors[model.level]);if(!h)return;
  if(!pick.some(m=>{if(m.userData.i!==model.selected)return false;for(let p=m;p;p=p.parent)if(!p.visible)return false;return true;}))return;
  const W=host.clientWidth,H=host.clientHeight,base=model.level*STOREY;
  measureLayer.setAttribute('viewBox',`0 0 ${W} ${H}`);
  const front=h.h?camera.position.z-h.coord:camera.position.x-h.coord,off=(front>=0?1:-1)*.135;
  const project=(a,y)=>{const v=new THREE.Vector3(h.h?a:h.coord+off,base+y,h.h?h.coord+off:a),view=v.clone().applyMatrix4(camera.matrixWorldInverse);if(view.z>=-camera.near)return null;v.project(camera);return [(v.x+1)*W/2,(1-v.y)*H/2];};
  const el=(name,attrs)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',name);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);measureLayer.append(n);return n;};
  const extension=(a,b)=>{if(a&&b&&Math.hypot(a[0]-b[0],a[1]-b[1])>.5)el('line',{class:'hc-dimension-extension',x1:a[0],y1:a[1],x2:b[0],y2:b[1]});};
  const measure=(a,b,len,side)=>{if(!a||!b||len<.001||Math.hypot(a[0]-b[0],a[1]-b[1])<.5)return;const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;if(mx<4||mx>W-4||my<4||my>H-4)return;
   el('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1]});for(const p of [a,b])el('circle',{cx:p[0],cy:p[1],r:2.4});
   const t=el('text',{x:Math.max(36,Math.min(W-36,mx+(side?12:0))),y:Math.max(12,Math.min(H-5,my-6)),'text-anchor':'middle'});t.textContent=model.formatLength?.(len)||len.toFixed(2)+' m';
  };
  const left=h.along-h.half,right=h.along+h.half,mid=h.sill+h.openingHeight/2;
  // Witness lines extend to the actual wall ends and opening boundaries.
  for(const end of [h.a,h.b])extension(project(end,0),project(end,h.height));
  for(const end of [left,right])extension(project(end,h.sill),project(end,h.sill+h.openingHeight));
  measure(project(h.a,mid),project(left,mid),left-h.a,false);measure(project(right,mid),project(h.b,mid),h.b-right,false);
  if(o.type==='Window'){
   const edge=right,offset=Math.min(.18,Math.max(0,h.b-right)),dim=edge+offset;
   for(const height of [0,h.sill,h.sill+h.openingHeight,h.height])extension(project(edge,height),project(dim,height));
   measure(project(dim,0),project(dim,h.sill),h.sill,true);measure(project(dim,h.sill+h.openingHeight),project(dim,h.height),h.height-h.sill-h.openingHeight,true);
  }
 }

 function orbit(dx,dy){azimuth-=dx*.007;elevation=clamp(elevation+dy*.006,0,Math.PI/2-.0001);updateCamera()}
 function pan(dx,dy){let m=distance*2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))/Math.max(1,host.clientHeight);let right=new THREE.Vector3(Math.cos(azimuth),0,-Math.sin(azimuth)),forward=new THREE.Vector3(Math.sin(azimuth),0,Math.cos(azimuth));target.addScaledVector(right,-dx*m);target.addScaledVector(forward,-dy*m/Math.max(.45,Math.sin(elevation)));updateCamera()}
 function walk(x,z){walkX=clamp(Number(x)||0,-1,1);walkZ=clamp(Number(z)||0,-1,1);schedule();}
 function zoom(factor){distance=clamp(distance*factor,2.5,Math.max(160,Math.hypot(...(model?.bounds.slice(0,2)||[20,30]))*5));updateCamera()}
 new ResizeObserver(resize).observe(host);new MutationObserver(()=>{rebuild();schedule()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});resize();
 // Ensure the canvas is ready before the browser's print snapshot.
 window.addEventListener('beforeprint',()=>{updateCamera(true);updatePlacementGuide(1);updateFineGrids();selectionWire.visible=false;actionMenu.hidden=true;updateLabels();renderer.render(scene,camera)});
 window.addEventListener('afterprint',schedule);
 // Diagnostic marker: only set after this renderer has initialized.
 host.dataset.hcRenderer='smooth-grid-v2';
 return {setModel,point,hit,orbit,pan,zoom,fit,recenter,walk,stopWalk,stopCamera,focusSelected,wallDragPoint,marqueeHits,setDemolitionPreview,objectDragPoint,resizeDragDelta,screenDragDelta,setArrowState,hoverArrow,roomLabelAt,setToolHover,nextFrame,waitForPreview};
}

/* IDEARE WALL EDIT 20261202 */

/* IDEARE JUNCTION HUD 20261202 */
