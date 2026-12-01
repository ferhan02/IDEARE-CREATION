/* IDEARE Phase 4: room outline validation and edge editing. Extracted from the audited implementation. */
const MIN=1200,MAX=20000,EDGE=250,round=(x)=>Math.round(x/10)*10,limit=(x,a,b)=>Math.max(a,Math.min(b,x));
const area=p=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a.x*b.z-b.x*a.z;},0)/2;
const cross=(a,b,c)=>(b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x);
function validPoly(p){if(p.some(v=>!Number.isFinite(v.x)||!Number.isFinite(v.z)))return false;if(area(p)<MIN*MIN*.2)return false;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];if(Math.hypot(b.x-a.x,b.z-a.z)<EDGE)return false;for(let j=i+2;j<p.length;j++){if(i===0&&j===p.length-1)continue;const c=p[j],d=p[(j+1)%p.length];if(cross(a,b,c)*cross(a,b,d)<=0&&cross(c,d,a)*cross(c,d,b)<=0&&Math.max(Math.min(a.x,b.x),Math.min(c.x,d.x))<=Math.min(Math.max(a.x,b.x),Math.max(c.x,d.x))+.001&&Math.max(Math.min(a.z,b.z),Math.min(c.z,d.z))<=Math.min(Math.max(a.z,b.z),Math.max(c.z,d.z))+.001)return false;}}return true;}
function intersect(a,b,c,d){const x=b.x-a.x,z=b.z-a.z,u=d.x-c.x,v=d.z-c.z,det=x*v-z*u;if(Math.abs(det)<1e-8)return null;const t=((c.x-a.x)*v-(c.z-a.z)*u)/det;return{x:a.x+x*t,z:a.z+z*t};}
function moveEdge(p,i,dx,dz){const n=p.length,a=p[i],b=p[(i+1)%n],len=Math.hypot(b.x-a.x,b.z-a.z),nx=-(b.z-a.z)/len,nz=(b.x-a.x)/len,t=round(dx*nx+dz*nz),A={x:a.x+nx*t,z:a.z+nz*t},B={x:b.x+nx*t,z:b.z+nz*t};const first=intersect(p[(i+n-1)%n],a,A,B),last=intersect(A,B,b,p[(i+2)%n]);if(!first||!last)return null;const q=p.map(v=>({...v}));q[i]=first;q[(i+1)%n]=last;return q;}
function bounds(p){return {l:Math.min(...p.map(v=>v.x)),r:Math.max(...p.map(v=>v.x)),t:Math.min(...p.map(v=>v.z)),b:Math.max(...p.map(v=>v.z))};}
function candidate(p,r){if(!p||!validPoly(p))return null;const b=bounds(p),w=Math.round(b.r-b.l),d=Math.round(b.b-b.t);if(w<MIN||d<MIN||w>MAX||d>MAX)return null;return {room:{...r,width:w,depth:d,customOutline:{shape:r.shape,points:p.map(v=>({x:limit((v.x-b.l)/(b.r-b.l),0,1),z:limit((v.z-b.t)/(b.b-b.t),0,1)}))}},dx:-b.l,dz:-b.t,raw:p};}

export { MIN, MAX, EDGE, round, limit, area, cross, validPoly, intersect, moveEdge, bounds, candidate };
