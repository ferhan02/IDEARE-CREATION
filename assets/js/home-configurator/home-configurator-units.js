/* IDEARE_FAST_ROOF_MIXED_UNITS_20261204 */
// Presentation units only; all plan geometry stays in metres.
export const HOME_UNITS=Object.freeze({mm:{factor:1000,decimals:1},'ft-in':{factor:1/.3048,decimals:6}});
export const validUnit=u=>['ft-in','ft','in'].includes(u)?'ft-in':'mm';
export const unitLabel=u=>validUnit(u)==='ft-in'?'ft / in':'mm';
export function toDisplay(metres,unit='mm'){return metres*HOME_UNITS[validUnit(unit)].factor;}
function inchNumber(s){s=s.trim();if(!s)return 0;const f=s.match(/^(?:(\d+)\s+)?(\d+)\/(\d+)$/);if(f)return Number(f[1]||0)+Number(f[2])/Number(f[3]);return /^\d+(?:\.\d*)?$|^\.\d+$/.test(s)?Number(s):NaN;}
export function toMetres(value,unit='mm'){
 const s=String(value??'').trim().replace(/[′’]/g,"'").replace(/[″“”]/g,'"').replace(/\bfeet\b|\bfoot\b|\bft\b/gi,"'").replace(/\binches\b|\binch\b|\bin\b/gi,'"');
 if(!s)return NaN;
 if(validUnit(unit)==='mm')return /^-?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)?Number(s)/1000:NaN;
 const match=s.match(/^(\d+(?:\.\d*)?)\s*'\s*(.*?)\s*"?$/);
 if(match){const inches=inchNumber(match[2].replace(/"$/,''));return Number.isFinite(inches)?Number(match[1])*.3048+inches*.0254:NaN;}
 if(s.endsWith('"'))return inchNumber(s.slice(0,-1))*.0254;
 return /^\d+(?:\.\d*)?$|^\.\d+$/.test(s)?Number(s)*.3048:NaN;
}
export function inputValue(metres,unit='mm'){
 if(validUnit(unit)==='mm')return String(Number((metres*1000).toFixed(1)));
 const total=Math.round(Math.abs(metres)/.0254*100)/100,feet=Math.floor(total/12),inch=Number((total-feet*12).toFixed(2));
 return `${metres<0?'-':''}${feet}' ${inch}"`;
}
export function formatLength(metres,unit='mm'){return inputValue(metres,unit)+(validUnit(unit)==='mm'?' mm':'');}
export function formatArea(m2,unit='mm'){const metric=validUnit(unit)==='mm',factor=metric?1000:1/.3048;return `${(m2*factor*factor).toLocaleString('en-MY',{maximumFractionDigits:metric?0:2})} ${metric?'mm':'ft'}²`;}
export function catalogueDetail(item,unit='m') {
 const len=m=>formatLength(m,unit);
 if(item.tool==='Vehicle'&&item.template)return `${len(item.template.w)} × ${len(item.template.h)}`;
 if(item.tool==='Fence'&&item.id?.startsWith('gate-my-'))return `${len(item.width)} × ${len(item.height)}`;
 if(item.tool==='Wall')return len(item.height||2.8);
 if(item.tool==='Break wall')return `${len(1)} section`;
 if(item.tool==='Door')return `${len(item.width||.9)} × ${len(item.height||2.1)}`;
 if(item.tool==='Window')return `${len(item.width||1.2)} × ${len(item.height||1.2)}`;
 return item.detail;
}
export function catalogueSpecs(item,unit='m') {
 const len=m=>formatLength(m,unit);
 switch(item.tool){
 case 'Door':return `${len(item.width||.9)} W × ${len(item.height||2.1)} H`;
 case 'Window':return `${len(item.width||1.2)} W × ${len(item.height||1.2)} H · sill ${len(.9)}`;
 case 'Wall':return `${len(item.height||2.8)} high · ${len(.18)} thick`;
 case 'Foundation':return `${len(item.height||.18)} high · custom footprint`;
 case 'Fence':return item.id?.startsWith('gate-my-')?`${len(item.width)} W × ${len(item.height)} H · ${item.mechanism==='fold'?'Folding':item.mechanism==='slide'?'Sliding':'Swing'}`:`${len(1.1)} high · custom length`;
 case 'Stairs':return `${len(3.2)} storey rise · custom footprint`;
 case 'Roof':return `Custom width and depth · ${item.style==='gable'?'gable':'flat'} roof`;
 default:return catalogueDetail(item,unit);
 }
}
