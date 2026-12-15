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
 const e={...env,DB:{prepare(){return {bind(){return this},all:async()=>({results:[]})}}},STORAGE:{list:async()=>({objects:[{key,uploaded:new Date("2026-12-14")},{key:"home-leads/private.json"}],truncated:false}),get:async k=>{assert.equal(k,key);return {size:200,json:async()=>data}}}};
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

test("staff enquiry classification requires authentication, same origin and current version",async()=>{
 const ref="ab".repeat(12),url=new URL(origin+"/staff/home/"+ref+"/status"),staff={email:"staff@example.test"};
 let reads=0,writes=0,stored=null;
 const e={...env,STORAGE:{head:async k=>{assert.equal(k,"home-leads/"+ref+".json");reads++;return {size:100,etag:"source-v1"}}},DB:{prepare(sql){return {bind(...args){return {first:async()=>stored,run:async()=>{
  assert.match(sql,/INSERT INTO ideare_enquiry_status/);assert.equal(args[0],"home");assert.equal(args[1],ref);assert.equal(args[2],"unsuccessful");assert.equal(args[3],1);assert.ok(Number.isFinite(Date.parse(args[4])));assert.equal(args[5],"source-v1");assert.equal(args[6],staff.email);
  writes++;stored={disposition:args[2],legal_hold:args[3],closed_at:args[4],source_version:args[5],version:1};return {meta:{changes:1}};
 }}}}}}};
 const call=(req,who=staff)=>staffRoute(req,e,new URL(req.url),async()=>who);
 const post=(from=origin,version="0",sourceVersion="source-v1",disposition="unsuccessful")=>new Request(url,{method:"POST",headers:{Origin:from},body:new URLSearchParams({disposition,legal_hold:"1",version,source_version:sourceVersion})});
 assert.equal((await call(post(),null)).status,403);
 assert.equal((await call(post("https://evil.example"))).status,403);
 assert.equal(reads,0);assert.equal(writes,0);
 const page=await call(new Request(url));assert.equal(page.status,200);
 assert.match(await page.text(),/Manage|Save status/);
 assert.match(page.headers.get("content-security-policy"),/form-action 'self'/);
 assert.equal((await call(post(origin,"0","old"))).status,409);
 assert.equal((await call(post(origin,"0","source-v1","delete"))).status,400);
 assert.equal(writes,0);
 const saved=await call(post());assert.equal(saved.status,303);assert.equal(saved.headers.get("location"),url.pathname);assert.equal(writes,1);
 assert.equal((await call(post())).status,409);assert.equal(writes,1);
 assert.match(await (await call(new Request(url))).text(),/Closed unsuccessful/);
});
test("project-linked cabinet cannot be closed unsuccessful",async()=>{
 const url=new URL(origin+"/staff/cabinet/1/status");
 const e={...env,STORAGE:{},DB:{prepare(sql){return {bind(){return {first:async()=>sql.includes("FROM designs")?{current_revision_no:3,project_id:2,approved_at:null,approved_by_customer:0}:null,run:async()=>{throw Error("must not write")}}}}}}};
 const req=new Request(url,{method:"POST",headers:{Origin:origin},body:new URLSearchParams({disposition:"unsuccessful",legal_hold:"0",version:"0",source_version:"3"})});
 assert.equal((await staffRoute(req,e,url,async()=>({email:"staff@example.test"}))).status,409);
});

