import {notifySubmission} from "./submission-notifications.mjs";
import { productionWritesReady } from "./production-admission.mjs";
import { reserveStorage } from "./usage-guard.mjs";
// Local-only home configurator submission port. Production abuse controls and staff access pending.
const MAX=500000, enc=new TextEncoder();
const object=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
const list=(v,max,min=0)=>Array.isArray(v)&&v.length>=min&&v.length<=max;
const finite=x=>typeof x==="number"&&Number.isFinite(x);
const has=(o,k)=>Object.hasOwn(o,k);
class Invalid extends Error{constructor(message,status=422){super(message);this.status=status;}}
const check=(ok,message,status=422)=>{if(!ok)throw new Invalid(message,status);};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","X-Robots-Tag":"noindex, nofollow"}});
const allowed=new Set(["Room","Wet kitchen","Ground-floor suite","Door","Window","Wall","Fence","Tiles","Patio","Car porch","Pool","Foundation","Stairs","Roof","Column","Plant","Vehicle"]);
const ground=new Set(["Pool","Foundation","Fence","Car porch","Patio","Ground-floor suite","Plant","Vehicle"]);
const vehicles={"audi-rs6":[1.95,5,1.46],"nissan-gtr":[1.90,4.71,1.37]};
const openingWindows=new Set(["002","006","031","032","033","034","038","043","044","050","052","054","056","063","064","065","073","074","080","081","084","086","092","094","096","100","102"].map(n=>"window-reference-"+n));
async function read(req){
 check((req.headers.get("Content-Type")||"").split(";")[0].trim().toLowerCase()==="application/json","JSON content type required",415);
 check(Number(req.headers.get("Content-Length")||0)<=MAX,"Plan too large",413);
 const reader=req.body?.getReader();check(reader,"Unable to read plan",400);
 let size=0;const chunks=[];
 try{for(;;){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX){await reader.cancel();check(false,"Plan too large",413);}chunks.push(value);}}finally{reader.releaseLock();}
 const bytes=new Uint8Array(size);let off=0;for(const c of chunks){bytes.set(c,off);off+=c.byteLength;}
 try{return JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));}catch{throw new Invalid("Invalid concept");}
}
export function validateHome(d){
 check(object(d)&&object(d.contact)&&object(d.plan),"Invalid concept");
 const c=d.contact,plan=d.plan,floors=plan.floors;
 for(const [k,max] of [["name",120],["phone",50],["location",200]])check(typeof c[k]==="string"&&c[k].trim()&&enc.encode(c[k]).length<=max,"Invalid contact details");
 check(c.consent==="on","Consent required");
 check(list(floors,8,1)&&object(plan.settings),"Invalid floor plan");
 check([1,2].includes(plan.version),"Unsupported plan version");
 check(Number.isInteger(plan.level)&&plan.level>=0&&plan.level<floors.length,"Invalid floor selection");
 let count=0;
 for(const [level,floor] of floors.entries()){
  check(list(floor,1500),"Invalid floor objects");
  for(const o of floor){
   check(object(o)&&allowed.has(o.type),"Invalid construction object");
   check(level===0||!ground.has(o.type),"Ground-level object on upper floor");
   for(const k of ["x","y","w","h"])check(finite(o[k])&&Math.abs(o[k])<=100,"Invalid construction geometry");
   if(["Wall","Fence"].includes(o.type))check(Math.hypot(o.w,o.h)>=.15&&Math.min(Math.abs(o.w),Math.abs(o.h))<.006,"Invalid wall or fence geometry");
   else{const min=["Pool","Stairs"].includes(o.type)?.5:.15;check(o.w>=min&&o.h>=min,"Invalid construction size");}
   if(o.type==="Vehicle"){
    check(typeof o.vehicleId==="string"&&Object.hasOwn(vehicles,o.vehicleId)&&finite(o.angle)&&o.angle>=0&&o.angle<360,"Invalid vehicle model or angle");
    for(const [i,k] of ["w","h","height"].entries())check(finite(o[k])&&Math.abs(o[k]-vehicles[o.vehicleId][i])<.00001,"Invalid vehicle dimensions");
   }
   for(const k of ["roofWest","roofEast","roofNorth","roofSouth"])if(has(o,k))check(o.type==="Roof"&&finite(o[k])&&o[k]>=.09&&o[k]<=1.2,"Invalid roof overhang");
   if(has(o,"roofCap"))check(o.type==="Roof"&&["rounded","angular","folded"].includes(o.roofCap),"Invalid roof capping");
   if(has(o,"roofCapColor"))check(o.type==="Roof"&&typeof o.roofCapColor==="string"&&/^#[0-9a-f]{6}$/i.test(o.roofCapColor),"Invalid roof capping colour");
   if(has(o,"roofRise"))check(o.type==="Roof"&&o.style==="gable"&&finite(o.roofRise)&&o.roofRise>=.55&&o.roofRise<=2.6,"Invalid roof rise");
   if(has(o,"stairAxis"))check(o.type==="Stairs"&&["x","z"].includes(o.stairAxis),"Invalid stair direction");
   if(has(o,"stairReverse"))check(o.type==="Stairs"&&typeof o.stairReverse==="boolean","Invalid stair direction");
   if(has(o,"floorTurn"))check(o.type==="Tiles"&&Number.isInteger(o.floorTurn)&&o.floorTurn>=0&&o.floorTurn<=3,"Invalid floor orientation");
   for(const k of ["doorOpen","hingeRight","swingReverse"])if(has(o,k)){
    const styles=k==="doorOpen"?["","single","double","sliding","folding"]:["","single","double"];
    const pose=o.type==="Door"&&styles.includes(o.style??"single")||k==="doorOpen"&&o.type==="Fence"&&o.style==="gate"&&typeof o.catalogueId==="string"&&/^gate-my-(0[1-9]|1[0-8])$/.test(o.catalogueId)||k==="doorOpen"&&o.type==="Window"&&openingWindows.has(o.catalogueId);
    check(pose&&typeof o[k]==="boolean","Invalid door pose");
   }
   if(has(o,"sill")){const h=o.height??1.2;check(o.type==="Window"&&finite(o.sill)&&o.sill>=0&&finite(h)&&o.sill+Math.max(.4,Math.min(1.85,h))<=2.806,"Invalid window elevation");}
   count++;
  }
 }
 check(count>0,"Add at least one construction object before submitting");
 delete d.estimate;delete plan.settings.budget;delete plan.settings.tier;
 return d;
}
export async function localHome(request,env,url,ctx){
 if(url.pathname!=="/home-configurator/submit.php"||(!productionWritesReady(env,url)&&(env.IDEARE_LOCAL_DESIGN_TEST!=="1"||!["localhost","127.0.0.1"].includes(url.hostname))))return null;
 try{
  check(request.method==="POST","POST required",405);
  check((!request.headers.has("Origin")||request.headers.get("Origin")===url.origin)&&!["cross-site","same-site"].includes(request.headers.get("Sec-Fetch-Site")),"Invalid request origin",403);
  const d=validateHome(await read(request));
  check(env.STORAGE,"Lead storage unavailable",503);
  const reference=Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,"0")).join("");
  d.received_at=new Date().toISOString();d.reference=reference;
  const serialized=JSON.stringify(d);
  check(await reserveStorage(env,url,enc.encode(serialized).byteLength),"Private storage allowance reached",507);
  const result=await env.STORAGE.put("home-leads/"+reference+".json",serialized,{httpMetadata:{contentType:"application/json",cacheControl:"private, no-store"}});
  check(result,"Unable to store concept",503);
  notifySubmission(env,url,ctx,"home",reference);
  return json({reference});
 }catch(e){return e instanceof Invalid?json({error:e.message},e.status):json({error:"Unable to store concept"},503);}
}
