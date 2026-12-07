// Reference-inspired single hinged door collection. All dimensions are metres.
// Catalogue IDs persist in existing plans; no plan schema change is required.
const rows = [
 ['Mahogany long pull','solid','#743e2b','#683522','pull'],
 ['Charcoal entry with sidelights','solid','#303233','#303233','pull','both'],
 ['Slim black glass with transom','glass','#373838','#373838','lever','transom'],
 ['Frameless natural timber','solid','#c89053','#c89053','minimal'],
 ['Black aluminium full glass','glass','#333738','#333738','lever'],
 ['Slim black glazed swing','glass','#35383a','#35383a','minimal'],
 ['Black inset glass accent','smallglass','#292b2d','#292b2d','lever'],
 ['Oak upper glass and panel','upper','#d4b383','#d4b383','lever'],
 ['Oak arched French glass','archglass','#d8b98b','#d8b98b','lever'],
 ['Taupe four horizontal glass panels','glass4','#9e896a','#9e896a','lever'],
 ['Black two-panel glazed door','glass2','#303031','#303031','lever'],
 ['Black three silver inlays','inlay3','#303031','#303031','lever'],
 ['Oak entry with glazed sidelight','solid','#cfa56c','#cfa56c','pull','left'],
 ['Dark brown plain pivot-look','solid','#453a31','#453a31','minimal'],
 ['Light oak recessed panel','panel1','#cfb68d','#cfb68d','minimal'],
 ['Natural oak vertical grain','grain','#9d8053','#9d8053','lever'],
 ['Grey slab white frame','solid','#635e57','#f2eee5','pull'],
 ['Mahogany blue glass upper','upperblue','#79503a','#f0e9dd','lever'],
 ['Redwood large glass inset','largeglass','#95573c','#95573c','lever'],
 ['Mahogany three glass inserts','insert3','#733e2c','#733e2c','lever'],
 ['Mahogany vertical glass strip','strip','#683d2d','#683d2d','lever'],
 ['Charcoal flush door','solid','#383838','#383838','lever'],
 ['White flush door black knob','solid','#f1eee5','#d9d7ce','knob'],
 ['Black industrial glass with sidelights','grid3','#303536','#303536','lever','both'],
 ['Dark walnut slim slab','solid','#4c372b','#4c372b','lever'],
 ['Black French entry with sidelights','french','#303333','#303333','pull','both'],
 ['Burgundy traditional two panel','panel2','#633a34','#633a34','lever'],
 ['Golden walnut flush door','grain','#80532d','#80532d','lever'],
 ['Mahogany arched French glass','archglass','#78432e','#78432e','lever'],
 ['Pale oak arched French door','archglass','#e0c498','#e0c498','lever'],
 ['White minimalist flush','solid','#f5f3ee','#e4e2db','minimal'],
 ['Taupe modern long handle','solid','#81766a','#81766a','pull'],
 ['Cream two recessed panels','panel2','#e5d7b7','#e5d7b7','lever'],
 ['Charcoal two recessed panels','panel2','#343331','#343331','lever'],
 ['Black three recessed panels','panel3','#363737','#363737','lever'],
 ['White frosted upper glass','upper','#f0efea','#f0efea','minimal']
];
const specs = rows.map(([name,pattern,color,frameColor,handle,extra],i)=>({id:`door-reference-${String(i+1).padStart(2,'0')}`,name,pattern,color,frameColor,handle,extra:extra||'',tool:'Door',style:'single',detail:'Wall opening',width:extra==='both'?1.55:extra==='left'?1.25:.9,height:extra==='transom'?2.45:2.1,template:{label:name}}));
// Eleven double-door references. Each opening contains two independently hinged leaves.
const doubleRows = [
 ['Natural oak double recessed panel','panel3','#dec59c','#dec59c','lever',1.55],
 ['Black three-light French double','double-grid3','#303333','#f0eee8','pull',1.55],
 ['Black curved arch double','double-arch','#292c2b','#f3f0e9','knob',1.65],
 ['Cream flush double with white frame','solid','#e1d7c4','#e9e7df','lever',1.55],
 ['Mahogany five-light glazed double','double-grid5','#703c34','#703c34','lever',1.55],
 ['Black industrial six-light double','double-grid6','#303333','#e7d7b6','pull',1.65],
 ['White minimalist double','solid','#f5f4ef','#f5f4ef','minimal',1.55],
 ['Redwood arched French double','double-french-arch','#a85f41','#a85f41','lever',1.75],
 ['Walnut perforated screen double','double-lattice','#79563b','#79563b','lever',1.65],
 ['Wide black curved arch double','double-arch','#292c2b','#f3f0e9','knob',1.9],
 ['Wide cream flush double','solid','#e1d7c4','#e9e7df','lever',1.9]
];
for(const [i,[name,pattern,color,frameColor,handle,width]] of doubleRows.entries())specs.push({id:`door-double-reference-${String(i+1).padStart(2,'0')}`,name,pattern,color,frameColor,handle,extra:'',tool:'Door',style:'double',detail:'Wall opening',width,height:2.1,template:{label:name}});
// Sliding collection: all reference cards, including size variants. Dimensions in metres.
const slidingRows = [
 ['Walnut three-light barn slider','grid3','#79523a','barn',1.0],
 ['Walnut double Z-braced barn','brace','#79503a','barn-double',1.8],
 ['Silver clear pocket door','clear','#bfc1bf','pocket',.9],
 ['Silver wide pocket door','clear','#b9bbb9','pocket',1.05],
 ['Silver narrow pocket door','clear','#c4c6c4','pocket',.75],
 ['Silver double pocket opening','clear','#c0c2bf','pocket-double',1.6],
 ['Honey oak pocket door','clear','#c89b58','pocket',.9],
 ['Dark walnut top-glazed barn slider','upper','#69432e','barn',1.0],
 ['Espresso five-light shoji slider','shoji5','#48342b','bypass',1.8],
 ['Redwood centre-opening shoji','shoji-grid','#ad654b','centre',3.2],
 ['Silver French grid slider','french','#c3c5c3','bypass',1.8],
 ['Silver two-tone panel slider','split','#c2c1bc','bypass',1.8],
 ['Silver blue-glass double pocket','blue','#b5b9bf','pocket-double',1.6],
 ['Ivory double pocket slider','clear','#d5d4cd','pocket-double',1.8],
 ['Wide silver French slider','french','#c0c2bf','bypass',2.1],
 ['Ivory frosted panel slider','frost','#d2d1c9','bypass',1.8],
 ['Redwood shoji grid slider','shoji-grid','#ab6349','bypass',2.4],
 ['Black slim-line glass slider','slim','#292a28','bypass',1.8],
 ['Oak half-frosted glazed slider','split','#bd9457','bypass',1.8],
 ['Espresso five-light glass slider','grid5','#473a32','bypass',2.1],
 ['Black French barn slider','french','#303432','barn',1.0],
 ['Black half-panel French barn slider','half-french','#343635','barn',1.0],
 ['Natural oak double barn slab','solid','#c99d5f','barn-double',1.8],
 ['Fluted oak barn slider','fluted','#c59a5b','barn',1.0],
 ['Walnut centre-opening slatted slider','slatted','#694a35','centre',3.2],
 ['Black privacy blind slider','blind','#303130','bypass',1.8],
 ['Compact silver pocket slider','clear','#bfc1bf','pocket',.70],
 ['Standard silver pocket slider','clear','#c5c6c3','pocket',.80],
 ['Natural oak narrow pocket slider','clear','#c69c60','pocket',.80],
 ['Extra-wide silver pocket slider','clear','#c4c6c3','pocket',1.2],
 ['Silver pocket slider with dark pull','clear','#b8bab8','pocket',.95],
 ['Cream double braced barn slider','brace','#eadbb9','barn-double',1.8],
 ['Golden oak privacy blind slider','blind','#b89157','bypass',1.8],
 ['Walnut four-panel blue glass slider','blue','#76503a','centre',3.0],
 ['Redwood two-tone glass slider','split','#ac6347','bypass',2.4],
 ['White French grid slider','french','#e0dfd8','bypass',1.8],
 ['Silver blue pocket slider','blue','#bec2c4','pocket',.9],
 ['Silver double clear pocket slider','clear','#c9cbc7','pocket-double',1.7],
 ['Golden oak two-tone glass slider','split','#c19b60','bypass',2.0],
 ['Black industrial grid slider','french','#2d302e','bypass',2.0],
 ['Golden oak wide pocket slider','clear','#c9a368','pocket',1.1],
 ['Wide silver double pocket opening','clear','#c2c5c1','pocket-double',2.4],
 ['Black industrial right-hand slider','french','#303130','bypass-right',2.0],
 ['White frosted two-panel slider','frost','#deded8','bypass',2.0]
];
for(const [i,[name,pattern,color,mechanism,width]] of slidingRows.entries())specs.push({id:`door-sliding-reference-${String(i+1).padStart(2,'0')}`,name,pattern,color,frameColor:color,mechanism,extra:'',tool:'Door',style:'sliding',detail:'Wall opening',width,height:2.1,template:{label:name}});

