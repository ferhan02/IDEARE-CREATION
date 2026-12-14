// Shared, on-demand Turnstile verification for the two public studios.
// Existing XAMPP and workers.dev preview behavior is unchanged.
const hosts=new Set(["idearecd.com","www.idearecd.com"]);
let scriptPromise=null;
function loadScript(win,doc){
 if(win.turnstile?.render)return Promise.resolve(win.turnstile);
 if(scriptPromise)return scriptPromise;
 scriptPromise=new Promise((resolve,reject)=>{
  const script=doc.createElement("script");
  const timer=win.setTimeout(()=>fail(),20000);
  function fail(){win.clearTimeout(timer);script.remove();reject(Error("Security check could not load. Check your connection and try again."));}
  script.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";script.async=true;
  script.onerror=fail;
  script.onload=()=>{win.clearTimeout(timer);if(win.turnstile?.render)resolve(win.turnstile);else fail();};
  doc.head.append(script);
 }).catch(e=>{scriptPromise=null;throw e;});
 return scriptPromise;
}
export async function customerChallenge(action,container,win=window,doc=document){
 if(!hosts.has(win.location.hostname))return {};
 if(!container)throw Error("Security check is unavailable.");
 const response=await win.fetch("/api/customer-security.json",{cache:"no-store",credentials:"same-origin"});
 const config=await response.json();
 if(!response.ok||config.enabled!==true||!config.siteKey)throw Error("Online submissions are not enabled yet. Please contact IDEARE directly.");
 const api=await loadScript(win,doc);
 const mount=doc.createElement("div");mount.setAttribute("aria-label","Security verification");container.append(mount);
 let id=null,timer;
 try{
  const token=await new Promise((resolve,reject)=>{
   const fail=()=>reject(Error("Security verification failed or timed out. Please try again."));
   timer=win.setTimeout(fail,120000);
   id=api.render(mount,{sitekey:config.siteKey,action,theme:"dark",size:"flexible",appearance:"execute",execution:"execute","response-field":false,retry:"never",callback:resolve,"error-callback":fail,"expired-callback":fail,"timeout-callback":fail});
   mount.scrollIntoView({block:"nearest"});
   api.execute(id);
  });
  if(typeof token!=="string"||!token)throw Error("Security verification did not complete.");
  return {"X-IDEARE-Challenge":token};
 }finally{
  win.clearTimeout(timer);if(id!==null)try{api.remove(id);}catch{} mount.remove();
 }
}
