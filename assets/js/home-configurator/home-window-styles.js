// IDEARE reference window collection: 18 reference sheets, six designs each.
// Dimensions in metres; profile and mullion construction shared by SVG and 3D.
const black='#343737',white='#e9e7df',cream='#e7d6aa',oak='#c7a063',walnut='#694535',red='#a65b43',grey='#aaa9a2';
// name, profile, width, height, finish, glazing pattern, operation, glass tint
const rows=[
// 01
['Black sloped fixed light','slope',.65,1.65,black,'plain'],
['Black sloped casement','slope',.65,1.65,black,'plain','casement'],
['Black gable fixed light','gable',1.15,1.65,black,'plain'],
['Black gable four-light','gable',1.15,1.65,black,'2x2'],
['Black wide gable four-section','gable',2.4,1.8,black,'4x1'],
['Black gable with central double casements','gable',2.4,1.8,black,'central','central-double'],
// 02
['Grey rounded rectangle','rounded',1.2,1.35,grey,'plain'],
['Ivory Gothic tracery','gothic',1,1.75,white,'gothic'],
['Ivory circular six-spoke','circle',1.2,1.2,white,'spoke6'],
['Tall ivory triangular light','triangle',.95,1.55,white,'plain'],
['Ivory right triangular light','righttri',1.05,1.45,white,'plain'],
['Wide triangular truss window','triangle',1.8,.95,white,'truss'],
// 03
['Slim charcoal four-light','rect',.65,1.7,black,'2x2'],
['Ivory picture window with sidelights','rect',2.4,1.1,white,'side'],
['Ivory twin black colonial lights','rect',1.8,1.35,white,'twin-top-black','fixed'],
['Large ivory circular picture window','circle',1.55,1.55,white,'plain'],
['Ivory segmental arch picture window','segment',1.1,1.65,white,'plain'],
['Ivory arched transom window','arch',1,1.65,white,'transom'],
// 04
['Segmental arch ornate fan grid','segment',1.5,1.65,white,'fan-grid'],
['Segmental arch twelve-light','segment',1.5,1.65,white,'4x3'],
['Segmental arch double perimeter grille','segment',1.4,1.65,white,'prairie2'],
['Ivory double prairie rectangle','rect',1.05,1.65,white,'prairie2-mid'],
['Ivory twelve-light sash','rect',1.05,1.65,white,'3x4'],
['Ivory twin top-light window','rect',1.8,1.3,white,'twin-top'],
// 05
['Half round sunburst with inner ring','half',1.8,.9,white,'fan1'],
['Half round double-ring sunburst','half',1.8,.9,white,'fan2'],
['Wide shallow segmental fanlight','shallow',2.1,.65,white,'fan0'],
['Tall Roman arch radial grid','arch',1.2,1.8,white,'radial-grid'],
['Roman arch inner fan grid','arch',1.25,1.8,white,'fan-grid'],
['Roman arch dense double fan grid','arch',1.4,1.8,white,'dense-fan'],
// 06
['Twin charcoal top awning windows','rect',1.65,1.55,grey,'twin-prairie','top-awnings'],
['Timber arch fanlight double casement','arch',1.35,1.8,oak,'fan-grid','lower-double'],
['Walnut narrow louver shutter','rect',.45,1.65,walnut,'louver','casement'],
['Twin black six-light casements','rect',1.75,1.35,white,'twin-six-black','double'],
['Ivory rounded arch two-light','arch',.9,1.65,white,'transom-mid'],
['Half round simple sunburst','half',1.8,.9,white,'fan0'],
// 07
['Redwood diamond top sash','rect',1.1,1.45,red,'diamond-top'],
['Golden oak double top-light casement','rect',1.6,1.4,oak,'twin-top','double'],
['White square four-light','rect',1,1,white,'2x2'],
['White tall eight-light sash','rect',.8,1.6,white,'2x4'],
['Redwood deep picture frame','rect',1.2,1.2,red,'deep'],
['Charcoal ultra-slim vertical light','rect',.23,1.7,black,'plain'],
// 08
['Wide gable twin opening sashes','gable',2.25,1.8,black,'central','central-double'],
['Narrow gable opening casement','gable',1.1,1.8,black,'2x1','double'],
['White wide sixteen-light sash','rect',1.7,1.35,white,'4x4'],
['Cream traditional tall twelve-light','rect',1,1.65,cream,'3x4'],
['Cream moulded deep picture window','rect',1.2,1.2,cream,'deep'],
['Redwood four-panel wide window','rect',2.8,1.1,red,'4x1'],
// 09
['Ivory triangular three-section gable','triangle',1.85,1.05,white,'3x1'],
['Ivory slope lower awning','slope',.95,1.5,white,'transom-mid','lower-awning'],
['Black slope two-light fixed','slope',.65,1.7,black,'transom-mid'],
['Ivory gable lower double casement','gable',1.25,1.6,white,'gable-cross','lower-double'],
['Black gable two vertical lights','gable',1.1,1.65,black,'2x1'],
['Black slope lower casement','slope',.65,1.65,black,'transom-mid','lower-casement'],
// 10
['Ivory tall Roman arch fixed','arch',.95,1.75,white,'plain'],
['Ivory capsule pivot window','oval',.95,1.75,white,'plain','casement'],
['Ivory inclined parallelogram','parallelogram',1.8,1.05,white,'plain'],
['Circular four-spoke ring','circle',1.3,1.3,white,'ring4'],
['Circular six-spoke ring','circle',1.3,1.3,white,'ring6'],
['Ivory square-proportioned triangle','triangle',1.2,1.2,white,'plain'],
// 11
['Ivory prairie double-border sash','rect',1,1.65,white,'prairie2-mid'],
['Ivory prairie single-border sash','rect',1,1.65,white,'prairie-mid'],
['White black-grid top awning','rect',1.6,.85,white,'4x2','awning','#8e9699'],
['White French double casement','rect',1.15,1.7,white,'twin-six','double'],
['Black wide picture with side casements','rect',2.5,1.1,black,'side','side-double','#858e92'],
['Ivory plain circular light','circle',1.35,1.35,white,'plain'],
// 12
['Wide segmental curved fanlight','shallow',2.1,.7,white,'curved-fan'],
['Roman arch inner fan twelve-light','arch',1.35,1.75,white,'fan-grid'],
['Roman arch nine-light','arch',1.35,1.75,white,'3x3'],
['Roman arch dense fan twenty-light','arch',1.45,1.8,white,'dense-fan'],
['Segmental arch radial nine-light','segment',1.45,1.65,white,'radial-grid'],
['Segmental arch single prairie border','segment',1.4,1.65,white,'prairie'],
// 13
['Walnut external shuttered six-light','rect',1.25,1.25,walnut,'2x3','shutters'],
['Ivory triple colonial casement','rect',2.1,1.65,white,'triple-colonial','triple'],
['Half round six-light grille','half',1.8,.9,white,'3x2'],
['Half round concentric arch','half',1.8,.9,white,'ring-half'],
['Half round ornate double ring fan','half',1.8,.85,white,'fan2'],
['Half round broad inner fan','half',1.8,.9,white,'fan1-wide'],
// 14
['Cream sixteen-light square','rect',1.3,1.3,cream,'4x4'],
['Walnut triple blue colonial casements','rect',2.25,1.6,walnut,'triple-colonial','triple','#7aa8be'],
['White minimalist awning','rect',1.5,.85,white,'plain','awning'],
['Black wide two-light','rect',1.8,.8,black,'2x1'],
['Black slim six-light','rect',.7,1.65,black,'2x3','#8d8880'],
['Dark walnut narrow slatted shutter','rect',.45,1.6,walnut,'louver','casement'],
// 15
['Walnut horizontal three-light sash','rect',1.15,1.3,walnut,'1x3'],
['Walnut blue casement with transom','rect',.8,1.65,walnut,'top3','lower-casement','#7aa8be'],
['Cream segmental triple colonial','segment',1.6,1.4,cream,'3x3'],
['White surround black eight-light','rect',1.8,1.05,white,'4x2-black'],
['White wide four-light transom','rect',2.1,.95,white,'top4'],
['Golden oak narrow prairie window','rect',.65,1.65,oak,'prairie'],
// 16
['White panoramic triple fixed light','rect',2.5,1.15,white,'3x1'],
['Walnut blue single casement','rect',.65,1.55,walnut,'plain','casement','#7aa8be'],
['Black narrow top four-light','rect',.65,1.7,black,'top4'],
['Walnut blue double casement','rect',1.45,1.5,walnut,'2x1','double','#7aa8be'],
['Black tall twin top-light','rect',1.05,1.7,black,'twin-top'],
['Walnut blue triple casement','rect',2.2,1.5,walnut,'3x1','triple','#7aa8be'],
// 17
['Black ten-light tall industrial','rect',.75,1.7,black,'2x5'],
['White narrow deep fixed light','rect',.65,1.55,white,'deep'],
['White square slim fixed light','rect',1.15,1.15,white,'plain'],
['White deep twin casements','rect',1.5,1.45,white,'2x1','double'],
['White slim twin fixed lights','rect',1.65,1.3,white,'2x1'],
['White triple deep window','rect',2.15,1.2,white,'3x1','triple'],
// 18
['Black asymmetrical industrial four-light','rect',1.3,1.65,black,'asym'],
['Bronze circular slim frame','circle',1.15,1.15,'#917b65','plain'],
['Cream surround black colonial narrow','rect',.7,1.7,cream,'top4-lower-black'],
['Black wide triple horizontal grille','rect',2.1,1.1,black,'triple-band'],
['White narrow horizontal three-light','rect',.65,1.6,white,'1x3'],
['Black tall full industrial grid','rect',1.35,1.8,black,'4x5']
];
// One reference row above carries a tint without an operating mode.
export const windowItems=rows.map(([name,profile,width,height,frameColor,pattern,operation='fixed',color='#aebec2'],i)=>{
 if(operation.startsWith('#')){color=operation;operation='fixed';}
 return {id:`window-reference-${String(i+1).padStart(3,'0')}`,name,profile,width,height,frameColor,pattern,operation,color,tool:'Window',detail:'Wall opening',template:{label:name,sill:Math.max(.1,Math.min(.9,2.65-height))}};
});
const lookup=new Map(windowItems.map(s=>[s.id,s]));
export const windowReference=o=>lookup.get(o?.catalogueId||o?.id);
export const isOperableWindow=o=>o?.type==='Window'&&!!windowReference(o)&&windowReference(o).operation!=='fixed';
const safe=(v,f)=>/^#[0-9a-f]{6}$/i.test(v||'')?v:f;
const rect=(l,b,r,t)=>[[l,b],[r,b],[r,t],[l,t]];
const arc=(cx,cy,rx,ry,start,end,n=24)=>Array.from({length:n+1},(_,i)=>{const a=start+(end-start)*i/n;return [cx+rx*Math.cos(a),cy+ry*Math.sin(a)];});
const area=p=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-a[1]*b[0];},0)/2;
const clean=p=>p.filter((v,i)=>i===0||Math.hypot(v[0]-p[i-1][0],v[1]-p[i-1][1])>1e-8).filter((v,i,a)=>i!==a.length-1||Math.hypot(v[0]-a[0][0],v[1]-a[0][1])>1e-8);
function profile(kind,w,h){const m=Math.min(.018,w*.04,h*.04),l=m,r=w-m,b=m,t=h-m,c=w/2,rx=(r-l)/2,H=t-b;
 let p;
 switch(kind){
 case 'slope':p=[[l,b],[r,b],[r,b+H*.54],[l,t]];break;
 case 'gable':p=[[l,b],[r,b],[r,b+H*.65],[c,t],[l,b+H*.65]];break;
 case 'triangle':p=[[l,b],[r,b],[c,t]];break;
 case 'righttri':p=[[l,b],[r,b],[r,t]];break;
 case 'parallelogram':p=[[l+(r-l)*.3,b],[r,b],[r-(r-l)*.3,t],[l,t]];break;
 case 'circle':p=arc(c,h/2,rx,H/2,0,Math.PI*2,64);break;
 case 'oval':{const q=Math.min(rx,H/2);p=[...arc(c,t-q,rx,q,0,Math.PI,32),...arc(c,b+q,rx,q,Math.PI,2*Math.PI,32)];break;}
 case 'rounded':{const q=Math.min(rx,H/2)*.23;p=[...arc(r-q,b+q,q,q,-Math.PI/2,0,12),...arc(r-q,t-q,q,q,0,Math.PI/2,12),...arc(l+q,t-q,q,q,Math.PI/2,Math.PI,12),...arc(l+q,b+q,q,q,Math.PI,Math.PI*1.5,12)];break;}
 case 'gothic':{const spring=b+H*.52; p=[[l,b],[r,b],[r,spring]];for(let i=1;i<=24;i++){let u=i/24;p.push([r-rx*u,spring+(t-spring)*Math.sqrt(u)]);}for(let i=1;i<=24;i++){let u=i/24;p.push([c-rx*u,spring+(t-spring)*Math.sqrt(1-u)]);}break;}
 case 'half':case 'shallow':case 'arch':case 'segment':{const rise=kind==='half'||kind==='shallow'?H:kind==='arch'?Math.min(rx,H*.48):H*.22,spring=t-rise;p=[[l,b],[r,b],...arc(c,spring,rx,rise,0,Math.PI,40)];break;}
 default:p=rect(l,b,r,t);
 }return clean(p);
}
// Sutherland-Hodgman clipping; offset convex contours inwards by true metres.
function clip(p,dx,dy,k){const out=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],va=a[0]*dx+a[1]*dy-k,vb=b[0]*dx+b[1]*dy-k;if(va>=-1e-9)out.push(a);if((va>1e-9&&vb< -1e-9)||(va< -1e-9&&vb>1e-9)){const t=va/(va-vb);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}else if(va< -1e-9&&Math.abs(vb)<=1e-9)out.push(b);}return clean(out);}
function inset(p,d){let q=p;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],x=a[1]-b[1],y=b[0]-a[0],n=Math.hypot(x,y);if(n>1e-9)q=clip(q,x/n,y/n,(x*a[0]+y*a[1])/n+d);if(q.length<3)return [];}return q;}
const bounds=p=>({l:Math.min(...p.map(v=>v[0])),r:Math.max(...p.map(v=>v[0])),b:Math.min(...p.map(v=>v[1])),t:Math.max(...p.map(v=>v[1]))});
function intersect(poly,cutter){let p=poly;for(let i=0;i<cutter.length;i++){let a=cutter[i],b=cutter[(i+1)%cutter.length],x=a[1]-b[1],y=b[0]-a[0];p=clip(p,x,y,x*a[0]+y*a[1]);if(p.length<3)return [];}return p;}
function region(p,l,b,r,t){return intersect(p,rect(l,b,r,t));}
function strip(p,a,b,width){const dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy);if(n<1e-8)return [];const x=-dy/n*width/2,y=dx/n*width/2;return intersect(p,[[a[0]-x,a[1]-y],[b[0]-x,b[1]-y],[b[0]+x,b[1]+y],[a[0]+x,a[1]+y]]);}
function sashRegions(s,p){const {l,r,b,t}=bounds(p),w=r-l,h=t-b,m=s.operation,parts=[];const add=(q,axis=null,hinge='left')=>{if(q.length>=3&&area(q)>1e-7){const a=bounds(q);parts.push({poly:q,axis,hinge,x:hinge==='right'?a.r:a.l,y:axis==='x'?a.t:a.b});}};
 const section=(x0,y0,x1,y1,axis=null,hinge='left')=>add(region(p,l+w*x0,b+h*y0,l+w*x1,b+h*y1),axis,hinge);
 if(m==='fixed'||m==='shutters')add(p);
 else if(m==='casement')add(p,'y');
 else if(m==='awning')add(p,'x');
 else if(m==='double'||m==='triple'){let n=m==='double'?2:3;for(let i=0;i<n;i++)section(i/n,0,(i+1)/n,1,'y',i===n-1?'right':'left');}
 else if(m==='lower-double'||m==='lower-casement'||m==='lower-awning'){let cut=s.profile==='arch'||s.profile==='gable'?.56:.47;section(0,cut,1,1);if(m==='lower-double'){section(0,0,.5,cut,'y');section(.5,0,1,cut,'y','right');}else section(0,0,1,cut,m==='lower-awning'?'x':'y');}
 else if(m==='central-double'){section(0,0,.25,1);section(.75,0,1,1);section(.25,.56,.75,1);section(.25,0,.5,.56,'y');section(.5,0,.75,.56,'y','right');}
 else if(m==='side-double'){section(.25,0,.75,1);section(0,0,.25,1,'y');section(.75,0,1,1,'y','right');}
 else if(m==='top-awnings'){for(let i=0;i<2;i++){section(i/2,0,(i+1)/2,.44);section(i/2,.44,(i+1)/2,1,'x');}}
 return parts;
}
function decorate(pattern,p,emit){const {l,r,b,t}=bounds(p),w=r-l,h=t-b,c=(l+r)/2,cy=(b+t)/2,th=Math.min(.024,w*.035,h*.035),L=(x,y,X,Y)=>{const q=strip(p,[l+w*x,b+h*y],[l+w*X,b+h*Y],th);if(q.length>2)emit(q);},grid=(n,m)=>{for(let i=1;i<n;i++)L(i/n,0,i/n,1);for(let i=1;i<m;i++)L(0,i/m,1,i/m);},curve=(x,y,rx,ry,a=0,z=Math.PI)=>{const pts=arc(x,y,rx,ry,a,z,32);for(let i=1;i<pts.length;i++){let q=strip(p,pts[i-1],pts[i],th);if(q.length>2)emit(q);}},ring=(d)=>{const q=inset(p,d),q2=inset(p,d+th);if(q.length>2&&q2.length>2)emit(q,[q2]);};
 const match=pattern.match(/^(\d+)x(\d+)/);if(match){grid(+match[1],+match[2]);return;}
 if(pattern.startsWith('prairie')||pattern==='deep'||pattern==='twin-prairie'){ring(Math.min(w,h)*.065);if(pattern.includes('2')||pattern==='deep')ring(Math.min(w,h)*.125);if(pattern.includes('mid'))L(0,.5,1,.5);return;}
 if(pattern==='side'){L(.22,0,.22,1);L(.78,0,.78,1);return;}
 if(pattern==='central'){L(.25,0,.25,1);L(.75,0,.75,1);L(.5,0,.5,1);L(.25,.56,.75,.56);return;}
 if(pattern.startsWith('twin-')||pattern.startsWith('triple-')){let n=pattern.startsWith('triple')?3:2;for(let i=1;i<n;i++)L(i/n,0,i/n,1);if(pattern.includes('six')||pattern.includes('colonial')){for(let i=0;i<n;i++)L((i+.5)/n,0,(i+.5)/n,1);L(0,.33,1,.33);L(0,.66,1,.66);}else{L(0,.72,1,.72);for(let i=0;i<n*2;i++)L((i+.5)/(n*2),.72,(i+.5)/(n*2),1);}return;}
 if(pattern.startsWith('top')){L(0,.72,1,.72);const n=pattern.startsWith('top2')?2:pattern.startsWith('top3')?3:4;for(let i=1;i<n;i++)L(i/n,.72,i/n,1);if(pattern.includes('lower')){L(.5,0,.5,.72);L(0,.24,1,.24);L(0,.48,1,.48);}return;}
 if(pattern==='transom'||pattern==='transom-mid'){const v=pattern==='transom'?.65:.5;L(0,v,1,v);return;}
 if(pattern==='asym'){L(.27,0,.27,1);L(0,.55,1,.55);return;}
 if(pattern==='triple-band'){grid(3,1);L(0,.3,1,.3);L(0,.45,1,.45);L(0,.8,1,.8);return;}
 if(pattern==='diamond-top'){L(0,.49,1,.49);for(let i=0;i<5;i++){let x=i/5;L(x,.49,x,.78);L(x,.78,x+.1,.92);L(x+.1,.92,x+.2,.78);L(x,.78,x+.1,.64);L(x+.1,.64,x+.2,.78);L(x+.1,.92,x+.1,1);}return;}
 if(pattern==='truss'){L(.5,0,.5,1);L(.5,0,.25,.53);L(.5,0,.75,.53);return;}
 if(pattern==='gable-cross'){L(.5,.55,.5,1);L(0,.55,1,.55);return;}
 if(pattern==='gothic'){L(.5,0,.5,1);L(0,.55,1,.55);L(0,.68,1,.68);L(.5,.68,.15,.93);L(.5,.68,.85,.93);return;}
 if(pattern.startsWith('spoke')||pattern==='ring4'||pattern==='ring6'){let n=pattern==='ring4'?4:6,d=pattern.startsWith('ring')?.34:0;for(let i=0;i<n;i++){const a=2*Math.PI*i/n;L(.5+d*.5*Math.cos(a),.5+d*.5*Math.sin(a),.5+.55*Math.cos(a),.5+.55*Math.sin(a));}if(d)curve(c,cy,w*d/2,h*d/2,0,2*Math.PI);return;}
 if(pattern==='ring-half'){curve(c,b,w*.29,h*.60);L(.5,.6,.5,1);return;}
 if(/fan|radial/.test(pattern)){const tall=pattern.includes('grid')||pattern==='dense-fan',base=tall?.65:0;const rings=pattern.includes('2')||pattern==='dense-fan'?2:pattern.includes('1')||pattern==='fan-grid'||pattern==='curved-fan'?1:0;if(tall){L(0,base,1,base);L(0,.33,1,.33);let n=pattern==='dense-fan'?5:3;for(let i=1;i<n;i++)L(i/n,0,i/n,base);}for(let i=1;i<=3;i++){const a=Math.PI*i/4;L(.5,base,.5+.60*Math.cos(a),base+(1-base)*1.15*Math.sin(a));}for(let i=1;i<=rings;i++){let q=pattern==='fan1-wide'?.62:i/(rings+1);curve(c,b+h*base,w*.5*q,h*(1-base)*q);}return;}
}
// A window is a true solid wall surround with an empty shaped hole, frame rings,
// translucent glazing and individual clipped mullions. Open sashes rotate separately.
export function windowGeometry(o,w,h,wallColor='#d5c9b9',open=o.doorOpen===true){const s=windowReference(o);if(!s)return null;if(!(w>0&&h>0))return [];const f=safe(o.frameColor,s.frameColor),g=safe(o.color,s.color),p=profile(s.profile,w,h),parts=[];
 const add=(points,color,depth,z=0,alpha=1,holes=[],pose=null)=>{if(points.length>=3&&area(points)>1e-8)parts.push({points,holes:holes.filter(q=>q.length>=3&&area(q)>1e-8),color,depth,z,alpha,pose});};
 const ring=(outer,inner,color,depth,z=0,pose=null)=>add(outer,color,depth,z,1,[inner],pose);
 const thick=Math.min(s.pattern==='deep'?.095:.058,w*.115,h*.115),inner=inset(p,thick);
 if(inner.length<3)return [];
 ring(rect(0,0,w,h),p,safe(wallColor,'#d5c9b9'),.18);
 ring(p,inner,f,s.pattern==='deep'?.24:.18);
 for(const cell of sashRegions(s,inner)){
  const poly=cell.poly,bb=bounds(poly),sash=Math.min(.028,(bb.r-bb.l)*.09,(bb.t-bb.b)*.09),clear=inset(poly,sash),pose=open&&cell.axis?{axis:cell.axis,x:cell.x,y:cell.y,angle:cell.axis==='x'?-Math.PI/3:cell.hinge==='right'?Math.PI/2.7:-Math.PI/2.7}:null;
  const col=s.pattern.includes('black')?black:f;if(clear.length<3){add(poly,col,.06,0,1,[],pose);continue;}
  ring(poly,clear,col,.065,0,pose);
  if(s.pattern==='louver'){for(let i=0;i<20;i++){const q=region(clear,bb.l,bb.b+(bb.t-bb.b)*i/20,bb.r,bb.b+(bb.t-bb.b)*(i+.72)/20);add(q,col,.075,0,1,[],pose);}}
  else {add(clear,g,.018,0,.40,[],pose);let pat=s.pattern;
   // Sash divisions already provide the major vertical mullions.
   if(s.operation==='double'||s.operation==='triple'){if(pat==='2x1'||pat==='3x1')pat='plain';else if(pat.includes('twin-six'))pat='2x3';else if(pat.includes('twin-top'))pat='top2';else if(pat.includes('triple-colonial'))pat='2x4';}
   if(s.operation==='central-double'||s.operation==='side-double')pat=cell.axis?'plain':s.operation==='central-double'?'plain':'1x3';
   if(s.operation.startsWith('lower-'))pat=cell.axis?'plain':s.profile==='arch'?'fan0':s.profile==='gable'?'2x1':'plain';
   if(s.operation==='top-awnings')pat=cell.axis?'prairie':'plain';
   decorate(pat,clear,(q,holes=[])=>add(q,col,.045,0,1,holes,pose));}
  if(cell.axis){const y=cell.axis==='x'?bb.b+sash*2:(bb.b+bb.t)/2,x=cell.hinge==='right'?bb.l+sash*2:bb.r-sash*2,handle=region(poly,x-.012,y-.045,x+.012,y+.045);add(handle,'#8c8376',.055,.052,1,[],pose);}
 }
 if(s.operation==='shutters'){const panelW=w*.495;for(const [left,right] of [[true,false],[false,true]]){const x=left?0:w-panelW,poly=rect(x,.025,x+panelW,h-.025),pose=open?{axis:'y',x:left?0:w,y:0,angle:left?-Math.PI*.62:Math.PI*.62}:null;add(poly,f,.055,.115,1,[],pose);for(const yy of [.2,.55,.9])add(rect(x+.02,h*yy-.012,x+panelW-.02,h*yy+.012),'#4c382c',.025,.15,1,[],pose);}}
 return parts;
}
// Conservative swept footprint for the existing collision system. No wall cut
// schema changes are needed; the opening remains a conventional Window.
export function windowSweep(o){
 if(!isOperableWindow(o)||o.doorOpen!==true)return [];
 const horizontal=Math.abs(o.w)>=Math.abs(o.h),w=Math.max(o.w,o.h),h=Math.max(.4,Math.min(1.85,Number(o.height)||1.2)),a=horizontal?o.x:o.y,coord=horizontal?o.y+o.h/2:o.x+o.w/2,groups=new Map();
 for(const p of windowGeometry(o,w,h)){if(!p.pose)continue;const key=JSON.stringify(p.pose),q=groups.get(key)||{pose:p.pose,parts:[]};q.parts.push(p);groups.set(key,q);}
 const out=[];for(const {pose,parts} of groups.values()){
  let lo=Infinity,hi=-Infinity,z0=Infinity,z1=-Infinity;
  for(let j=0;j<=18;j++){const theta=pose.angle*j/18,c=Math.cos(theta),s=Math.sin(theta);for(const p of parts)for(const [u,v] of p.points)for(const z of [p.z-p.depth/2,p.z+p.depth/2]){
   const x=pose.axis==='y'?pose.x+(u-pose.x)*c+z*s:u,zz=pose.axis==='y'?-(u-pose.x)*s+z*c:(v-pose.y)*s+z*c;
   lo=Math.min(lo,x);hi=Math.max(hi,x);z0=Math.min(z0,zz);z1=Math.max(z1,zz);
  }}
  const pad=.012;lo-=pad;hi+=pad;z0-=pad;z1+=pad;
  out.push(horizontal?{type:'Vehicle',x:a+lo,y:coord+z0,w:hi-lo,h:z1-z0,angle:0}:{type:'Vehicle',x:coord-z1,y:a+lo,w:z1-z0,h:hi-lo,angle:0});
 }
 return out;
}
export function windowArt(o){const s=windowReference(o);if(!s)return null;const w=o.width||s.width,h=o.height||s.height,scale=Math.min(96/w,76/h),x=60-w*scale/2,y=89,pts=q=>q.map(([a,b],i)=>`${i?'L':'M'}${(x+a*scale).toFixed(2)} ${(y-b*scale).toFixed(2)}`).join('')+'Z';const parts=windowGeometry(o,w,h,'#77736d',false);return `<svg class="hc-door-art" viewBox="0 0 120 104" aria-hidden="true" focusable="false"><path d="M8 90H112" stroke="currentColor" stroke-opacity=".25"/>${parts.map(p=>`<path d="${[p.points,...p.holes].map(pts).join('')}" fill="${p.color}" fill-rule="evenodd" opacity="${p.alpha}"/>`).join('')}</svg>`;}
