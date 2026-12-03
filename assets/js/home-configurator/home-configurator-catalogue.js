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
  {
   "id": "stairs",
   "name": "Straight stairs",
   "tool": "Stairs",
   "detail": "Drag to size",
   "color": "#c6af90"
  },
  {
   "id": "storey",
   "name": "Add storey",
   "tool": "action",
   "detail": "New upper floor",
   "color": "#c6af90",
   "action": "addFloor"
  },
  {
   "id": "railing-wood",
   "name": "Timber railing",
   "tool": "Design",
   "detail": "Click existing stairs",
   "color": "#a98d70",
   "target": "Stairs",
   "modifier": "railing"
  },
  {
   "id": "railing-dark",
   "name": "Dark railing",
   "tool": "Design",
   "detail": "Click existing stairs",
   "color": "#444444",
   "target": "Stairs",
   "modifier": "railing"
  },
  {
   "id": "railing-remove",
   "name": "Remove railing",
   "tool": "Design",
   "detail": "Click existing stairs",
   "color": "#a98d70",
   "target": "Stairs",
   "modifier": "railing",
   "removeModifier": true
  }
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
const doorGroups={doors:['door-room','door-exterior','door-garages'],'door-room':['door-single','door-double','door-sliding','door-folding']};
const doorNames={'door-room':'Room','door-exterior':'Entry','door-garages':'Garage','door-single':'Single','door-double':'Double','door-sliding':'Sliding','door-folding':'Folding'};
const doorParent=id=>Object.keys(doorGroups).find(k=>doorGroups[k].includes(id))||null;
const doorItems={
 'door-single':catalogue.doors.filter(i=>!['door-entry','door-garage'].includes(i.id)&&(!i.style||i.style==='single')),
 'door-double':catalogue.doors.filter(i=>i.style==='double'),
 'door-sliding':catalogue.doors.filter(i=>i.style==='sliding'),
 'door-folding':catalogue.doors.filter(i=>i.style==='folding'),
 'door-exterior':catalogue.doors.filter(i=>i.id==='door-entry'),
 'door-garages':catalogue.doors.filter(i=>i.style==='garage')
};
// Front-on architectural illustrations, with full-height proportions and contextual walls.
function doorArt(item){
 const style=item.style||'single', garage=style==='garage', glass=['sliding','folding'].includes(style), double=style==='double', entry=item.id==='door-entry';
 const c=item.color, f=item.frameColor|| (glass?'#414247':entry?'#514b44':'#e6ded1');
 const w=garage?70:glass?74:double?52:36, h=garage?54:76, x=(120-w)/2,y=93-h;
 const panels=garage?`<path d="${Array.from({length:5},(_,i)=>`M${x+3} ${y+9+i*9}h${w-6}`).join(' ')}" stroke="#252525" opacity=".45"/>`:glass?`<path d="${Array.from({length:style==='folding'?3:1},(_,i)=>`M${x+w*(i+1)/(style==='folding'?4:2)} ${y+3}V90`).join(' ')}" stroke="${f}" stroke-width="3"/><path d="M${x+6} ${y+9}l12 16m8-16 12 16" stroke="#fff" opacity=".55"/>`:`${Array.from({length:double?2:1},(_,i)=>{const n=double?2:1, a=x+4+i*(w-8)/n,b=(w-8)/n;return `<rect x="${a+2}" y="${y+7}" width="${b-4}" height="27" rx="1" fill="none" stroke="#fff" opacity=".38"/><rect x="${a+2}" y="${y+39}" width="${b-4}" height="25" rx="1" fill="none" stroke="#29231e" opacity=".3"/><path d="M${a+b-6} ${y+40}h4" stroke="#564c3b" stroke-width="2" stroke-linecap="round"/>`}).join('')}${double?`<path d="M60 ${y+3}V90" stroke="${f}" stroke-width="2"/>`:''}`;
 return `<svg viewBox="0 0 120 104" aria-hidden="true" style="width:100%;height:100%;max-height:125px"><rect width="120" height="94" rx="4" fill="${entry||garage?'#c4c3ba':'#e0d9ce'}"/><path d="M0 92H120V104H0Z" fill="${garage?'#a7a6a0':'#a9957e'}"/><path d="M0 91H120" stroke="#f4eee4" stroke-width="3"/><rect x="${x-4}" y="${y-4}" width="${w+8}" height="${h+4}" fill="#544c43" opacity=".2"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/><rect x="${x+3}" y="${y+3}" width="${w-6}" height="${h-3}" fill="${glass?'#a8c9cf':c}"/>${glass?`<path d="M${x+4} 74l17-14 19 8 14-17 17 23v15h-${w-8}Z" fill="#71917b" opacity=".65"/>`:''}${panels}</svg>`;
}
export function buildIcon(item){const safe=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:'#c6b49e';item={...item,color:safe(item.color),frameColor:item.frameColor?safe(item.frameColor):undefined};const c=item.color||'#c6b49e',s='#63574a',base='<path d="M7 34 32 20 58 28 33 43Z" fill="#d9cbb8"/>';let shape='';if(item.tool==='Door'&&item.style!=='arch')return doorArt(item);switch(item.tool){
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
 case 'Stairs':shape=base+`<path d="M10 29H21V22H32V15H43V8H55V30L33 42Z" fill="${c}"/><path d="M21 22 43 11M32 15 54 4M21 29 43 18M32 22 54 11" fill="none"/>`;break;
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
 function choose(raw){const i=get(raw);if(!canUse(i))return;if(i.action){onAction(i.action);refresh();return;}if(activeId===i.id){activeId=null;cancel?.();}else{activeId=i.id;activate(i);setOpen(false);open.focus({preventScroll:true});}refresh();}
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
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&drawer.contains(document.activeElement)){setOpen(false);open.focus();}});
 setOpen(false);setCategory(null);
 return {refresh,refreshUnits:paint,openCategory:setCategory,clear(){activeId=null;refresh();}};
}
