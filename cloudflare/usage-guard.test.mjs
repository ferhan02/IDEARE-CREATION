import test from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {readFileSync} from "node:fs";
import {reserve,guardWrite,LIMITS} from "./usage-guard.mjs";
import worker from "./worker.mjs";
const origin="http://localhost:8787";
const url=new URL(origin+"/home-configurator/submit.php");
const secret="synthetic-test-only-not-a-production-secret";
function setup(){
 const sqlite=new DatabaseSync(":memory:");
 sqlite.exec(readFileSync(new URL("./migrations/0003_usage_counters.sql",import.meta.url),"utf8"));
 const db={prepare(sql){return {bind(...args){return {async first(){return sqlite.prepare(sql).get(...args)??null}}}}}};
 return {sqlite,db};
}
test("atomic reservations stop at the configured limit, and concurrent calls share it",async()=>{
 const {sqlite,db}=setup();
 const attempts=await Promise.all(Array.from({length:12},()=>reserve(db,"test",1,5)));
 assert.equal(attempts.filter(Boolean).length,5);
 assert.equal(sqlite.prepare("SELECT counter_value FROM ideare_usage_counters WHERE counter_key='test'").get().counter_value,5);
 assert.equal(await reserve(db,"test",6,5),false);
 assert.equal(await reserve(db,"test",0,5),false);
 assert.equal(await reserve(db,"test",1,5),false);
 sqlite.close();
});
test("global and per-client throttling, origin and secret checks",async()=>{
 const {sqlite,db}=setup(),env={DB:db,IDEARE_LOCAL_DESIGN_TEST:"1",IDEARE_LOCAL_GUARDS_TEST:"1",IDEARE_RATE_SECRET:secret};
 const req=(ip="192.0.2.1",o=origin)=>new Request(url,{method:"POST",headers:{Origin:o,"CF-Connecting-IP":ip}});
 const now=1800000000;
 for(let i=0;i<LIMITS.clientAttempts;i++)assert.equal(await guardWrite(req(),env,url,now),null);
 assert.equal((await guardWrite(req(),env,url,now)).status,429);
 assert.equal((await guardWrite(req("192.0.2.2","https://wrong.example"),env,url,now)).status,403);
 assert.equal((await guardWrite(req(),{...env,IDEARE_RATE_SECRET:""},url,now)).status,503);
 assert.equal(await guardWrite(req("192.0.2.2"),env,url,now),null);
 for(let i=0;i<LIMITS.dailyAttempts-7;i++)assert.equal(await guardWrite(req("198.51.100."+i),env,url,now),null);
 assert.equal((await guardWrite(req("203.0.113.9"),env,url,now)).status,429);
 assert.ok(sqlite.prepare("SELECT counter_key FROM ideare_usage_counters").all().every(r=>!r.counter_key.includes("192.0.2.")));
 sqlite.close();
});
test("guarded home upload reserves storage before writing, rejects exhausted quota",async()=>{
 const {sqlite,db}=setup(),objects=new Map();
 const env={DB:db,IDEARE_LOCAL_DESIGN_TEST:"1",IDEARE_LOCAL_GUARDS_TEST:"1",IDEARE_RATE_SECRET:secret,STORAGE:{async put(k,v){objects.set(k,v);return {key:k}}}};
 const payload={contact:{name:"Synthetic",phone:"0123456789",location:"Test",consent:"on"},plan:{version:2,level:0,settings:{},floors:[[{type:"Room",x:0,y:0,w:4,h:5}]]}};
 const req=(host=origin)=>new Request(host+"/home-configurator/submit.php",{method:"POST",headers:{Origin:host,"CF-Connecting-IP":"192.0.2.3","Content-Type":"application/json"},body:JSON.stringify(payload)});
 const ok=await worker.fetch(req(),env);assert.equal(ok.status,200,await ok.clone().text());assert.equal(objects.size,1);
 const bytes=new TextEncoder().encode([...objects.values()][0]).byteLength;
 assert.equal(sqlite.prepare("SELECT counter_value FROM ideare_usage_counters WHERE counter_key='r2:allocated'").get().counter_value,bytes);
 assert.equal(await reserve(db,"r2:allocated",LIMITS.storageBytes-bytes,LIMITS.storageBytes),true);
 assert.equal((await worker.fetch(req(),env)).status,507);assert.equal(objects.size,1);
 assert.equal((await worker.fetch(req("https://idearecd.com"),env)).status,503);
 assert.equal((await worker.fetch(req("https://preview.example.test"),env)).status,503);
 sqlite.close();
});
