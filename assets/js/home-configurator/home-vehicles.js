// Fixed reference vehicle envelopes, in metres. Model filenames are allowlisted.
export const VEHICLES=Object.freeze({
 'audi-rs6':Object.freeze({name:'2020 Audi RS6 Avant',file:'2020_audi_rs6_avant.glb',w:1.95,h:5.00,height:1.46,color:'#8e9299'}),
 'nissan-gtr':Object.freeze({name:'Nissan GT-R R35 Aimgain Type 2',file:'nissan_aimgain_gt_r35_type2.glb',w:1.90,h:4.71,height:1.37,color:'#787d85'})
});
export const isVehicle=o=>o?.type==='Vehicle';
export function vehicleSpec(o){return typeof o?.vehicleId==='string'&&Object.hasOwn(VEHICLES,o.vehicleId)?VEHICLES[o.vehicleId]:null;}
export const normalizeAngle=a=>((a%360)+360)%360;
// Exact alignment within 3 degrees, smoothly fading attraction by 12 degrees.
export function snapVehicleAngle(raw,enabled=true){const a=normalizeAngle(raw);if(!enabled)return a;const d=a-Math.round(a/90)*90,dist=Math.abs(d);const t=Math.max(0,Math.min(1,(dist-3)/9));return normalizeAngle(Math.round((a-d+d*t*t*(3-2*t))*100)/100);}
export function validVehicle(o){const s=vehicleSpec(o);return !!s&&Number.isFinite(o.angle)&&o.angle>=0&&o.angle<360&&['w','h','height'].every(k=>Number.isFinite(o[k])&&Math.abs(o[k]-s[k])<.00001);}
export function vehicleCorners(o){const a=(o.angle||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a),x=o.x+o.w/2,z=o.y+o.h/2;return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>({x:x+i*o.w/2*c-j*o.h/2*s,z:z+i*o.w/2*s+j*o.h/2*c}));}
export function vehicleBounds(o){const p=vehicleCorners(o);return {x:Math.min(...p.map(v=>v.x)),r:Math.max(...p.map(v=>v.x)),z:Math.min(...p.map(v=>v.z)),b:Math.max(...p.map(v=>v.z))};}
const rectPoints=b=>[{x:b.x,z:b.z},{x:b.r,z:b.z},{x:b.r,z:b.b},{x:b.x,z:b.b}];
// Separating-axis theorem: use the actual oriented rectangle, not its AABB.
export function vehicleOverlap(a,A,b,B,eps=.006){const p=isVehicle(a)?vehicleCorners(a):rectPoints(A),q=isVehicle(b)?vehicleCorners(b):rectPoints(B);for(const poly of [p,q])for(let i=0;i<2;i++){const u=poly[i],v=poly[(i+1)%4],dx=v.x-u.x,dz=v.z-u.z,n=Math.hypot(dx,dz);if(n<1e-9)continue;const axis={x:-dz/n,z:dx/n},project=r=>r.map(k=>k.x*axis.x+k.z*axis.z),P=project(p),Q=project(q);if(Math.min(Math.max(...P),Math.max(...Q))-Math.max(Math.min(...P),Math.min(...Q))<=eps)return false;}return true;}
export function vehicleItem(id){const s=VEHICLES[id];return {id,name:s.name,tool:'Vehicle',detail:'Parking reference',color:s.color,template:{type:'Vehicle',vehicleId:id,catalogueId:id,label:s.name,x:0,y:0,w:s.w,h:s.h,height:s.height,angle:0,color:s.color}};}
