/* IDEARE_STAIR_COLLECTION_STACKED_WALLS_20261203 */
import {catalogueDetail,catalogueSpecs} from './home-configurator-units.js?v=1';
import {vehicleItem} from './home-vehicles.js?v=vehicles-1';
import {floorItems,floorCategories,floorSpec,floorSurface} from './home-floor-materials.js?v=1';
/* IDEARE_DIRECT_WALL_AND_MATERIALS_20261203 */
/* IDEARE construction-only catalogue. */
const categories = [
 [
  "walls",
  "Draw walls",
  {id:'wall',name:'Draw walls',tool:'Wall',detail:'Drag to draw',height:2.8,color:'#d5c9b9'}
 ],
 [
  "doors",
  "Doors",
  {
   "id": "door",
   "name": "Single room door",
   "tool": "Door",
   "detail": "Wall opening",
   "color": "#ad8261"
  }
 ],
 [
  "windows",
  "Windows",
  {
   "id": "window",
   "name": "Standard window",
   "tool": "Window",
   "detail": "Wall opening",
   "color": "#92c2d1"
  }
 ],
 [
  "stairs",
  "Stairs",
  {
   "id": "stairs",
   "name": "Straight stairs",
   "tool": "Stairs",
   "detail": "Drag to size",
   "color": "#c6af90"
  }
 ],
 [
  "arches",
  "Arches",
  {
   "id": "arch-round",
   "name": "Round archway",
   "tool": "Door",
   "color": "#e7e2d9",
   "detail": "Drag to size",
   "width": 1.2,
   "height": 2.4,
   "style": "arch"
  }
 ],
 [
  "partitions",
  "Partitions",
  {
   "id": "partition",
   "name": "Timber wall",
   "tool": "Wall",
   "detail": "2.8 m",
   "color": "#a98d70"
  }
 ],
 [
  "roof",
  "Roofs",
  {
   "id": "gable",
   "name": "Gable roof",
   "tool": "Roof",
   "detail": "Drag to size",
   "color": "#826e5b",
   "style": "gable"
  }
 ],
 [
  "columns",
  "Columns",
  {
   "id": "column-square",
   "name": "Square column",
   "tool": "Column",
   "detail": "Click to place",
   "color": "#d9d4cb",
   "template": {
    "type": "Column",
    "x": 0,
    "y": 0,
    "w": 0.35,
    "h": 0.35,
    "height": 2.8,
    "color": "#d9d4cb"
   }
  }
 ],
 [
  "fences",
  "Fences & gates",
  {
   "id": "fence",
   "name": "Garden fence",
   "tool": "Fence",
   "detail": "Drag a line",
   "color": "#a98d70"
  }
 ],
 [
  "floors",
  "Floors",
  {
   "id": "tile",
   "name": "Porcelain tile",
   "tool": "Tiles",
   "detail": "Click to place (1 m × 1 m)",
   "color": "#e7e5df"
  }
 ],
 [
  "paint",
  "Wall finishes",
  {
   "id": "matte-paint",
   "name": "Matte paint",
   "tool": "Paint",
   "detail": "Choose colour",
   "color": "#e7e2d9"
  }
 ],
 [
  "foundation",
  "Foundations & car porch",
  {
   "id": "slab",
   "name": "Foundation slab",
   "tool": "Foundation",
   "detail": "Drag to size",
   "color": "#b7aa97",
   "height": 0.18
  }
 ],
 [
  "pools",
  "Pools",
  {
   "id": "pool",
   "name": "Classic pool",
   "tool": "Pool",
   "detail": "Drag to size",
   "color": "#76b5c7"
  }
 ]
];
categories.push(["vehicles","Vehicles",vehicleItem("audi-rs6")]);
const catalogue = {
 "vehicles": [vehicleItem("audi-rs6"),vehicleItem("nissan-gtr")],
 "walls": [categories[0][2]],
 "doors": [
  {
   "id": "door",
   "name": "Single room door",
   "tool": "Door",
   "detail": "Wall opening",
   "color": "#ad8261"
  },
  {
   "id": "dark-door",
   "name": "Dark frame",
   "tool": "Door",
   "detail": "Wall opening",
   "color": "#47413a",
   "frameColor": "#47413a"
  },
  {
   "id": "light-door",
   "name": "Oak frame",
   "tool": "Door",
   "detail": "Wall opening",
   "color": "#b59a73",
   "frameColor": "#b59a73"
  },
  {
   "id": "wide-door",
   "name": "Wide single door",
   "tool": "Door",
   "detail": "Wall opening",
   "color": "#b59a73",
   "width": 1.2,
   "frameColor": "#b59a73"
  },
  {
   "id": "door-double-new",
   "name": "Double room door",
   "tool": "Door",
   "color": "#ad8261",
   "detail": "Drag to size",
   "width": 1.6,
   "style": "double"
  },
  {
   "id": "door-entry",
   "name": "Entry door",
   "tool": "Door",
   "color": "#57504a",
   "detail": "Drag to size",
   "width": 1.1,
   "style": "single"
  },
  {
   "id": "door-slide-new",
   "name": "Sliding glass door",
   "tool": "Door",
   "color": "#7398a8",
   "detail": "Drag to size",
   "width": 2.0,
   "style": "sliding",
   "frameColor": "#414247"
  },
  {
   "id": "door-fold-new",
   "name": "Folding glass door",
   "tool": "Door",
   "color": "#7398a8",
   "detail": "Drag to size",
   "width": 2.4,
   "style": "folding",
   "frameColor": "#414247"
  },
  {
   "id": "door-garage",
   "name": "Garage door",
   "tool": "Door",
   "color": "#777b7d",
   "detail": "Drag to size",
   "width": 2.4,
   "height": 2.3,
   "style": "garage",
   "frameColor": "#444444"
  }
 ],
 "windows": [
  {
   "id": "window",
   "name": "Standard window",
   "tool": "Window",
   "detail": "Wall opening",
   "color": "#92c2d1"
  },
  {
   "id": "dark-window",
   "name": "Dark frame",
   "tool": "Window",
   "detail": "Wall opening",
   "color": "#92c2d1",
   "frameColor": "#44413d"
  },
  {
   "id": "wood-window",
   "name": "Timber frame",
   "tool": "Window",
   "detail": "Wall opening",
   "color": "#92c2d1",
   "frameColor": "#a4825c"
  },
  {
   "id": "wide-window",
   "name": "Wide window",
   "tool": "Window",
   "detail": "Wall opening",
   "color": "#92c2d1",
   "width": 1.8
  },
  {
   "id": "tall-window",
   "name": "Tall window",
   "tool": "Window",
   "detail": "Wall opening",
   "color": "#92c2d1",
   "height": 1.65
  }
 ],
 "stairs": [
  {id:'stairs-timber',name:'Classic timber stairs',tool:'Stairs',detail:'Timber balustrades included',color:'#b28b64',style:'stair-timber',template:{type:'Stairs',x:0,y:0,w:1.1,h:4.5,style:'stair-timber',stairAxis:'z',railing:'#936943',color:'#b28b64'}},
  {id:'stairs-concrete',name:'Concrete stairs',tool:'Stairs',detail:'Black metal railings included',color:'#b9b4ab',style:'stair-concrete',template:{type:'Stairs',x:0,y:0,w:1.15,h:4.5,style:'stair-concrete',stairAxis:'z',railing:'#383b3c',color:'#b9b4ab'}},
  {id:'stairs-glass',name:'Open-riser glass stairs',tool:'Stairs',detail:'Glass balustrades included',color:'#cfb18b',style:'stair-glass',template:{type:'Stairs',x:0,y:0,w:1.1,h:4.5,style:'stair-glass',stairAxis:'z',railing:'#62696a',color:'#cfb18b'}},
  {id:'stairs-steel',name:'Steel stringer stairs',tool:'Stairs',detail:'Steel railings included',color:'#a29a8b',style:'stair-steel',template:{type:'Stairs',x:0,y:0,w:1.1,h:4.5,style:'stair-steel',stairAxis:'z',railing:'#414448',color:'#a29a8b'}}
 ],
 "arches": [
  {
   "id": "arch-round",
   "name": "Round archway",
   "tool": "Door",
   "color": "#e7e2d9",
   "detail": "Drag to size",
   "width": 1.2,
   "height": 2.4,
   "style": "arch"
  },
  {
   "id": "arch-wide",
   "name": "Wide archway",
   "tool": "Door",
   "color": "#e7e2d9",
   "detail": "Drag to size",
   "width": 1.8,
   "height": 2.6,
   "style": "arch"
  }
 ],
 "partitions": [
  {
   "id": "partition",
   "name": "Timber wall",
   "tool": "Wall",
   "detail": "2.8 m",
   "color": "#a98d70"
  },
  {
   "id": "partition-low",
   "name": "Low partition wall",
   "tool": "Wall",
   "color": "#d5c9b9",
   "detail": "Drag to size",
   "height": 1.1
  },
  {
   "id": "partition-full",
   "name": "Full partition wall",
   "tool": "Wall",
   "color": "#e7e2d9",
   "detail": "Drag to size"
  }
 ],
 "roof": [
  {
   "id": "flat",
   "name": "Flat roof",
   "tool": "Roof",
   "detail": "Drag to size",
   "color": "#a69c8b",
   "style": "flat"
  },
  {
   "id": "gable",
   "name": "Gable roof",
   "tool": "Roof",
   "detail": "Drag to size",
   "color": "#826e5b",
   "style": "gable"
  },
  {
   "id": "dark-roof",
   "name": "Charcoal gable",
   "tool": "Roof",
   "detail": "Drag to size",
   "color": "#55514d",
   "style": "gable"
  },
  {
   "id": "roof-colour-clay",
   "name": "Terracotta colour",
   "tool": "Design",
   "detail": "Click existing roof",
   "color": "#ad6f52",
   "target": "Roof"
  },
  {
   "id": "roof-colour-slate",
   "name": "Slate colour",
   "tool": "Design",
   "detail": "Click existing roof",
   "color": "#505761",
   "target": "Roof"
  },
  {
   "id": "roof-colour-metal",
   "name": "Metal grey colour",
   "tool": "Design",
   "detail": "Click existing roof",
   "color": "#999da1",
   "target": "Roof"
  },
  {
   "id": "roof-colour-sand",
   "name": "Sandstone colour",
   "tool": "Design",
   "detail": "Click existing roof",
   "color": "#b8a38a",
   "target": "Roof"
  },
  {
   "id": "trim-white",
   "name": "White fascia",
   "tool": "Design",
   "detail": "Click existing roof",
   "color": "#eeeae4",
   "target": "Roof",
   "modifier": "fascia"
  },
  {
   "id": "trim-dark",
   "name": "Charcoal fascia",
   "tool": "Design",
   "detail": "Click existing roof",
   "color": "#4b4946",
   "target": "Roof",
   "modifier": "fascia"
  },
  {
   "id": "trim-remove",
   "name": "Remove fascia",
   "tool": "Design",
   "detail": "Click existing roof",
   "color": "#a98d70",
   "target": "Roof",
   "modifier": "fascia",
   "removeModifier": true
  }
 ],
 "columns": [
  {
   "id": "column-square",
   "name": "Square column",
   "tool": "Column",
   "detail": "Click to place",
   "color": "#d9d4cb",
   "template": {
    "type": "Column",
    "x": 0,
    "y": 0,
    "w": 0.35,
    "h": 0.35,
    "height": 2.8,
    "color": "#d9d4cb"
   }
  },
  {
   "id": "column-wide",
   "name": "Wide square column",
   "tool": "Column",
   "detail": "Click to place",
   "color": "#a9a29a",
   "template": {
    "type": "Column",
    "x": 0,
    "y": 0,
    "w": 0.55,
    "h": 0.55,
    "height": 2.8,
    "color": "#a9a29a"
   }
  }
 ],
 "fences": [
  {
   "id": "fence",
   "name": "Garden fence",
   "tool": "Fence",
   "detail": "Drag a line",
   "color": "#a98d70"
  },
  {
   "id": "white-fence",
   "name": "White fence",
   "tool": "Fence",
   "detail": "Drag a line",
   "color": "#eeeeea"
  },
  {
   "id": "dark-fence",
   "name": "Dark fence",
   "tool": "Fence",
   "detail": "Drag a line",
   "color": "#464744"
  },
  {
   "id": "gate-wood",
   "name": "Timber gate segment",
   "tool": "Fence",
   "detail": "Drag standalone segment",
   "color": "#a98d70",
   "style": "gate"
  },
  {
   "id": "gate-dark",
   "name": "Dark gate segment",
   "tool": "Fence",
   "detail": "Drag standalone segment",
   "color": "#464744",
   "style": "gate"
  }
 ],
 "floors": floorItems,
 "paint": [
  {
   "id": "matte-paint",
   "name": "Matte paint",
   "tool": "Paint",
   "detail": "Choose colour",
   "color": "#e7e2d9"
  },
  {
   "id": "satin-paint",
   "name": "Satin paint",
   "tool": "Paint",
   "detail": "Choose colour",
   "color": "#cbb9a4"
  },
  {
   "id": "accent-paint",
   "name": "Accent paint",
   "tool": "Paint",
   "detail": "Choose colour",
   "color": "#a4a899"
  },
  {
   "id": "white-wall",
   "name": "Warm white",
   "tool": "Paint",
   "detail": "Choose colour",
   "color": "#f5f1e8"
  },
  {
   "id": "earth-wall",
   "name": "Earth tone",
   "tool": "Paint",
   "detail": "Choose colour",
   "color": "#a98d70"
  }
 ],
 "foundation": [
  {
   "id": "slab",
   "name": "Foundation slab",
   "tool": "Foundation",
   "detail": "Drag to size",
   "color": "#b7aa97",
   "height": 0.18
  },
  {
   "id": "platform",
   "name": "Raised platform",
   "tool": "Foundation",
   "detail": "Drag to size",
   "color": "#c3ad91",
   "height": 0.45
  },
  {
   "id": "foundation-stone",
   "name": "Stone grey",
   "tool": "Design",
   "detail": "Click existing foundation",
   "color": "#a6a39f",
   "target": "Foundation"
  },
  {
   "id": "foundation-cement",
   "name": "Cement beige",
   "tool": "Design",
   "detail": "Click existing foundation",
   "color": "#c8bcac",
   "target": "Foundation"
  },
  {
   "id": "porch",
   "name": "Car porch",
   "tool": "Car porch",
   "detail": "Drag to size",
   "color": "#b5b1a8"
  }
 ],
 "pools": [
  {
   "id": "pool",
   "name": "Classic pool",
   "tool": "Pool",
   "detail": "Drag to size",
   "color": "#76b5c7"
  },
  {
   "id": "deep-blue",
   "name": "Deep blue pool",
   "tool": "Pool",
   "detail": "Drag to size",
   "color": "#4b89a9"
  }
 ]
};
import {referenceDoors,referenceDoorArt} from './home-door-styles.js?v=single-doors-1';
import {gateItems,gateArt} from './home-gate-styles.js?v=1';
import {windowItems,windowArt} from './home-window-styles.js?v=1';
catalogue.doors.push(...referenceDoors,...gateItems);
catalogue.windows.push(...windowItems);
const doorGroups={doors:['door-room','door-exterior','door-garages','door-gate'],'door-room':['door-single','door-double','door-sliding','door-folding','door-arch']};
const doorNames={'door-room':'Room','door-exterior':'Entry','door-garages':'Garage','door-single':'Single','door-double':'Double','door-sliding':'Sliding','door-folding':'Folding','door-arch':'Arch','door-gate':'Gate'};
const doorParent=id=>Object.keys(doorGroups).find(k=>doorGroups[k].includes(id))||null;
const doorItems={
 'door-single':catalogue.doors.filter(i=>!i.entry&&!['door-entry','door-garage'].includes(i.id)&&(!i.style||i.style==='single')),
 'door-double':catalogue.doors.filter(i=>!i.entry&&i.style==='double'),
 'door-sliding':catalogue.doors.filter(i=>i.style==='sliding'),
 'door-folding':catalogue.doors.filter(i=>i.style==='folding'),
 'door-arch':catalogue.doors.filter(i=>i.style==='arch'),
 'door-exterior':catalogue.doors.filter(i=>i.entry||i.id==='door-entry'),
 'door-gate':gateItems,
 'door-garages':catalogue.doors.filter(i=>i.style==='garage')
};
// Front-on architectural illustrations, with full-height proportions and contextual walls.
/* IDEARE_PERSISTENT_BUILD_DOORS_20261203 */
// Actual door thumbnails use a shared viewBox, material colours and front elevations.
function doorArt(item){
 const reference=referenceDoorArt(item);if(reference)return reference;
 const style=item.style||'single',garage=style==='garage',glass=['sliding','folding'].includes(style),double=style==='double',entry=item.id==='door-entry';
 const c=item.color,f=item.frameColor||(glass?'#414247':entry?'#514b44':'#8e7a65');
 const width=Number(item.width)|| (garage?2.4:glass?2.0:double?1.6:.9),height=Number(item.height)|| (garage?2.3:2.1);
 const scale=Math.min(74/Math.max(.1,height),92/Math.max(.1,width)),w=width*scale,h=height*scale,x=(120-w)/2,y=91-h;
 const inner=3,ix=x+inner,iy=y+inner,iw=w-inner*2,ih=h-inner;
 const count=garage?1:style==='folding'?4:glass||double?2:1;
 let art=`<rect x="${x-2}" y="${y-2}" width="${w+4}" height="${h+2}" rx="1" fill="${f}" stroke="#655b50" stroke-width=".8"/><rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" fill="${c}"/>`;
 if(garage){for(let j=1;j<6;j++){const yy=iy+ih*j/6;art+=`<path d="M${ix} ${yy}h${iw}" stroke="#383631" stroke-opacity=".48" stroke-width="1.1"/>`;}art+=`<path d="M${60-5} 85h10" stroke="#d5c7b4" stroke-width="2" stroke-linecap="round"/>`;}
 else if(glass){const panel=iw/count;for(let j=0;j<count;j++){const px=ix+j*panel;art+=`<rect x="${px+1}" y="${iy+1}" width="${Math.max(1,panel-2)}" height="${ih-2}" fill="${c}" stroke="${f}" stroke-width="2"/><path d="M${px+panel*.18} ${iy+ih*.12}l${panel*.50} ${ih*.26}m${-panel*.30} ${-ih*.26}l${panel*.39} ${ih*.20}" stroke="#fff" stroke-opacity=".45" stroke-width="1.1" fill="none"/>`;}art+=`<path d="M${60-3} ${iy+ih*.52}v7m6-7v7" stroke="#c6ae8d" stroke-width="1.8" stroke-linecap="round"/>`;}
 else {const panel=iw/count;for(let j=0;j<count;j++){const px=ix+j*panel,pad=Math.min(4,panel*.18),handle=double&&j===1?px+pad+1:px+panel-pad-3;art+=`<rect x="${px+pad}" y="${iy+5}" width="${Math.max(1,panel-pad*2)}" height="${ih*.36}" rx=".7" fill="none" stroke="#fff" stroke-opacity=".42"/><rect x="${px+pad}" y="${iy+ih*.57}" width="${Math.max(1,panel-pad*2)}" height="${ih*.34}" rx=".7" fill="none" stroke="#30281f" stroke-opacity=".33"/><path d="M${handle} ${iy+ih*.48}h3" stroke="#c4aa85" stroke-width="2.1" stroke-linecap="round"/>`;if(j)art+=`<path d="M${px} ${iy}v${ih}" stroke="${f}" stroke-width="1.6"/>`;}}
 return `<svg class="hc-door-art" viewBox="0 0 120 104" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false"><path d="M${Math.max(7,x-8)} 92H${Math.min(113,x+w+8)}" stroke="currentColor" stroke-opacity=".38" stroke-width="1.4" stroke-linecap="round"/>${art}</svg>`;
}
export function buildIcon(item){const safe=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:'#c6b49e';item={...item,color:safe(item.color),frameColor:item.frameColor?safe(item.frameColor):undefined};const c=item.color||'#c6b49e',s='#63574a',base='<path d="M7 34 32 20 58 28 33 43Z" fill="#d9cbb8"/>';let shape='';if(item.tool==='Window'&&windowArt(item))return windowArt(item);if(item.tool==='Fence'&&gateArt(item))return gateArt(item);if(item.tool==='Door'&&(item.style!=='arch'||referenceDoorArt(item)))return doorArt(item);switch(item.tool){
 case 'Wall':case 'Break wall':{
  const low=item.height&&item.height<2, y=low?18:5;
  shape=`<path d="M9 ${y+13} 49 ${y} 55 ${y+3} 15 ${y+16}Z" fill="${c}"/><path d="M9 ${y+13} 15 ${y+16}V43L9 40Z" fill="${c}"/><path d="M15 ${y+16} 55 ${y+3}V30L15 43Z" fill="${c}"/><path d="M9 ${y+13} 15 ${y+16}V43" fill="none" stroke-opacity=".8"/>`;
  if(item.tool==='Break wall')shape+='<path d="m34 14-5 8 7 3-6 13" fill="none" stroke="#9a443c" stroke-width="2"/>';break;
 }
 case 'Room':case 'Wet kitchen':case 'Ground-floor suite':shape=`<path d="M5 29 30 17 59 29 34 42Z" fill="#eee5d8"/><path d="M5 29V13L30 1V17Z" fill="${c}"/><path d="M5 13 30 1 34 3 9 15Z" fill="${c}"/><path d="M9 15 34 3V19L9 31Z" fill="${c}"/><path d="M30 1 59 13V29L30 17Z" fill="${c}"/><path d="M30 1 59 13 55 15 26 3Z" fill="${c}"/><path d="M26 3 55 15V31L26 19Z" fill="${c}"/><path d="M5 29V25L34 38 59 25V29L34 42Z" fill="${c}"/><path d="M5 25 9 23 34 35 55 23 59 25 34 38Z" fill="${c}"/>`;break;
 case 'Paint':shape=`<path d="M10 14h37v12H10Z" fill="${c}"/><path d="M47 20h8v12H31v9" fill="none" stroke-width="3"/><path d="M27 31h8v13h-8Z" fill="#9a7955"/>`;break;
 case 'Door':if(item.style==='arch'){shape=`<path d="M9 42V23a23 23 0 0 1 46 0v19H44V23a12 12 0 0 0-24 0v19Z" fill="${c}"/>`;break;}if(['double','sliding','folding','garage'].includes(item.style)){shape=`<path d="M5 4H59V42H5Z" fill="${item.frameColor||s}"/><path d="M9 8H55V38H9Z" fill="${c}"/>`;if(item.style==='garage')shape+='<path d="M9 15h46M9 23h46M9 31h46" fill="none"/>';else shape+=`<path d="M32 8v30${item.style==='folding'?'M20 8v30M44 8v30':''}" stroke="${item.frameColor||s}" stroke-width="2"/>`;break;}shape=`<path d="M16 8 47 3V36L16 42Z" fill="${item.frameColor||c}"/><path d="M21 12 42 8V32L21 37Z" fill="${c}"/><circle cx="37" cy="24" r="1.8" fill="${s}"/>`;break;
 case 'Window':shape=`<path d="M9 9 54 3V35L9 41Z" fill="${item.frameColor||'#876e55'}"/><path d="M14 13 49 8V31L14 36Z" fill="${c}"/><path d="M31 10V34M14 25 49 19" fill="none" stroke="#f4eee3" stroke-width="2"/>`;break;
 case 'Tiles':case 'Patio':case 'Car porch':case 'Foundation':shape=`<path d="M5 26 32 9 59 22 32 39Z" fill="${c}"/><path d="M5 26V${item.height===.45?34:29}L32 43 59 26V22L32 39Z" fill="#a59785"/><path d="M14 20 42 33M23 15 50 27M14 30 42 14M23 35 50 18" fill="none" opacity=".65"/>`;break;
 case 'Roof':shape=item.style==='flat'?base+`<path d="M7 20 32 6 58 14 33 29Z" fill="${c}"/><path d="M7 20V25L33 34 58 19V14L33 29Z" fill="#827565"/>`:`<path d="M6 29 20 7 46 1 59 24 33 41Z" fill="${c}"/><path d="M6 29 20 7 33 41Z" fill="#bead96"/><path d="M20 7 46 1 59 24 33 41Z" fill="${c}"/><path d="M25 15 50 8M29 24 54 16" fill="none"/>`;break;
   case 'Stairs':{
   const style=item.style||item.template?.style||'stair-timber',open=['stair-glass','stair-steel'].includes(style),glass=style==='stair-glass',rail=safe(item.template?.railing||item.railing||(style==='stair-timber'?'#936943':'#414448'));
   shape='';
   if(!open)shape+=`<path d="M7 36H14V31H21V26H28V21H35V16H42V11L42 42H7Z" fill="${c}"/>`;
   else shape+=`<path d="M11 38 45 13" stroke="${rail}" stroke-width="3" fill="none"/>${style==='stair-steel'?`<path d="M23 34 57 9" stroke="${rail}" stroke-width="2.5" fill="none"/>`:''}`;
   for(let k=0;k<6;k++){const x=7+k*7,y=36-k*5;shape+=`<path d="M${x} ${y}h7l14-5h-7z" fill="${c}"/><path d="M${x} ${y}h7v${open?2.5:5}h-7z" fill="${c}" stroke-opacity=".7"/>`;}
   if(glass)shape+=`<path d="M8 35V23L43 2V12Z" fill="#9dc4ce" fill-opacity=".58" stroke="${rail}" stroke-width=".85"/>`;
   for(const k of (style==='stair-timber'?[0,1,2,3,4,5]:[0,2,4,5])){const x=8+k*7,y=35-k*5;shape+=`<path d="M${x} ${y}v-12" stroke="${rail}" stroke-width="${style==='stair-timber'?1.8:1.35}"/>`;}
   shape+=`<path d="M8 23 43 0" stroke="${rail}" stroke-width="2.2" stroke-linecap="round" transform="translate(0 2)"/>`;
   break;
  }
 case 'Pool':shape=`<path d="M4 22 32 7 60 21 32 38Z" fill="#d7cbb8"/><path d="M11 22 32 11 53 21 32 33Z" fill="${c}"/><path d="m17 22 10 5m5-11 12 6" stroke="#d9eaf0" fill="none"/>`;break;
 case 'Fence':if(item.style==='gate'){shape=`<path d="M10 6v34M55 6v34M11 15 54 6 54 33 11 42Z" fill="${c}" stroke-width="2"/><path d="M13 17 52 31M23 12v26M34 10v26M45 8v26" fill="none"/>`;break;}shape=`<path d="M8 16 56 5M8 32 56 21" fill="none" stroke="${c}" stroke-width="4"/><path d="M10 10V39M22 7V35M34 4V32M46 1V29M56 0V26" fill="none" stroke="${c}" stroke-width="4"/>`;break;
 case 'Design':shape=`<path d="M8 14h39v14H8z" fill="${c}"/><path d="M47 21h8v10H32v10" fill="none" stroke-width="3"/><path d="M28 31h8v13h-8z" fill="#9a7955"/>`;break;
 case 'Column':shape=base+`<path d="M24 5 38 1 45 6 45 35 31 40 24 35Z" fill="${c}"/><path d="M24 5 31 10 45 6M31 10V40" fill="none"/>`;break;
 case 'Vehicle':shape=base+`<path d="M9 28 14 20 24 17 31 9 46 9 52 17 58 21 58 31 9 34Z" fill="${c}"/><path d="M26 17 33 11 45 11 49 17Z" fill="#b1c4c9"/><circle cx="19" cy="32" r="5" fill="#38332e"/><circle cx="49" cy="30" r="5" fill="#38332e"/>`;break;
 case 'Plant':shape=base+`<path d="M31 21v18" stroke="#85684d" stroke-width="4"/><circle cx="31" cy="17" r="15" fill="${c}"/><circle cx="20" cy="19" r="9" fill="${c}"/><circle cx="43" cy="19" r="9" fill="${c}"/>`;break;
 case 'action':shape=base+'<path d="M10 24 32 12 54 19 32 31Z M10 15 32 3 54 10 32 22Z" fill="#c6af90"/><path d="M32 14V32M24 23H40" stroke="#fff" stroke-width="3"/>';break;
 default:shape='<path d="m16 12 32 28m0-28L16 40" stroke="#b15c4c" stroke-width="5" fill="none" stroke-linecap="round"/>';
 }return `<svg viewBox="0 0 64 46" aria-hidden="true" stroke="${s}" stroke-width="1" stroke-linejoin="round">${shape}</svg>`;}