// IDEARE folding reference collection; stable IDs keep older saved plans intact.
const foldingRows = [
 ['Pale oak glass bifold','clear','#dfc694','#e7d5a8',2,'left',1.65,'#30312e'],
 ['Silver frosted bifold','frost','#c9cbc8','#bdbfba',2,'left',1.65,'#bdbfba'],
 ['Golden oak glazed bifold','frost','#bc9255','#b98b50',2,'right',1.65,'#b98b50'],
 ['Walnut compact folding door','solid','#a8734f','#a8734f',2,'left',.90,'#a8734f'],
 ['Silver accordion partition','accordion','#aaa9a3','#b4b3ae',10,'left',1.65,'#b4b3ae'],
 ['Walnut woven lattice folding doors','woven','#795437','#765034',4,'split',1.85,'#765034'],
 ['Black aluminium glass bifold','clear','#333534','#252827',2,'left',1.80,'#252827'],
 ['Oak four-panel stacking glass door','clear','#bc9157','#bd9359',4,'right',3.20,'#bd9359'],
 ['Silver four-panel stacking door','frost','#bfc0b9','#bfc0b9',4,'left',3.20,'#bfc0b9'],
 ['Taupe narrow recessed bifold','recessed','#a8a296','#c8c4b9',2,'right',.90,'#c8c4b9'],
 ['Ivory compact recessed bifold','recessed','#ddd9ce','#d1cec3',2,'left',.90,'#d1cec3'],
 ['Wide taupe solid folding partition','solid','#a7a298','#d8d5ca',4,'left',3.20,'#d8d5ca']
];
for(const [i,[name,pattern,color,frameColor,count,stack,width,trackColor]] of foldingRows.entries()) specs.push({id:`door-folding-reference-${String(i+1).padStart(2,'0')}`,name,pattern,color,frameColor,count,stack,trackColor,extra:'',tool:'Door',style:'folding',detail:'Wall opening',width,height:2.1,template:{label:name}});

// IDEARE_ARCH_COLLECTION_20261207 — open passages, not operable door leaves.
const archRows = [
 ['Natural oak rectangular portal','square','#c4af8c',1.55,2.25,.10,.09,.00],
 ['Dark walnut Roman arch','roman','#674630',.95,2.30,.10,.07,.24],
 ['Dark timber pointed arch surround','pointed','#44352b',2.35,2.35,.31,.08,.23],
 ['Black rounded-corner arch','rounded','#292b2b',.95,2.25,.085,.065,.18],
 ['Glazed timber segmental arch','glazed','#a5774c',2.20,2.35,.23,.09,.12],
 ['Stone arch with warm brass reveal','stone','#96938b',1.60,2.35,.14,.065,.31]
];
for(const [i,[name,pattern,color,width,height,jamb,header,rise]] of archRows.entries())specs.push({id:`door-arch-reference-${String(i+1).padStart(2,'0')}`,name,pattern,color,frameColor:color,width,height,jamb,header,rise,extra:'',tool:'Door',style:'arch',detail:'Open passage',template:{label:name}});

// Entry collection: separate catalogue grouping, existing single/double pose schema.
const entryRows = [
 ['Natural oak tall-glass double','tallglass','#b8a486','#b8a486','double',1.75,2.15,'','', '#c4d0d0'],
 ['Charcoal entrance with slim sidelights','solid','#30312f','#30312f','single',1.65,2.15,'both','', '#8c999b'],
 ['Walnut horizontal glazed double','horizontal','#69462e','#69462e','double',1.85,2.15,'','', '#849395'],
 ['Walnut segmental French double','french','#704b37','#e3dfd4','double',1.9,2.35,'','segment', '#b5c4c5'],
 ['Walnut Roman arched entrance','recessed','#674532','#e4e1d9','single',1.05,2.35,'','roman'],
 ['Walnut glazed entrance white casing','tallglass','#684b3a','#e3e0d9','single',1.05,2.15,'',''],
 ['Ivory six-light entrance','french','#efe0bd','#f5e8cd','single',1.0,2.15,'','', '#82aec5'],
 ['Beige Roman arch glazed entrance','upper','#bba988','#bba988','single',1.0,2.35,'','roman'],
 ['Sand oak Roman arched double','recessed','#b9a789','#b9a789','double',1.8,2.45,'','roman'],
 ['Taupe three-light entrance','three','#b5a88d','#b5a88d','single',1.0,2.15,'',''],
 ['Black French double with sidelights','french','#303332','#303332','double',2.35,2.2,'both',''],
 ['Oak segmental French entrance','french','#c3ad89','#c3ad89','single',1.05,2.3,'','segment'],
 ['Natural oak French double','french','#bba789','#bba789','double',1.75,2.15,'',''],
 ['Oak raised-panel double entrance','recessed','#b9a483','#b9a483','double',1.75,2.15,'',''],
 ['Oak tall-glass panel double','upperlong','#c2af8e','#c2af8e','double',1.75,2.15,'',''],
 ['Walnut glazed entrance with sidelights','horizontal','#76523b','#76523b','single',1.65,2.15,'both',''],
 ['Taupe entrance with transom and sidelights','solid','#817768','#817768','single',1.7,2.5,'both-transom',''],
 ['Ivory blue-glass entrance and sidelight','upper','#f1e2c3','#f1e2c3','single',1.4,2.15,'right','', '#75a8c5'],
 ['Golden oak traditional entrance','recessed','#9c794a','#9c794a','single',1.05,2.15,'',''],
 ['Terracotta three-light entrance and transom','topthree','#a34e39','#e9e7df','single',1.05,2.5,'transom',''],
 ['Ivory entrance with blue lattice sidelight','french','#f2ead7','#f2ead7','single',1.45,2.15,'right-grid','', '#78a9c6'],
 ['Oak entrance with twin narrow sidelights','recessed','#b6a183','#b6a183','single',1.75,2.15,'both','']
];
for(const [i,[name,pattern,color,frameColor,style,width,height,extra,arch,tint]] of entryRows.entries())specs.push({id:`door-entry-reference-${String(i+1).padStart(2,'0')}`,name,pattern,color,frameColor,style,width,height,extra,arch,tint:tint||'#b9cbd0',tool:'Door',detail:'Wall opening',entry:true,template:{label:name}});

