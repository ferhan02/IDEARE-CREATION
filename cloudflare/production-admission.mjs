import {verifyCustomerChallenge} from "./turnstile.mjs";
export const productionHost=url=>url.protocol==="https:"&&["idearecd.com","www.idearecd.com"].includes(url.hostname);
const routes=new Map([["/api/designer3d/save.php","cabinet-save"],["/api/designer3d/upload-pdf.php","cabinet-pdf"],["/home-configurator/submit.php","home-submit"]]);
export function productionWritesReady(env,url){
 return productionHost(url)&&env.IDEARE_PRODUCTION_READONLY==="1"&&env.IDEARE_CUSTOMER_WRITES==="1"&&env.IDEARE_RETENTION_MAINTENANCE!=="1"&&typeof env.IDEARE_TURNSTILE_SITE_KEY==="string"&&env.IDEARE_TURNSTILE_SITE_KEY.length>10&&typeof env.IDEARE_TURNSTILE_SECRET==="string"&&env.IDEARE_TURNSTILE_SECRET.length>10&&typeof env.IDEARE_RATE_SECRET==="string"&&env.IDEARE_RATE_SECRET.length>=32&&!!env.DB&&!!env.STORAGE;
}
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","Referrer-Policy":"no-referrer","X-Content-Type-Options":"nosniff","X-Robots-Tag":"noindex, nofollow"}});
export function customerConfig(env,url){
 const enabled=productionWritesReady(env,url);
 return json({ok:true,enabled,siteKey:enabled?env.IDEARE_TURNSTILE_SITE_KEY:null});
}
export async function admitProductionWrite(req,env,url,verify=verifyCustomerChallenge){
 if(!productionWritesReady(env,url))return json({ok:false,error:"Online submissions are not enabled yet. Contact IDEARE directly."},503);
 const action=routes.get(url.pathname);
 if(req.method!=="POST"||!action)return json({ok:false,error:"Request not allowed."},405);
 if(req.headers.get("Origin")!==url.origin||["cross-site","same-site"].includes(req.headers.get("Sec-Fetch-Site")))return json({ok:false,error:"Invalid request origin."},403);
 // Cloudflare ingress supplies CF-Connecting-IP; do not use a client-provided alternate header.
 const ip=req.headers.get("CF-Connecting-IP"),token=req.headers.get("X-IDEARE-Challenge");
 if(!ip||ip.length>64||!token||token.length>2048)return json({ok:false,error:"Complete the security check and try again."},403);
 try{
  if(!await verify({token,secret:env.IDEARE_TURNSTILE_SECRET,hostname:url.hostname,action,remoteip:ip}))return json({ok:false,error:"Security check failed or expired. Please try again."},403);
 }catch{return json({ok:false,error:"Security verification unavailable."},503);}
 return null;
}
