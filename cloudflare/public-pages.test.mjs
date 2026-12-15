import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import {readFileSync,existsSync} from "node:fs";
import worker from "./worker.mjs";
import {snapshotCatalogueData,containsLike} from "./catalogue-snapshot.mjs";
import {catalogueData,publicImage,config} from "./public-pages.mjs";
test("public material and project pages render D1 data with real build templates",async()=>{
 const sqlite=new DatabaseSync(":memory:");sqlite.exec("PRAGMA foreign_keys=ON");
 for(const f of ["0001_initial_schema.sql","0002_public_catalogues.sql","0004_hpl_catalogue_indexes.sql"])sqlite.exec(readFileSync(new URL("./migrations/"+f,import.meta.url),"utf8"));
 const db={prepare(sql){return {args:[],bind(...args){this.args=args;return this},async all(){return {results:sqlite.prepare(sql).all(...this.args)}}}}};
 const origin="https://preview.example.test";
 const env={DB:db,ASSETS:{async fetch(req){try{return new Response(readFileSync(new URL("./dist"+new URL(req.url).pathname,import.meta.url)))}catch{return new Response("missing",{status:404})}}}};
 const call=path=>worker.fetch(new Request(origin+path),env);
 const queryLog=[];
 const countedDb={prepare(sql){queryLog.push(sql);return db.prepare(sql)}};
 const edgeEntries=new Map();
 const cache={async match(k){return edgeEntries.get(k.url)?.clone()},async put(k,r){edgeEntries.set(k.url,r.clone())}};
 const data=await catalogueData(countedDb,"hpl",new URL(origin+"/hpl-catalogue.php?page=2"),cache);
 assert.equal(queryLog.length,5,"Cold unfiltered request skips redundant total count");
 queryLog.length=0;
 const repeat=await catalogueData(countedDb,"hpl",new URL(origin+"/hpl-catalogue.php?page=3"),cache);
 assert.equal(queryLog.length,1,"Warm unfiltered request only selects products");
 // SQLite returns null-prototype rows; JSON cache round-trips return plain objects.
 // Compare all serialized values while retaining the exact SQL count assertions.
 const jsonData=value=>JSON.parse(JSON.stringify(value));
 assert.deepEqual(jsonData(repeat),jsonData(await catalogueData(db,"hpl",new URL(origin+"/hpl-catalogue.php?page=3"))));
 queryLog.length=0;
 const filtered=await catalogueData(countedDb,"hpl",new URL(origin+"/hpl-catalogue.php?supplier=Topmix"),cache);
 assert.equal(queryLog.length,2,"Warm filtered request counts matching rows and selects products");
 assert.deepEqual(jsonData(filtered),jsonData(await catalogueData(db,"hpl",new URL(origin+"/hpl-catalogue.php?supplier=Topmix"))));
 assert.ok(data.total>=900);assert.equal(data.products.length,24);assert.equal(data.page,2);
 // Compare snapshot search, sorting, filters and pagination to the original SQL.
 for(const kind of ["hpl","stone"]){
  const snapshot=JSON.parse(readFileSync(new URL("./dist/_ideare-rendered/catalogue-"+kind+".json",import.meta.url),"utf8"));
  for(const qs of ["","?page=2","?page=9999","?q=Oak","?q=%25","?q=_","?q=NO-MATCH-987654321","?sort=code","?sort=category","?sort=supplier","?supplier=TOPMIX","?supplier=Topmix&sort=code&page=3","?category=Wood&series=missing"]){
   const url=new URL(origin+"/"+kind+"-catalogue.php"+qs);
   assert.deepEqual(jsonData(snapshotCatalogueData(snapshot,config[kind],url)),jsonData(await catalogueData(db,kind,url)),kind+qs);
  }
 }
 assert.equal(containsLike("Oak","O_K"),true);
 assert.equal(containsLike("ABC","A%C"),true);
 assert.equal(containsLike("ABC","A_D"),false);
 const noD1={...env,DB:{prepare(){throw Error("Unexpected D1 read")}}};
 for(const path of ["/hpl-catalogue.php","/hpl-catalogue.php?q=Oak&page=2","/stone-catalogue.php","/material-catalogue.php","/api/designer3d/catalog.php","/api/designer3d/materials.php?source=dgtango&q=Oak","/api/designer3d/materials.php?source=casero_stone_quartz"]){
  const res=await worker.fetch(new Request(origin+path),noD1);assert.equal(res.status,200,path);assert.equal(res.headers.get("X-IDEARE-Catalogue-Source"),"deployment-snapshot",path);
 }
 const missing=await worker.fetch(new Request(origin+"/api/designer3d/catalog.php"),{...noD1,ASSETS:{fetch:async()=>new Response("missing",{status:404})}});
 assert.equal(missing.status,503);
 assert.equal((await call("/_ideare-rendered/catalogue-hpl.json")).status,404);
 const imageRows=sqlite.prepare("SELECT DISTINCT image_path FROM topmix WHERE is_active=1 UNION SELECT DISTINCT image_path FROM dgtango WHERE is_active=1").all();
 let checked=0;
 for(const row of imageRows){
  const path=publicImage(row.image_path);
  assert.ok(path,"Invalid public material path: "+row.image_path);
  assert.ok(existsSync(new URL("./dist"+path,import.meta.url)),"Missing case-sensitive built image: "+path);
  checked++;
 }
 assert.equal(checked,imageRows.length,"Every distinct active catalogue image must be audited");
 assert.ok(checked>=900,"Expected full active catalogue image audit");
 assert.equal(sqlite.prepare("SELECT is_active FROM dgtango WHERE id=1").get().is_active,0,"Legacy CSV header record must remain inactive");
 const material=(await (await call("/api/designer3d/materials.php?source=topmix")).json()).items[0];
 assert.match(material.image,/^public\/uploads\/materials\/Topmix\//);
 assert.equal((await call("/"+material.image)).status,200);
 assert.equal((await call("/"+material.image.replace("/Topmix/","/topmix/"))).status,200);
 const first=await call("/hpl-catalogue.php");const text=await first.text();assert.equal(first.status,200,text.slice(0,200));assert.match(text,/material-view-btn/);assert.match(text,/catalogue-pagination/);assert.match(text,/materialDialog/);assert.doesNotMatch(text,/__IDEARE_/);
 const search=await call("/hpl-catalogue.php?q="+encodeURIComponent('<script>alert(1)</script>'));const searchText=await search.text();assert.equal(search.status,200);assert.match(searchText,/No HPL finishes found/);assert.doesNotMatch(searchText,/<script>alert\(1\)<\/script>/);
 const stone=await call("/stone-catalogue.php");assert.equal(stone.status,200);assert.match(await stone.text(),/No stone products found/);
 const library=await call("/material-catalogue.php");assert.equal(library.status,200);assert.match(await library.text(),/0 products/);
 const project=await call("/pages/projects.php");assert.equal(project.status,200);assert.match(await project.text(),/Explore our curated portfolio/);
 const feed=await call("/api/inspiration.php");assert.equal(feed.status,200);assert.deepEqual(await feed.json(),{projects:[]});
 sqlite.exec("INSERT INTO project_gallery_entries (title,slug,is_published) VALUES ('<b>Public test</b>','public-test',1),('Private test','private-test',0)");
 const published=await (await call("/pages/projects.php")).text();assert.match(published,/&lt;b&gt;Public test&lt;\/b&gt;/);assert.doesNotMatch(published,/Private test/);
 sqlite.exec("INSERT INTO inspiration_designs (title,slug,is_published,base_design_id) VALUES ('Public test','public-test',1,123),('Private test','private-test',0,NULL)");
 const projects=(await (await call("/api/inspiration.php")).json()).projects;assert.equal(projects.length,1);assert.equal(projects[0].hasBaseDesign,false);assert.doesNotMatch(projects[0].designerUrl,/123/);
 assert.equal(publicImage("javascript:alert(1)"),"");assert.equal(publicImage("/assets/../private/a.png"),"");assert.equal(publicImage("uploads/materials/sample.jpg"),"/public/uploads/materials/sample.jpg");
 assert.equal((await call("/_ideare-rendered/inspiration-assets.json")).status,404);
 sqlite.close();
});
