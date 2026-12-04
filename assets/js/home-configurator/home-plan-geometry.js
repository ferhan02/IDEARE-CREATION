/* IDEARE_ROOF_OVERHANG_CAP_MEASURE_20261204 */
/* IDEARE Phase 4: grid snapping, room footprints, linked roofs and lot transformations. Extracted from the audited implementation. */
import {isVehicle,normalizeAngle} from './home-vehicles.js?v=vehicles-1';
const copy=o=>JSON.parse(JSON.stringify(o));
const snap=n=>{const major=Math.round(n*2)/2;return Math.abs(n-major)<=.075?major:Math.round(n*10)/10};
const rect=(type,x,y,w,h,color)=>({type,x,y,w,h,color:color||'#d9c7ac'});
// IDEARE_WALL_MAGNET_QUARTER_TURN_20261203
// All snapping operates on wall centre lines in metres. Never change committed walls.
const WALL_MAGNET=.24, WALL_JOIN_EPS=.003;
const wallSpans=f=>f.filter(o=>o.type==='Wall').map(o=>{const horizontal=Math.abs(o.w)>=Math.abs(o.h),start=horizontal?o.x:o.y,end=start+(horizontal?o.w:o.h);return {horizontal,coord:horizontal?o.y:o.x,a:Math.min(start,end),b:Math.max(start,end)};}).filter(w=>w.b-w.a>=.015);
export function snapWallStart(p,f){
 const grid={x:snap(p.x),y:snap(p.y)},spans=wallSpans(f);let best=null,dist=WALL_MAGNET+1e-9;
 // Prefer a genuine endpoint or junction over a nearby point on a wall face.
 for(const w of spans)for(const at of [w.a,w.b]){const q=w.horizontal?{x:at,y:w.coord}:{x:w.coord,y:at},d=Math.hypot(p.x-q.x,p.y-q.y);if(d<dist){best=q;dist=d;}}
 if(best)return best;
 for(const w of spans){const along=w.horizontal?p.x:p.y,across=w.horizontal?p.y:p.x;if(along<w.a-WALL_JOIN_EPS||along>w.b+WALL_JOIN_EPS)continue;const d=Math.abs(across-w.coord);if(d<dist){const v=Math.max(w.a,Math.min(w.b,snap(along)));best=w.horizontal?{x:v,y:w.coord}:{x:w.coord,y:v};dist=d;}}
 return best||grid;
}
export function snapWallEnd(a,p,f){
 const dx=p.x-a.x,dy=p.y-a.y;if(Math.hypot(dx,dy)<.035)return {...a};
 const horizontal=Math.abs(dx)>=Math.abs(dy),along=horizontal?p.x:p.y,coord=horizontal?a.y:a.x,start=horizontal?a.x:a.y;
 let end=snap(along),distance=WALL_MAGNET+1e-9;
 const consider=v=>{const d=Math.abs(v-along);if(d<distance&&Math.abs(v-start)>=.15){end=v;distance=d;}};
 for(const w of wallSpans(f)){
  if(w.horizontal===horizontal){if(Math.abs(w.coord-coord)<=WALL_JOIN_EPS){consider(w.a);consider(w.b);}}
  else if(coord>=w.a-WALL_JOIN_EPS&&coord<=w.b+WALL_JOIN_EPS)consider(w.coord);
 }
 return horizontal?{x:end,y:a.y}:{x:a.x,y:end};
}
// Direction metadata follows the rotated footprint; old plans infer it from aspect ratio.
export function quarterTurnPose(o){
 if(o.type==='Stairs'){const along=o.stairAxis?o.stairAxis==='z':o.h>=o.w;return {stairAxis:along?'x':'z',stairReverse:along?o.stairReverse!==true:o.stairReverse===true};}
 if(o.type==='Tiles')return {floorTurn:((Number.isInteger(o.floorTurn)?o.floorTurn:0)+1)%4};
 return {};
}
export function rotatePlacedQuarter(o){
 if(isVehicle(o))return {...o,angle:normalizeAngle(o.angle+90)};
 const cx=o.x+o.w/2,cy=o.y+o.h/2,turned={...o,x:cx-o.h/2,y:cy-o.w/2,w:o.h,h:o.w,...quarterTurnPose(o)};
 if(o.type==='Door'&&(!o.style||['single','double'].includes(o.style))){if(o.w>=o.h)turned.swingReverse=o.swingReverse!==true;else if(o.style!=='double')turned.hingeRight=o.hingeRight!==true;}
 return turned;
}
export function validQuarterTurnPose(o){return (!Object.hasOwn(o,'stairAxis')||(o.type==='Stairs'&&['x','z'].includes(o.stairAxis)))&&(!Object.hasOwn(o,'stairReverse')||(o.type==='Stairs'&&typeof o.stairReverse==='boolean'))&&(!Object.hasOwn(o,'floorTurn')||(o.type==='Tiles'&&Number.isInteger(o.floorTurn)&&o.floorTurn>=0&&o.floorTurn<=3));}
const roomType=t=>['Room','Ground-floor suite','Wet kitchen'].includes(t);
// Roof links are geometric, not a global scale: move only the matching side and its connected endpoints.
function resizeRoofWalls(before,old,o,handle){let axis=handle==='w'||handle==='e'?'x':'y',low=handle==='w'||handle==='n',edge=old[axis]+(low?0:old[axis==='x'?'w':'h']),next=o[axis]+(low?0:o[axis==='x'?'w':'h']),delta=next-edge,other=axis==='x'?'y':'x',size=axis==='x'?'w':'h',otherSize=axis==='x'?'h':'w',eps=.06,close=v=>Math.abs(v-edge)<eps,inside=v=>v>=old[other]-eps&&v<=old[other]+old[otherSize]+eps;
 let out=copy(before),linked=new Set(),matched=false;before.forEach((q,j)=>{if(q.type!=='Wall')return;if(close(q[axis])&&close(q[axis]+q[size])&&inside(q[other])&&inside(q[other]+q[otherSize])){out[j][axis]+=delta;matched=true;if(q.owner)linked.add(q.owner)}});
 if(!matched)return out;before.forEach((q,j)=>{if(q.type==='Wall'&&Math.abs(q[size])>.01){let start=close(q[axis])&&inside(q[other]),end=close(q[axis]+q[size])&&inside(q[other]+q[otherSize]);if(start){out[j][axis]+=delta;out[j][size]-=delta}if(end)out[j][size]+=delta;}else if(roomType(q.type)&&linked.has(q.roomId)&&inside(q[other])&&inside(q[other]+q[otherSize])){if(close(q[axis])){out[j][axis]+=delta;out[j][size]-=delta}else if(close(q[axis]+q[size]))out[j][size]+=delta;}else if(['Door','Window'].includes(q.type)&&Math.abs(q[axis]+q[size]/2-edge)<.11&&inside(q[other]+q[otherSize]/2)){out[j][axis]+=delta;}});return out;}
