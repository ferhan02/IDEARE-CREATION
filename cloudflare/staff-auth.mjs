// Access-protected Workers with Static Assets must verify the signed assertion.
const issuer="https://red-limit-cdde.cloudflareaccess.com";
const dec=new TextDecoder("utf-8",{fatal:true}), enc=new TextEncoder();
function bytes(s){
 if(!/^[A-Za-z0-9_-]+$/.test(s))throw Error("Invalid base64url");
 return Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/").padEnd(Math.ceil(s.length/4)*4,"=")),c=>c.charCodeAt(0));
}
const parse=s=>JSON.parse(dec.decode(bytes(s)));
let cached=null,expires=0;
async function keys(fetcher,force=false){
 if(!force&&cached&&Date.now()<expires)return cached;
 // Older Workers compatibility dates do not support redirect:"error".
 // Manual mode plus an exact 200 check rejects redirects without following them.
 const r=await fetcher(issuer+"/cdn-cgi/access/certs",{redirect:"manual",signal:AbortSignal.timeout(5000)});
 if(r.status!==200)throw Error("Keys unavailable");
 const data=await r.json();
 if(!Array.isArray(data.keys)||data.keys.length>20)throw Error("Invalid keys");
 cached=data.keys;expires=Date.now()+300000;return cached;
}
export async function staffIdentity(request,env,fetcher=fetch){
 try{
  const audience=env.IDEARE_STAFF_AUD;
  if(typeof audience!=="string"||!/^[a-f0-9]{64}$/.test(audience))return null;
  const token=request.headers.get("Cf-Access-Jwt-Assertion");
  if(!token||token.length>16384)return null;
  const parts=token.split(".");if(parts.length!==3)return null;
  const [h,p,s]=parts,header=parse(h),claims=parse(p),now=Date.now()/1000;
  if(header.alg!=="RS256"||typeof header.kid!=="string"||header.kid.length>128||header.crit!==undefined)return null;
  if(claims.iss!==issuer||!Array.isArray(claims.aud)||!claims.aud.includes(audience)||!Number.isFinite(claims.exp)||claims.exp<=now||!Number.isFinite(claims.iat)||claims.iat>now+30||(claims.nbf!==undefined&&(!Number.isFinite(claims.nbf)||claims.nbf>now)))return null;
  if(claims.type!=="app"||typeof claims.sub!=="string"||!claims.sub||typeof claims.email!=="string"||claims.email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(claims.email))return null;
  // Fixed issuer only; never use a URL supplied by a JWT.
  const matches=k=>k.kid===header.kid&&k.kty==="RSA"&&(!k.alg||k.alg==="RS256")&&(!k.use||k.use==="sig");
  let key=(await keys(fetcher)).find(matches);
  if(!key)return null;
  const publicKey=await crypto.subtle.importKey("jwk",key,{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["verify"]);
  if(!await crypto.subtle.verify("RSASSA-PKCS1-v1_5",publicKey,bytes(s),enc.encode(h+"."+p)))return null;
  return {email:claims.email,sub:claims.sub};
 }catch{return null;}
}
