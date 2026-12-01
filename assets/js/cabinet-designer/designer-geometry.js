/* IDEARE Phase 4: footprint transforms, polygon overlap, joined wall outlines and magnetic snap. Extracted from the audited implementation. */
function v6World(c,poly){const a=(Number(c.rotation)||0)*Math.PI/180,co=Math.cos(a),si=Math.sin(a);return poly.map(([x,z])=>[c.x+x*co-z*si,c.z+x*si+z*co]);}
function v6ConvexOverlap(a,b,eps=.01){
 for(const p of [a,b])for(let i=0;i<p.length;i++){
  const u=p[i],v=p[(i+1)%p.length],dx=v[0]-u[0],dz=v[1]-u[1],len=Math.hypot(dx,dz);if(len<1e-7)continue;
  const proj=q=>q.map(([x,z])=>(-dz*x+dx*z)/len),aa=proj(a),bb=proj(b);
  if(Math.min(Math.max(...aa),Math.max(...bb))-Math.max(Math.min(...aa),Math.min(...bb))<=eps)return false;
 }return true;
}
function ideareSolidWall(i,r){return !((['open','u_open'].includes(r.shape)&&i===2));}
// Vertices represent the finished inner faces. Intersect adjacent offset lines
// to produce one continuous exterior corner, including angled and concave walls.
function ideareWallPolygon(v,i,r,th=.075){
 const n=v.length,pt=j=>({x:v[(j+n)%n].x/1000,z:v[(j+n)%n].z/1000});
 let area=0;for(let j=0;j<n;j++){const a=pt(j),b=pt(j+1);area+=a.x*b.z-b.x*a.z;}
 const sign=area>=0?1:-1;
 const edge=j=>{const a=pt(j),b=pt(j+1),l=Math.hypot(b.x-a.x,b.z-a.z)||1;return {a,b,tx:(b.x-a.x)/l,tz:(b.z-a.z)/l,nx:sign*(b.z-a.z)/l,nz:-sign*(b.x-a.x)/l};};
 const e=edge(i),prev=(i+n-1)%n,next=(i+1)%n;
 const joint=(p,other,enabled)=>{const a={x:p.x+e.nx*th,z:p.z+e.nz*th};if(!enabled)return a;const b={x:p.x+other.nx*th,z:p.z+other.nz*th},den=e.tx*other.tz-e.tz*other.tx;if(Math.abs(den)<1e-7)return a;const t=((b.x-a.x)*other.tz-(b.z-a.z)*other.tx)/den;if(Math.abs(t)>th*8)return a;return {x:a.x+e.tx*t,z:a.z+e.tz*t};};
 return [e.a,e.b,joint(e.b,edge(next),ideareSolidWall(next,r)),joint(e.a,edge(prev),ideareSolidWall(prev,r))];
}
// Magnetic targets: a short exact-snap plateau and a continuous release band.
function ideareMagnet(raw,target,enter=30,release=75){const d=raw-target,a=Math.abs(d);if(a>=release)return raw;if(a<=enter)return target;const t=(a-enter)/(release-enter),smooth=t*t*(3-2*t);return target+d*smooth;}

export { v6World, v6ConvexOverlap, ideareSolidWall, ideareWallPolygon, ideareMagnet };