export const referenceDoors=specs;
const lookup=new Map(specs.map(s=>[s.id,s]));
export const referenceDoor=o=>lookup.get(o?.catalogueId||o?.id);
const safe=(c,f)=>/^#[0-9a-f]{6}$/i.test(c||'')?c:f;
// IDEARE_DOOR_REFINEMENT_V1: model gaps are in metres; retain a small working reveal.
export const hingedLeafWidth=span=>Math.max(.001,span-Math.min(.002,span*.04));
function doorTone(color,mul){const c=safe(color,'#80684e');return '#'+[1,3,5].map(i=>Math.min(255,Math.max(0,Math.round(parseInt(c.slice(i,i+2),16)*mul))).toString(16).padStart(2,'0')).join('');}
// Fractions of the clear opening, excluding the two 70mm outer jambs.
export function doorLayout(o){const s=referenceDoor(o);if(s?.entry){const e=s.extra,both=e.startsWith('both');return {left:both?.17:0,right:both?.17:e.startsWith('right')?.26:0,top:e.includes('transom')?.17:0};}return {left:s?.extra==='both'?.20:s?.extra==='left'?.27:0,right:s?.extra==='both'?.20:0,top:s?.extra==='transom'?.19:0};}
// A shared set of leaf parts for the SVG and actual 3D mesh. Coordinates are
// normalized from hinge edge and floor; glass is real translucent geometry.
export function doorParts(o){const s=referenceDoor(o);if(!s)return null;const c=safe(o.color,s.color),f=safe(o.frameColor,s.frameColor),g=s.pattern==='upperblue'?'#83b5ce':'#b9d1d3',metal=s.handle==='knob'?'#242321':'#b8aa91',p=[];
 const add=(x,y,w,h,color=c,depth=.055,z=0,alpha=1)=>{if(w>0&&h>0)p.push({x,y,w,h,color,depth,z,alpha});};
 const solid=(x=0,y=0,w=1,h=1)=>add(x,y,w,h);
 const glass=(x,y,w,h)=>{
  add(x,y,w,h,g,.022,0,s.id.endsWith('36')?.7:.48);
  // Raised glazing beads sit on both faces; leave the intended clear pane intact.
  const bx=Math.min(.012,w*.12),by=Math.min(.006,h*.12),bead=doorTone(c,1.13);
  for(const z of [-.030,.030]){add(x,y,bx,h,bead,.012,z);add(x+w-bx,y,bx,h,bead,.012,z);add(x+bx,y,w-2*bx,by,bead,.012,z);add(x+bx,y+h-by,w-2*bx,by,bead,.012,z);}
 };
 function grid(x,y,w,h,cols,rs){glass(x,y,w,h);for(let j=1;j<cols;j++)add(x+w*j/cols-.014,y,.028,h,f,.055);for(let j=1;j<rs;j++)add(x,y+h*j/rs-.009,w,.018,f,.055);}
 function aperture(x,y,w,h,cols=1,rs=1){solid(0,0,x,1);solid(x+w,0,1-x-w,1);solid(x,0,w,y);solid(x,y+h,w,1-y-h);grid(x,y,w,h,cols,rs);}
 function panel(y,h){for(const side of [-1,1]){const z=side*.031,shadow=doorTone(c,.74),lip=doorTone(c,1.15);add(.13,y,.74,.012,shadow,.012,z);add(.13,y+h,.74,.012,shadow,.012,z);add(.13,y,.025,h,shadow,.012,z);add(.845,y,.025,h,shadow,.012,z);add(.155,y+.012,.69,.005,lip,.007,side*.038);add(.155,y+h-.005,.69,.005,lip,.007,side*.038);add(.155,y+.012,.009,h-.012,lip,.007,side*.038);add(.836,y+.012,.009,h-.012,lip,.007,side*.038);}}
 // Double-door grids keep the leaf finish distinct from the outer jamb.
 function doubleGlazing(cols,rs,arch=false){
  const x=.065,y=.12,w=.87,h=.83;
  solid(0,0,x,1);solid(x+w,0,1-x-w,1);solid(x,0,w,y);solid(x,y+h,w,1-y-h);glass(x,y,w,h);
  for(let j=1;j<cols;j++)add(x+w*j/cols-.013,y,.026,h,c,.055);
  for(let j=1;j<rs;j++)add(x,y+h*j/rs-.009,w,.018,c,.055);
  if(arch){ // stepped curved muntin, mirrored naturally by the two hinges
   const count=20,rise=.25;
   for(let j=0;j<count;j++){const u=j/count,v=(j+1)/count,mid=(u+v)/2;
    const yy=y+h-rise+rise*Math.sqrt(Math.max(0,1-(1-mid)**2));
    add(x+u*w,yy-.012,w/count+.008,.024,c,.06);}
  }
 }
 function lattice(){
  // Actual open apertures, not a printed dot texture. Low mesh count via continuous rails.
  const side=.09,lower=.08,upper=.94,cols=4,rs=10,rail=.024;
  solid(0,0,side,1);solid(1-side,0,side,1);solid(side,0,1-2*side,lower);solid(side,upper,1-2*side,1-upper);
  for(let j=1;j<cols;j++)solid(side+(1-2*side)*j/cols-.026,lower,.052,upper-lower);
  for(let j=1;j<rs;j++)solid(side,lower+(upper-lower)*j/rs-rail/2,1-2*side,rail);
 }
 switch(s.pattern){
 case 'double-grid3':doubleGlazing(1,3);break;
 case 'double-grid5':doubleGlazing(1,5);break;
 case 'double-grid6':doubleGlazing(2,3);break;
 case 'double-arch':doubleGlazing(1,1,true);break;
 case 'double-french-arch':doubleGlazing(2,5,true);break;
 case 'double-lattice':lattice();break;
 case 'glass':case 'glass2':case 'glass4':case 'grid3':case 'french':{const n=s.pattern==='glass2'?2:s.pattern==='glass4'?4:s.pattern==='grid3'?3:s.pattern==='french'?3:1;aperture(.075,s.pattern==='french'?.27:.045,.85,s.pattern==='french'?.66:.91,s.pattern==='french'?2:1,n);break;}
 case 'upper':case 'upperblue':case 'largeglass':case 'smallglass':case 'strip':case 'archglass':{const x=s.pattern==='strip'?.20:s.pattern==='smallglass'?.12:.15,y=s.pattern==='smallglass'?.49:s.pattern==='strip'?.12:s.pattern==='largeglass'?.18:.39,w=s.pattern==='strip'?.24:s.pattern==='smallglass'?.45:.70,h=s.pattern==='smallglass'?.12:s.pattern==='strip'?.78:s.pattern==='largeglass'?.72:.53;aperture(x,y,w,h,s.pattern==='archglass'?2:1,s.pattern==='archglass'?3:1);if(s.pattern==='upper'||s.pattern==='archglass')panel(.08,.22);break;}
 case 'insert3':{solid(0,0,.19,1);solid(.81,0,.19,1);let last=0;for(const y of [.20,.45,.70]){solid(.19,last,.62,y-last);glass(.19,y,.62,.13);last=y+.13;}solid(.19,last,.62,1-last);break;}
 default:solid();if(s.pattern==='panel1')panel(.10,.79);if(s.pattern==='panel2'){panel(.08,.32);panel(.49,.42);}if(s.pattern==='panel3')for(const y of [.08,.38,.68])panel(y,.23);if(s.pattern==='inlay3')for(const y of [.26,.50,.74])for(const z of [-.03,.03])add(.05,y,.9,.006,'#c5c4bf',.012,z);if(s.pattern==='grain')for(let j=1;j<7;j++)for(const z of [-.029,.029])add(j/7,0,.005,1,f,.006,z,.42);
 }
 const hw=s.handle==='knob'?.045:s.handle==='pull'?.035:.095,hh=s.handle==='pull'?.36:s.handle==='knob'?.025:.022;
 // Two-sided escutcheon and grip; the hardware is separate from the leaf.
 for(const side of [-1,1]){
  const z=side*.034,base=doorTone(metal,.77);
  if(s.handle==='pull'){
   for(const y of [.34,.64]){add(.865,y,.031,.025,base,.018,z);add(.873,y,.015,.021,metal,.030,side*.054);}
   add(.88-hw/2,.49-hh/2,hw,hh,metal,.025,side*.071);
  }else{
   add(.854,.469,.045,.045,base,.018,z);add(.868,.48,.022,.022,metal,.030,side*.052);
   add(.88-hw/2,.49-hh/2,hw,hh,metal,.027,side*.068);
  }
 }
 return p;
}
// Shared physical panel positions and components for thumbnails and the 3D scene.
export function slidingReference(o){const s=referenceDoor(o);return s?.style==='sliding'?s:null;}
function slidePanels(s,clear,open){
 const mode=s.mechanism,half=clear/2;
 if(mode==='barn'||mode==='pocket')return [{u:open?-clear:0,w:clear,z:mode==='barn'?.155:0,moving:true,flip:false}];
 if(mode==='barn-double'||mode==='pocket-double')return [{u:open?-half:0,w:half,z:mode==='barn-double'?.155:0,moving:true,flip:false},{u:open?clear:half,w:half,z:mode==='barn-double'?.155:0,moving:true,flip:true}];
 if(mode==='centre'){const q=clear/4;return [{u:0,w:q,z:-.043,moving:false},{u:open?0:q,w:q,z:.043,moving:true},{u:open?3*q:2*q,w:q,z:.043,moving:true,flip:true},{u:3*q,w:q,z:-.043,moving:false,flip:true}];}
 const right=mode==='bypass-right';return [{u:right?half:0,w:half,z:-.043,moving:false},{u:open?(right?half:0):(right?0:half),w:half,z:.043,moving:true,flip:!right}];
}
// x coordinates measure along the opening from its left jamb. y is floor height.
export function slidingGeometry(o,len,height,open=o.doorOpen===true){
 const s=slidingReference(o);if(!s)return null;
 const c=safe(o.color,s.color),f=safe(o.frameColor,s.frameColor),clear=Math.max(.04,len-.14),h=Math.max(.05,height-.09),parts=[];
 const add=(u,y,w,hh,z,d,color,alpha=1)=>{if(w>0&&hh>0)parts.push({u,y,w,h:hh,z,d,color,alpha});};
 const barn=s.mechanism.startsWith('barn');
 const pocket=s.mechanism.startsWith('pocket');
 for(const panel of slidePanels(s,clear,open)){
  const gap=Math.min(.004,panel.w*.08),w=Math.max(.001,panel.w-gap),z=panel.z,base=.07+panel.u+gap/2;
  const put=(x,y,ww,hh,color=c,depth=.045,alpha=1,offset=0)=>{if(panel.flip)x=1-x-ww;add(base+(x+ww/2)*w,.035+(y+hh/2)*h,ww*w,hh*h,z+offset,depth,color,alpha);};
  const fill=(x=0,y=0,ww=1,hh=1)=>put(x,y,ww,hh);
  const glazed=(x,y,ww,hh,cols=1,rows=1,tint='#c8dadd',alpha=.25)=>{
   put(x,y,ww,hh,tint,.018,alpha);
   const bx=Math.min(.009,ww*.1),by=Math.min(.005,hh*.1),bead=doorTone(f,1.13);
   for(const side of [-1,1]){const off=side*.024;put(x,y,bx,hh,bead,.010,1,off);put(x+ww-bx,y,bx,hh,bead,.010,1,off);put(x+bx,y,ww-2*bx,by,bead,.010,1,off);put(x+bx,y+hh-by,ww-2*bx,by,bead,.010,1,off);}
   for(let i=1;i<cols;i++)put(x+ww*i/cols-.012,y,.024,hh,f);
   for(let i=1;i<rows;i++)put(x,y+hh*i/rows-.008,ww,.016,f);
  };
  const frame=(x=.06,y=.045,ww=.88,hh=.91)=>{put(0,0,x,1,f);put(x+ww,0,1-x-ww,1,f);put(x,0,ww,y,f);put(x,y+hh,ww,1-y-hh,f);};
  switch(s.pattern){
   case 'solid':fill();break;
   case 'brace':fill();for(const y of [.08,.49,.9])put(.06,y,.88,.035,f,.02,1,.028);for(let i=0;i<20;i++){const t=i/20;put(.08+t*.8,.09+t*.80,.052,.055,f,.02,1,.028);}break;
   case 'fluted':fill();for(let i=1;i<18;i++)put(i/18-.009,0,.018,1,f,.012,1,.026);break;
   case 'upper':frame(.06,.62,.88,.32);glazed(.06,.62,.88,.32,3,1);break;
   case 'half-french':frame(.06,.28,.88,.67);glazed(.06,.28,.88,.67,2,3);break;
   case 'slatted':fill();for(const y of [.03,.67])for(let i=1;i<13;i++)put(i/13-.012,y,.024,.30,f,.014,1,.027);break;
   case 'blind':frame();glazed(.06,.045,.88,.91,1,1,'#b5c6c8',.35);put(.06,.46,.88,.49,'#e4e0d6',.019,1,.014);for(let i=0;i<13;i++)put(.06,.46+i*.037,.88,.006,'#aaa79e',.021,1,.017);break;
   case 'split':frame();glazed(.06,.045,.88,.91,1,1,'#c3c7c4',.45);put(.06,.65,.88,.305,'#aaa49a',.024,.88);break;
   default:{frame();const grid=s.pattern==='shoji-grid'?[5,7]:s.pattern==='french'?[3,5]:s.pattern==='grid3'?[1,3]:s.pattern==='grid5'||s.pattern==='shoji5'?[1,5]:s.pattern==='slim'?[3,1]:[1,1];const tint=s.pattern==='blue'?'#5e829e':s.pattern.startsWith('shoji')?'#f1dbad':s.pattern==='frost'?'#d0d2cd':'#c5d7d9';const alpha=s.pattern.startsWith('shoji')?.86:s.pattern==='frost'?.80:s.pattern==='blue'?.62:s.pattern==='clear'?.10:.32;glazed(.06,.045,.88,.91,...grid,tint,alpha);break;}
  }
  if(panel.moving){for(const side of [-1,1]){put(.845,.42,.064,.15,'#595a56',.010,1,side*.026);put(.86,.435,.035,.12,'#a8a49a',.023,1,side*.043);}if(barn){for(const x of [.16,.80]){put(x,.93,.045,.105,'#333432',.035,1,.045);add(base+x*w,.035+h+.035,.065,.065,z+.045,.045,'#30312e');}}}
 }
 if(barn){const side=s.mechanism==='barn-double'?clear/2:clear;const right=s.mechanism==='barn-double'?side:0;add(.07+(clear+right-side)/2,height+.015,clear+side+right+.14,.045,.155,.05,'#393831');}
 else if(!pocket)add(len/2,.018,Math.max(.05,len-.10),.036,0,.17,f);
 else add(len/2,height-.045,Math.max(.05,len-.10),.035,0,.11,f);
 return parts;
}
// Conservative plan footprint of external travel. Pocket panels share the host wall;
// barn panels run in front of it. Only reference external mechanisms use this check.
export function slidingTravel(o){
 const s=slidingReference(o);if(!s||!['barn','barn-double','pocket','pocket-double'].includes(s.mechanism))return null;
 const horizontal=Math.abs(o.w)>=Math.abs(o.h),len=horizontal?o.w:o.h,clear=Math.max(.04,len-.14),barn=s.mechanism.startsWith('barn'),both=s.mechanism.endsWith('double'),extension=both?clear/2:clear;
 const a=(horizontal?o.x:o.y)+.07-extension,b=(horizontal?o.x+o.w:o.y+o.h)-.07+(both?extension:0),coord=(horizontal?o.y+o.h/2:o.x+o.w/2)+(barn?.155:0),half=barn?.09:.035;
 return horizontal?{x:a,r:b,z:coord-half,b:coord+half}:{x:coord-half,r:coord+half,z:a,b};
}
function slidingReferenceArt(o){
 const s=slidingReference(o),len=o.width||s.width,height=o.height||s.height,f=safe(o.frameColor,s.frameColor),openParts=slidingGeometry(o,len,height,true),barn=s.mechanism.startsWith('barn'),pocket=s.mechanism.startsWith('pocket');
 // Pocket-door previews show a closed, visible panel rather than an empty frame.
 const parts=pocket?slidingGeometry(o,len,height,false):openParts;
 const min=Math.min(0,...parts.map(p=>p.u-p.w/2)),max=Math.max(len,...parts.map(p=>p.u+p.w/2)),scale=Math.min(72/height,100/(max-min)),ox=60-(min+max)*scale/2,oy=88;
 const rect=(x,y,w,h,color,alpha=1)=>`<rect x="${ox+x*scale}" y="${oy-(y+h)*scale}" width="${w*scale}" height="${h*scale}" fill="${color}" opacity="${alpha}"/>`;
 let art=rect(0,0,.07,height,f)+rect(len-.07,0,.07,height,f)+rect(0,height-.07,len,.07,f);
 for(const p of [...parts].sort((a,b)=>a.z-b.z))art+=rect(p.u-p.w/2,p.y-p.h/2,p.w,p.h,p.color,p.alpha);
 return `<svg class="hc-door-art" viewBox="0 0 120 104" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false"><path d="M8 89H112" stroke="currentColor" stroke-opacity=".3"/>${art}</svg>`;
}

