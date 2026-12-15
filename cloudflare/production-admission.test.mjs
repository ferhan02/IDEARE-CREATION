import test from "node:test";
import assert from "node:assert/strict";
import worker from "./worker.mjs";
import {admitProductionWrite,productionWritesReady} from "./production-admission.mjs";
import {customerChallenge} from "../assets/js/studio/customer-challenge.js";
const origin="https://idearecd.com", url=new URL(origin+"/api/designer3d/save.php");
const env={IDEARE_PRODUCTION_READONLY:"1",IDEARE_CUSTOMER_WRITES:"1",IDEARE_TURNSTILE_SITE_KEY:"synthetic-public-site-key",IDEARE_TURNSTILE_SECRET:"synthetic-private-secret",IDEARE_RATE_SECRET:"synthetic-long-rate-limit-secret-only",DB:{},STORAGE:{}};
const req=(headers={},target=url)=>new Request(target,{method:"POST",headers:{Origin:origin,"CF-Connecting-IP":"192.0.2.2","X-IDEARE-Challenge":"synthetic-token",...headers}});
test("production activation requires configuration, secrets and correct HTTPS host",async()=>{
 assert.equal(productionWritesReady(env,url),true);
 for(const override of [{IDEARE_CUSTOMER_WRITES:"0"},{IDEARE_RETENTION_MAINTENANCE:"1"},{IDEARE_TURNSTILE_SECRET:""},{IDEARE_RATE_SECRET:""},{DB:null},{STORAGE:null}])assert.equal(productionWritesReady({...env,...override},url),false);
 assert.equal(productionWritesReady(env,new URL("https://preview.example.test")),false);
 const off={...env,IDEARE_CUSTOMER_WRITES:"0"};
 const config=await worker.fetch(new Request(origin+"/api/customer-security.json"),off);
 assert.deepEqual(await config.json(),{ok:true,enabled:false,siteKey:null});
 assert.equal((await worker.fetch(req(),off)).status,503);
 assert.equal((await worker.fetch(req({"X-IDEARE-Challenge":""}),env)).status,403);
 assert.equal((await worker.fetch(req({Origin:"https://evil.example"}),env)).status,403);
 const on=await worker.fetch(new Request(origin+"/api/customer-security.json"),env);
 const body=await on.text();assert.equal(JSON.parse(body).siteKey,env.IDEARE_TURNSTILE_SITE_KEY);assert.doesNotMatch(body,/synthetic-private-secret|rate-limit-secret/);
});
test("each production action requires a fresh valid challenge for its route",async()=>{
 for(const [path,action] of [["/api/designer3d/save.php","cabinet-save"],["/api/designer3d/upload-pdf.php","cabinet-pdf"],["/home-configurator/submit.php","home-submit"]]){
  const target=new URL(origin+path);let calls=0;
  assert.equal(await admitProductionWrite(req({},target),env,target,async input=>{calls++;assert.equal(input.action,action);assert.equal(input.hostname,"idearecd.com");assert.equal(input.token,"synthetic-token");return true}),null);
  assert.equal(calls,1);
  assert.equal((await admitProductionWrite(req({},target),env,target,async()=>false)).status,403);
 }
 const bad=new URL(origin+"/private/unknown");
 assert.equal((await admitProductionWrite(req({},bad),env,bad,async()=>{throw Error("unexpected verification")})).status,405);
});
test("browser helper skips preview, fails closed on disabled config and removes each challenge widget",async()=>{
 assert.deepEqual(await customerChallenge("cabinet-save",null,{location:{hostname:"localhost"}},{}),{});
 const disabled={location:{hostname:"idearecd.com"},fetch:async()=>Response.json({enabled:false})};
 await assert.rejects(customerChallenge("cabinet-save",{},disabled,{}),/not enabled/);
 let callbacks,removed=0,mounts=0,executions=0;
 const doc={createElement(){return {setAttribute(){},scrollIntoView(){},remove(){removed++}}}};
 const container={append(){mounts++}};
 const win={location:{hostname:"idearecd.com"},fetch:async()=>Response.json({enabled:true,siteKey:"public-test"}),setTimeout,clearTimeout,turnstile:{render(_,opts){callbacks=opts;assert.equal(opts.sitekey,"public-test");return "id"},execute(){executions++;callbacks.callback("token-"+executions)},remove(){}}};
 assert.deepEqual(await customerChallenge("cabinet-save",container,win,doc),{"X-IDEARE-Challenge":"token-1"});assert.equal(callbacks.action,"cabinet-save");
 assert.deepEqual(await customerChallenge("cabinet-pdf",container,win,doc),{"X-IDEARE-Challenge":"token-2"});assert.equal(callbacks.action,"cabinet-pdf");
 assert.equal(mounts,2);assert.equal(removed,2);
});

test("staff email notifications are production-only, fixed-recipient and failure-isolated",async()=>{
 const {notifySubmission}=await import("./submission-notifications.mjs");
 const sent=[],pending=[];
 const e={...env,IDEARE_NOTIFICATIONS:{send:async msg=>{sent.push(msg);return {messageId:"synthetic"}}}};
 const ctx={waitUntil:p=>pending.push(p)};
 const cabinet="IDR3D-261215-0123456789ABCDEF",home="ab".repeat(12);
 notifySubmission(e,url,ctx,"cabinet",cabinet);
 notifySubmission(e,url,ctx,"home",home);
 notifySubmission({...e,IDEARE_CUSTOMER_WRITES:"0"},url,ctx,"cabinet",cabinet);
 notifySubmission(e,new URL("http://localhost"),ctx,"cabinet",cabinet);
 notifySubmission(e,url,ctx,"draft",cabinet);
 notifySubmission(e,url,ctx,"cabinet","invalid\nBcc: unwanted@example.test");
 await Promise.all(pending);
 assert.equal(sent.length,2);
 for(const [i,msg] of sent.entries()){
  assert.equal(msg.from.email,"notifications@idearecd.com");
  assert.equal(msg.to,"idearecreation27@gmail.com");
  assert.ok(msg.text.includes(i===0?cabinet:home));
  assert.ok(msg.text.includes("https://idearecd.com/staff/"));
  assert.equal(msg.attachments,undefined);
  assert.equal(msg.cc,undefined);
  assert.equal(msg.bcc,undefined);
  assert.doesNotMatch(msg.text,/token=|edit_token|synthetic-private-secret/);
 }
 const failing={...e,IDEARE_NOTIFICATIONS:{send:async()=>{throw Error("synthetic email outage")}}};
 notifySubmission(failing,url,ctx,"cabinet",cabinet);
 await pending.at(-1);
});
