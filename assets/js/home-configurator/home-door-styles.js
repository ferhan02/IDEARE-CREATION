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
export const referenceDoors=specs;
const lookup=new Map(specs.map(s=>[s.id,s]));
export const referenceDoor=o=>lookup.get(o?.catalogueId||o?.id);
const safe=(c,f)=>/^#[0-9a-f]{6}$/i.test(c||'')?c:f;
// Fractions of the clear opening, excluding the two 70mm outer jambs.
export function doorLayout(o){const s=referenceDoor(o);return {left:s?.extra==='both'?.20:s?.extra==='left'?.27:0,right:s?.extra==='both'?.20:0,top:s?.extra==='transom'?.19:0};}
// A shared set of leaf parts for the SVG and actual 3D mesh. Coordinates are
// normalized from hinge edge and floor; glass is real translucent geometry.
export function doorParts(o){const s=referenceDoor(o);if(!s)return null;const c=safe(o.color,s.color),f=safe(o.frameColor,s.frameColor),g=s.pattern==='upperblue'?'#83b5ce':'#b9d1d3',metal=s.handle==='knob'?'#242321':'#b8aa91',p=[];
 const add=(x,y,w,h,color=c,depth=.055,z=0,alpha=1)=>{if(w>0&&h>0)p.push({x,y,w,h,color,depth,z,alpha});};
 const solid=(x=0,y=0,w=1,h=1)=>add(x,y,w,h);
 const glass=(x,y,w,h)=>add(x,y,w,h,g,.022,0,s.id.endsWith('36')?.7:.48);
 function grid(x,y,w,h,cols,rs){glass(x,y,w,h);for(let j=1;j<cols;j++)add(x+w*j/cols-.014,y,.028,h,f,.055);for(let j=1;j<rs;j++)add(x,y+h*j/rs-.009,w,.018,f,.055);}
 function aperture(x,y,w,h,cols=1,rs=1){solid(0,0,x,1);solid(x+w,0,1-x-w,1);solid(x,0,w,y);solid(x,y+h,w,1-y-h);grid(x,y,w,h,cols,rs);}
 function panel(y,h){for(const z of [-.031,.031]){add(.13,y,.74,.012,f,.012,z);add(.13,y+h,.74,.012,f,.012,z);add(.13,y,.025,h,f,.012,z);add(.845,y,.025,h,f,.012,z);}}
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
 add(.88-hw/2,.49-hh/2,hw,hh,metal,.10);
 return p;
}
// Closed elevation drawn from the same component list as the scene.
export function referenceDoorArt(o){const s=referenceDoor(o);if(!s)return null;const f=safe(o.frameColor,s.frameColor),layout=doorLayout(o),w=Math.min(88,74*(o.width||s.width)/(o.height||s.height)),h=74,x=(120-w)/2,y=13,inner=w-6,ih=h-3,l=inner*layout.left,r=inner*layout.right,t=ih*layout.top,lw=inner-l-r,lh=ih-t;
 const rect=(x,y,w,h,c,alpha=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" opacity="${alpha}"/>`;
 let art=rect(x,y,3,h,f)+rect(x+w-3,y,3,h,f)+rect(x,y,w,3,f);
 for(const [sx,sw] of [[x+3,l],[x+w-3-r,r]])if(sw>0){art+=rect(sx,y+3,sw,ih,'#a6c5c9',.52)+rect(sx+sw-2,y+3,2,ih,f);for(const q of [1,2])art+=rect(sx,y+3+ih*q/3,sw,1.5,f);}
 if(t>0)art+=rect(x+3+l,y+3,lw,t,'#a6c5c9',.52)+rect(x+3+l,y+3+t-2,lw,2,f);
 const count=s.style==='double'?2:1,leafW=lw/count;
 for(let j=0;j<count;j++)for(const a of doorParts(o))if(a.z>=0){const u=j===1?1-a.x-a.w:a.x;art+=rect(x+3+l+(j+u)*leafW,y+3+t+(1-a.y-a.h)*lh,a.w*leafW,a.h*lh,a.color,a.alpha);}
 if(count===2)art+=rect(x+3+l+leafW-.5,y+3+t,1,lh,'#201c18',.55);
 return `<svg class="hc-door-art" viewBox="0 0 120 104" aria-hidden="true" focusable="false"><path d="M${x-6} 89H${x+w+6}" stroke="currentColor" stroke-opacity=".35"/>${art}</svg>`;
}
