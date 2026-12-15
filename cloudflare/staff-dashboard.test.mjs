import test from "node:test";
import assert from "node:assert/strict";
import {staffIdentity} from "./staff-auth.mjs";
import {staffRoute} from "./staff-dashboard.mjs";
import worker from "./worker.mjs";
const origin="https://idearecd.com",issuer="https://red-limit-cdde.cloudflareaccess.com",aud="a".repeat(64);
const env={IDEARE_PRODUCTION_READONLY:"1",IDEARE_STAFF_AUD:aud};
const b64=b=>Buffer.from(b).toString("base64url");
test("validates signed Access token, rejects spoofing, wrong audience, expired and wrong issuer",async()=>{
 const kp=await crypto.subtle.generateKey({name:"RSASSA-PKCS1-v1_5",modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:"SHA-256"},true,["sign","verify"]);
 const jwk={...await crypto.subtle.exportKey("jwk",kp.publicKey),kid:"test-key",alg:"RS256",use:"sig"};
 let fetchCalls=0;
 const fetcher=async (url,options)=>{assert.equal(url,issuer+"/cdn-cgi/access/certs");assert.equal(options.redirect,"manual");fetchCalls++;return fetchCalls===1?new Response(null,{status:302,headers:{Location:"https://untrusted.example/keys"}}):Response.json({keys:[jwk]})};
 const now=Math.floor(Date.now()/1000),claims={iss:issuer,aud:[aud],exp:now+60,iat:now-1,type:"app",sub:"test-user",email:"staff@example.test"};
 async function sign(overrides={},header={}){const part=b64(JSON.stringify({alg:"RS256",kid:"test-key",...header}))+"."+b64(JSON.stringify({...claims,...overrides}));return part+"."+b64(await crypto.subtle.sign("RSASSA-PKCS1-v1_5",kp.privateKey,new TextEncoder().encode(part)))}
 const verify=token=>staffIdentity(new Request(origin+"/staff/",{headers:{"Cf-Access-Jwt-Assertion":token}}),env,fetcher);
 const valid=await sign();assert.equal(await verify(valid),null,"redirected key endpoint must fail closed");assert.equal((await verify(valid)).email,claims.email);assert.equal(fetchCalls,2);
 for(const override of [{aud:["wrong"]},{iss:"https://evil.test"},{exp:now-1},{nbf:now+30},{email:""},{type:"service"}])assert.equal(await verify(await sign(override)),null);
 assert.equal(await verify(await sign({},{alg:"none"})),null);
 assert.equal(await verify(valid.split(".").slice(0,2).join(".")+".AAAA"),null);
 assert.equal(await staffIdentity(new Request(origin+"/staff/",{headers:{"Cf-Access-Authenticated-User-Email":claims.email}}),env,fetcher),null);
});
test("staff routes deny access before storage calls and block preview, writes and spoofed identity",async()=>{
 const noAccess={...env,DB:{prepare(){throw Error("unexpected query")}},STORAGE:{list(){throw Error("unexpected read")}}};
 for(const path of ["/staff","/staff/","/staff/cabinet/1","/staff/pdf/1","/staff/home/"+"a".repeat(24)])assert.equal((await worker.fetch(new Request(origin+path),noAccess)).status,403);
 assert.equal((await staffRoute(new Request("https://preview.example/staff/"),noAccess,new URL("https://preview.example/staff/"),async()=>({email:"staff@example.test"}))).status,404);
 assert.equal((await worker.fetch(new Request(origin+"/staff/",{method:"POST"}),noAccess)).status,405);
});
test("dashboard escapes customer data, excludes drafts and serves no-store protected pages",async()=>{
 const e={...env,DB:{prepare(sql){assert.match(sql,/status IN \('submitted','quoted'\)/);return {all:async()=>({results:[{id:1,design_code:"IDR3D-TEST",customer_name:"<script>alert(1)</script>"}]})}}},STORAGE:{list:async options=>{assert.equal(options.prefix,"home-leads/");return {objects:[],truncated:false}}}};
 const r=await staffRoute(new Request(origin+"/staff/"),e,new URL(origin+"/staff/"),async()=>({email:"staff@example.test"}));
 assert.equal(r.status,200);assert.equal(r.headers.get("cache-control"),"private, no-store");
 const body=await r.text();assert.match(body,/IDR3D-TEST/);assert.match(body,/&lt;script&gt;/);assert.doesNotMatch(body,/<script>/);
});

test("home references match the actual 12-byte generator and resolve only within the private lead prefix",async()=>{
 const ref="ab".repeat(12),key="home-leads/"+ref+".json";
 const data={reference:ref,received_at:"2026-12-14",contact:{name:"Synthetic",phone:"0000000",location:"Test"},plan:{floors:[[]]}};
 const e={...env,DB:{prepare(){return {all:async()=>({results:[]})}}},STORAGE:{list:async()=>({objects:[{key,uploaded:new Date("2026-12-14")},{key:"home-leads/private.json"}],truncated:false}),get:async k=>{assert.equal(k,key);return {size:200,json:async()=>data}}}};
 const get=path=>staffRoute(new Request(origin+path),e,new URL(origin+path),async()=>({email:"staff@example.test"}));
 assert.match(await (await get("/staff/")).text(),new RegExp("/staff/home/"+ref));
 assert.match(await (await get("/staff/home/"+ref)).text(),/Synthetic/);
 assert.equal((await get("/staff/home/"+ref+"/download")).headers.get("content-disposition"),'attachment; filename="home-'+ref+'.json"');
 assert.equal((await get("/staff/home/"+"ab".repeat(24))).status,404);
});

test("retention review remains authenticated, read-only and excludes contact fields",async()=>{
 const e={...env,DB:{prepare(sql){
  assert.match(sql,/status IN \('draft','saved'\)/);
  assert.match(sql,/submitted_at IS NULL/);
  assert.match(sql,/project_id IS NULL/);
  assert.match(sql,/approved_by_customer=0/);
  assert.match(sql,/-30 days/);
  assert.match(sql,/NOT EXISTS/);
  assert.doesNotMatch(sql,/customer_name|customer_email|customer_phone|DELETE|UPDATE /);
  return {all:async()=>({results:[{id:1,design_code:"<draft>",status:"saved",updated_at:"2026-10-01 00:00:00",customer_email:"private@example.test"}]})};
 }},STORAGE:{}};
 const url=new URL(origin+"/staff/retention");
 const get=async (request,identity)=>staffRoute(request,e,new URL(request.url),async()=>identity);
 assert.equal((await get(new Request(url),null)).status,403);
 assert.equal((await get(new Request(url,{method:"POST"}),{email:"staff@example.test"})).status,405);
 assert.equal((await get(new Request(origin+"/staff/retention?before=invalid"),{email:"staff@example.test"})).status,400);
 const r=await get(new Request(url),{email:"staff@example.test"});
 assert.equal(r.status,200);
 assert.equal(r.headers.get("cache-control"),"private, no-store");
 const body=await r.text();
 assert.match(body,/&lt;draft&gt;/);
 assert.doesNotMatch(body,/private@example.test/);
 assert.match(body,/180 days after explicit closure/);
 assert.match(body,/No records are deleted here/);
});