// Folding geometry in local opening coordinates (u along wall, z across wall).
// Two linked leaves form a V; the travelling hinge stays on the track.
const defaultFold={pattern:'clear',color:'#7398a8',frameColor:'#414247',count:4,stack:'left',trackColor:'#414247',width:2.4,height:2.1};
export function foldingReference(o){const s=referenceDoor(o);return s?.style==='folding'?s:null;}
function foldingSpec(o){return foldingReference(o)||(o?.style==='folding'?defaultFold:null);}
export function foldingLeaves(o,len,fraction=o.doorOpen===true?1:0){
 const s=foldingSpec(o);if(!s||!Number.isFinite(len)||len<=.14)return [];
 const clear=len-.14,span=clear/s.count,theta=Math.max(0,Math.min(1,fraction))*78*Math.PI/180;
 const c=Math.cos(theta),v=Math.sin(theta),thickness=s.pattern==='accordion'?.024:.048,leaves=[];
 const chain=(count,right)=>{let u=right?len-.07:.07,z=0;const sign=right?-1:1;
  for(let j=0;j<count;j++){const du=sign*c,dz=j%2?-v:v;leaves.push({u,z,du,dz,width:span,thickness,index:j,end:j===count-1});u+=span*du;z+=span*dz;}
 };
 if(s.stack==='split'){chain(s.count/2,false);chain(s.count/2,true);}else chain(s.count,s.stack==='right');
 return leaves;
}
export function foldingTrackColour(o){const s=foldingSpec(o);return s?.trackColor==='#30312e'?'#30312e':safe(o.frameColor,s?.trackColor||'#414247');}
// Physical components per leaf. Both the SVG and the WebGL renderer use these.
export function foldingParts(o,leaf,height){
 const s=foldingSpec(o);if(!s)return [];
 const c=safe(o.color,s.color),f=safe(o.frameColor,s.frameColor),w=Math.max(.001,leaf.width-Math.min(.003,leaf.width*.08)),h=Math.max(.02,height-.10),d=leaf.thickness,p=[];
 const put=(x,y,ww,hh,color=c,depth=d,alpha=1,z=0)=>{if(ww>0&&hh>0)p.push({x:(x+ww/2)*w+(leaf.width-w)/2,y:.04+(y+hh/2)*h,w:ww*w,h:hh*h,z,d:depth,color,alpha});};
 const border=(x=.08,y=.045)=>{put(0,0,x,1,f);put(1-x,0,x,1,f);put(x,0,1-2*x,y,f);put(x,1-y,1-2*x,y,f);};
 if(s.pattern==='clear'||s.pattern==='frost'){
  border();put(.08,.045,.84,.91,s===defaultFold?c:s.pattern==='frost'?'#c6c9c6':'#c6d8d9',.018,s.pattern==='frost'?.78:.28);
  for(const z of [-d/2,d/2]){const bead=doorTone(f,1.15);put(.08,.045,.016,.91,bead,.009,1,z);put(.904,.045,.016,.91,bead,.009,1,z);put(.096,.045,.808,.009,bead,.009,1,z);put(.096,.946,.808,.009,bead,.009,1,z);}
 }else if(s.pattern==='woven'){
  border(.11,.065);
  for(let i=1;i<7;i++)put(.11+.78*i/7-.014,.065,.028,.87,c,.026);
  for(let i=1;i<27;i++)put(.11,.065+.87*i/27-.005,.78,.010,c,.022);
  for(const y of [.33,.66])put(.10,y,.80,.035,f,d);
 }else if(s.pattern==='accordion'){
  put(0,0,1,1,c,d);put(.06,0,.10,1,f,.009,1,.014);put(.84,0,.10,1,f,.009,1,-.014);
 }else{
  put(0,0,1,1,c,d);
  if(s.pattern==='recessed')for(const z of [-d/2,d/2]){for(const y of [.10,.89])put(.14,y,.72,.015,f,.009,1,z);for(const x of [.14,.83])put(x,.10,.03,.805,f,.009,1,z);}
 }
 // Compact handles on the leading leaf and hinge knuckles at linked edges.
 if(leaf.end)for(const side of [-1,1]){put(.815,.44,.09,.14,'#655e52',.012,1,side*(d/2+.003));put(.84,.45,.045,.12,'#b0a28b',.025,1,side*(d/2+.020));}
 if(!leaf.end&&s.pattern!=='accordion')for(const y of [.15,.48,.81])put(.95,y,.035,.065,'#81796b',.055);
 return p;
}
function foldingReferenceArt(o){
 const s=foldingReference(o),len=o.width||s.width,height=o.height||s.height,f=safe(o.frameColor,s.frameColor),track=foldingTrackColour(o);
 const leaves=foldingLeaves(o,len,.64),scale=Math.min(70/height,96/(len+.20)),ox=60-len*scale*.5,oy=88;
 const project=(u,y,z)=>[ox+scale*(u+z*.42),oy-scale*(y-z*.21+u*.035)];
 const poly=(pts,c,alpha=1)=>`<polygon points="${pts.map(p=>p.map(v=>v.toFixed(2)).join(',')).join(' ')}" fill="${c}" opacity="${alpha}"/>`;
 const rect=(u,y,w,h,c,z=0)=>poly([project(u,y,z),project(u+w,y,z),project(u+w,y+h,z),project(u,y+h,z)],c);
 let art=rect(0,0,.07,height,f)+rect(len-.07,0,.07,height,f)+rect(0,height-.07,len,.07,f)+rect(0,0,len,.035,track);
 for(const leaf of [...leaves].sort((a,b)=>(a.z+a.dz*a.width/2)-(b.z+b.dz*b.width/2)))for(const p of foldingParts(o,leaf,height)){
  const at=(x,y)=>project(leaf.u+x*leaf.du-p.z*leaf.dz,y,leaf.z+x*leaf.dz+p.z*leaf.du);
  const x=p.x-p.w/2,y=p.y-p.h/2;art+=poly([at(x,y),at(x+p.w,y),at(x+p.w,y+p.h),at(x,y+p.h)],p.color,p.alpha);
 }
 return `<svg class="hc-door-art" viewBox="0 0 120 104" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">${art}</svg>`;
}