const outdoorTypes=new Set(['Pool','Fence','Plant']);
const included=(o,mode)=>mode==='lot'||!outdoorTypes.has(o.type);
function transformLot(source,mode,dx,dy,rotate,bounds,checkTransition){let all=source.flat().filter(o=>included(o,mode));if(!all.length)return null;let xs=all.flatMap(o=>[o.x,o.x+o.w]),ys=all.flatMap(o=>[o.y,o.y+o.h]),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;let next=source.map(f=>f.map(o=>{if(!included(o,mode))return {...o};if(!rotate)return {...o,x:o.x+dx,y:o.y+dy};if(isVehicle(o)){const ox=o.x+o.w/2,oy=o.y+o.h/2;return {...o,x:cx-(oy-cy)-o.w/2,y:cy+(ox-cx)-o.h/2,angle:normalizeAngle(o.angle+90)};}let x=cx-(o.y-cy),y=cy+(o.x-cx),w=-o.h,h=o.w;if(['Wall','Fence'].includes(o.type))return {...o,x,y,w,h};const turned={...o,x:Math.min(x,x+w),y:Math.min(y,y+h),w:Math.abs(w),h:Math.abs(h),...quarterTurnPose(o)};if(o.type==='Roof'){for(const [to,from] of [['roofWest','roofSouth'],['roofEast','roofNorth'],['roofNorth','roofWest'],['roofSouth','roofEast']]){if(Object.hasOwn(o,from))turned[to]=o[from];else delete turned[to];}}if(o.type==='Door'&&(!o.style||['single','double'].includes(o.style))){if(Math.abs(o.w)>=Math.abs(o.h))turned.swingReverse=o.swingReverse!==true;else if(o.style!=='double')turned.hingeRight=o.hingeRight!==true;}return turned;}));return checkTransition(source,next,bounds())?next:null;}

export { copy, snap, rect, roomType, resizeRoofWalls, included, transformLot };
