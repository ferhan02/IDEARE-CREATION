/* Active-storey grid: derive a local mask from wall geometry, not the lot bounds.
   Coordinates are metres. Keep exact geometry and snapping independent of display. */
export const GRID_STEP = .5;
const EPS = 1e-7;
export function upperGridCells(wallFloors, ceilingGroups, width, depth, margin = GRID_STEP) {
  const cols=Math.ceil(width/GRID_STEP), rows=Math.ceil(depth/GRID_STEP);
  if(!Number.isFinite(width)||!Number.isFinite(depth)||width<=0||depth<=0||width>100||depth>100)return [];
  const mask=new Uint8Array(cols*rows);
  function add(x,z,r,b) {
    if(![x,z,r,b].every(Number.isFinite))return;
    const a=Math.max(0,Math.floor((x+EPS)/GRID_STEP)), c=Math.min(cols,Math.ceil((r-EPS)/GRID_STEP));
    const u=Math.max(0,Math.floor((z+EPS)/GRID_STEP)), v=Math.min(rows,Math.ceil((b-EPS)/GRID_STEP));
    if(c<=a||v<=u)return;
    for(let j=u;j<v;j++)mask.fill(1,j*cols+a,j*cols+c);
  }
  for(const floor of wallFloors)for(const o of floor||[]){
    if(o.type!=='Wall')continue;
    const x=Math.min(o.x,o.x+o.w),r=Math.max(o.x,o.x+o.w),z=Math.min(o.y,o.y+o.h),b=Math.max(o.y,o.y+o.h);
    add(x-margin,z-margin,r+margin,b+margin);
  }
  for(const group of ceilingGroups)for(const c of group||[])add(c.x,c.z,c.x+c.w,c.z+c.d);
  const cells=[];
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)if(mask[j*cols+i])cells.push([i,j]);
  return cells;
}
// Merge adjacent occupied cells into collinear segments. Both major and minor
// lines are batched, clipped to the lot, and never emitted twice at a seam.
export function gridSegments(cells,width,depth,y,step=GRID_STEP){
  const cols=Math.ceil(width/GRID_STEP),rows=Math.ceil(depth/GRID_STEP),mask=new Uint8Array(cols*rows),out=[];
  for(const [i,j] of cells)if(i>=0&&i<cols&&j>=0&&j<rows)mask[j*cols+i]=1;
  const has=(i,j)=>i>=0&&i<cols&&j>=0&&j<rows&&mask[j*cols+i]===1;
  const major=Math.abs(step-GRID_STEP)<EPS;
  function spans(n,exists,emit){let start=-1;for(let k=0;k<=n;k++){if(k<n&&exists(k)){if(start<0)start=k;}else if(start>=0){emit(start,k);start=-1;}}}
  const ratio=Math.round(GRID_STEP/step);
  for(let n=0;n*step<=depth+EPS;n++){
    if(!major&&n%ratio===0)continue;
    const z=n*step,j=Math.floor((z+EPS)/GRID_STEP),edge=major;
    spans(cols,i=>has(i,j)||(edge&&has(i,j-1)),(a,b)=>out.push(a*GRID_STEP,y,z,Math.min(width,b*GRID_STEP),y,z));
  }
  for(let n=0;n*step<=width+EPS;n++){
    if(!major&&n%ratio===0)continue;
    const x=n*step,i=Math.floor((x+EPS)/GRID_STEP),edge=major;
    spans(rows,j=>has(i,j)||(edge&&has(i-1,j)),(a,b)=>out.push(x,y,a*GRID_STEP,x,y,Math.min(depth,b*GRID_STEP)));
  }
  return out;
}
