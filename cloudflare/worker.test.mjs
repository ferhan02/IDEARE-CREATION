import test from "node:test";
import assert from "node:assert/strict";
import worker from "./worker.mjs";
const origin = "https://preview.example.test";
const env = {ASSETS: {fetch: async request => new Response(new URL(request.url).pathname)}};
const fetch = (path, init) => worker.fetch(new Request(origin + path, init), env);
test("preserves legacy URLs without publishing PHP source", async () => {
  assert.equal(await (await fetch("/")).text(), "/_ideare-rendered/index.php.html");
  assert.equal(await (await fetch("/public/pages/about.php")).text(), "/_ideare-rendered/public/pages/about.php.html");
  assert.equal(await (await fetch("/api/portfolio.php")).text(), "/_ideare-rendered/api/portfolio.php.json");
});
test("redirects compatibility routes", async () => {
  assert.equal((await fetch("/pages/portfolio.php")).headers.get("location"), origin + "/public/pages/about.php#portfolio");
});
test("private files and raw build outputs are not public", async () => {
  for (const path of ["/ideare_db.sql","/config/db.php","/private/lead.json","/uploads/file.pdf","/_ideare-rendered/index.php.html"]) {
    assert.equal((await fetch(path)).status, 404, path);
  }
});
test("not-yet-migrated APIs fail closed", async () => {
  assert.equal((await fetch("/api/designer3d/save.php", {method:"POST"})).status, 503);
  assert.equal((await fetch("/api/designer3d/load.php")).status, 503);
  assert.equal((await worker.fetch(new Request("https://idearecd.com/"), env)).status, 503);
});
test("assets retain path and preview is not indexable", async () => {
  const r = await fetch("/assets/images/example.webp?v=1");
  assert.equal(await r.text(), "/assets/images/example.webp");
  assert.equal(r.headers.get("x-robots-tag"), "noindex, nofollow");
});

test("public catalogue routes preserve client shape without D1 queries", async () => {
  const queries=[];
  const db={prepare(sql){queries.push(sql);return {async all(){return {results:[{id:1,name:"Sample"}]}}}}};
  const snapshot={version:1,products:[{id:1,source_table:"topmix",product_code:"OAK-1",product_name:"Oak",image_path:"/public/uploads/materials/topmix/sample.jpg",category:"Wood",series:"A"}],counts:[],facets:[[],[],[]]};
  const cabinet={version:1,categories:[{id:1,name:"Sample"}],templates:[{id:1,name:"Sample"}],doors:[],handles:[],finishes:[]};
  const assets={fetch:async req=>new Response(JSON.stringify(new URL(req.url).pathname.endsWith("catalogue-cabinet.json")?cabinet:snapshot))};
  const get=path=>worker.fetch(new Request(origin+path),{...env,DB:db,ASSETS:assets});
  const cat=await (await get("/api/designer3d/catalog.php")).json();
  assert.equal(cat.ok,true);assert.equal(cat.templates.length,1);
  const materials=await (await get("/api/designer3d/materials.php?source=topmix&q=Oak")).json();
  assert.equal(materials.items[0].source,"topmix");
  assert.equal(materials.items[0].image,"public/uploads/materials/Topmix/sample.jpg");
  assert.equal((await get("/api/designer3d/materials.php?source=customers")).status,400);
  assert.equal(queries.length,0);
  assert.equal((await get("/designer/api/catalog.php")).status,200);
  assert.equal(queries.length,5);
  assert.equal((await get("/api/designer3d/save.php")).status,503);
});
test("designer preview handshake has no persistent session or write permissions",async()=>{
  const sec=await (await fetch("/api/designer3d/csrf.php")).json();
  assert.match(sec.csrf,/^[a-f0-9]{64}$/);assert.equal(sec.preview_read_only,true);
  assert.equal((await fetch("/api/designer3d/csrf.php",{headers:{Origin:"https://evil.example"}})).status,403);
  assert.equal((await fetch("/api/designer3d/save.php",{method:"POST"})).status,503);
  assert.equal(await (await fetch("/cabinet-designer/cabinet-designer.php")).text(),"/_ideare-rendered/cabinet-designer/cabinet-designer.php.html");
});

test("legacy lowercase material URLs resolve to the existing public folder",async()=>{
 assert.equal(await (await fetch("/public/uploads/materials/topmix/TPX-0086.jpg")).text(),"/public/uploads/materials/Topmix/TPX-0086.jpg");
});

