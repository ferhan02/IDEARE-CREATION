import test from "node:test";
import assert from "node:assert/strict";
import worker from "./worker.mjs";
const origin="http://localhost:8787";
function fixture(){
 return {contact:{name:"Synthetic Test",phone:"0123456789",location:"Test location",consent:"on"},estimate:1000,plan:{version:2,level:0,settings:{budget:1000,tier:"obsolete"},floors:[[
  {type:"Room",x:0,y:0,w:4,h:5},
  {type:"Vehicle",x:1,y:1,w:1.9,h:4.71,height:1.37,vehicleId:"nissan-gtr",angle:0},
  {type:"Roof",x:0,y:0,w:4,h:5,style:"gable",roofRise:1.2,roofWest:.4,roofCap:"rounded",roofCapColor:"#cccccc"},
  {type:"Window",x:0,y:0,w:1,h:.15,height:1.2,sill:.8,doorOpen:true,catalogueId:"window-reference-002"},
  {type:"Wall",x:0,y:0,w:4,h:0},
  {type:"Fence",x:0,y:0,w:4,h:0,style:"gate",doorOpen:true,catalogueId:"gate-my-01"}
 ]]}};
}
test("home concept validation and private storage",async()=>{
 const objects=new Map();
 const env={IDEARE_LOCAL_DESIGN_TEST:"1",STORAGE:{async put(k,b,o){objects.set(k,{body:b,options:o});return {key:k}}}};
 const submit=(data,headers={},host=origin,e=env)=>worker.fetch(new Request(host+"/home-configurator/submit.php",{method:"POST",headers:{"Content-Type":"application/json",Origin:host,...headers},body:JSON.stringify(data)}),e);
 const result=await submit(fixture()),out=await result.json();assert.equal(result.status,200,JSON.stringify(out));assert.match(out.reference,/^[a-f0-9]{24}$/);
 const stored=objects.get("home-leads/"+out.reference+".json"),record=JSON.parse(stored.body);
 assert.equal(record.reference,out.reference);assert.equal(record.plan.floors[0][1].vehicleId,"nissan-gtr");assert.equal(record.estimate,undefined);assert.equal(record.plan.settings.budget,undefined);assert.equal(record.plan.settings.tier,undefined);assert.equal(stored.options.httpMetadata.cacheControl,"private, no-store");
 const mutate=async fn=>{const d=fixture();fn(d);return (await submit(d)).status;};
 assert.equal(await mutate(d=>d.contact.consent=""),422);
 assert.equal(await mutate(d=>d.plan.floors[0][1].w=2),422);
 assert.equal(await mutate(d=>d.plan.floors[0][2].roofRise=3),422);
 assert.equal(await mutate(d=>d.plan.floors[0][3].sill=2),422);
 assert.equal(await mutate(d=>d.plan.floors[0][4].h=1),422);
 assert.equal(await mutate(d=>d.plan.floors[0][5].catalogueId="gate-my-99"),422);
 assert.equal(await mutate(d=>d.plan.floors.push([d.plan.floors[0][1]])),422);
 assert.equal(await mutate(d=>d.plan.floors=[[]]),422);
 assert.equal(await mutate(d=>d.plan.level=2),422);
 assert.equal(await mutate(d=>d.extra="x".repeat(500001)),413);
 assert.equal((await submit(fixture(),{Origin:"https://evil.example"})).status,403);
 assert.equal((await submit(fixture(),{"Content-Type":"text/plain"})).status,415);
 assert.equal((await submit(fixture(),{},"https://preview.example.test")).status,503);
 assert.equal((await submit(fixture(),{},origin,{})).status,503);
 assert.equal((await worker.fetch(new Request(origin+"/home-leads/"+out.reference+".json"),env)).status,404);
 assert.equal(objects.size,1);
});
