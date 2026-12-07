/* IDEARE_ROOF_OVERHANG_CAP_MEASURE_20261204 */
/* IDEARE_PREVIEW_READY_DIMENSIONS_20261204 */
/* IDEARE Phase 4: saved plan validation without DOM or storage side effects. Extracted from the audited implementation. */
import {isVehicle,validVehicle} from './home-vehicles.js?v=vehicles-1';
import {hingedDoor,validDoorPose,doorLeaves,doorSweep,actionsFor,actionLayout} from './home-object-actions.js?v=single-doors-1';
// IDEARE_WALL_MAGNET_QUARTER_TURN_20261203
import {validQuarterTurnPose} from './home-plan-geometry.js?v=4bfc90c15089e1f7';
import {validRoofFinish} from './home-configurator-collision.js?v=single-doors-1';
function validatePlan(s,knownType){if(!s||![1,2].includes(s.version)||!Array.isArray(s.floors)||!s.floors.length||s.floors.length>8||!Number.isInteger(s.level)||s.level<0||s.level>=s.floors.length||!s.settings||typeof s.settings!=='object'||Array.isArray(s.settings))throw Error('Invalid plan');for(const f of s.floors){if(!Array.isArray(f)||f.length>1500||f.some(o=>!o||!knownType(o.type)||!validDoorPose(o)||!validQuarterTurnPose(o)||!validRoofFinish(o)||(o.roofRise!=null&&(o.type!=='Roof'||o.style!=='gable'||!Number.isFinite(o.roofRise)||o.roofRise<.55||o.roofRise>2.6))||(isVehicle(o)&&(!validVehicle(o)||s.floors.indexOf(f)!==0))||(o.sill!=null&&(o.type!=='Window'||!Number.isFinite(o.sill)||o.sill<0||o.sill>2.4))||!['x','y','w','h'].every(k=>Number.isFinite(o[k])&&Math.abs(o[k])<=100)))throw Error('Invalid floor objects');}}

export { validatePlan };

/* IDEARE WALL EDIT 20261202 */
