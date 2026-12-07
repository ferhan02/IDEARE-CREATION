/* IDEARE_ROOF_OVERHANG_CAP_MEASURE_20261204 */
/* IDEARE_FAST_ROOF_MIXED_UNITS_20261204 */
/* IDEARE_PREVIEW_READY_DIMENSIONS_20261204 */
// Concept geometry in metres. Contact is allowed; positive-volume intersections are not.
// The editor uses axis-aligned wall segments and rectangular footprints, like the
// cabinet designer's footprint + vertical-envelope validation.
import {isVehicle,validVehicle,vehicleBounds,vehicleOverlap} from './home-vehicles.js?v=vehicles-1';
import {isGate,gateHeight,gateReference,gateBasis} from './home-gate-styles.js?v=1';
import {slidingTravel,slidingReference} from './home-door-styles.js?v=single-doors-1';
import {isOperableWindow} from './home-window-styles.js?v=1';
import {hingedDoor,foldingDoor,validDoorPose,doorLeaves,doorSweep,actionsFor,actionLayout} from './home-object-actions.js?v=single-doors-1';
const EPS=.006, STOREY=3.2;
export const ROOF_OVERHANG=.30; // from wall centreline, including half wall thickness
export const ROOF_OVERHANG_MIN=.09, ROOF_OVERHANG_MAX=1.2;
export const ROOF_MARGIN_KEYS=['roofWest','roofEast','roofNorth','roofSouth'];
export const ROOF_CAP_STYLES=['rounded','angular','folded'];
export function roofMargins(o){return ROOF_MARGIN_KEYS.map(k=>Number.isFinite(o[k])?Math.max(ROOF_OVERHANG_MIN,Math.min(ROOF_OVERHANG_MAX,o[k])):ROOF_OVERHANG);}
export function validRoofFinish(o){
 return ROOF_MARGIN_KEYS.every(k=>!Object.hasOwn(o,k)||(o.type==='Roof'&&Number.isFinite(o[k])&&o[k]>=ROOF_OVERHANG_MIN&&o[k]<=ROOF_OVERHANG_MAX))&&
 (!Object.hasOwn(o,'roofCap')||(o.type==='Roof'&&ROOF_CAP_STYLES.includes(o.roofCap)))&&
 (!Object.hasOwn(o,'roofCapColor')||(o.type==='Roof'&&typeof o.roofCapColor==='string'&&/^#[0-9a-f]{6}$/i.test(o.roofCapColor)));
}
export function roofOuter(o){const [west,east,north,south]=roofMargins(o);return {x:o.x-west,z:o.y-north,r:o.x+o.w+east,b:o.y+o.h+south};}
export function roofCapColour(o){if(/^#[0-9a-f]{6}$/i.test(o.roofCapColor||''))return o.roofCapColor;const c=/^#[0-9a-f]{6}$/i.test(o.color||'')?o.color:'#826e5b';return '#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*.80).toString(16).padStart(2,'0')).join('');}
const ROOMS=new Set(['Room','Wet kitchen','Ground-floor suite']);
const OPENINGS=new Set(['Door','Window']);
const LINE=new Set(['Wall','Fence']);
const SLABS=new Set([...ROOMS,'Tiles','Patio','Car porch']);
const GROUND=new Set(['Pool','Foundation','Fence','Car porch','Patio','Ground-floor suite','Plant','Vehicle']);
const KNOWN=new Set([...SLABS,...OPENINGS,...LINE,...GROUND,'Roof','Stairs','Column','Plant']);
export const knownType=t=>KNOWN.has(t);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const horizontal=o=>Math.abs(o.w)>=Math.abs(o.h);
const intersects=(a,b,c,d)=>Math.min(b,d)-Math.max(a,c)>EPS;
function wallRange(o){const h=horizontal(o),v=h?o.x:o.y,d=h?o.w:o.h;return {h,coord:h?o.y:o.x,a:Math.min(v,v+d),b:Math.max(v,v+d)};}
export function footprint(o){if(isVehicle(o))return vehicleBounds(o);if(isGate(o)&&gateReference(o).mechanism==='slide'){const g=gateBasis(o),x1=g.x+g.dx*g.len,z1=g.z+g.dz*g.len,x2=g.x-g.dz*.25,z2=g.z+g.dx*.25,x3=x1-g.dz*.25,z3=z1+g.dx*.25;return {x:Math.min(g.x,x1,x2,x3)-.06,r:Math.max(g.x,x1,x2,x3)+.06,z:Math.min(g.z,z1,z2,z3)-.06,b:Math.max(g.z,z1,z2,z3)+.06};}let x=Math.min(o.x,o.x+o.w),r=Math.max(o.x,o.x+o.w),z=Math.min(o.y,o.y+o.h),b=Math.max(o.y,o.y+o.h);if(LINE.has(o.type)){const w=o.type==='Wall'?.09:.06;if(horizontal(o)){z-=w;b+=w;}else{x-=w;r+=w;}if(o.type==='Fence'){if(horizontal(o)){x-=w;r+=w;}else{z-=w;b+=w;}}}else if(o.type==='Roof'){const bnd=roofOuter(o),pad=o.style==='gable'?.06:0;x=bnd.x-pad;r=bnd.r+pad;z=bnd.z-pad;b=bnd.b+pad;}return {x,r,z,b};}
// IDEARE wall editing: canonical opening sill and supporting wall geometry.
export const openingSill=o=>o.type==='Window'?(Number.isFinite(o.sill)?o.sill:.9):0;
export const openingHeight=o=>clamp(Number(o.height)||(o.type==='Door'?2.1:1.2),.4,o.type==='Door'?2.7:1.85);
export function openingHost(o,floor){
 if(!OPENINGS.has(o?.type))return null;
 const h=horizontal(o),along=h?o.x+o.w/2:o.y+o.h/2,half=(h?o.w:o.h)/2;
 const wall=floor.filter(w=>hosts(w,o)).sort((a,b)=>Math.hypot(b.w,b.h)-Math.hypot(a.w,a.h))[0];
 if(!wall)return null;const range=wallRange(wall);
 return {...range,along,half,height:clamp(Number(wall.height)||2.8,.5,2.8),sill:openingSill(o),openingHeight:openingHeight(o)};
}
// One major-grid segment; trim at wall ends rather than leaving tiny fragments.
export function demolitionCell(w,along){
 const {h,coord,a,b}=wallRange(w);const at=Math.max(a,Math.min(b-1e-7,along));
 let lo=Math.max(a,Math.floor((at+1e-8)*2)/2),hi=Math.min(b,Math.floor((at+1e-8)*2)/2+.5);
 if(lo-a<.15)lo=a;if(b-hi<.15)hi=b;
 return {h,coord,a:lo,b:hi};
}
/* IDEARE_SLEDGEHAMMER_SELECTION_20261203 */
const demolitionFloorTypes=new Set(['Tiles','Room','Wet kitchen','Ground-floor suite']);
const cutEps=1e-6;
const floorRect=o=>({x:o.x,z:o.y,r:o.x+o.w,b:o.y+o.h});
function floorOverlap(a,b){const x=Math.max(a.x,b.x),z=Math.max(a.z,b.z),r=Math.min(a.r,b.r),end=Math.min(a.b,b.b);return r-x>cutEps&&end-z>cutEps?{x,z,r,b:end}:null;}
// Follow a continuous wall run, stopping at corners, gaps and perpendicular junctions.
function demolitionWallSide(floor,o,along){
 const w=wallRange(o),same=floor.filter(p=>p.type==='Wall').map(wallRange).filter(p=>p.h===w.h&&Math.abs(p.coord-w.coord)<EPS);
 let a=w.a,b=w.b,changed=true;while(changed){changed=false;for(const p of same)if(p.a<=b+cutEps&&p.b>=a-cutEps){const A=Math.min(a,p.a),B=Math.max(b,p.b);if(A<a||B>b){a=A;b=B;changed=true;}}}
 const ends=[a,b];for(const p of floor){if(p.type!=='Wall')continue;const q=wallRange(p);if(q.h===w.h||q.a>w.coord+EPS||q.b<w.coord-EPS||q.coord<=a+cutEps||q.coord>=b-cutEps)continue;ends.push(q.coord);}
 ends.sort((a,b)=>a-b);const at=Math.max(a+cutEps,Math.min(b-cutEps,along));let index=ends.findIndex((v,i)=>i>0&&at<=v+cutEps);if(index<1)index=ends.length-1;
 return {h:w.h,coord:w.coord,a:ends[index-1],b:ends[index]};
}
// A room is a single connected interior face of the full-height wall graph.
// Coordinate compression keeps partial metres and L-shaped rooms exact.
function demolitionRoomRegion(floor,point){
 const edges=floor.filter(o=>o.type==='Wall'&&(Number(o.height)||2.8)>=2.8-EPS).map(wallRange).filter(w=>w.b-w.a>EPS);
 if(edges.length<4)return null;
 const q=n=>Math.round(n*1e6)/1e6;const unique=a=>[...new Set(a.map(q))].sort((a,b)=>a-b);
 let xs=[],zs=[];for(const w of edges){if(w.h){xs.push(w.a,w.b);zs.push(w.coord);}else{xs.push(w.coord);zs.push(w.a,w.b);}}
 xs=unique([...xs,Math.min(...xs)-1,Math.max(...xs)+1]);zs=unique([...zs,Math.min(...zs)-1,Math.max(...zs)+1]);
 const nx=xs.length-1,nz=zs.length-1,n=nx*nz;if(n>400000)return null;
 const sx=xs.findIndex((v,i)=>i<nx&&point.x>=v&&point.x<xs[i+1]),sz=zs.findIndex((v,i)=>i<nz&&point.y>=v&&point.y<zs[i+1]);if(sx<0||sz<0)return null;
 const xi=new Map(xs.map((v,i)=>[v,i])),zi=new Map(zs.map((v,i)=>[v,i]));const vert=new Uint8Array((nx+1)*nz),hor=new Uint8Array(nx*(nz+1));
 for(const w of edges){if(w.h){const j=zi.get(q(w.coord));hor.fill(1,j*nx+xi.get(q(w.a)),j*nx+xi.get(q(w.b)));}else{const i=xi.get(q(w.coord));for(let j=zi.get(q(w.a));j<zi.get(q(w.b));j++)vert[j*(nx+1)+i]=1;}}
 const seen=new Uint8Array(n),queue=new Int32Array(n);let head=0,tail=0;const add=i=>{if(!seen[i]){seen[i]=1;queue[tail++]=i;}};add(sz*nx+sx);
 while(head<tail){const i=queue[head++],x=i%nx,z=Math.floor(i/nx);if(x===0||z===0||x===nx-1||z===nz-1)return null;if(!vert[z*(nx+1)+x])add(i-1);if(!vert[z*(nx+1)+x+1])add(i+1);if(!hor[z*nx+x])add(i-nx);if(!hor[(z+1)*nx+x])add(i+nx);}
 const out=[];let prev=new Map();for(let z=0;z<nz;z++){let cur=new Map();for(let x=0;x<nx;){if(!seen[z*nx+x]){x++;continue;}const a=x;while(x<nx&&seen[z*nx+x])x++;const key=a+':'+x,r=prev.get(key)||{x:xs[a],z:zs[z],r:xs[x],b:zs[z+1]};if(!prev.has(key))out.push(r);r.b=zs[z+1];cur.set(key,r);}prev=cur;}
 return out;
}
export function demolitionTargets(floor,hit,whole=false){
 const o=floor[hit.i];if(!o)return [];
 if(o.type==='Wall'){const w=wallRange(o),at=w.h?hit.point?.x:hit.point?.y;if(!Number.isFinite(at))return [];return [{i:hit.i,cut:whole?demolitionWallSide(floor,o,at):demolitionCell(o,at)}];}
 if(whole&&demolitionFloorTypes.has(o.type)){
  const point=hit.point||{x:o.x+o.w/2,y:o.y+o.h/2},region=demolitionRoomRegion(floor,point)||[floorRect(o)],out=[];
  floor.forEach((p,i)=>{if(!demolitionFloorTypes.has(p.type))return;for(const r of region){const cut=floorOverlap(floorRect(p),r);if(cut)out.push({i,floorCut:cut});}});return out;
 }
 return [{i:hit.i}];
}
function subtractFloorRect(a,cut){const c=floorOverlap(a,cut);if(!c)return [a];return [{x:a.x,z:a.z,r:a.r,b:c.z},{x:a.x,z:c.b,r:a.r,b:a.b},{x:a.x,z:c.z,r:c.x,b:c.b},{x:c.r,z:c.z,r:a.r,b:c.b}].filter(p=>p.r-p.x>cutEps&&p.b-p.z>cutEps);}
export function demolishSelection(floor,items){
 const removed=new Set(items.filter(t=>!t.cut&&!t.floorCut).map(t=>t.i));const cuts=items.filter(t=>t.cut).map(t=>t.cut);
 const result=[];let wallPieces=0,objects=0,invalid=false;
 floor.forEach((o,i)=>{
  if(removed.has(i)){objects++;return;}
     if(o.type!=='Wall'){
    const cuts=items.filter(t=>t.i===i&&t.floorCut).map(t=>t.floorCut);
    if(!cuts.length||!demolitionFloorTypes.has(o.type)){result.push(o);return;}
    let pieces=[floorRect(o)];for(const c of cuts)pieces=pieces.flatMap(p=>subtractFloorRect(p,c));
    if(pieces.some(p=>p.r-p.x<.15-cutEps||p.b-p.z<.15-cutEps)){invalid=true;result.push(o);return;}
    objects++;for(const p of pieces)result.push({...o,x:p.x,y:p.z,w:p.r-p.x,h:p.b-p.z});return;
   }
  const w=wallRange(o),relevant=cuts.filter(c=>c.h===w.h&&Math.abs(c.coord-w.coord)<.006&&c.b>w.a+1e-7&&c.a<w.b-1e-7).sort((a,b)=>a.a-b.a);
  if(!relevant.length){result.push(o);return;}
  wallPieces++;let cursor=w.a;
  const emit=(a,b)=>{if(b-a>=.15-1e-7)result.push({...o,x:w.h?a:w.coord,y:w.h?w.coord:a,w:w.h?b-a:0,h:w.h?0:b-a});};
  for(const cut of relevant){emit(cursor,Math.min(w.b,cut.a));cursor=Math.max(cursor,cut.b);if(cursor>=w.b)break;}
  emit(cursor,w.b);
 });
 const kept=result.filter(o=>!OPENINGS.has(o.type)||openingSupported(o,result)||!openingSupported(o,floor));
 return {floor:kept,wallPieces,objects,dependent:result.length-kept.length,invalid};
}

function height(o,l){let y=l*STOREY;switch(o.type){case 'Vehicle':return [y,y+o.height+.075];case 'Column':case 'Plant':return [y,y+clamp(Number(o.height)||(o.type==='Column'?2.8:1),.15,3.2)];case 'Wall':return [y,y+clamp(Number(o.height)||2.8,.5,2.8)];case 'Fence':return [y,y+(isGate(o)?gateHeight(o):1.1)];case 'Stairs':return [y,y+STOREY];case 'Roof':return [y+2.8,y+2.84+(o.style==='gable'?clamp(Number(o.roofRise)||Math.min(o.w,o.h)*.3,.55,2.6)+.22:.27)];case 'Foundation':return [y-.02,y+clamp(Number(o.height)||.18,.1,.6)-.02];case 'Pool':return [y-1.5,y+.035];case 'Door':return [y,y+clamp(Number(o.height)||2.1,.4,2.7)];case 'Window':return [y+openingSill(o),y+openingSill(o)+openingHeight(o)];case 'Tiles':return [y+.04,y+.075];default:return [y-.135,y+.035];}}
function hosts(w,o){if(w.type!=='Wall'||!OPENINGS.has(o.type))return false;const a=wallRange(w),h=horizontal(o),mid=h?o.x+o.w/2:o.y+o.h/2,c=h?o.y+o.h/2:o.x+o.w/2,half=(h?o.w:o.h)/2,top=openingSill(o)+openingHeight(o);return a.h===h&&Math.abs(a.coord-c)<.025&&mid-half>=a.a-EPS&&mid+half<=a.b+EPS&&top<=clamp(Number(w.height)||2.8,.5,2.8)+EPS;}
export function openingSupported(o,floor){return !OPENINGS.has(o.type)||floor.some(w=>hosts(w,o));}
export function geometryValid(o,l,bounds){if(!o||!knownType(o.type)||!['x','y','w','h'].every(k=>Number.isFinite(o[k])))return false;if(isVehicle(o)&&!validVehicle(o))return false;if(!validDoorPose(o)||!validRoofFinish(o))return false;if(o.roofRise!=null&&(o.type!=='Roof'||o.style!=='gable'||!Number.isFinite(o.roofRise)||o.roofRise<.55||o.roofRise>2.6))return false;if(o.type==='Window'&&(!Number.isFinite(openingSill(o))||openingSill(o)<0||openingSill(o)+openingHeight(o)>2.8+EPS||(o.sill!=null&&!Number.isFinite(o.sill))))return false;if(l>0&&GROUND.has(o.type))return false;const [w,d,s,e]=bounds;if(![w,d,s,e].every(Number.isFinite)||s<0||e<0||w<2*s||d<2*e)return false;for(const leaf of doorSweep(o)){const b=vehicleBounds(leaf);if(b.x<s-EPS||b.z<e-EPS||b.r>w-s+EPS||b.b>d-e+EPS)return false;}const slide=slidingTravel(o);if(slide&&(o.doorOpen===true||slidingReference(o)?.mechanism.startsWith('barn'))&&(slide.x<s-EPS||slide.z<e-EPS||slide.r>w-s+EPS||slide.b>d-e+EPS))return false;const {x,z,r,b}=footprint(o);if(x<s-EPS||z<e-EPS||r>w-s+EPS||b>d-e+EPS)return false;if(LINE.has(o.type))return Math.hypot(o.w,o.h)>=.15&&Math.min(Math.abs(o.w),Math.abs(o.h))<EPS;const min=['Pool','Stairs'].includes(o.type)?.5:.15;return o.w>=min&&o.h>=min;}
// Open doors reserve the sampled swept area. Supporting slabs and their own host are not obstacles.
function swingConflict(door,ld,other,lo){if(ld!==lo||door.doorOpen!==true||(!hingedDoor(door)&&!foldingDoor(door)&&!isGate(door)&&!isOperableWindow(door))||SLABS.has(other.type)||hosts(other,door))return false;const dh=height(door,ld),oh=height(other,lo);if(!intersects(...dh,...oh)&&other.type!=='Pool')return false;const B=footprint(other);for(const leaf of doorSweep(door)){const A=vehicleBounds(leaf);if(intersects(A.x,A.r,B.x,B.r)&&intersects(A.z,A.b,B.z,B.b)&&vehicleOverlap(leaf,A,other,B,EPS))return true;}if(other.doorOpen===true&&(hingedDoor(other)||foldingDoor(other)||isGate(other)||isOperableWindow(other))){const Q=doorSweep(other);for(const p of doorSweep(door)){const A=vehicleBounds(p);for(const q of Q){const B=vehicleBounds(q);if(intersects(A.x,A.r,B.x,B.r)&&intersects(A.z,A.b,B.z,B.b)&&vehicleOverlap(p,A,q,B,EPS))return true;}}}return false;}
function slidingConflict(door,ld,other,lo){
 if(ld!==lo||door.doorOpen!==true||SLABS.has(other.type)||hosts(other,door))return false;
 const A=slidingTravel(door);if(!A||!intersects(...height(door,ld),...height(other,lo)))return false;
 // Pocket panels run inside a collinear wall; neighbouring openings still block them.
 if(other.type==='Wall'&&slidingReference(door)?.mechanism.startsWith('pocket')){const w=wallRange(other),h=horizontal(door),c=h?door.y+door.h/2:door.x+door.w/2;if(w.h===h&&Math.abs(w.coord-c)<.025)return false;}
 const B=footprint(other);return intersects(A.x,A.r,B.x,B.r)&&intersects(A.z,A.b,B.z,B.b);
}
export function pairConflict(a,la,b,lb){if(swingConflict(a,la,b,lb)||swingConflict(b,lb,a,la)||slidingConflict(a,la,b,lb)||slidingConflict(b,lb,a,la))return true;const A=footprint(a),B=footprint(b);if(!intersects(A.x,A.r,B.x,B.r)||!intersects(A.z,A.b,B.z,B.b))return false;const same=la===lb,ta=a.type,tb=b.type;
 if(same&&ta==='Fence'&&tb==='Fence'&&(isGate(a)||isGate(b))){const p=wallRange(a),q=wallRange(b);if(p.h===q.h&&Math.abs(p.coord-q.coord)<EPS&&!intersects(p.a,p.b,q.a,q.b))return false;}
 if((isVehicle(a)||isVehicle(b))&&!vehicleOverlap(a,A,b,B,EPS))return false;
 // Reserve the stair opening on the next floor, including any tiles or room slab.
 if((ta==='Stairs'&&lb===la+1&&(SLABS.has(tb)||tb==='Wall'))||(tb==='Stairs'&&la===lb+1&&(SLABS.has(ta)||ta==='Wall')))return true;
 if(same&&OPENINGS.has(ta)&&OPENINGS.has(tb))return true;
 const ha=height(a,la),hb=height(b,lb);if(!intersects(...ha,...hb))return false;
 if(!same)return true;
 if(ta==='Pool'||tb==='Pool')return true;
 if((isVehicle(a)&&SLABS.has(tb))||(isVehicle(b)&&SLABS.has(ta)))return false;
 if(ta==='Wall'&&tb==='Wall'){const u=wallRange(a),v=wallRange(b);if(u.h!==v.h)return false; // structural T/cross junctions
  // Shared room boundaries are merged by the wall renderer. Explicit duplicates are blocked.
  return !(Math.abs(u.coord-v.coord)<EPS&&(a.owner||b.owner)&&intersects(u.a,u.b,v.a,v.b));}
 if(OPENINGS.has(ta)&&tb==='Wall')return !hosts(b,a);
 if(OPENINGS.has(tb)&&ta==='Wall')return !hosts(a,b);
 if(OPENINGS.has(ta)&&OPENINGS.has(tb))return true;
 if(SLABS.has(ta)&&SLABS.has(tb)){if(ta==='Tiles'||tb==='Tiles')return ta===tb;return true;}
 // Floors are horizontal supports/finishes, not solid room-sized volumes.
 // Walls and stair feet can meet their floor, but elevated platforms cannot intersect stairs.
 if(SLABS.has(ta)||SLABS.has(tb)){const other=SLABS.has(ta)?tb:ta;return !['Wall','Door','Window','Stairs','Foundation','Column','Plant'].includes(other);}
 if(ta==='Foundation'||tb==='Foundation'){const other=ta==='Foundation'?tb:ta;return !['Wall','Door','Window'].includes(other);}
 return true;
}
export function checkCandidate(o,l,floors,bounds,ignore=null){if(!geometryValid(o,l,bounds))return false;if(!openingSupported(o,floors[l]||[]))return false;for(let i=0;i<floors.length;i++)for(const q of floors[i])if(q!==ignore&&q!==o&&pairConflict(o,l,q,i))return false;return true;}
// Check only changed pairs so old saved designs with pre-existing overlaps can
// still be edited. Any changed relative geometry must be collision-free.
export function checkTransition(before,after,bounds){const all=[];for(let l=0;l<after.length;l++){const f=after[l];for(let i=0;i<f.length;i++){const o=f[i],old=before[l]?.[i],changed=JSON.stringify(o)!==JSON.stringify(old);if(changed&&!geometryValid(o,l,bounds))return false;if(OPENINGS.has(o.type)&&!openingSupported(o,f)&&(changed||openingSupported(old||o,before[l]||[])))return false;all.push({o,old,l,changed});}}
 for(const a of all)if(a.changed)for(const b of all){if(a===b)continue; // moved pairs only
 if(a.old&&b.old&&a.o.w===a.old.w&&a.o.h===a.old.h&&b.o.w===b.old.w&&b.o.h===b.old.h&&a.o.height===a.old.height&&b.o.height===b.old.height&&a.o.sill===a.old.sill&&b.o.sill===b.old.sill&&a.o.style===a.old.style&&b.o.style===b.old.style&&a.o.angle===a.old.angle&&b.o.angle===b.old.angle&&a.o.doorOpen===a.old.doorOpen&&b.o.doorOpen===b.old.doorOpen&&a.o.hingeRight===a.old.hingeRight&&b.o.hingeRight===b.old.hingeRight&&a.o.swingReverse===a.old.swingReverse&&b.o.swingReverse===b.old.swingReverse&&Math.abs((a.o.x-a.old.x)-(b.o.x-b.old.x))<EPS&&Math.abs((a.o.y-a.old.y)-(b.o.y-b.old.y))<EPS)continue;
 if(pairConflict(a.o,a.l,b.o,b.l))return false;}
 return true;}

/* IDEARE WALL EDIT 20261202 */
