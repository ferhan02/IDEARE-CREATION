/* IDEARE_PREVIEW_READY_DIMENSIONS_20261204 */
import * as THREE from 'three';
import {vehicleSpec} from './home-vehicles.js?v=vehicles-1';
// Lazy, one load per model. Geometry and textures are shared across scene rebuilds.
const assets=new Map();let loaderPromise;
async function loader(){if(!loaderPromise)loaderPromise=(async()=>{
 const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');const l=new GLTFLoader();
 // Optional compressed geometry support (same pinned Three.js version).
 try{const {DRACOLoader}=await import('three/addons/loaders/DRACOLoader.js');const d=new DRACOLoader();d.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.160.1/examples/jsm/libs/draco/gltf/');l.setDRACOLoader(d);}catch(e){console.warn('Vehicle DRACO decoder unavailable',e);}
 try{const {MeshoptDecoder}=await import('three/addons/libs/meshopt_decoder.module.js');l.setMeshoptDecoder(MeshoptDecoder);}catch(e){console.warn('Vehicle Meshopt decoder unavailable',e);}
 return l;
 })();return loaderPromise;}
function normalized(root,spec){const extras=[];root.traverse(n=>{if(n.isCamera||n.isLight)extras.push(n);});for(const n of extras)n.removeFromParent();const oriented=new THREE.Group();oriented.add(root);oriented.updateMatrixWorld(true);let b=new THREE.Box3().setFromObject(oriented),size=b.getSize(new THREE.Vector3());if(size.x>size.z){oriented.rotation.y=Math.PI/2;oriented.updateMatrixWorld(true);b.setFromObject(oriented);size=b.getSize(size);}
 if(b.isEmpty()||![size.x,size.y,size.z].every(n=>Number.isFinite(n)&&n>1e-6))throw Error('GLB has no usable 3D bounds');
 const c=b.getCenter(new THREE.Vector3());oriented.position.set(-c.x,-b.min.y,-c.z);const result=new THREE.Group();result.add(oriented);result.scale.setScalar(Math.min(spec.w/size.x,spec.height/size.y,spec.h/size.z));result.updateMatrixWorld(true);return result;}
export function vehicleAsset(o,onReady){const spec=vehicleSpec(o);if(!spec)return {state:'error'};let entry=assets.get(o.vehicleId);if(!entry){entry={state:'loading'};assets.set(o.vehicleId,entry);const url=new URL('../../models/vehicles/'+spec.file,import.meta.url);let timer;const timeout=new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Vehicle model loading timed out')),90000);});entry.promise=Promise.race([loader().then(l=>l.loadAsync(url.href)),timeout]).then(g=>{entry.root=normalized(g.scene,spec);entry.state='ready';}).catch(e=>{entry.state='error';console.warn('IDEARE vehicle model could not load: '+spec.file,e);}).finally(()=>{clearTimeout(timer);try{onReady?.();}catch(e){console.warn('Vehicle scene refresh failed',e);}});}return entry;}
export function cloneVehicle(entry){const root=entry.root.clone(true);root.traverse(n=>{n.userData.ideareSharedVehicle=true;if(n.isMesh){n.castShadow=true;n.receiveShadow=true;}});return root;}