test("maintenance retention uses real SQLite, preserves protected designs and retries private object cleanup",async()=>{
 const {DatabaseSync}=await import("node:sqlite");
 const {readFileSync}=await import("node:fs");
 const {previewCleanup,queueCleanup,finishCleanup}=await import("./retention-cleanup.mjs");
 const sqlite=new DatabaseSync(":memory:");sqlite.exec("PRAGMA foreign_keys=ON");
 for(const name of ["0001_initial_schema.sql","0005_enquiry_status.sql","0006_retention_jobs.sql"])sqlite.exec(readFileSync(new URL("./migrations/"+name,import.meta.url),"utf8"));
 const db={prepare(sql){return {sql,args:[],bind(...args){this.args=args;return this},async first(){return sqlite.prepare(sql).get(...this.args)??null},async all(){return {results:sqlite.prepare(sql).all(...this.args)}},async run(){return {meta:{changes:Number(sqlite.prepare(sql).run(...this.args).changes)}}}}},async batch(stmts){sqlite.exec("BEGIN");try{const out=[];for(const s of stmts)out.push(await s.run());sqlite.exec("COMMIT");return out}catch(e){sqlite.exec("ROLLBACK");throw e}}};
 const ref="ab".repeat(12),homeKey="home-leads/"+ref+".json",pdf="designer-pdfs/1/1/12345678-1234-1234-1234-123456789abc.pdf",objects=new Map([[homeKey,{etag:"home-v1"}],[pdf,{etag:"pdf-v1"}]]);
 let failDelete=true;
 const storage={head:async k=>objects.get(k)??null,list:async ({prefix})=>({objects:[...objects.keys()].filter(k=>k.startsWith(prefix)).map(key=>({key})),truncated:false}),delete:async k=>{if(failDelete)throw Error("synthetic storage outage");objects.delete(k)}};
 const e={DB:db,STORAGE:storage,IDEARE_CUSTOMER_WRITES:"0",IDEARE_RETENTION_MAINTENANCE:"1"};
 sqlite.exec("INSERT INTO designs(id,design_code,status,updated_at) VALUES (1,'old','saved','2000-01-01'),(2,'active','saved',CURRENT_TIMESTAMP),(3,'project','saved','2000-01-01')");
 sqlite.exec("UPDATE designs SET project_id=42 WHERE id=3; INSERT INTO design_items(id,design_id,cabinet_template_id,width,height,depth) VALUES(10,1,1,600,800,600); INSERT INTO design_item_options(design_item_id,option_name) VALUES(10,'synthetic'); INSERT INTO designer_access_tokens(design_id,token_hash) VALUES(1,'synthetic')");
 sqlite.prepare("INSERT INTO designer_documents(design_id,revision_no,file_name,storage_path,file_size) VALUES(1,1,'test.pdf',?,20)").run(pdf);
 sqlite.prepare("INSERT INTO ideare_enquiry_status(kind,reference,disposition,legal_hold,closed_at,source_version,version,updated_by) VALUES('home',?,'unsuccessful',0,'2000-01-01','home-v1',1,'staff@example.invalid')").run(ref);
 await assert.rejects(previewCleanup(e,"cabinet","2"));await assert.rejects(previewCleanup(e,"cabinet","3"));
 const reviewed=await previewCleanup(e,"cabinet","1");assert.deepEqual(reviewed.keys,[pdf]);
 await assert.rejects(queueCleanup({...e,IDEARE_CUSTOMER_WRITES:"1"},reviewed,"staff@example.invalid"),/disabled/);
 const job=await queueCleanup(e,reviewed,"staff@example.invalid");
 assert.equal(sqlite.prepare("SELECT COUNT(*) n FROM designs WHERE id=1").get().n,0);
 for(const table of ["design_items","design_item_options","designer_access_tokens","designer_documents"])assert.equal(sqlite.prepare("SELECT COUNT(*) n FROM "+table).get().n,0);
 assert.equal(sqlite.prepare("SELECT COUNT(*) n FROM designs").get().n,2);
 assert.ok(objects.has(pdf));await assert.rejects(finishCleanup(e,job),/outage/);
 assert.equal(sqlite.prepare("SELECT state FROM ideare_retention_jobs WHERE job_id=?").get(job).state,"pending");
 failDelete=false;await finishCleanup(e,job);await finishCleanup(e,job);assert.equal(objects.has(pdf),false);
 const home=await previewCleanup(e,"home",ref);
 sqlite.prepare("UPDATE ideare_enquiry_status SET legal_hold=1,version=2 WHERE kind='home' AND reference=?").run(ref);
 await assert.rejects(queueCleanup(e,home,"staff@example.invalid"));assert.ok(objects.has(homeKey));
 sqlite.prepare("UPDATE ideare_enquiry_status SET legal_hold=0,version=3 WHERE kind='home' AND reference=?").run(ref);
 const homeJob=await queueCleanup(e,await previewCleanup(e,"home",ref),"staff@example.invalid");
 objects.set(homeKey,{etag:"changed"});await assert.rejects(finishCleanup(e,homeJob),/changed/);assert.ok(objects.has(homeKey));
 objects.set(homeKey,{etag:"home-v1"});await finishCleanup(e,homeJob);assert.equal(objects.has(homeKey),false);
 assert.equal(sqlite.prepare("SELECT COUNT(*) n FROM ideare_retention_jobs WHERE state='complete'").get().n,2);
 assert.equal(sqlite.prepare("PRAGMA foreign_key_check").all().length,0);
 sqlite.close();
});

