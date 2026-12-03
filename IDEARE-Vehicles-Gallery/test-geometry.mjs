// Standalone tests; does not access or alter the installed website.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('./payload/home-vehicles.js',import.meta.url),'utf8');
const v=await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'));
for(const a of [0,90,180,270]){
 for(let d=-3;d<=3;d++)assert.equal(v.snapVehicleAngle(a+d),a);
 assert.equal(v.snapVehicleAngle(a+12),a+12);
 assert.equal(v.snapVehicleAngle(a+45),a+45);
}
assert.equal(v.snapVehicleAngle(359),0);assert.equal(v.snapVehicleAngle(360),0);
assert.equal(v.snapVehicleAngle(89,false),89);
assert(v.snapVehicleAngle(98)>90&&v.snapVehicleAngle(98)<98);
const a={...v.vehicleItem('audi-rs6').template,x:3,y:3},b={...v.vehicleItem('nissan-gtr').template,x:4,y:4};
assert(v.validVehicle(a));assert(!v.validVehicle({...a,w:9}));assert(!v.validVehicle({...a,vehicleId:'../x'}));assert(!v.validVehicle({...a,angle:360}));assert(!v.validVehicle({...a,angle:NaN}));
assert(v.vehicleOverlap(a,v.vehicleBounds(a),b,v.vehicleBounds(b)));
const far={...b,x:9,y:9};assert(!v.vehicleOverlap(a,v.vehicleBounds(a),far,v.vehicleBounds(far)));
const r=v.vehicleBounds({...a,angle:90});assert(Math.abs(r.r-r.x-5)<1e-9);assert(Math.abs(r.b-r.z-1.95)<1e-9);
const diag={...a,angle:45},db=v.vehicleBounds(diag),corner={x:db.x,z:db.z,r:db.x+.1,b:db.z+.1};assert(!v.vehicleOverlap(diag,db,{type:'Wall'},corner));
console.log('PASS vehicle angle, validation and rotated footprint tests');