// Shared polygon cross-sections for the extruded 3D model and catalogue art.
export function referenceArch(o){const s=referenceDoor(o);return s?.style==='arch'?s:null;}
export function archGeometry(o,width,height){
 const s=referenceArch(o);if(!s)return null;
 const w=Number(width),h=Number(height);if(!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0)return [];
 const f=safe(o.frameColor,s.frameColor),parts=[],j=w*s.jamb,crown=h*(1-s.header),rise=h*s.rise;
 const push=(points,color=f,depth=.20,z=0,alpha=1)=>parts.push({points,color,depth,z,alpha});
 const rect=(x,y,ww,hh,color=f,depth=.20,z=0,alpha=1)=>{if(ww>0&&hh>0)push([[x,y],[x+ww,y],[x+ww,y+hh],[x,y+hh]],color,depth,z,alpha);};
 // Profile from left floor to right floor. The squared and rounded profiles
 // retain a level head; the other profiles use a continuous curved crown.
 function profile(inset=0,top=crown,r=rise){
  const left=j+inset,right=w-j-inset,half=(right-left)/2;
  const yAt=t=>{const a=Math.abs(t);if(s.pattern==='square')return top;
   if(s.pattern==='rounded'){const u=Math.max(0,(a-.43)/.57);return top-r+r*Math.sqrt(Math.max(0,1-u*u));}
   if(s.pattern==='pointed')return top-r+r*Math.pow(Math.max(0,1-a),.66);
   return top-r+r*Math.sqrt(Math.max(0,1-t*t));};
  const q=[[left,0]];
  for(let i=0;i<=48;i++){const t=-1+2*i/48;q.push([left+(t+1)*half,yAt(t)]);}
  q.push([right,0]);return q;
 }
 const body=profile();
 // A single concave polygon has an unobstructed, floor-level opening.
 const surround=[[0,0],[0,h],[w,h],[w,0],...body.slice().reverse()];
 function trim(thickness,color,depth,z){const t=Math.min(thickness,j*.65,h*s.header*.75),outer=profile(-t,crown+t,rise);push([...outer,...body.slice().reverse()],color,depth,z);}
 if(s.pattern==='glazed'){
  push(surround,'#54878a',.035,0,.60);
  const edge=Math.min(.065,w*.045,h*.045);
  rect(0,0,edge,h);rect(w-edge,0,edge,h);rect(0,h-edge,w,edge);
  // Solid lower pilasters, glazing above, and narrow mullions around the arch.
  rect(0,0,j,h*.23);rect(w-j,0,j,h*.23);
  for(const z of [-.107,.107]){
   trim(Math.min(.065,j*.26),f,.018,z);
   for(const y of [h*.23,h*.46,h*.69]){rect(edge,y,Math.max(.001,j-edge),edge*.48,f,.018,z);rect(w-j,y,Math.max(.001,j-edge),edge*.48,f,.018,z);}
   for(const x of [w*.36,w*.50,w*.64]){const t=(x-w/2)/(w/2-j),v=crown-rise+rise*Math.sqrt(Math.max(0,1-t*t));rect(x-edge*.19,v,edge*.38,h-v,f,.018,z);}
   for(const x of [j*.2,j*.5,j*.8,w-j*.8,w-j*.5,w-j*.2])rect(x,h*.025,Math.min(.009,w*.01),h*.18,'#88603e',.012,z);
  }
 }else{
  push(surround);
  if(s.pattern==='stone'){
   // Warm reveal is fixed to the design; outer stone follows the colour picker.
   trim(Math.min(.085,j*.45),'#b99963',.216,0);
  }
  if(s.pattern==='pointed'){
   for(const z of [-.106,.106])for(const side of [0,w-j])for(let k=1;k<=3;k++)rect(side+j*k/4,h*.07,Math.min(.012,j*.04),h*.75,'#382c24',.012,z);
  }
  if(s.pattern==='roman')for(const z of [-.106,.106])trim(Math.min(.024,j*.2),'#80583c',.012,z);
  if(s.pattern==='rounded')for(const z of [-.106,.106])for(const x of [0,w-j])rect(x,h*.72,j,.012,'#454747',.012,z);
 }
 return parts;
}
function archReferenceArt(o){
 const s=referenceArch(o),w=Number(o.width)||s.width,h=Number(o.height)||s.height,scale=Math.min(91/w,74/h),x=60-w*scale/2,y=88;
 const points=p=>p.map(([u,v])=>`${(x+u*scale).toFixed(3)},${(y-v*scale).toFixed(3)}`).join(' ');
 const parts=archGeometry(o,w,h).filter(p=>p.z>=0);
 return `<svg class="hc-door-art" viewBox="0 0 120 104" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false"><path d="M8 89H112" stroke="currentColor" stroke-opacity=".28"/>${parts.map(p=>`<polygon points="${points(p.points)}" fill="${p.color}" opacity="${p.alpha}"/>`).join('')}</svg>`;
}