test("separate production candidate serves public pages only on HTTPS IDEARE hostnames",async()=>{
 const production={...env,IDEARE_PRODUCTION_READONLY:"1",IDEARE_LOCAL_DESIGN_TEST:"1",IDEARE_LOCAL_GUARDS_TEST:"1"};
 const get=(host,path="/",init={})=>worker.fetch(new Request(host+path,init),production);
 assert.equal(await (await get("https://idearecd.com")).text(),"/_ideare-rendered/index.php.html");
 assert.equal(await (await get("https://www.idearecd.com")).text(),"/_ideare-rendered/index.php.html");
 for(const host of ["https://preview.example.test","http://localhost:8787","http://idearecd.com"])assert.equal((await get(host)).status,404);
 for(const path of ["/api/designer3d/save.php","/api/designer3d/upload-pdf.php","/home-configurator/submit.php"])assert.equal((await get("https://idearecd.com",path,{method:"POST"})).status,503);
 assert.equal((await get("https://idearecd.com","/api/designer3d/load.php")).status,503);
 assert.equal((await get("https://idearecd.com","/private/example.pdf")).status,404);
 assert.equal((await get("https://idearecd.com","/_ideare-rendered/index.php.html")).status,404);
 assert.equal((await get("https://idearecd.com")).headers.get("x-robots-tag"),"noindex, nofollow");
});


test("public search launch is production-only and restricted to reviewed HTML routes",async()=>{
 const base={...env,ASSETS:{fetch:async req=>new Response(req.method==="HEAD"?null:"<!doctype html><html><head></head></html>",{headers:{"Content-Type":"text/html; charset=utf-8","X-Robots-Tag":"noindex, nofollow"}})}};
 const prod={...base,IDEARE_PRODUCTION_READONLY:"1",IDEARE_CUSTOMER_WRITES:"0",IDEARE_PUBLIC_INDEXING:"1"};
 const get=(p,e=prod,host="https://idearecd.com",init={})=>worker.fetch(new Request(host+p,init),e);
 for(const [path,canonical] of [["/","/"],["/index.php","/"],["/public/pages/about.php","/public/pages/about.php"],["/public/pages/services.php","/public/pages/services.php"],["/pages/where-we-are.php","/pages/where-we-are.php"]]){
  const r=await get(path);assert.equal(r.status,200);assert.equal(r.headers.get("X-Robots-Tag"),null);assert.equal(r.headers.get("Link"),'<https://idearecd.com'+canonical+'>; rel="canonical"');
 }
 const www=await get("/?utm_source=test",prod,"https://www.idearecd.com");assert.equal(www.headers.get("Link"),'<https://idearecd.com/>; rel="canonical"');
 assert.equal((await get("/",{...prod,IDEARE_PUBLIC_INDEXING:"0"})).headers.get("X-Robots-Tag"),"noindex, nofollow");
 assert.equal((await get("/",{...base,IDEARE_PUBLIC_INDEXING:"1"},"https://preview.example.test")).headers.get("X-Robots-Tag"),"noindex, nofollow");
 for(const path of ["/staff/","/staff/pdf/1","/api/customer-security.json","/api/portfolio.php","/home-configurator/build.php","/cabinet-designer/cabinet-designer.php","/assets/test.css","/_ideare-rendered/index.php.html","/private/test.pdf"]){
  const r=await get(path);assert.match(r.headers.get("X-Robots-Tag")||"",/noindex/,path);assert.equal(r.headers.get("Link"),null,path);
 }
 assert.equal((await get("/staff/")).status,403);
 assert.equal((await get("/home-configurator/submit.php",prod,"https://idearecd.com",{method:"POST"})).status,503);
 const missing=await get("/",{...prod,ASSETS:{fetch:async()=>new Response("missing",{status:404,headers:{"Content-Type":"text/html"}})}});assert.equal(missing.headers.get("X-Robots-Tag"),"noindex, nofollow");
 const nonHtml=await get("/",{...prod,ASSETS:{fetch:async()=>new Response("not html")}});assert.equal(nonHtml.headers.get("X-Robots-Tag"),"noindex, nofollow");
 const robots=await get("/robots.txt");assert.equal(robots.status,200);assert.match(await robots.text(),/Sitemap: https:\/\/idearecd\.com\/sitemap\.xml/);
 const sitemap=await get("/sitemap.xml");assert.equal(sitemap.status,200);assert.match(sitemap.headers.get("Content-Type"),/application\/xml/);
 const xml=await sitemap.text();assert.equal((xml.match(/<loc>/g)||[]).length,4);assert.match(xml,/<loc>https:\/\/idearecd\.com\/<\/loc>/);assert.doesNotMatch(xml,/staff|api\/|index\.php|configurator|designer|workers\.dev/);
 for(const path of ["/robots.txt","/sitemap.xml"]){assert.equal((await get(path,{...base,IDEARE_PUBLIC_INDEXING:"1"},"https://preview.example.test")).status,404);assert.equal(await (await get(path,prod,"https://idearecd.com",{method:"HEAD"})).text(),"");}
});


