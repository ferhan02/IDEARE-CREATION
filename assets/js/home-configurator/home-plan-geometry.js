/* IDEARE Phase 4: grid snapping, room footprints, linked roofs and lot transformations. Extracted from the audited implementation. */
import {isVehicle,normalizeAngle} from './home-vehicles.js?v=vehicles-1';
const copy=o=>JSON.parse(JSON.stringify(o));
const snap=n=>{const major=Math.round(n*2)/2;return Math.abs(n-major)<=.075?major:Math.round(n*10)/10};
const rect=(type,x,y,w,h,color)=>({type,x,y,w,h,color:color||'#d9c7ac'});
const roomType=t=>['Room','Ground-floor suite','Wet kitchen'].includes(t);
// Roof links are geometric, not a global scale: move only the matching side and its connected endpoints.
function resizeRoofWalls(before,old,o,handle){let axis=handle==='w'||handle==='e'?'x':'y',low=handle==='w'||handle==='n',edge=old[axis]+(low?0:old[axis==='x'?'w':'h']),next=o[axis]+(low?0:o[axis==='x'?'w':'h']),delta=next-edge,other=axis==='x'?'y':'x',size=axis==='x'?'w':'h',otherSize=axis==='x'?'h':'w',eps=.06,close=v=>Math.abs(v-edge)<eps,inside=v=>v>=old[other]-eps&&v<=old[other]+old[otherSize]+eps;
 let out=copy(before),linked=new Set(),matched=false;before.forEach((q,j)=>{if(q.type!=='Wall')return;if(close(q[axis])&&close(q[axis]+q[size])&&inside(q[other])&&inside(q[other]+q[otherSize])){out[j][axis]+=delta;matched=true;if(q.owner)linked.add(q.owner)}});
 if(!matched)return out;before.forEach((q,j)=>{if(q.type==='Wall'&&Math.abs(q[size])>.01){let start=close(q[axis])&&inside(q[other]),end=close(q[axis]+q[size])&&inside(q[other]+q[otherSize]);if(start){out[j][axis]+=delta;out[j][size]-=delta}if(end)out[j][size]+=delta;}else if(roomType(q.type)&&linked.has(q.roomId)&&inside(q[other])&&inside(q[other]+q[otherSize])){if(close(q[axis])){out[j][axis]+=delta;out[j][size]-=delta}else if(close(q[axis]+q[size]))out[j][size]+=delta;}else if(['Door','Window'].includes(q.type)&&Math.abs(q[axis]+q[size]/2-edge)<.11&&inside(q[other]+q[otherSize]/2)){out[j][axis]+=delta;}});return out;}
const outdoorTypes=new Set(['Pool','Fence','Plant']);
const included=(o,mode)=>mode==='lot'||!outdoorTypes.has(o.type);
function transformLot(source,mode,dx,dy,rotate,bounds,checkTransition){let all=source.flat().filter(o=>included(o,mode));if(!all.length)return null;let xs=all.flatMap(o=>[o.x,o.x+o.w]),ys=all.flatMap(o=>[o.y,o.y+o.h]),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;let next=source.map(f=>f.map(o=>{if(!included(o,mode))return {...o};if(!rotate)return {...o,x:o.x+dx,y:o.y+dy};if(isVehicle(o)){const ox=o.x+o.w/2,oy=o.y+o.h/2;return {...o,x:cx-(oy-cy)-o.w/2,y:cy+(ox-cx)-o.h/2,angle:normalizeAngle(o.angle+90)};}let x=cx-(o.y-cy),y=cy+(o.x-cx),w=-o.h,h=o.w;if(['Wall','Fence'].includes(o.type))return {...o,x,y,w,h};return {...o,x:Math.min(x,x+w),y:Math.min(y,y+h),w:Math.abs(w),h:Math.abs(h)};}));return checkTransition(source,next,bounds())?next:null;}

export { copy, snap, rect, roomType, resizeRoofWalls, included, transformLot };