// Entry-specific geometry. Coordinates are metres, with x along the opening.
export function entryReference(o){const s=referenceDoor(o);return s?.entry?s:null;}
function entrySize(o,w,h){const q=doorLayout(o),clear=Math.max(.04,w-.14),left=clear*q.left,right=clear*q.right,top=Math.max(.05,h-.09)*q.top;return {left,right,top,start:.07+left,span:clear-left-right,base:.035,leafH:Math.max(.04,h-.115-top)};}
function entryCrown(s,u){if(!s.arch)return 1;const t=s.style==='double'?u-1:2*u-1,r=s.arch==='roman'?.29:.14;return 1-r+r*Math.sqrt(Math.max(0,1-t*t));}
function entryPolygon(points,color,depth=.06,z=0,alpha=1){return {points,color,depth,z,alpha};}
function entryRect(x,y,w,h,c,d=.06,z=0,a=1){return entryPolygon([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],c,d,z,a);}
export function entryFixedParts(o,w,h){const s=entryReference(o);if(!s)return [];const q=entrySize(o,w,h),f=safe(o.frameColor,s.frameColor),c=safe(o.color,s.color),parts=[];
 const rect=(x,y,ww,hh,col=f,d=.06,z=0,alpha=1)=>{if(ww>1e-5&&hh>1e-5)parts.push(entryRect(x,y,ww,hh,col,d,z,alpha));};
 // Threshold plus independent fixed sidelights and top light.
 rect(.07,0,Math.max(.04,w-.14),.018,'#383532',.16);
 const side=(x,sw,right)=>{if(sw<.001)return;const edge=Math.min(.045,sw*.20),base=q.base,H=Math.max(.04,h-.07-base);rect(x,base,edge,H,f,.13);rect(x+sw-edge,base,edge,H,f,.13);
 const bottom=s.id.endsWith('17')?.35:.07,head=Math.min(.05,H*.08);rect(x+edge,base,sw-2*edge,H*bottom,c,.055);rect(x+edge,base+H*bottom,sw-2*edge,H*(1-bottom)-head,s.tint,.022,0,.48);rect(x+edge,base+H-head,sw-2*edge,head,f,.055);
 if(s.extra==='right-grid')for(let j=1;j<4;j++)rect(x+edge,base+H*bottom+(H*(1-bottom)-head)*j/4,sw-2*edge,.014,f,.045);
 };
 side(.07,q.left,false);side(w-.07-q.right,q.right,true);
 if(q.top>.001){const y=h-.07-q.top;rect(q.start,y,q.span,.035,f,.13);rect(q.start,y+.035,q.span,Math.max(0,q.top-.035),s.tint,.024,0,.42);}
 if(s.arch){
  // Rectangular wall cut is filled by the shaped head, not by an invisible blocking slab.
  const crown=t=>q.base+q.leafH*entryCrown(s,s.style==='double'?(t<=.5?t*2:(1-t)*2):t);
  const head=[[q.start,h-.07],[q.start+q.span,h-.07]];
  for(let j=48;j>=0;j--){const t=j/48;head.push([q.start+t*q.span,crown(t)+.005]);}
  parts.push(entryPolygon(head,f,.19));
  const trim=[];for(let j=0;j<=48;j++){const t=j/48;trim.push([q.start+t*q.span,crown(t)+.008]);}for(let j=48;j>=0;j--){const t=j/48;trim.push([q.start+t*q.span,Math.min(h-.07,crown(t)+.045)]);}
  // The crown's visible trim contrasts with the off-white surround.
  if(s.frameColor!==s.color)for(const z of [-.102,.102])parts.push(entryPolygon(trim,c,.012,z));
 }
 return parts;
}
// Clip every rectangular leaf detail to the same concave arched profile.
function entryClip(points,s){if(!s.arch)return points;let out=points;for(let j=0;j<40&&out.length;j++){const x=j/40,y=entryCrown(s,x),slope=(entryCrown(s,(j+1)/40)-y)*40,side=p=>y+slope*(p[0]-x)-p[1];const next=[];for(let k=0;k<out.length;k++){const a=out[k],b=out[(k+1)%out.length],fa=side(a),fb=side(b);if(fa>=-1e-9)next.push(a);if((fa>=-1e-9)!==(fb>=-1e-9)){const t=fa/(fa-fb);next.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]);}}out=next;}
 return out;
}
export function entryLeafParts(o,span,h){const s=entryReference(o);if(!s)return [];const c=safe(o.color,s.color),f=safe(o.frameColor,s.frameColor),parts=[],w=hingedLeafWidth(span);
 const push=(poly,col,d,z,a)=>{const clean=[];for(const p of poly)if(!clean.length||Math.hypot(p[0]-clean.at(-1)[0],p[1]-clean.at(-1)[1])>1e-7)clean.push(p);if(clean.length>2&&Math.hypot(clean[0][0]-clean.at(-1)[0],clean[0][1]-clean.at(-1)[1])<1e-7)clean.pop();const area=Math.abs(clean.reduce((sum,p,i)=>{const q=clean[(i+1)%clean.length];return sum+p[0]*q[1]-q[0]*p[1];},0));if(clean.length>=3&&area>1e-7)parts.push(entryPolygon(clean.map(([x,y])=>[x*w,y*h]),col,d,z,a));};
 const rect=(x,y,ww,hh,col=c,d=.055,z=0,a=1)=>{if(ww>0&&hh>0)push(entryClip([[x,y],[x+ww,y],[x+ww,y+hh],[x,y+hh]],s),col,d,z,a);};
 const panel=(y,hh)=>{for(const z of [-.032,.032]){const dark='#6d5b49';rect(.12,y,.76,.012,dark,.012,z,.55);rect(.12,y+hh,.76,.012,dark,.012,z,.55);rect(.12,y,.014,hh,dark,.012,z,.55);rect(.866,y,.014,hh,dark,.012,z,.55);}};
 function glaze(x,y,ww,hh,cols,rows){rect(0,0,x,1);rect(x+ww,0,1-x-ww,1);rect(x,0,ww,y);rect(x,y+hh,ww,1-y-hh);rect(x,y,ww,hh,s.tint,.024,0,.53);const bx=Math.min(.012,ww*.1),by=Math.min(.006,hh*.1);for(const z of [-.031,.031]){const bead=doorTone(c,1.15);rect(x,y,bx,hh,bead,.010,z);rect(x+ww-bx,y,bx,hh,bead,.010,z);rect(x+bx,y,ww-2*bx,by,bead,.010,z);rect(x+bx,y+hh-by,ww-2*bx,by,bead,.010,z);}for(let j=1;j<cols;j++)rect(x+ww*j/cols-.014,y,.028,hh,c);for(let j=1;j<rows;j++)rect(x,y+hh*j/rows-.009,ww,.018,c);}
 switch(s.pattern){case 'tallglass':glaze(.17,.10,.66,.80,1,1);break;case 'upperlong':glaze(.14,.21,.72,.69,1,1);panel(.06,.10);break;case 'horizontal':glaze(.12,.24,.76,.69,1,4);break;case 'french':glaze(.13,.40,.74,s.arch?.60:.52,2,3);panel(.08,.23);break;case 'upper':glaze(.15,.39,.70,s.arch?.61:.51,1,1);panel(.08,.22);break;case 'three':glaze(.12,.57,.76,.34,3,1);panel(.08,.40);break;case 'topthree':glaze(.12,.70,.76,.22,3,1);break;case 'recessed':rect(0,0,1,1);panel(.08,.30);panel(.45,.40);break;default:rect(0,0,1,1);}
 if(s.arch){const band=[];for(let j=0;j<=40;j++){const x=j/40;band.push([x,entryCrown(s,x)]);}for(let j=40;j>=0;j--){const x=j/40;band.push([x,entryCrown(s,x)-.036]);}push(band,c,.06,0,1);}
 for(const side of [-1,1]){rect(.84,.43,.055,.06,'#756a58',.012,side*.034);rect(.85,.45,.024,.022,'#a99a7e',.030,side*.050);rect(.85,.45,.085,.022,'#c2b39a',.024,side*.068);}
 return parts;
}
export function entryLeafHeight(o,w,h){return entrySize(o,w,h).leafH;}
function entryReferenceArt(o){const s=entryReference(o),w=o.width||s.width,h=o.height||s.height,q=entrySize(o,w,h),scale=Math.min(92/w,74/h),ox=60-w*scale/2,oy=88,f=safe(o.frameColor,s.frameColor),count=s.style==='double'?2:1,span=q.span/count;
 const draw=(p,dx=0,dy=0,flip=false,ww=0)=>`<polygon points="${p.points.map(([x,y])=>`${(ox+(dx+(flip?ww-x:x))*scale).toFixed(3)},${(oy-(dy+y)*scale).toFixed(3)}`).join(' ')}" fill="${p.color}" opacity="${p.alpha}"/>`;
 let art=[entryRect(0,0,.07,h,f),entryRect(w-.07,0,.07,h,f),entryRect(0,h-.07,w,.07,f),...entryFixedParts(o,w,h)].filter(p=>p.z>=0).map(p=>draw(p)).join('');
 for(let j=0;j<count;j++)for(const p of entryLeafParts(o,span,q.leafH))if(p.z>=0)art+=draw(p,q.start+j*span,q.base,j===1,span);
 return `<svg class="hc-door-art" viewBox="0 0 120 104" aria-hidden="true" focusable="false"><path d="M8 89H112" stroke="currentColor" stroke-opacity=".28"/>${art}</svg>`;
}

