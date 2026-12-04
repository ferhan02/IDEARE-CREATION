/* IDEARE_SOFT_DRAG_ROOM_LABEL_NO_PRICING_20261204 */
// Legacy module path: geometry-only area helper. House pricing has been removed.
export function area(floors){return floors.reduce((a,f)=>a+f.filter(o=>['Room','Ground-floor suite','Wet kitchen'].includes(o.type)).reduce((n,o)=>n+o.w*o.h,0),0);}
