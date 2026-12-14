// Server-side verification candidate for customer write routes.
// Not wired into production writes yet. Siteverify must succeed for the exact hostname and action.
const actions=new Set(["cabinet-save","cabinet-pdf","home-submit"]);
const hosts=new Set(["idearecd.com","www.idearecd.com"]);
export async function verifyCustomerChallenge({token,secret,hostname,action,remoteip},fetcher=fetch){
 if(typeof secret!=="string"||!secret.trim()||typeof token!=="string"||!token.trim()||token.length>2048||!hosts.has(hostname)||!actions.has(action))return false;
 const form=new URLSearchParams({secret,response:token});
 if(typeof remoteip==="string"&&remoteip.length>0&&remoteip.length<=64)form.set("remoteip",remoteip);
 try{
  const response=await fetcher("https://challenges.cloudflare.com/turnstile/v0/siteverify",{method:"POST",body:form,signal:AbortSignal.timeout(8000)});
  if(!response.ok)return false;
  const result=await response.json();
  return result.success===true&&result.hostname===hostname&&result.action===action;
 }catch{return false;}
}
