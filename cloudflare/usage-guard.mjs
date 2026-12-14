import { productionWritesReady } from "./production-admission.mjs";
// Production guard candidate: exercised only in explicitly guarded localhost tests.
const enc=new TextEncoder();
export const LIMITS=Object.freeze({dailyAttempts:100,clientAttempts:5,clientWindowSeconds:600,storageBytes:8_000_000_000});
const routes=new Set(["/api/designer3d/save.php","/api/designer3d/upload-pdf.php","/home-configurator/submit.php"]);
const reply=(message,status,retry)=>new Response(JSON.stringify({ok:false,error:message}),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","Referrer-Policy":"no-referrer","X-Content-Type-Options":"nosniff",...(retry?{"Retry-After":String(retry)}:{})}});
// Atomic conditional increment. A failed reservation never increases the counter.
// D1 executes this single statement on the primary, so concurrent writers share the cap.
export async function reserve(db,key,amount,maximum,expires=null){
 if(!Number.isSafeInteger(amount)||amount<1||!Number.isSafeInteger(maximum)||amount>maximum)return false;
 const r=await db.prepare("INSERT INTO ideare_usage_counters (counter_key,counter_value,expires_at) VALUES (?,?,?) ON CONFLICT(counter_key) DO UPDATE SET counter_value=counter_value+excluded.counter_value WHERE counter_value<=? RETURNING counter_value").bind(key,amount,expires,maximum-amount).first();
 return r!==null&&r!==undefined;
}
async function clientKey(secret,ip,day){
 const k=await crypto.subtle.importKey("raw",enc.encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
 return Array.from(new Uint8Array(await crypto.subtle.sign("HMAC",k,enc.encode(day+":"+ip))),b=>b.toString(16).padStart(2,"0")).join("");
}
export function guardedLocal(env,url){return env.IDEARE_LOCAL_DESIGN_TEST==="1"&&env.IDEARE_LOCAL_GUARDS_TEST==="1"&&["localhost","127.0.0.1"].includes(url.hostname);}
export async function guardWrite(req,env,url,now=Math.floor(Date.now()/1000)){
 if(!(guardedLocal(env,url)||productionWritesReady(env,url))||req.method!=="POST"||!routes.has(url.pathname))return null;
 // A real deployment must source the client address from trusted Cloudflare ingress.
 if(req.headers.get("Origin")!==url.origin||["cross-site","same-site"].includes(req.headers.get("Sec-Fetch-Site")))return reply("Invalid request origin.",403);
 const ip=req.headers.get("CF-Connecting-IP"),secret=env.IDEARE_RATE_SECRET;
 if(!ip||ip.length>64||typeof secret!=="string"||secret.length<32)return reply("Submission protection unavailable.",503);
 try{
  const day=Math.floor(now/86400),window=Math.floor(now/LIMITS.clientWindowSeconds);
  // Global cap first: limits creation of per-client rows even under rotating IPs.
  if(!await reserve(env.DB,"day:"+day,1,LIMITS.dailyAttempts,(day+1)*86400))return reply("Daily submission limit reached. Please try again tomorrow.",429,Math.max(1,(day+1)*86400-now));
  const key=await clientKey(secret,ip,day);
  if(!await reserve(env.DB,"client:"+window+":"+key,1,LIMITS.clientAttempts,(window+1)*LIMITS.clientWindowSeconds))return reply("Too many requests. Please try again later.",429,Math.max(1,(window+1)*LIMITS.clientWindowSeconds-now));
  return null;
 }catch{return reply("Submission protection unavailable.",503);}
}
// Cumulative reservation, not an estimate of actual R2 usage. Intentionally do not
// refund failed uploads automatically: uncertainty must not permit over-allocation.
export async function reserveStorage(env,url,bytes){
 if(!(guardedLocal(env,url)||productionWritesReady(env,url)))return true;
 return reserve(env.DB,"r2:allocated",bytes,LIMITS.storageBytes);
}
