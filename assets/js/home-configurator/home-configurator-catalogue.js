import {catalogueDetail,catalogueSpecs} from './home-configurator-units.js?v=1';
// Original IDEARE build-mode catalogue. All cards operate on the existing 3D editor.
// IDEARE: 23 independent house diagram categories.
const categories = [
 [
  "walls",
  "Walls and Empty Rooms",
  "Walls"
 ],
 [
  "styled",
  "Styled Rooms",
  "Styled rooms"
 ],
 [
  "roof",
  "Roofs",
  "Roofs"
 ],
 [
  "roof-patterns",
  "Roof Patterns",
  "Roof patterns"
 ],
 [
  "roof-sculptures",
  "Roof Sculptures",
  "Roof sculptures"
 ],
 [
  "roof-trims",
  "Roof Trims",
  "Roof trims"
 ],
 [
  "friezes",
  "Friezes and Exterior Trims",
  "Friezes"
 ],
 [
  "doors",
  "Doors",
  "Doors"
 ],
 [
  "windows",
  "Windows",
  "Windows"
 ],
 [
  "wall-sculptures",
  "Wall Sculptures",
  "Wall sculptures"
 ],
 [
  "paint",
  "Wall Patterns",
  "Wall patterns"
 ],
 [
  "floors",
  "Floor and Ceiling Patterns",
  "Floor / ceiling"
 ],
 [
  "foundation",
  "Foundations",
  "Foundations"
 ],
 [
  "fences",
  "Fences",
  "Fences"
 ],
 [
  "gates",
  "Gates",
  "Gates"
 ],
 [
  "stairs",
  "Stairs & Ladders",
  "Stairs / ladders"
 ],
 [
  "railings",
  "Stair Railings",
  "Railings"
 ],
 [
  "columns",
  "Columns",
  "Columns"
 ],
 [
  "spandrels",
  "Spandrels",
  "Spandrels"
 ],
 [
  "plants",
  "Outdoor Plants",
  "Plants"
 ],
 [
  "water-decor",
  "Outdoor Water Décor",
  "Water décor"
 ],
 [
  "pools",
  "Pools & Fountains",
  "Pools / fountains"
 ],
 [
  "terrain",
  "Terrain Tools",
  "Terrain"
 ]
];
const catalogue = {
 "walls": [
  {
   "id": "wall",
   "name": "Full wall",
   "tool": "Wall",
   "detail": "2.8 m",
   "color": "#d5c9b9"
  },
  {
   "id": "half-wall",
   "name": "Half wall",
   "tool": "Wall",
   "detail": "1.1 m",
   "color": "#d5c9b9",
   "height": 1.1
  },
  {
   "id": "room",
   "name": "Enclosed room",
   "tool": "Room",
   "detail": "Drag to size",
   "color": "#d9c7ac"
  },
  {
   "id": "partition",
   "name": "Timber wall",
   "tool": "Wall",
   "detail": "2.8 m",
   "color": "#a98d70"
  },
  {
   "id": "patio",
   "name": "Patio / deck",
   "tool": "Patio",
   "detail": "Drag to size",
   "color": "#c0ac91"
  },
  {
   "id": "porch",
   "name": "Car porch",
   "tool": "Car porch",
   "detail": "Drag to size",
   "color": "#b5b1a8"
  },
  {
   "id": "wet-kitchen",
   "name": "Wet kitchen",
   "tool": "Wet kitchen",
   "detail": "Drag to size",
   "color": "#d9c7ac"
  },
  {
   "id": "suite",
   "name": "Ground-floor suite",
   "tool": "Ground-floor suite",
   "detail": "Drag to size",
   "color": "#d9c7ac"
  },
  {
   "id": "basement",
   "name": "Basement",
   "tool": "Room",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
  },
  {
   "id": "diagonal-room",
   "name": "Diagonal room",
   "tool": "Room",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
  }
 ],
 "styled": [
  {
   "id": "layout-living",
   "name": "Living room shell",
   "tool": "Room",
   "detail": "Unfurnished room · drag",
   "color": "#d9c7ac",
   "label": "Living room"
  },
  {
   "id": "layout-bedroom",
   "name": "Bedroom shell",
   "tool": "Room",
   "detail": "Unfurnished room · drag",
   "color": "#b9b5ae",
   "label": "Bedroom"
  },
  {
   "id": "layout-kitchen",
   "name": "Kitchen shell",
   "tool": "Room",
   "detail": "Unfurnished room · drag",
   "color": "#e7e5df",
   "label": "Kitchen"
  },
  {
   "id": "layout-bathroom",
   "name": "Bathroom shell",
   "tool": "Room",
   "detail": "Unfurnished room · drag",
   "color": "#c5d3d4",
   "label": "Bathroom"
  },
  {
   "id": "layout-dining",
   "name": "Dining room shell",
   "tool": "Room",
   "detail": "Unfurnished room · drag",
   "color": "#cfb59d",
   "label": "Dining room"
  },
  {
   "id": "furnished",
   "name": "Furnished styled room",
   "tool": "Room",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Furniture templates are not implemented. Room shells above are working tools."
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
   "id": "roof-hip",
   "name": "Hip roof",
   "tool": "Roof",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
  },
  {
   "id": "roof-half-gable",
   "name": "Half gable roof",
   "tool": "Roof",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
  },
  {
   "id": "roof-half-hip",
   "name": "Half hip roof",
   "tool": "Roof",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
  },
  {
   "id": "roof-round",
   "name": "Round roof",
   "tool": "Roof",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
  },
  {
   "id": "roof-polygon",
   "name": "Polygonal roof",
   "tool": "Roof",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
  },
  {
   "id": "roof-diagonal",
   "name": "Diagonal roof",
   "tool": "Roof",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
  }
 ],
 "roof-patterns": [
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
   "id": "roof-textures",
   "name": "Textured roof materials",
   "tool": "Roof",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "The current renderer supports colours, not roof texture maps."
  }
 ],
 "roof-sculptures": [
  {
   "id": "roof-chimney",
   "name": "Chimney",
   "tool": "Roof",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
  },
  {
   "id": "roof-vent",
   "name": "Roof vent",
   "tool": "Roof",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
  },
  {
   "id": "roof-decor",
   "name": "Roof decoration",
   "tool": "Roof",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
  }
 ],
 "roof-trims": [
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
  },
  {
   "id": "trim-ornate",
   "name": "Ornate roof trim",
   "tool": "Roof",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
  }
 ],
 "friezes": [
  {
   "id": "frieze-band",
   "name": "Exterior trim",
   "tool": "Wall",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
  },
  {
   "id": "frieze-frieze",
   "name": "Frieze moulding",
   "tool": "Wall",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
  },
  {
   "id": "frieze-cornice",
   "name": "Cornice",
   "tool": "Wall",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
  }
 ],
 "doors": [
  {
   "id": "door",
   "name": "Standard doorway",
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
   "name": "Wide doorway",
   "tool": "Door",
   "detail": "Wall opening",
   "color": "#b59a73",
   "width": 1.2,
   "frameColor": "#b59a73"
  },
  {
   "id": "door-double",
   "name": "Double door",
   "tool": "Door",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
  },
  {
   "id": "door-slide",
   "name": "Sliding glass door",
   "tool": "Door",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
  },
  {
   "id": "door-arch",
   "name": "Archway",
   "tool": "Door",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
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
  },
  {
   "id": "bay-window",
   "name": "Bay window",
   "tool": "Window",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
  }
 ],
 "wall-sculptures": [
  {
   "id": "wall-box",
   "name": "Window planter",
   "tool": "Wall",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
  },
  {
   "id": "wall-shutter",
   "name": "Decorative shutters",
   "tool": "Wall",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
  },
  {
   "id": "wall-ornament",
   "name": "Wall ornament",
   "tool": "Wall",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
  }
 ],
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
  },
  {
   "id": "wallpaper",
   "name": "Wallpaper",
   "tool": "Paint",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Wall texture mapping is not implemented; colour tools above are working."
  },
  {
   "id": "wall-tile",
   "name": "Wall tiles",
   "tool": "Paint",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Wall texture mapping is not implemented; colour tools above are working."
  },
  {
   "id": "wall-wood",
   "name": "Wood panelling",
   "tool": "Paint",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Wall texture mapping is not implemented; colour tools above are working."
  },
  {
   "id": "brick",
   "name": "Brick / stone cladding",
   "tool": "Paint",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Wall texture mapping is not implemented; colour tools above are working."
  }
 ],
 "floors": [
  {
   "id": "tile",
   "name": "Porcelain tile",
   "tool": "Tiles",
   "detail": "Drag to cover (colour)",
   "color": "#e7e5df"
  },
  {
   "id": "timber",
   "name": "Warm timber",
   "tool": "Tiles",
   "detail": "Drag to cover (colour)",
   "color": "#d9c7ac"
  },
  {
   "id": "spc",
   "name": "SPC sage",
   "tool": "Tiles",
   "detail": "Drag to cover (colour)",
   "color": "#9ca9a1"
  },
  {
   "id": "stone",
   "name": "Stone grey",
   "tool": "Tiles",
   "detail": "Drag to cover (colour)",
   "color": "#b9b5ae"
  },
  {
   "id": "concrete",
   "name": "Concrete grey",
   "tool": "Tiles",
   "detail": "Drag to cover (colour)",
   "color": "#b1b0ab"
  },
  {
   "id": "carpet",
   "name": "Carpet colour",
   "tool": "Tiles",
   "detail": "Drag to cover (colour)",
   "color": "#8f8278"
  },
  {
   "id": "ceiling-pattern",
   "name": "Ceiling finish",
   "tool": "Tiles",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Ceiling surfaces are not yet editable."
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
   "id": "stilts",
   "name": "Stilt foundation",
   "tool": "Foundation",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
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
  }
 ],
 "gates": [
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
  },
  {
   "id": "driveway-gate",
   "name": "Automatic driveway gate",
   "tool": "Fence",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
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
   "id": "stairs-l",
   "name": "L-shaped stairs",
   "tool": "Stairs",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
  },
  {
   "id": "stairs-u",
   "name": "U-shaped stairs",
   "tool": "Stairs",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
  },
  {
   "id": "stairs-ladder",
   "name": "Ladder",
   "tool": "Stairs",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
  }
 ],
 "railings": [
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
  },
  {
   "id": "railing-glass",
   "name": "Glass balustrade",
   "tool": "Stairs",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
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
  },
  {
   "id": "column-round",
   "name": "Round column",
   "tool": "Column",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
  }
 ],
 "spandrels": [
  {
   "id": "spandrel-straight",
   "name": "Straight spandrel",
   "tool": "Wall",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
  },
  {
   "id": "spandrel-arched",
   "name": "Arched spandrel",
   "tool": "Wall",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
  }
 ],
 "plants": [
  {
   "id": "plant-tree",
   "name": "Garden tree",
   "tool": "Plant",
   "detail": "Click to place",
   "color": "#6d9461",
   "template": {
    "type": "Plant",
    "x": 0,
    "y": 0,
    "w": 2,
    "h": 2,
    "height": 3,
    "color": "#6d9461",
    "style": "tree"
   }
  },
  {
   "id": "plant-shrub",
   "name": "Shrub",
   "tool": "Plant",
   "detail": "Click to place",
   "color": "#6f8450",
   "template": {
    "type": "Plant",
    "x": 0,
    "y": 0,
    "w": 0.8,
    "h": 0.8,
    "height": 0.8,
    "color": "#6f8450",
    "style": "shrub"
   }
  },
  {
   "id": "plant-hedge",
   "name": "Hedge shrub",
   "tool": "Plant",
   "detail": "Click to place",
   "color": "#506c46",
   "template": {
    "type": "Plant",
    "x": 0,
    "y": 0,
    "w": 1.2,
    "h": 1.2,
    "height": 1.1,
    "color": "#506c46",
    "style": "hedge"
   }
  },
  {
   "id": "plant-flower",
   "name": "Flower bed",
   "tool": "Plant",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
  }
 ],
 "water-decor": [
  {
   "id": "water-lily",
   "name": "Water lilies",
   "tool": "Pool",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
  },
  {
   "id": "water-reed",
   "name": "Reeds",
   "tool": "Pool",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
  },
  {
   "id": "water-log",
   "name": "Pond log",
   "tool": "Pool",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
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
  },
  {
   "id": "fountain",
   "name": "Fountain",
   "tool": "Pool",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
  },
  {
   "id": "round-pool",
   "name": "Round pool",
   "tool": "Pool",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
  }
 ],
 "terrain": [
  {
   "id": "terrain-raise",
   "name": "Raise terrain",
   "tool": "Tiles",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
  },
  {
   "id": "terrain-lower",
   "name": "Lower terrain",
   "tool": "Tiles",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
  },
  {
   "id": "terrain-smooth",
   "name": "Smooth terrain",
   "tool": "Tiles",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
  },
  {
   "id": "terrain-flatten",
   "name": "Flatten terrain",
   "tool": "Tiles",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
  },
  {
   "id": "terrain-paint",
   "name": "Terrain painting",
   "tool": "Tiles",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
  },
  {
   "id": "terrain-pond",
   "name": "Create pond",
   "tool": "Tiles",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
  },
  {
   "id": "terrain-drain",
   "name": "Remove water",
   "tool": "Tiles",
   "detail": "Not available yet",
   "color": "#c6b49e",
   "unsupported": true,
   "reason": "Not available in the native 3D editor"
  }
 ]
};
export function buildIcon(item){const safe=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:'#c6b49e';item={...item,color:safe(item.color),frameColor:item.frameColor?safe(item.frameColor):undefined};const c=item.color||'#c6b49e',s='#63574a',base='<path d="M7 34 32 20 58 28 33 43Z" fill="#d9cbb8"/>';let shape='';switch(item.tool){
 case 'Wall':case 'Break wall':shape=base+`<path d="M12 10 38 2 53 7 53 27 27 38 12 33Z" fill="${c}"/><path d="M12 10 27 15 53 7M27 15V38" fill="none"/>`;if(item.height)shape=base+`<path d="M13 22 38 13 53 18 53 28 28 38 13 33Z" fill="${c}"/><path d="M13 22 28 27 53 18M28 27V38" fill="none"/>`;if(item.tool==='Break wall')shape+='<path d="m33 11-5 8 7 3-6 13" fill="none" stroke="#9a443c" stroke-width="2"/>';break;
 case 'Room':case 'Wet kitchen':case 'Ground-floor suite':shape=base+`<path d="M8 30V13L32 2 56 10V28L32 42Z" fill="${c}"/><path d="M8 13 32 21 56 10M32 21V42M12 30 32 37 51 26" fill="none"/><path d="M12 15 32 8 50 13 32 21Z" fill="#eee5d8"/>`;break;
 case 'Paint':shape=`<path d="M10 14h37v12H10Z" fill="${c}"/><path d="M47 20h8v12H31v9" fill="none" stroke-width="3"/><path d="M27 31h8v13h-8Z" fill="#9a7955"/>`;break;
 case 'Door':shape=`<path d="M16 8 47 3V36L16 42Z" fill="${item.frameColor||c}"/><path d="M21 12 42 8V32L21 37Z" fill="${c}"/><circle cx="37" cy="24" r="1.8" fill="${s}"/>`;break;
 case 'Window':shape=`<path d="M9 9 54 3V35L9 41Z" fill="${item.frameColor||'#876e55'}"/><path d="M14 13 49 8V31L14 36Z" fill="${c}"/><path d="M31 10V34M14 25 49 19" fill="none" stroke="#f4eee3" stroke-width="2"/>`;break;
 case 'Tiles':case 'Patio':case 'Car porch':case 'Foundation':shape=`<path d="M5 26 32 9 59 22 32 39Z" fill="${c}"/><path d="M5 26V${item.height===.45?34:29}L32 43 59 26V22L32 39Z" fill="#a59785"/><path d="M14 20 42 33M23 15 50 27M14 30 42 14M23 35 50 18" fill="none" opacity=".65"/>`;break;
 case 'Roof':shape=item.style==='flat'?base+`<path d="M7 20 32 6 58 14 33 29Z" fill="${c}"/><path d="M7 20V25L33 34 58 19V14L33 29Z" fill="#827565"/>`:`<path d="M6 29 20 7 46 1 59 24 33 41Z" fill="${c}"/><path d="M6 29 20 7 33 41Z" fill="#bead96"/><path d="M20 7 46 1 59 24 33 41Z" fill="${c}"/><path d="M25 15 50 8M29 24 54 16" fill="none"/>`;break;
 case 'Stairs':shape=base+`<path d="M10 29H21V22H32V15H43V8H55V30L33 42Z" fill="${c}"/><path d="M21 22 43 11M32 15 54 4M21 29 43 18M32 22 54 11" fill="none"/>`;break;
 case 'Pool':shape=`<path d="M4 22 32 7 60 21 32 38Z" fill="#d7cbb8"/><path d="M11 22 32 11 53 21 32 33Z" fill="${c}"/><path d="m17 22 10 5m5-11 12 6" stroke="#d9eaf0" fill="none"/>`;break;
 case 'Fence':if(item.style==='gate'){shape=`<path d="M10 6v34M55 6v34M11 15 54 6 54 33 11 42Z" fill="${c}" stroke-width="2"/><path d="M13 17 52 31M23 12v26M34 10v26M45 8v26" fill="none"/>`;break;}shape=`<path d="M8 16 56 5M8 32 56 21" fill="none" stroke="${c}" stroke-width="4"/><path d="M10 10V39M22 7V35M34 4V32M46 1V29M56 0V26" fill="none" stroke="${c}" stroke-width="4"/>`;break;
 case 'Design':shape=`<path d="M8 14h39v14H8z" fill="${c}"/><path d="M47 21h8v10H32v10" fill="none" stroke-width="3"/><path d="M28 31h8v13h-8z" fill="#9a7955"/>`;break;
 case 'Column':shape=base+`<path d="M24 5 38 1 45 6 45 35 31 40 24 35Z" fill="${c}"/><path d="M24 5 31 10 45 6M31 10V40" fill="none"/>`;break;
 case 'Plant':shape=base+`<path d="M31 21v18" stroke="#85684d" stroke-width="4"/><circle cx="31" cy="17" r="15" fill="${c}"/><circle cx="20" cy="19" r="9" fill="${c}"/><circle cx="43" cy="19" r="9" fill="${c}"/>`;break;
 case 'action':shape=base+'<path d="M10 24 32 12 54 19 32 31Z M10 15 32 3 54 10 32 22Z" fill="#c6af90"/><path d="M32 14V32M24 23H40" stroke="#fff" stroke-width="3"/>';break;
 default:shape='<path d="m16 12 32 28m0-28L16 40" stroke="#b15c4c" stroke-width="5" fill="none" stroke-linecap="round"/>';
 }return `<svg viewBox="0 0 64 46" aria-hidden="true" stroke="${s}" stroke-width="1" stroke-linejoin="round">${shape}</svg>`;}