test("retention maintenance denies ordinary staff, disabled mode and concurrent customer writes before storage access",async()=>{
 const path="/staff/retention/maintenance",url=new URL(origin+path);
 const operator={email:"operator@example.test"},other={email:"other@example.test"};
 const e={...env,IDEARE_CUSTOMER_WRITES:"0",IDEARE_RETENTION_MAINTENANCE:"1",IDEARE_RETENTION_OPERATORS:operator.email,
 DB:{prepare(){throw Error("unexpected database query")}},STORAGE:{head(){throw Error("unexpected object read")}}};
 const get=(config,who,method="GET")=>staffRoute(new Request(url,{method}),config,url,async()=>who);
 assert.equal((await get(e,null)).status,403);
 assert.equal((await get(e,other)).status,403);
 assert.equal((await get(e,other,"HEAD")).status,403);
 assert.equal((await get({...e,IDEARE_RETENTION_MAINTENANCE:"0"},operator)).status,403);
 assert.equal((await get({...e,IDEARE_CUSTOMER_WRITES:"1"},operator)).status,403);
 assert.equal((await get({...e,IDEARE_RETENTION_OPERATORS:""},operator)).status,403);
 const form=new URLSearchParams({action:"queue",kind:"cabinet",reference:"1",fingerprint:"wrong",confirmation:"wrong"});
 const post=(from)=>staffRoute(new Request(url,{method:"POST",headers:{Origin:from},body:form}),e,url,async()=>operator);
 assert.equal((await post("https://evil.example")).status,403);
 assert.equal((await post(origin)).status,400);
 const statusURL=new URL(origin+"/staff/cabinet/1/status");
 assert.equal((await staffRoute(new Request(statusURL,{method:"POST"}),e,statusURL,async()=>operator)).status,409);
});
test("maintenance preview is read-only and stale preview cannot queue deletion",async()=>{
 const ref="ab".repeat(12),url=new URL(origin+"/staff/retention/maintenance?kind=home&reference="+ref);
 const operator={email:"operator@example.test"};
 let writes=0;
 const e={...env,IDEARE_CUSTOMER_WRITES:"0",IDEARE_RETENTION_MAINTENANCE:"1",IDEARE_RETENTION_OPERATORS:operator.email,
 STORAGE:{head:async()=>({etag:"v1"})},
 DB:{prepare(sql){return {
 bind(){return this},
 first:async()=>sql.includes("ideare_retention_jobs")?null:{source_version:"v1",version:1},
 all:async()=>({results:[]}),
 run:async()=>{writes++;throw Error("unexpected write")}
 }},batch:async()=>{writes++;throw Error("unexpected batch")}}};
 const call=req=>staffRoute(req,e,new URL(req.url),async()=>operator);
 const page=await call(new Request(url));
 assert.equal(page.status,200);
 const body=await page.text();
 assert.match(body,/Approve database cleanup/);
 assert.ok(body.includes("home-leads/"+ref+".json"));
 assert.match(body,/name="fingerprint" value="[a-f0-9]{64}"/);
 const post=new Request(origin+"/staff/retention/maintenance",{method:"POST",headers:{Origin:origin},body:new URLSearchParams({action:"queue",kind:"home",reference:ref,fingerprint:"0".repeat(64),confirmation:"DELETE "+ref})});
 assert.equal((await call(post)).status,409);
 assert.equal(writes,0);
});

