/* IDEARE_OBJECT_DRAG_ARROWS_20261204 */
// Shared geometry and context policy. Angles in radians, dimensions in metres.
import {isGate,gateSweep} from './home-gate-styles.js?v=1';
import {doorLayout,foldingLeaves} from './home-door-styles.js?v=single-doors-1';
import {isOperableWindow,windowSweep} from './home-window-styles.js?v=1';
export const hingedDoor=o=>o?.type==='Door'&&(!o.style||['single','double'].includes(o.style));
// IDEARE_VIEWPORT_SLIDING_20261203
export const slidingDoor=o=>o?.type==='Door'&&o.style==='sliding';
export const foldingDoor=o=>o?.type==='Door'&&o.style==='folding';
export const operableDoor=o=>hingedDoor(o)||slidingDoor(o)||foldingDoor(o)||isGate(o)||isOperableWindow(o);
export function validDoorPose(o){return ['doorOpen','hingeRight','swingReverse'].every(k=>!Object.hasOwn(o,k)||((k==='doorOpen'?operableDoor(o):hingedDoor(o))&&typeof o[k]==='boolean'));}
// IDEARE_WALL_MAGNET_QUARTER_TURN_20261203
export const rotatablePlaced=o=>isGate(o)||['Door','Window','Stairs','Tiles','Column','Vehicle','Plant'].includes(o?.type);
export const resizablePlaced=o=>['Roof','Tiles','Pool','Column','Stairs','Fence','Plant','Door','Window'].includes(o?.type);
export function actionsFor(o){if(!o)return [];const a=[];const fixed=['Room','Wet kitchen','Ground-floor suite','Wall','Tiles','Foundation','Patio','Car porch','Roof'].includes(o.type);if(operableDoor(o))a.push('door');if(hingedDoor(o)){a.push('swing');if(o.style!=='double')a.push('hinge');}if(rotatablePlaced(o))a.push('rotate');if(resizablePlaced(o))a.push('resize');if(o.type==='Window')a.push('elevation');if(!fixed&&o.type!=='Vehicle')a.push('dimensions');a.push('delete');if(o.type!=='Vehicle')a.push('colour');if(!fixed)a.push('duplicate');a.push('focus');return a;}
// A leaf is described from its hinge, with a direction vector in plan X/Z.
export function doorLeaves(o,fraction=o.doorOpen===true?1:0){
 const q=doorLayout(o),horizontal=Math.abs(o.w)>=Math.abs(o.h),len=horizontal?o.w:o.h,clear=Math.max(0,len-.14),left=clear*q.left,right=clear*q.right;
 if(left||right)o=horizontal?{...o,x:o.x+left,w:o.w-left-right}:{...o,y:o.y+left,h:o.h-left-right};
 return baseDoorLeaves(o,fraction);
}
function baseDoorLeaves(o,fraction){if(!hingedDoor(o))return [];const horizontal=Math.abs(o.w)>=Math.abs(o.h),a=horizontal?o.x:o.y,len=horizontal?o.w:o.h,coord=horizontal?o.y+o.h/2:o.x+o.w/2,side=o.swingReverse===true?-1:1,split=o.style==='double',width=(len-.14)/(split?2:1),theta=Math.PI/2*fraction;if(width<.04)return [];const hinges=split?[false,true]:[o.hingeRight===true];return hinges.map(right=>{const along=a+(right?len-.07:.07),across=coord+side*.07,da=(right?-1:1)*Math.cos(theta),dc=side*Math.sin(theta);return {x:horizontal?along:across,z:horizontal?across:along,dx:horizontal?da:dc,dz:horizontal?dc:da,width,thickness:.06};});}
export function leafRect(leaf,pad=0){const w=Math.max(.04,leaf.width),h=Math.max(.10,leaf.thickness)+2*pad,cx=leaf.x+leaf.dx*leaf.width/2,cz=leaf.z+leaf.dz*leaf.width/2;return {type:'Vehicle',x:cx-w/2,y:cz-h/2,w,h,angle:Math.atan2(leaf.dz,leaf.dx)*180/Math.PI};}
// Conservative sampled swept footprint, including a small thickness allowance.
export function doorSweep(o){
 if(isOperableWindow(o))return windowSweep(o);
 if(isGate(o))return gateSweep(o);
 if(o?.doorOpen!==true||(!hingedDoor(o)&&!foldingDoor(o)))return [];
 const shapes=[];
 if(foldingDoor(o)){
  const horizontal=Math.abs(o.w)>=Math.abs(o.h),len=horizontal?o.w:o.h,a=horizontal?o.x:o.y,coord=horizontal?o.y+o.h/2:o.x+o.w/2;
  for(let j=0;j<=18;j++)for(const p of foldingLeaves(o,len,j/18)){
   const along=a+p.u,across=coord+p.z;
   const dx=horizontal?p.du:p.dz,dz=horizontal?p.dz:p.du;
   const cx=(horizontal?along:across)+dx*p.width/2,cz=(horizontal?across:along)+dz*p.width/2;
   // Conservative padding includes hinge and handle hardware, plus sampled motion.
   const w=p.width+.012,h=Math.max(.10,p.thickness+.04)+p.width*.04;
   shapes.push({type:'Vehicle',x:cx-w/2,y:cz-h/2,w,h,angle:Math.atan2(dz,dx)*180/Math.PI});
  }
  return shapes;
 }
 for(let i=0;i<=18;i++)for(const leaf of doorLeaves(o,i/18))shapes.push(leafRect(leaf,leaf.width*.022));return shapes;
}
// Menu stays within the preview, with a compact two-row fallback for short viewports.
export function actionLayout(n,W,H,safe,cx,cy){if(!n)return null;const margin=8,available=Math.max(0,H-safe-margin),width=Math.max(0,W-margin*2),button=width<330?38:42,gap=7;let radius=Math.max(35,(button+gap)/(2*Math.sin(Math.PI/Math.max(3,n)))),size=2*radius+button+4;let positions=[],w=size,h=size;if(size>width||size>available){const cols=Math.max(1,Math.min(n,Math.floor((width+gap)/(button+gap))));w=cols*(button+gap)-gap;h=Math.ceil(n/cols)*(button+gap)-gap;if(h>available||w>width)return null;positions=Array.from({length:n},(_,i)=>({x:(i%cols)*(button+gap),y:Math.floor(i/cols)*(button+gap)}));}else{positions=Array.from({length:n},(_,i)=>{const a=2*Math.PI*i/n-Math.PI/2;return {x:size/2+radius*Math.cos(a)-button/2,y:size/2+radius*Math.sin(a)-button/2};});}const clamp=(v,lo,hi)=>Math.min(Math.max(v,lo),hi);return {w,h,button,positions,x:clamp(cx-w/2,margin,W-w-margin),y:clamp(cy-h/2,safe,H-h-margin)};}
