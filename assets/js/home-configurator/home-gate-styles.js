// Malaysian residential gate collection. Dimensions in metres; catalogue IDs are stable.
const rows=[
 ['Black horizontal aluminium slats','horizontal','#303433','fold',4.8,1.65],
 ['Charcoal vertical aluminium slats','vertical','#373a3a','swing',4.2,1.65],
 ['Walnut timber-look horizontal slats','wood','#343331','fold',4.8,1.65],
 ['Teak vertical timber-look slats','woodVertical','#302f2c','swing',4.2,1.65],
 ['Matte black solid privacy gate','privacy','#303130','slide',4.2,1.8],
 ['Champagne modern horizontal louvres','louvre','#b6a080','fold',4.8,1.65],
 ['Stainless steel horizontal rails','steel','#a9b1b3','slide',4.2,1.5],
 ['Classic wrought iron spearhead','spear','#292a29','swing',4.0,1.75],
 ['Traditional wrought iron diamond grille','diamond','#36312d','swing',4.0,1.65],
 ['Black and brass geometric grille','geometric','#292c2a','swing',4.2,1.65],
 ['Charcoal perforated mesh panel','mesh','#393b39','fold',4.8,1.65],
 ['Laser-cut inspired diagonal lattice','diagonal','#424541','slide',4.2,1.8],
 ['Black slats with stainless accent bands','accent','#303332','fold',4.8,1.65],
 ['Modern mixed solid and open bars','mixed','#454745','swing',4.2,1.65],
 ['White minimalist vertical picket gate','picket','#e2e1d9','swing',3.6,1.5],
 ['Dark bronze slatted pedestrian gate','pedestrian','#66584b','single',1.1,1.7],
 ['Black mesh and timber accent gate','meshWood','#303332','fold',5.4,1.75],
 ['Wide graphite multi-section slider','telescopic','#414544','slide',5.4,1.7]
];
export const gateItems=rows.map(([name,pattern,color,mechanism,width,height],i)=>{const id=`gate-my-${String(i+1).padStart(2,'0')}`;return {id,name,pattern,color,mechanism,width,height,tool:'Fence',style:'gate',detail:'Ground-level gate',template:{type:'Fence',style:'gate',catalogueId:id,label:name,w:width,h:0,height,color}};});
const lookup=new Map(gateItems.map(g=>[g.id,g]));
export const gateReference=o=>lookup.get(o?.catalogueId||o?.id);
export const isGate=o=>o?.type==='Fence'&&o.style==='gate'&&!!gateReference(o);
const safe=(c,f)=>/^#[0-9a-f]{6}$/i.test(c||'')?c:f;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const gateHeight=o=>clamp(Number(o.height)||gateReference(o)?.height||1.65,.8,2.6);
export function gateBasis(o){const x=Number(o.x)||0,z=Number(o.y)||0,w=Number(o.w)||0,h=Number(o.h)||0,len=Math.hypot(w,h);return {x,z,len,dx:len?w/len:1,dz:len?h/len:0};}
// The local coordinate system follows the signed fence segment (including lot rotation).
export function gateLeaves(o,len,fraction=o.doorOpen===true?1:0){
 const s=gateReference(o);if(!s||len<.25)return [];const j=Math.min(.12,len*.12),clear=len-2*j,angle=clamp(fraction,0,1)*Math.PI*.475,cs=Math.cos(angle),sn=Math.sin(angle),parts=[];
 const add=(u,z,du,dz,width)=>parts.push({u,z,du,dz,width});
 if(s.mechanism==='slide'){add(j+fraction*clear,.22,1,0,clear);return parts;}
 if(s.mechanism==='single'){add(j,0,cs,sn,clear);return parts;}
 const count=s.mechanism==='fold'?2:1,span=clear/(count*2);
 for(const sign of [1,-1]){let u=sign===1?j:len-j,z=0;for(let i=0;i<count;i++){const du=sign*cs,dz=i%2?-sn:sn;add(u,z,du,dz,span);u+=du*span;z+=dz*span;}}
 return parts;
}
// Shared components for the actual mesh and thumbnail. Bars have real gaps.
export function gatePanel(o,width,height){
 const s=gateReference(o);if(!s)return [];const c=safe(o.color,s.color),p=[],w=Math.max(.001,width-Math.min(.004,width*.08)),h=Math.max(.08,height-.12),r=Math.min(.045,w*.13,h*.08),metal='#b8b9b4',wood='#a87949',brass='#b99b59';
 const put=(x,y,ww,hh,color=c,depth=.045,angle=0,z=0)=>{if(ww>0&&hh>0)p.push({x,y,w:ww,h:hh,d:depth,color,angle,z});};
 const rect=(x,y,ww,hh,col=c,d=.045,z=0)=>put(x+ww/2,y+hh/2,ww,hh,col,d,0,z);
 const line=(x1,y1,x2,y2,th,col=c,z=0)=>put((x1+x2)/2,(y1+y2)/2,Math.hypot(x2-x1,y2-y1),th,col,.035,Math.atan2(y2-y1,x2-x1),z);
 rect(0,0,r,h);rect(w-r,0,r,h);rect(r,0,w-2*r,r);rect(r,h-r,w-2*r,r);
 const ix=r,iy=r,iw=w-2*r,ih=h-2*r;
 const horiz=(n,ratio,col=c,y=iy,hh=ih)=>{for(let k=0;k<n;k++){const pitch=hh/n,bh=pitch*ratio;rect(ix,y+k*pitch+(pitch-bh)/2,iw,bh,col);}};
 const vert=(n,ratio,col=c,x=ix,ww=iw,y=iy,hh=ih)=>{for(let k=0;k<n;k++){const pitch=ww/n,bw=pitch*ratio;rect(x+k*pitch+(pitch-bw)/2,y,bw,hh,col);}};
 const mesh=(x=ix,y=iy,ww=iw,hh=ih)=>{const cols=Math.max(3,Math.ceil(ww/.11)),rs=Math.max(3,Math.ceil(hh/.11));vert(cols,.16,c,x,ww,y,hh);for(let j=0;j<rs;j++)rect(x,y+j*hh/rs,ww,Math.min(.013,hh/rs*.2),c,.022);};
 switch(s.pattern){
 case 'horizontal':horiz(12,.78);break;
 case 'vertical':vert(Math.max(5,Math.round(iw/.095)),.72);break;
 case 'wood':horiz(11,.80,wood);break;
 case 'woodVertical':vert(Math.max(5,Math.round(iw/.105)),.84,'#b38a58');break;
 case 'privacy':rect(ix,iy,iw,ih,c,.038);for(let k=1;k<5;k++)rect(ix,iy+ih*k/5,iw,.009,'#646762',.012,.025);break;
 case 'louvre':horiz(15,.88);for(let k=0;k<15;k++)rect(ix,iy+k*ih/15,iw,.012,'#8c7960',.012,.026);break;
 case 'steel':horiz(8,.25,metal);rect(ix+iw*.48,iy,.025,ih,metal);break;
 case 'spear':{const n=Math.max(3,Math.round(iw/.15));vert(n,.17,c,ix,iw,iy,ih*.87);for(let k=0;k<n;k++){const x=ix+(k+.5)*iw/n,yy=iy+ih*.9;line(x-.026,yy-.045,x,yy+.045,.018,c);line(x,yy+.045,x+.026,yy-.045,.018,c);}rect(ix,iy+ih*.28,iw,.035);break;}
 case 'diamond':{vert(Math.max(3,Math.round(iw/.19)),.13);for(let k=0;k<3;k++){const cy=iy+ih*(k+.5)/3,cx=ix+iw/2,rx=iw*.40,ry=ih*.125;const pts=[[cx-rx,cy],[cx,cy+ry],[cx+rx,cy],[cx,cy-ry],[cx-rx,cy]];for(let j=0;j<4;j++)line(...pts[j],...pts[j+1],.025,c,.024);}break;}
 case 'geometric':vert(Math.max(4,Math.round(iw/.15)),.16);for(const y of [.18,.48,.78]){line(ix,iy+y*ih,ix+iw,iy+(y+.14)*ih,.026,brass,.023);line(ix,iy+(y+.14)*ih,ix+iw,iy+y*ih,.026,brass,.023);}break;
 case 'mesh':mesh();break;
 case 'diagonal':{for(let k=-4;k<=4;k++){const t=k/4, x1=clamp(t,0,1),y1=clamp(-t,0,1),x2=clamp(1+t,0,1),y2=clamp(1-t,0,1);if(x1!==x2||y1!==y2){line(ix+x1*iw,iy+y1*ih,ix+x2*iw,iy+y2*ih,.023);line(ix+(1-x1)*iw,iy+y1*ih,ix+(1-x2)*iw,iy+y2*ih,.023);}}break;}
 case 'accent':horiz(13,.76);for(const t of [.32,.68])rect(ix,iy+ih*t,iw,.032,metal,.018,.028);break;
 case 'mixed':rect(ix,iy,iw,ih*.46,c,.04);vert(Math.max(3,Math.round(iw/.12)),.24,c,ix,iw,iy+ih*.5,ih*.5);rect(ix,iy+ih*.46,iw,.04);break;
 case 'picket':vert(Math.max(3,Math.round(iw/.15)),.33);rect(ix,iy+ih*.27,iw,.04);rect(ix,iy+ih*.72,iw,.04);break;
 case 'pedestrian':horiz(9,.58);rect(ix+iw*.88,iy+ih*.42,.035,.14,metal,.07,.024);break;
 case 'meshWood':mesh(ix,iy,iw*.35,ih);vert(Math.max(3,Math.round(iw*.65/.12)),.82,wood,ix+iw*.35,iw*.65,iy,ih);break;
 case 'telescopic':horiz(17,.68);for(const t of [.33,.66])rect(ix+iw*t,iy,.036,ih,c,.06,.02);break;
 }
 return p;
}
export function gatePosts(o,len){const s=gateReference(o),h=gateHeight(o),c=safe(o.color,s.color),w=Math.min(.12,len*.12);return [w/2,len-w/2].map(u=>({u,y:h/2,z:0,w,h,d:.12,color:c}));}
// Sweep shapes use the same physical leaf locations as the 3D renderer.
export function gateSweep(o){if(!isGate(o)||o.doorOpen!==true)return [];const b=gateBasis(o),out=[];for(let k=0;k<=24;k++)for(const p of gateLeaves(o,b.len,k/24)){const u=p.u+p.du*p.width/2,v=p.z+p.dz*p.width/2,x=b.x+b.dx*u-b.dz*v,z=b.z+b.dz*u+b.dx*v,dx=b.dx*p.du-b.dz*p.dz,dz=b.dz*p.du+b.dx*p.dz,w=p.width+.008,h=.10+p.width*.025;out.push({type:'Vehicle',x:x-w/2,y:z-h/2,w,h,angle:Math.atan2(dz,dx)*180/Math.PI});}return out;}
export function gateArt(o){const s=gateReference(o);if(!s)return null;const len=s.width,h=s.height,scale=Math.min(106/len,64/h),ox=60-len*scale/2,oy=82;let art='';
 const draw=(x,y,w,h,c,angle=0)=>{const cx=ox+x*scale,cy=oy-y*scale;return `<rect x="${cx-w*scale/2}" y="${cy-h*scale/2}" width="${w*scale}" height="${h*scale}" fill="${c}"${angle?` transform="rotate(${-angle*180/Math.PI} ${cx} ${cy})"`:''}/>`;};
 for(const post of gatePosts(o,len))art+=draw(post.u,post.y,post.w,post.h,post.color);
 for(const leaf of gateLeaves(o,len,0))for(const p of gatePanel(o,leaf.width,h))art+=draw(leaf.u+leaf.du*p.x,p.y+.06,p.w,p.h,p.color,leaf.du<0?-p.angle:p.angle);
 if(s.mechanism==='slide')art+=draw(len/2,.02,len,.04,'#89857c');
 return `<svg class="hc-door-art" viewBox="0 0 120 104" aria-hidden="true" focusable="false"><path d="M5 83H115" stroke="currentColor" stroke-opacity=".32"/>${art}</svg>`;
}