test("staff redesign shows clear enquiry cards, real statuses and safe contact actions",async()=>{
 const {contactActions,dateMY,statusTag,layout}=await import("./staff-ui.mjs");
 const links=contactActions("012-3456789","example@example.test");
 assert.match(links,/href="https:\/\/wa.me\/60123456789"/);
 assert.match(links,/href="tel:0123456789"/);
 assert.match(links,/href="mailto:example@example.test"/);
 assert.match(links,/rel="noopener noreferrer"/);
 assert.equal(contactActions("javascript:alert(1)","x@example.test?body=bad"),"");
 assert.match(dateMY("2026-12-15 03:00:00"),/15 Dec 2026.*11:00.*MYT/);
 assert.match(statusTag("confirmed",true),/class="status open".*Needs review/);
 assert.match(statusTag("confirmed"),/Confirmed project/);
 assert.match(layout("<staff>","Customer submissions",""),/&lt;staff&gt;/);
 const e={...env,DB:{prepare(sql){
  assert.match(sql,/LEFT JOIN ideare_enquiry_status/);
  return {all:async()=>({results:[{id:4,customer_name:"Example Customer",design_name:"Kitchen",design_code:"IDR3D-TEST",submitted_at:"2026-12-15 03:00:00",current_revision_no:2,disposition:"in_review",source_version:"2"}]})};
 }},STORAGE:{list:async()=>({objects:[],truncated:false})}};
 const u=new URL(origin+"/staff/");
 const response=await staffRoute(new Request(u),e,u,async()=>({email:"staff@example.test"}));
 assert.equal(response.status,200);
 const body=await response.text();
 assert.match(body,/data-theme="dark"/);
 assert.match(body,/Example Customer/);
 assert.match(body,/In review/);
 assert.match(body,/View enquiry/);
 assert.match(body,/No home submissions yet/);
 assert.match(body,/href="\/staff\/cabinet\/4"/);
 assert.match(response.headers.get("content-security-policy"),/default-src 'none'/);
 assert.equal(response.headers.get("cache-control"),"private, no-store");
});
test("cabinet detail makes PDF and customer contact prominent while retaining technical access",async()=>{
 const design={id:7,design_code:"IDR3D-SYNTHETIC",design_name:"Kitchen",customer_name:"Example Customer",customer_phone:"0123456789",customer_email:"example@example.test",current_revision_no:2};
 const e={...env,STORAGE:{},DB:{prepare(sql){return {bind(){return this},first:async()=>design,all:async()=>({results:sql.includes("designer_documents")?[{id:8,revision_no:2,file_size:2048}]:sql.includes("ideare_enquiry_status")?[{disposition:"confirmed",source_version:"2"}]:[]})}}}};
 const u=new URL(origin+"/staff/cabinet/7");
 const response=await staffRoute(new Request(u),e,u,async()=>({email:"staff@example.test"}));
 assert.equal(response.status,200);
 const body=await response.text();
 for(const expected of ["Customer details","Project details","Confirmed project","Update enquiry status","Download latest PDF","Technical files (for designers)","WhatsApp customer","/staff/pdf/8","/staff/cabinet/7/scene"])assert.ok(body.includes(expected),expected);
});

test("staff viewer data requires authentication and exposes only design geometry",async()=>{
 const ref="ab".repeat(12);
 const design={id:7,design_code:"IDR3D-SYNTHETIC",current_revision_no:2,customer_email:"private@example.test"};
 const scene={room:{width:4000,depth:4000,height:2700},cabinets:[]},plan={version:2,floors:[[]]};
 const e={...env,DB:{prepare(sql){return {bind(){return this},first:async()=>sql.includes("designer_revisions")?{scene_json:JSON.stringify(scene)}:design}}},STORAGE:{get:async()=>({size:100,json:async()=>({reference:ref,contact:{name:"Private",phone:"0123456789"},plan})})}};
 const call=(path,who)=>staffRoute(new Request(origin+path),e,new URL(origin+path),async()=>who);
 for(const path of ["/staff/cabinet/7/viewer-data","/staff/home/"+ref+"/viewer-data"]){
  assert.equal((await call(path,null)).status,403);
  const response=await call(path,{email:"staff@example.test"});
  assert.equal(response.status,200);
  assert.equal(response.headers.get("cache-control"),"private, no-store");
  assert.equal(response.headers.get("content-disposition"),null);
  const body=await response.json();
  assert.deepEqual(body,path.includes("/cabinet/")?{scene,reference:design.design_code}:{plan,reference:ref});
 }
});