// Closed elevation drawn from the same component list as the scene.
export function referenceDoorArt(o){const s=referenceDoor(o);if(!s)return null;if(s.style==='sliding')return slidingReferenceArt(o);if(s.style==='folding')return foldingReferenceArt(o);if(s.style==='arch')return archReferenceArt(o);if(s.entry)return entryReferenceArt(o);const f=safe(o.frameColor,s.frameColor),layout=doorLayout(o),w=Math.min(88,74*(o.width||s.width)/(o.height||s.height)),h=74,x=(120-w)/2,y=13,inner=w-6,ih=h-3,l=inner*layout.left,r=inner*layout.right,t=ih*layout.top,lw=inner-l-r,lh=ih-t;
 const rect=(x,y,w,h,c,alpha=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" opacity="${alpha}"/>`;
 let art=rect(x,y,3,h,f)+rect(x+w-3,y,3,h,f)+rect(x,y,w,3,f);
 for(const [sx,sw] of [[x+3,l],[x+w-3-r,r]])if(sw>0){art+=rect(sx,y+3,sw,ih,'#a6c5c9',.52)+rect(sx+sw-2,y+3,2,ih,f);for(const q of [1,2])art+=rect(sx,y+3+ih*q/3,sw,1.5,f);}
 if(t>0)art+=rect(x+3+l,y+3,lw,t,'#a6c5c9',.52)+rect(x+3+l,y+3+t-2,lw,2,f);
 const count=s.style==='double'?2:1,leafW=lw/count;
 for(let j=0;j<count;j++)for(const a of doorParts(o))if(a.z>=0){const u=j===1?1-a.x-a.w:a.x;art+=rect(x+3+l+(j+u)*leafW,y+3+t+(1-a.y-a.h)*lh,a.w*leafW,a.h*lh,a.color,a.alpha);}
 if(count===2)art+=rect(x+3+l+leafW-.5,y+3+t,1,lh,'#201c18',.55);
 return `<svg class="hc-door-art" viewBox="0 0 120 104" aria-hidden="true" focusable="false"><path d="M${x-6} 89H${x+w+6}" stroke="currentColor" stroke-opacity=".35"/>${art}</svg>`;
}