import { publicResponseCache, catalogueMetadata, productionCache } from "./public-cache.mjs";
function fakeEdgeCache(){
 const entries=new Map();
 return {entries,async match(k){return entries.get(k.url)?.clone()},async put(k,r){entries.set(k.url,r.clone())}};
}
test("public catalogue cache reuses responses without caching private, failed or personalized requests",async()=>{
 const cache=fakeEdgeCache();let calls=0;
 const call=(p,init={},status=200,extra={})=>{
  const url=new URL("https://idearecd.com"+p);
  return publicResponseCache(new Request(url,init),url,cache,null,async()=>{
   calls++;return new Response(init.method==="HEAD"?null:"response "+calls,{status,headers:{"Cache-Control":"no-store",...extra}});
  });
 };
 const first=await call("/hpl-catalogue.php?page=2&sort=name");
 assert.equal(first.headers.get("X-IDEARE-Public-Cache"),"MISS");
 const hit=await call("/hpl-catalogue.php?sort=name&page=2");
 assert.equal(hit.headers.get("X-IDEARE-Public-Cache"),"HIT");assert.equal(await hit.text(),"response 1");
 assert.equal(hit.headers.get("Cache-Control"),"no-store");assert.equal(calls,1);
 assert.equal((await call("/hpl-catalogue.php?page=3")).headers.get("X-IDEARE-Public-Cache"),"MISS");
 assert.equal((await call("/hpl-catalogue.php?page=2&sort=name",{method:"HEAD"})).headers.get("X-IDEARE-Public-Cache"),null);
 const before=cache.entries.size;
 for(const path of ["/staff/","/staff/cabinet/1","/api/designer3d/csrf.php","/api/customer-security.json","/api/designer3d/load.php","/hpl-catalogue.php?q=Oak","/hpl-catalogue.php?page=1&page=2","/hpl-catalogue.php?unknown=1"]){
  assert.equal((await call(path)).headers.get("X-IDEARE-Public-Cache"),null,path);
 }
 assert.equal((await call("/hpl-catalogue.php",{headers:{Authorization:"test"}})).headers.get("X-IDEARE-Public-Cache"),null);
 assert.equal((await call("/hpl-catalogue.php",{headers:{"Cf-Access-Jwt-Assertion":"test"}})).headers.get("X-IDEARE-Public-Cache"),null);
 assert.equal((await call("/stone-catalogue.php",{},503)).status,503);
 assert.equal((await call("/stone-catalogue.php",{},200,{"Set-Cookie":"test=1"})).headers.get("X-IDEARE-Public-Cache"),null);
 assert.equal(cache.entries.size,before);
 assert.equal((await call("/stone-catalogue.php")).headers.get("X-IDEARE-Public-Cache"),"MISS");
 const unavailable={async match(){throw Error("cache unavailable")},async put(){throw Error("cache unavailable")}};
 const url=new URL("https://idearecd.com/hpl-catalogue.php");
 assert.equal(await (await publicResponseCache(new Request(url),url,unavailable,null,async()=>new Response("fallback"))).text(),"fallback");
 assert.equal(productionCache({},url),null);
 assert.equal(productionCache({IDEARE_PRODUCTION_READONLY:"1"},new URL("https://preview.example.test")),null);
});
test("catalogue metadata is shared across pages and filters, separated by catalogue and host",async()=>{
 const cache=fakeEdgeCache();let calls=0;
 const load=async()=>({counts:[{name:"supplier",n:++calls}],facets:[]});
 const get=(path,kind="hpl",host="https://idearecd.com")=>catalogueMetadata(cache,new URL(host+path),kind,null,load);
 assert.deepEqual(await get("/hpl-catalogue.php?page=1"),await get("/hpl-catalogue.php?page=2&supplier=Topmix"));
 assert.equal(calls,1);
 await get("/stone-catalogue.php","stone");assert.equal(calls,2);
 await get("/hpl-catalogue.php","hpl","https://www.idearecd.com");assert.equal(calls,3);
});