export function mountBuildCatalogue({activate,cancel,onAction,available,getUnit=()=>'m'}){
 const $=id=>document.getElementById(id), tabs=$('hc-category-tabs'), cards=$('hc-catalog-items'),search=$('hc-catalog-search'), hotspots=[...document.querySelectorAll('.hc-house-map [data-hc-category]')];
 let current='walls',activeId=null;const tabMap=new Map();
 const name=id=>categories.find(c=>c[0]===id)?.[1]||'Build catalogue';
 const custom=new Map();const get=i=>({...i,...custom.get(i.id)});
 const palette=['#f5f1e8','#e7e2d9','#cbb9a4','#a98d70','#785537','#47413a','#a4a899','#6a838a','#92c2d1','#b46e60','#343434','#ffffff'];
 const colourable=i=>!i.unsupported&&!i.removeModifier&&!i.action&&!['Delete','Break wall'].includes(i.tool);
 const canUse=i=>!i.unsupported&&available(i);
 const tooltip=document.createElement('div');tooltip.id='hc-card-guide';tooltip.setAttribute('role','tooltip');tooltip.hidden=true;$('hc').append(tooltip);
 const pop=document.createElement('div');pop.id='hc-colour-pop';pop.hidden=true;pop.setAttribute('role','group');pop.setAttribute('aria-label','Choose item colour');$('hc').append(pop);let popButton=null;
 function closePop(){pop.hidden=true;popButton?.setAttribute('aria-expanded','false');popButton=null;}
 function position(el,anchor){const r=anchor.getBoundingClientRect(),w=el.offsetWidth,h=el.offsetHeight;el.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left))+'px';el.style.top=Math.max(8,r.top-h-8)+'px';}
 function specs(i){return catalogueSpecs(i,getUnit());}
 function tutorial(i){if(i.unsupported)return i.reason||'Not available in the native editor yet.';if(i.target)return 'Choose a colour if available, then click an existing '+i.target.toLowerCase()+'. Esc finishes editing.';if(i.template)return 'Click the grid to place this object. Esc cancels.';if(['Door','Window'].includes(i.tool))return 'Click the card to pick it up. Hover over a full-height wall, then click to insert. Drag to move the camera; Esc cancels.';if(i.tool==='Paint')return 'Use the side colour button to choose a shade. Click a wall to paint it. Esc finishes painting.';if(i.tool==='Delete'||i.tool==='Break wall')return 'Click the target in the 3D scene. Undo restores it.';if(i.action)return 'Click to create an upper storey.';if(i.tool==='Roof')return 'Drag across the plot to draw a roof. Esc to finish. Select the roof and pull a side arrow to resize.';return 'Pick up the tool, then drag on the 3D grid to size it. Press Esc to cancel, or hold Space to pan.';}
 function guide(i,b){if(!pop.hidden)return;tooltip.replaceChildren();let art=document.createElement('div');art.innerHTML=buildIcon(i);let txt=document.createElement('div'),title=document.createElement('strong'),dim=document.createElement('b'),help=document.createElement('p');title.textContent=i.name;dim.textContent=specs(i);help.textContent=tutorial(i);txt.append(title,dim,help);tooltip.append(art,txt);tooltip.hidden=false;position(tooltip,b);}
 function choose(i,b,colour){let v={color:colour};if(i.tool==='Door'||i.tool==='Window')v.frameColor=colour;if(i.tool==='Window')v.color=i.color;if(i.template)v.template={...i.template,color:colour};custom.set(i.id,v);activeId=i.id;activate(get(i));b.style.setProperty('--swatch',colour);b.parentElement.querySelector('.hc-catalog-card svg').outerHTML=buildIcon(get(i));refresh();}
 function openPalette(i,b){if(popButton===b&&!pop.hidden){closePop();return}closePop();tooltip.hidden=true;popButton=b;b.setAttribute('aria-expanded','true');pop.replaceChildren();let label=document.createElement('strong');label.textContent=i.name+' colour';pop.append(label);let grid=document.createElement('div');grid.className='hc-colour-grid';for(const c of palette){let sw=document.createElement('button');sw.type='button';sw.title=c;sw.setAttribute('aria-label','Choose '+c);sw.style.setProperty('--swatch',c);sw.onclick=()=>{choose(i,b,c);closePop();b.focus()};grid.append(sw)}pop.append(grid);let customLabel=document.createElement('label');customLabel.textContent='Custom colour';let input=document.createElement('input');input.type='color';input.value=get(i).frameColor||get(i).color;input.addEventListener('change',()=>choose(i,b,input.value));customLabel.append(input);pop.append(customLabel);pop.hidden=false;position(pop,b);}
 function paintCards(){closePop();tooltip.hidden=true;const q=search.value.trim().toLowerCase();const options=q?Object.entries(catalogue).flatMap(([category,items])=>items.map(i=>({...i,category}))).filter(i=>[i.name,catalogueDetail(i,getUnit()),i.tool,name(i.category)].join(' ').toLowerCase().includes(q)):catalogue[current];cards.replaceChildren();$('hc-category-title').textContent=q?'Search results':name(current);$('hc-catalog-help').textContent=q?`${options.length} matching tools`:'Hover for dimensions and help. Use the side swatch to change colour.';if(!q&&options.every(i=>i.unsupported))$('hc-catalog-help').textContent='Category preview · tools not available in the native editor yet.';else if(!q&&options.some(i=>i.unsupported))$('hc-catalog-help').textContent='Working tools and labelled unavailable previews.';if(!options.length){const p=document.createElement('span');p.className='hc-no-items';p.textContent='No matching build tools.';cards.append(p);return;}for(const raw of options){let i=get(raw);const wrap=document.createElement('div');wrap.className='hc-item-wrap';const b=document.createElement('button');b.type='button';b.className='hc-catalog-card';b.dataset.item=i.id;b.dataset.tool=i.tool;b.disabled=!canUse(i);if(i.unsupported){b.classList.add('hc-unavailable');b.title=i.reason||'Not available yet';b.setAttribute('aria-label',i.name+' — '+b.title);}b.setAttribute('aria-pressed',String(i.id===activeId));b.classList.toggle('active',i.id===activeId);b.innerHTML=buildIcon(i);const label=document.createElement('strong');label.textContent=i.name;b.append(label);const detail=document.createElement('small');detail.textContent=catalogueDetail(i,getUnit());b.append(detail);b.addEventListener('pointerenter',()=>guide(get(raw),b));b.addEventListener('pointerleave',()=>tooltip.hidden=true);b.addEventListener('focus',()=>guide(get(raw),b));b.addEventListener('blur',()=>tooltip.hidden=true);b.addEventListener('click',()=>{tooltip.hidden=true;closePop();i=get(raw);if(i.action){onAction(i.action);refresh();return}if(activeId===i.id){activeId=null;cancel?.();}else{activeId=i.id;activate(i);}refresh();});wrap.append(b);if(colourable(i)){let sw=document.createElement('button');sw.type='button';sw.className='hc-item-swatch';sw.style.setProperty('--swatch',i.frameColor||i.color);sw.title='Choose '+i.name+' colour';sw.setAttribute('aria-label',sw.title);sw.setAttribute('aria-expanded','false');sw.disabled=!available(i);sw.onclick=()=>openPalette(raw,sw);wrap.append(sw);}cards.append(wrap);}}
 document.addEventListener('pointerdown',e=>{if(!pop.hidden&&!pop.contains(e.target)&&!e.target.closest('.hc-item-swatch'))closePop()});document.addEventListener('keydown',e=>{if(e.key==='Escape'){closePop();tooltip.hidden=true}});window.addEventListener('resize',()=>{closePop();tooltip.hidden=true});cards.addEventListener('scroll',()=>{closePop();tooltip.hidden=true});
 function setCategory(id,highlight=true){if(!catalogue[id])return;if(id!==current&&activeId!==null){activeId=null;cancel?.();}current=id;search.value='';tabs.querySelectorAll('button').forEach(b=>{const a=b.dataset.category===id;b.classList.toggle('active',a);b.setAttribute('aria-pressed',String(a))});hotspots.forEach(h=>{const a=highlight&&h.dataset.hcCategory===id;h.classList.toggle('active',a);h.setAttribute('aria-pressed',String(a))});$('hc-house-caption').textContent=name(id);paintCards();cards.scrollLeft=0;const tab=tabMap.get(id);if(tab){const left=tab.offsetLeft-tabs.offsetLeft;tabs.scrollLeft=Math.max(0,left-tabs.clientWidth/2+tab.offsetWidth/2);}}
 function refresh(){cards.querySelectorAll('.hc-catalog-card').forEach(b=>{const i=Object.values(catalogue).flat().find(i=>i.id===b.dataset.item);b.disabled=!canUse(i);let sw=b.parentElement.querySelector('.hc-item-swatch');if(sw)sw.disabled=b.disabled;const a=i.id===activeId;b.classList.toggle('active',a);b.setAttribute('aria-pressed',String(a))});}
 for(const [id,title,short] of categories){const b=document.createElement('button');b.type='button';b.textContent=short;b.title=title;b.dataset.category=id;b.onclick=()=>setCategory(id);tabs.append(b);tabMap.set(id,b);}
 const houseTip=$('hc-house-tooltip');
 function showHouse(h){const title=name(h.dataset.hcCategory);$('hc-house-caption').textContent=title;houseTip.textContent=title;houseTip.hidden=false;}
 function hideHouse(){houseTip.hidden=true;$('hc-house-caption').textContent=name(current);}
 hotspots.forEach(h=>{const go=()=>{setCategory(h.dataset.hcCategory);hideHouse();};h.addEventListener('click',go);h.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go();}if(e.key==='Escape')hideHouse();});h.addEventListener('pointerenter',()=>showHouse(h));h.addEventListener('pointerleave',hideHouse);h.addEventListener('focus',()=>showHouse(h));h.addEventListener('blur',hideHouse);});
 search.addEventListener('input',paintCards);setCategory(current,true);
 return {refresh,refreshUnits(){closePop();tooltip.hidden=true;paintCards();},openCategory:setCategory,clear(){activeId=null;closePop();tooltip.hidden=true;refresh()}};
}
