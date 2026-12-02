/* Derived ceiling geometry: metres, 0.5 m major-grid cells, no saved objects.
   Coordinate-compressed flood fill finds interior faces of full-height walls.
   Stair footprints are subtracted; doors/windows remain part of their host walls. */
export const CEILING_GRID = .5;
const FULL_HEIGHT = 2.8, EPS = .006, q = n => Math.round(n * 1000) / 1000;
const unique = a => [...new Set(a)].sort((a,b)=>a-b);
export function ceilingCells(floor) {
  const edges=[], holes=[];
  for(const o of floor||[]) {
    if(!o || !['x','y','w','h'].every(k=>Number.isFinite(o[k])&&Math.abs(o[k])<=100)) continue;
    if(o.type==='Wall' && (Number(o.height)||FULL_HEIGHT)>=FULL_HEIGHT-EPS) {
      const horizontal=Math.abs(o.w)>=Math.abs(o.h);
      if(Math.min(Math.abs(o.w),Math.abs(o.h))>=EPS) continue;
      const start=horizontal?o.x:o.y, end=start+(horizontal?o.w:o.h);
      const a=q(Math.min(start,end)), b=q(Math.max(start,end));
      if(b-a>=EPS) edges.push({horizontal,c:q(horizontal?o.y:o.x),a,b});
    } else if(o.type==='Stairs' && o.w>0 && o.h>0) {
      holes.push({x:q(o.x),r:q(o.x+o.w),z:q(o.y),b:q(o.y+o.h)});
    }
  }
  if(edges.length<4) return [];
  let xs=[],zs=[];
  for(const e of edges) {if(e.horizontal){xs.push(e.a,e.b);zs.push(e.c);}else{xs.push(e.c);zs.push(e.a,e.b);}}
  const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
  if(x1-x0<EPS||z1-z0<EPS) return [];
  // Holes only affect the wall bounding box, not the flood-fill exterior.
  const cut=holes.map(h=>({x:Math.max(x0,h.x),r:Math.min(x1,h.r),z:Math.max(z0,h.z),b:Math.min(z1,h.b)})).filter(h=>h.r>h.x&&h.b>h.z);
  for(const h of cut){xs.push(h.x,h.r);zs.push(h.z,h.b);}
  xs=unique([...xs,x0-1,x1+1]);zs=unique([...zs,z0-1,z1+1]);
  const nx=xs.length-1,nz=zs.length-1,n=nx*nz;
  const xi=new Map(xs.map((x,i)=>[x,i])),zi=new Map(zs.map((z,i)=>[z,i]));
  // Vertical/horizontal barriers between cells. A 1 denotes a wall segment.
  const vertical=new Uint8Array((nx+1)*nz),horizontal=new Uint8Array(nx*(nz+1));
  for(const e of edges){
    if(e.horizontal){const z=zi.get(e.c),a=xi.get(e.a),b=xi.get(e.b);horizontal.fill(1,z*nx+a,z*nx+b);}
    else{const x=xi.get(e.c),a=zi.get(e.a),b=zi.get(e.b);for(let z=a;z<b;z++)vertical[z*(nx+1)+x]=1;}
  }
  const seen=new Uint8Array(n),queue=new Int32Array(n);let head=0,tail=0;
  const visit=i=>{if(!seen[i]){seen[i]=1;queue[tail++]=i;}};
  visit(0);
  while(head<tail){const i=queue[head++],x=i%nx,z=Math.floor(i/nx);if(x>0&&!vertical[z*(nx+1)+x])visit(i-1);if(x+1<nx&&!vertical[z*(nx+1)+x+1])visit(i+1);if(z>0&&!horizontal[z*nx+x])visit(i-nx);if(z+1<nz&&!horizontal[(z+1)*nx+x])visit(i+nx);}
  // Mark stairwell cells after flood fill so a stair never opens a wall loop.
  for(const h of cut){const a=xi.get(h.x),b=xi.get(h.r);for(let z=zi.get(h.z);z<zi.get(h.b);z++)seen.fill(1,z*nx+a,z*nx+b);}
  // Consolidate adjacent interior cells before subdividing at major grid lines.
  let previous=new Map(),rects=[];
  for(let z=0;z<nz;z++){
    const current=new Map();let x=0;
    while(x<nx){if(seen[z*nx+x]){x++;continue;}const a=x;while(x<nx&&!seen[z*nx+x])x++;const key=a+':'+x;let r=previous.get(key);if(r)r.b=zs[z+1];else{r={x:xs[a],r:xs[x],z:zs[z],b:zs[z+1]};rects.push(r);}current.set(key,r);}
    previous=current;
  }
  const cells=[];
  const nextGrid=v=>q((Math.floor((v+1e-7)/CEILING_GRID)+1)*CEILING_GRID);
  for(const r of rects)for(let z=r.z;z<r.b-1e-7;){const b=Math.min(r.b,nextGrid(z));for(let x=r.x;x<r.r-1e-7;){const right=Math.min(r.r,nextGrid(x));cells.push({x,z,w:right-x,d:b-z});x=right;}z=b;}
  return cells;
}