test("public static reads bypass customer write configuration and database bindings",async()=>{
 const prod={
  ...env,IDEARE_PRODUCTION_READONLY:"1",IDEARE_PUBLIC_INDEXING:"1",
  get IDEARE_CUSTOMER_WRITES(){throw Error("Static read evaluated customer write configuration")},
  get DB(){throw Error("Static read accessed D1")},
  get STORAGE(){throw Error("Static read accessed R2")},
  ASSETS:{async fetch(req){return new Response(req.method==="HEAD"?null:new URL(req.url).pathname,{headers:{"Content-Type":"text/html; charset=utf-8"}})}}
 };
 const get=(path,method="GET")=>worker.fetch(new Request("https://idearecd.com"+path,{method}),prod);
 for(const [path,assetPath] of [["/","/_ideare-rendered/index.php.html"],["/public/pages/about.php","/_ideare-rendered/public/pages/about.php.html"],["/cabinet-designer/cabinet-designer.php","/_ideare-rendered/cabinet-designer/cabinet-designer.php.html"],["/api/portfolio.php","/_ideare-rendered/api/portfolio.php.json"],["/assets/test.css","/assets/test.css"],["/public/uploads/materials/topmix/sample.jpg","/public/uploads/materials/Topmix/sample.jpg"]]){
  const r=await get(path);assert.equal(r.status,200,path);assert.equal(await r.text(),assetPath);
  assert.equal(await (await get(path,"HEAD")).text(),"");
 }
 assert.equal((await get("/pages/about.php")).status,302);
 assert.equal((await get("/pages/inspiration.php")).status,302);
 assert.equal((await get("/")).headers.get("Link"),'<https://idearecd.com/>; rel="canonical"');
 assert.equal((await get("/staff/")).status,403);
 assert.equal((await get("/_ideare-rendered/index.php.html")).status,404);
 const disabled={...env,IDEARE_PRODUCTION_READONLY:"1",IDEARE_CUSTOMER_WRITES:"0"};
 for(const path of ["/","/assets/test.css","/api/portfolio.php","/api/designer3d/save.php","/home-configurator/submit.php"]){
  assert.equal((await worker.fetch(new Request("https://idearecd.com"+path,{method:"POST"}),disabled)).status,503,path);
 }
});


test("legacy public entry points redirect to existing assets and pages without hiding real 404s",async()=>{
 for(const [path,target] of [
  ["/favicon.ico","/assets/images/ideare-favicon.png"],
  ["/home-configurator","/home-configurator/build.php"],
  ["/designer","/cabinet-designer/cabinet-designer.php"],
  ["/cabinet-designer","/cabinet-designer/cabinet-designer.php"],
  ["/cabinet-designer/","/cabinet-designer/cabinet-designer.php"]
 ]){
  for(const method of ["GET","HEAD"]){
   const r=await fetch(path+"?v=1",{method});
   assert.equal(r.status,302,path);
   assert.equal(r.headers.get("Location"),origin+target+"?v=1");
  }
  assert.equal((await fetch(path,{method:"POST"})).status,503,path);
 }
 for(const path of ["/designer/missing","/cabinet-designer/private.json","/wp-admin/","/.env","/private/example.pdf","/_ideare-rendered/index.php.html"]){
  assert.equal((await fetch(path)).status,404,path);
 }
});


import {createCatalogueRequest} from "../assets/js/cabinet-designer/designer-catalogue-request.mjs";
test("browser catalogue cache deduplicates only public reads, expires and isolates responses",async()=>{
 let now=0,calls=0;
 const request=createCatalogueRequest(async(path,options)=>{
  calls++;return {ok:true,items:[{name:path,n:calls}]};
 },{ttl:100,maxEntries:2,now:()=>now});
 const [a,b]=await Promise.all([request("catalog.php"),request("catalog.php")]);
 assert.equal(calls,1);assert.deepEqual(a,b);a.items[0].n=999;
 assert.equal((await request("catalog.php")).items[0].n,1);
 now=101;await request("catalog.php");assert.equal(calls,2);
 await request("materials.php?source=topmix&q=Oak");await request("materials.php?source=dgtango&q=Oak");
 await request("catalog.php");assert.equal(calls,5,"least recently used entry was evicted");
 for(const path of ["csrf.php","load.php?code=x&token=y","save.php","upload-pdf.php","materials.php?source=private&q="]){
  const before=calls;await request(path);await request(path);assert.equal(calls,before+2,path);
 }
 const before=calls;await request("catalog.php",{method:"POST"});assert.equal(calls,before+1);
 let attempts=0;
 const retry=createCatalogueRequest(async()=>{if(++attempts===1)throw Error("temporary error");return {ok:true,items:[]}});
 await assert.rejects(retry("catalog.php"),/temporary error/);
 assert.equal((await retry("catalog.php")).ok,true);assert.equal(attempts,2);
});

test("privacy notice is publicly readable without customer write activation",async()=>{
 const prod={...env,IDEARE_PRODUCTION_READONLY:"1",IDEARE_CUSTOMER_WRITES:"0",IDEARE_PUBLIC_INDEXING:"1"};
 for(const host of ["https://idearecd.com","https://www.idearecd.com"]){
  const response=await worker.fetch(new Request(host+"/pages/privacy.php"),prod);
  assert.equal(response.status,200);
  assert.equal(await response.text(),"/_ideare-rendered/pages/privacy.php.html");
  assert.equal(response.headers.get("X-Robots-Tag"),"noindex, nofollow");
  assert.equal((await worker.fetch(new Request(host+"/_ideare-rendered/pages/privacy.php.html"),prod)).status,404);
 }
});