// IDEARE_BUILD_CATEGORY_ART_20261203
// Category artwork only; item thumbnails still use buildIcon() and their live colour swatches.
function buildCategoryIcon(id, fallback) {
 const shapes = {
  doors: `<path d="M18 41V5H46V41M13 41H51"/><path d="M22 8 41 12V37L22 41Z" class="hc-icon-fill"/><circle cx="35.5" cy="26" r="1.3" class="hc-icon-solid" stroke="none"/>`,
  'door-room': `<path d="M10 41H54M19 41V5H43V41"/><path d="M22 8 39 12V37L22 41Z" class="hc-icon-fill"/><path d="M33 26h3" class="hc-icon-accent"/><path d="M10 14v23m44-23v23" class="hc-icon-thin"/>`,
  'door-exterior': `<path d="M5 16 32 3 59 16Z" class="hc-icon-fill hc-icon-accent"/><path d="M12 16V36M52 16V36M24 36V18H40V36"/><path d="M27 21h10v6H27Z" class="hc-icon-glass"/><path d="M35 31h2" class="hc-icon-accent"/><path d="M8 36H56V39H8ZM5 39H59V43H5Z" class="hc-icon-fill"/><path d="M15 20h4v5h-4zM45 20h4v5h-4z" class="hc-icon-fill"/>`,
  'door-garages': `<path d="M5 17 32 4 59 17M10 15V41H54V15M15 41V21H49V41"/><path d="M15 21H49V41H15Z" class="hc-icon-fill"/><path d="M15 26h34M15 31h34M15 36h34" class="hc-icon-thin"/><path d="M29 38h6" class="hc-icon-accent"/>`,
  'door-single': `<path d="M20 41V5H44V41H20Z" class="hc-icon-fill"/><path d="M24 9h16v13H24zM24 27h16v10H24z" class="hc-icon-thin"/><path d="M36 25h3" class="hc-icon-accent"/>`,
  'door-double': `<path d="M10 41V6H54V41H10Z" class="hc-icon-fill"/><path d="M32 6V41M14 10h14v12H14zM36 10h14v12H36zM14 28h14v9H14zM36 28h14v9H36z" class="hc-icon-thin"/><path d="M27 25h2m6 0h2" class="hc-icon-accent"/>`,
  'door-sliding': `<rect x="6" y="8" width="52" height="31" rx="1" class="hc-icon-glass"/><path d="M32 8v31M9 42H55M18 23h13m-4-4 4 4-4 4M46 23H33m4-4-4 4 4 4" class="hc-icon-accent"/>`,
  'door-folding': `<path d="M6 8H58V39H6Z" class="hc-icon-glass"/><path d="M6 8 19 13 32 8 45 13 58 8M19 13v21L6 39M19 34l13 5 13-5 13 5M32 8v31M45 13v21"/><path d="M29 24h6" class="hc-icon-accent"/>`,
  'door-arch': `<path d="M10 41V23a22 22 0 0 1 44 0V41H47V23a15 15 0 0 0-30 0V41Z" class="hc-icon-fill"/><path d="M7 41H20M44 41H57" class="hc-icon-thin"/>`,
  'door-gate': `<path d="M5 41V9H10V41M54 41V9H59V41M10 15H54V36H10Z" class="hc-icon-fill"/><path d="M10 21H54M10 27H54M10 33H54M32 15V36" class="hc-icon-thin"/>`,
  // Equal-length isometric floor edges; both rear walls rise 17 units.
  walls: `<path d="M12 31.5 32 20 52 31.5 32 43Z" class="hc-icon-fill" stroke="none"/>
          <path d="M12 31.5V14.5L32 3V20Z" class="hc-icon-fill" stroke="none"/>
          <path d="M32 20V3L52 14.5V31.5Z" class="hc-icon-glass" stroke="none"/>
          <path d="M12 31.5V14.5L32 3 52 14.5V31.5L32 43 12 31.5ZM12 31.5 32 20 52 31.5M32 3V20"/>
          <path d="M24 36.5 26 32 39 24.5 41.4 28.7 28.4 36.2Z" class="hc-icon-solid" stroke-width="1.15"/>
          <path d="M36 26.2 38.4 30.4M26 32 28.4 36.2" class="hc-icon-detail"/>`,
  windows: `<rect x="12" y="5" width="40" height="33" rx="1.5" class="hc-icon-fill"/>
            <path d="M14 7 26 13v19l-12 5ZM50 7 38 13v19l12 5Z" class="hc-icon-glass"/>
            <path d="M14 22h12m12 0h12M9 41h46"/>
            <path d="M20 11v23m24-23v23" class="hc-icon-thin"/>`,
  stairs: `<path d="M8 34h9v-7h9v-7h9v-7h9V6h10v13L29 40H8Z" class="hc-icon-fill"/>
           <path d="M9 40h20l25-21" class="hc-icon-accent"/>
           <path d="M8 34h9v-7h9v-7h9v-7h9V6h10"/>`,
  roof: `<path d="M5 31 24 10h20L25 31Z" class="hc-icon-fill hc-icon-accent"/>
         <path d="M25 31 44 10 60 31M30 28v11h25V28"/>
         <path d="M16 19h20M10 25h20M30 10l-19 21M37 10 18 31" class="hc-icon-thin"/>
         <path d="M40 28h7v7h-7zM43.5 28v7M40 31.5h7" class="hc-icon-glass"/>
         <path d="M4 32h21"/>`,
  columns: `<path d="M19 40h26v3H19zM22 35h20v5H22z" class="hc-icon-fill"/>
            <path d="M25 13h14v22H25Z" class="hc-icon-fill"/>
            <path d="M29 17v14m6-14v14" class="hc-icon-thin"/>
            <path d="M17 6q0-3 5-3h20q5 0 5 4t-5 5q-4 0-4-3t4-3M17 6q-2 5 3 6t6-3q0-3-4-3M25 12h14M24 15h16" class="hc-icon-accent"/>`,
  vehicles: `<path d="M5 30v-6q0-3 4-4l8-3 6-8q1-2 4-2h15q3 0 5 3l7 8 5 2v10q0 3-4 3h-3M23 33h17M12 33H8q-3 0-3-3Z" class="hc-icon-fill"/>
             <path d="M18 18h33" class="hc-icon-thin"/>
             <circle cx="17.5" cy="33" r="5.5"/><circle cx="46" cy="33" r="5.5"/>`
 };
 if (!Object.hasOwn(shapes,id)) return buildIcon(fallback);
 return `<svg class="hc-category-icon" viewBox="0 0 64 46" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round">${shapes[id]}</svg>`;
}
export function mountBuildCatalogue({activate,cancel,onAction,available,getUnit=()=>'m'}) {
 const $=id=>document.getElementById(id),cards=$('hc-catalog-items'), search=$('hc-catalog-search'), drawer=$('hc-build-drawer'),open=$('hc-build-open'),back=$('hc-build-back');
 let current=null,activeId=null,materialCategory='';const custom=new Map();
 const filter=document.createElement('label');filter.className='hc-floor-material-filter';filter.hidden=true;
 const filterText=document.createElement('span');filterText.textContent='Material category';filter.append(filterText);
 const materialSelect=document.createElement('select');materialSelect.setAttribute('aria-label','Material category');
 for(const name of ['All materials',...floorCategories]){const opt=document.createElement('option');opt.value=name==='All materials'?'':name;opt.textContent=name;materialSelect.append(opt);}
 filter.append(materialSelect);cards.before(filter);
 materialSelect.addEventListener('change',()=>{materialCategory=materialSelect.value;paint();cards.scrollTop=0;});
 // Generate thumbnails only when a material becomes visible; retain a small LRU cache.
 const thumbCache=new Map();let observer=null;
 function loadMaterialThumb(img){const item=floorItems.find(p=>p.id===img.dataset.floorThumb);if(!item)return;const p=floorSpec({catalogueId:item.id,color:img.dataset.color||item.color});if(!p)return;const key=item.id+'|'+p.color;let url=thumbCache.get(key);if(!url){const c=document.createElement('canvas');c.width=c.height=112;c.getContext('2d').drawImage(floorSurface(p),0,0,112,112);url=c.toDataURL('image/jpeg',.82);thumbCache.set(key,url);if(thumbCache.size>60)thumbCache.delete(thumbCache.keys().next().value);}img.src=url;}
 function previewArt(b,i){if(i.tool!=='Tiles'||!i.materialCategory){b.innerHTML=buildIcon(i);return;}const img=document.createElement('img');img.className='hc-floor-material-thumb';img.alt='';img.dataset.floorThumb=i.id;img.dataset.color=i.color;img.style.backgroundColor=i.color;b.prepend(img);if(observer)observer.observe(img);else loadMaterialThumb(img);}
 const name=id=>doorNames[id]||categories.find(c=>c[0]===id)?.[1]||'Build';
 const get=i=>({...i,...custom.get(i.id)}), canUse=i=>!i.unsupported&&available(i);
 const all=()=>Object.entries(catalogue).flatMap(([category,items])=>items.map(i=>({...i,category})));
 function setOpen(value){drawer.hidden=!value;open.setAttribute('aria-expanded',String(value));open.setAttribute('aria-pressed',String(value));if(!value){search.blur();}}
 function setCategory(id){if(id!==null&&!catalogue[id]&&!doorGroups[id]&&!doorItems[id])return;current=id;search.value='';materialCategory='';materialSelect.value='';paint();cards.scrollTop=0;}
 function choose(raw){const i=get(raw);if(!canUse(i))return;if(i.action){onAction(i.action);refresh();return;}if(activeId===i.id){activeId=null;cancel?.();}else{activeId=i.id;activate(i);}refresh();}
 function categoryCard(id,title,icon){const b=document.createElement('button');b.type='button';b.className='hc-catalog-card hc-build-category';b.dataset.category=id;b.innerHTML=buildCategoryIcon(id,icon);const label=document.createElement('strong');label.textContent=title;b.append(label);if(id==='walls'){b.dataset.directWall='true';b.disabled=!canUse(icon);b.setAttribute('aria-pressed',String(activeId===icon.id));b.onclick=()=>choose(icon);}else b.onclick=()=>setCategory(id);return b;}
 function paint(){const q=search.value.trim().toLowerCase();observer?.disconnect();observer=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){loadMaterialThumb(e.target);observer?.unobserve(e.target);}},{root:cards,rootMargin:'100px'}):null;cards.replaceChildren();filter.hidden=current!=='floors';$('hc-category-title').textContent=q?'Search results':name(current);back.hidden=!current&&!q;
  if(!current&&!q){$('hc-catalog-help').textContent='Choose a construction category.';for(const [id,title,icon] of categories)cards.append(categoryCard(id,title,icon));return;}
  if(!q&&doorGroups[current]){ $('hc-catalog-help').textContent='Choose a door type.';for(const id of doorGroups[current]){const sample=(doorItems[id]||doorItems['door-single'])[0];cards.append(categoryCard(id,doorNames[id],sample));}return;}
  const unfilteredOptions=q?all().filter(i=>[i.name,i.tool,name(i.category),i.detail, i.category==='doors'?Object.keys(doorItems).filter(k=>doorItems[k].some(d=>d.id===i.id)).map(k=>doorNames[k]+' '+(doorParent(k)==='door-room'?'Room':'')).join(' '):''].join(' ').toLowerCase().includes(q)):(doorItems[current]||catalogue[current]);
  const options=(unfilteredOptions||[]).filter(i=>current!=='floors'||(i.tool==='Tiles'&&(!materialCategory||i.materialCategory===materialCategory)));
  $('hc-catalog-help').textContent=q?`${options.length} matching options`:'Select an item, then place it in the preview.';
  if(!options.length){const p=document.createElement('p');p.className='hc-no-items';p.textContent='No matching construction options.';cards.append(p);return;}
  for(const raw of options){const i=get(raw),wrap=document.createElement('div'),b=document.createElement('button');wrap.className='hc-item-wrap';b.type='button';b.className='hc-catalog-card';b.dataset.item=i.id;b.dataset.tool=i.tool;previewArt(b,i);const label=document.createElement('strong');label.textContent=i.name;b.append(label);const detail=document.createElement('small');detail.textContent=catalogueDetail(i,getUnit());b.append(detail);b.title=catalogueSpecs(i,getUnit());b.onclick=()=>choose(raw);wrap.append(b);
   if(i.tool!=='Vehicle'&&!i.action&&!i.removeModifier&&!i.unsupported){const sw=document.createElement('input');sw.type='color';sw.className='hc-item-swatch';sw.value=i.frameColor||i.color;sw.style.setProperty('--swatch',sw.value);sw.title='Choose '+i.name+' colour';sw.setAttribute('aria-label',sw.title);sw.addEventListener('change',()=>{const c=sw.value,v={color:c};if(i.tool==='Window'){v.color=i.color;v.frameColor=c;}else if(i.tool==='Door')v.frameColor=c;if(i.template)v.template={...i.template,color:c};custom.set(i.id,v);sw.style.setProperty('--swatch',c);const image=b.querySelector('.hc-floor-material-thumb');if(image){image.dataset.color=c;image.style.backgroundColor=c;loadMaterialThumb(image);}else b.querySelector('svg').outerHTML=buildIcon(get(i));if(activeId===i.id)activate(get(i));});wrap.append(sw);}
   cards.append(wrap);
  }refresh();
 }
 function refresh(){const wall=cards.querySelector('[data-direct-wall]');if(wall){const active=activeId===categories[0][2].id;wall.disabled=!canUse(categories[0][2]);wall.classList.toggle('active',active);wall.setAttribute('aria-pressed',String(active));}for(const b of cards.querySelectorAll('[data-item]')){const i=all().find(i=>i.id===b.dataset.item);if(!i)continue;b.disabled=!canUse(i);const sw=b.parentElement.querySelector('.hc-item-swatch');if(sw)sw.disabled=b.disabled;const a=i.id===activeId;b.classList.toggle('active',a);b.setAttribute('aria-pressed',String(a));}}
 open.onclick=()=>setOpen(drawer.hidden);$('hc-build-close').onclick=()=>{setOpen(false);open.focus();};back.onclick=()=>setCategory(search.value.trim()?current:doorParent(current));search.addEventListener('input',paint);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!activeId&&drawer.contains(document.activeElement)){setOpen(false);open.focus();}});
 setOpen(false);setCategory(null);
 return {refresh,refreshUnits:paint,openCategory:setCategory,clear(){activeId=null;refresh();}};
}
