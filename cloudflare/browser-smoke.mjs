// Browser smoke checks with synthetic local resources only; never target a production URL.
import assert from "node:assert/strict";
import {mkdir} from "node:fs/promises";
import {chromium} from "playwright";
const origin="http://127.0.0.1:8787";
const output=process.env.IDEARE_BROWSER_ARTIFACTS||"/tmp/ideare-browser";
await mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true,args:["--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
const failures=[];
async function session(name,viewport,run){
 const context=await browser.newContext({viewport,deviceScaleFactor:1,reducedMotion:"reduce",hasTouch:name.startsWith("touch-")});
 const page=await context.newPage();
 page.setDefaultTimeout(25000);
 const errors=[],network=[];
 page.on("pageerror",e=>errors.push(e.message));
 page.on("response",r=>{
  const u=new URL(r.url());
  if(u.origin===origin&&r.status()>=400&&["script","stylesheet","image","font","fetch","xhr"].includes(r.request().resourceType()))network.push(r.status()+" "+u.pathname);
 });
 page.on("requestfailed",r=>{
  const u=new URL(r.url());
  if(u.origin===origin&&["script","stylesheet","font"].includes(r.resourceType())&&!r.failure()?.errorText.includes("ERR_ABORTED"))network.push("Failed "+u.pathname);
 });
 async function visit(path){
  const response=await page.goto(origin+path,{waitUntil:"domcontentloaded",timeout:45000});
  assert.equal(response?.status(),200,path);
  await page.locator("main").first().waitFor({state:"attached"});
  assert.equal(await page.locator("html").getAttribute("data-theme"),"dark",path+" theme");
 }
 try{
  await run(page,visit);
  assert.deepEqual(errors,[],name+" uncaught JavaScript errors");
  assert.deepEqual([...new Set(network)],[],name+" missing local resources");
  await page.screenshot({path:output+"/"+name+".png",timeout:15000});
  console.log("PASS "+name);
 }catch(e){
  failures.push(name+": "+e.message);
  console.error(name,errors,network,e.message);
  await page.screenshot({path:output+"/"+name+"-failed.png",timeout:15000}).catch(()=>{});
 }finally{await context.close();}
}
try{
 await session("desktop-public",{width:1440,height:900},async(page,visit)=>{
  for(const path of ["/","/public/pages/about.php","/public/pages/services.php","/material-catalogue.php","/pages/projects.php","/pages/where-we-are.php"]){
   await visit(path);
   await page.waitForTimeout(400);
   assert.ok(await page.locator("main").first().isVisible(),path);
  }
  await visit("/hpl-catalogue.php");
  await page.locator(".material-view-btn").first().click();
  await page.locator("#materialDialog[open]").waitFor();
  assert.ok((await page.locator("#dialogMaterialCode").innerText()).trim());
  await page.locator("[data-dialog-close]").first().click();
  await page.locator("#materialDialog").waitFor({state:"hidden"});
  await page.locator("#catalogueSearch").fill("IDEARE-NO-MATCH-987654321");
  await page.locator("#catalogueFilters button[type=submit]").click();
  await page.getByText("No HPL finishes found",{exact:true}).waitFor();
 });
 await session("mobile-public",{width:390,height:844},async(page,visit)=>{
  for(const path of ["/","/public/pages/about.php","/public/pages/services.php","/hpl-catalogue.php"]){
   await visit(path);
   await page.waitForTimeout(400);
   const sizes=await page.evaluate(()=>({viewport:innerWidth,body:document.documentElement.scrollWidth}));
   assert.ok(sizes.body<=sizes.viewport+5,path+" horizontal overflow: "+JSON.stringify(sizes));
  }
 });
 // Footer layout at phone, tablet and large iPad landscape sizes.
 for(const viewport of [{width:320,height:740},{width:390,height:844},{width:820,height:1180},{width:1366,height:1024},{width:1440,height:900}]){
  await session("touch-public-footer-"+viewport.width,viewport,async(page,visit)=>{
   await visit("/public/pages/about.php");
   const credentials=page.locator("#credentials .ae-credentials-company");
   assert.match(await credentials.textContent(),/IDEARE CREATION DESIGN AND BUILD/);
   assert.match(await credentials.textContent(),/202403196389\s*\(PG0559039-W\)/);
   const footer=page.locator(".ideare-expanded-footer");
   await footer.waitFor({state:"visible"});
   const metrics=await footer.evaluate(el=>{
    const rect=el.getBoundingClientRect();
    const links=[...el.querySelectorAll(".ief-shell a")];
    const socials=[...el.querySelectorAll(".ief-socials a")];
    const measure=link=>{const box=link.getBoundingClientRect();return {x:box.x,y:box.y,width:box.width,height:box.height,label:link.getAttribute("aria-label")};};
    return {width:rect.width,height:rect.height,scrollWidth:el.scrollWidth,viewport:innerWidth,
     links:links.map(measure),socials:socials.map(measure),
     lppsa:!!el.querySelector('img[src*="lppsa"]'),cidb:!!el.querySelector('img[src*="cidb"]'),
     cta:!!el.querySelector(".ief-cta"),privacy:!!el.querySelector(".ief-privacy")};
   });
   assert.ok(metrics.scrollWidth<=metrics.width+2&&metrics.width<=metrics.viewport+2,"Footer overflow: "+JSON.stringify(metrics));
   assert.ok(metrics.height<=75,"Footer must stay slim: "+JSON.stringify(metrics));
   assert.equal(metrics.socials.length,3);
   assert.ok(metrics.cidb&&!metrics.lppsa&&!metrics.cta&&metrics.privacy);
   assert.equal(metrics.links.length,8);
   assert.ok(metrics.links.every(x=>x.label&&x.width>=30&&x.height>=44),"Footer links must retain accessible labels and usable touch targets");
   assert.ok(metrics.links.every(x=>Math.abs(x.y-metrics.links[0].y)<3),"All footer links must stay on one row");
   assert.ok(metrics.socials[0].x<metrics.socials[1].x&&metrics.socials[1].x<metrics.socials[2].x);
  });
 }
 await session("cabinet-studio",{width:1440,height:900},async(page,visit)=>{
  await visit("/cabinet-designer/cabinet-designer.php");
  await page.locator('[data-panel="1"]').waitFor();
  await page.locator('[data-panel="1"] [data-next="2"]').click();
  await page.locator('[data-panel="2"]').waitFor();
  await page.locator('[data-panel="2"] [data-next="3"]').click();
  await page.locator('[data-panel="3"]').waitFor();
  await page.waitForFunction(()=>document.querySelector("#canvas-loader")?.hidden===true,{},{timeout:60000});
  assert.ok(await page.locator("#designer-canvas").isVisible());
 });
 await session("home-studio",{width:1440,height:900},async(page,visit)=>{
  await visit("/home-configurator/build.php?engine=native");
  await page.waitForFunction(()=>document.querySelector("#hc-load")?.hidden===true&&!document.querySelector("#hc")?.inert,{},{timeout:90000});
  await page.locator("#stage-next").click();
  await page.locator('#hc[data-stage="build"]').waitFor();
  await page.locator("#hc-build-open").waitFor();
 });

 // Staff-only HTTP access is tested in staff-dashboard.test.mjs. Here intercept
 // just the authorized response with synthetic geometry to exercise the real studios.
 for(const viewport of [{width:390,height:844},{width:820,height:1180}]){
  await session("touch-cabinet-staff-"+viewport.width,viewport,async(page,visit)=>{
   const catalog=await (await page.request.get(origin+"/api/designer3d/catalog.php")).json();
   const category=catalog.categories.find(c=>c.slug==="base-cabinets")||catalog.categories.find(c=>c.slug!=="wall-cabinets");
   const t=catalog.templates.find(x=>Number(x.category_id)===Number(category.id));
   assert.ok(t);
   const scene={schemaVersion:1,studioStep:3,room:{shape:"rectangle",width:4000,depth:4000,height:2700},roomType:"Wet kitchen",features:[],extras:[],shared:[],cabinets:[{uid:"staff-synthetic",templateId:Number(t.id),name:"Synthetic cabinet",category:category.slug,width:600,height:850,depth:600,x:2000,z:800,rotation:0,thickness:18,partitions:0,shelves:2,bayShelves:[],shelfPositions:[],drawers:0,drawerLayout:"equal",drawerRatios:[],front:"doors",doorCount:2,hingeSide:"left",opening:"swing",doorStyle:Number(catalog.doors[0]?.id)||null,handle:Number(catalog.handles[0]?.id)||null,color:"#907053",material:null,carcass:"plywood",softClose:true,pushOpen:false,led:false,basket:false,worktop:false,worktopType:"sintered",worktopMaterial:null,plinth:true,plinthHeight:100,backsplash:false}]};
   await page.route("**/staff/cabinet/7/viewer-data",route=>route.fulfill({json:{scene,reference:"SYNTHETIC"}}));
   await visit("/cabinet-designer/cabinet-designer.php?staff_design=7");
   await page.locator('[data-panel="3"]').waitFor();
   await page.waitForFunction(()=>document.querySelector("#canvas-loader")?.hidden===true,{},{timeout:60000});
   await page.locator("#list-toggle").tap();
   await page.locator('[data-select="staff-synthetic"]').tap();
   if(await page.locator("#studio-items").isVisible())await page.locator("#list-toggle").tap();
   await page.locator('[data-option-focus="frame"]').tap();
   await page.locator("#studio-finish-library [data-ideare-finish-expand]").tap();
   await page.locator("#ideare-option-collapse").waitFor();
   await page.locator("#inspector").evaluate(el=>{el.scrollTop=el.scrollHeight});
   await page.locator("#ideare-option-collapse").tap();
   assert.equal(await page.locator("#inspector").evaluate(el=>el.classList.contains("ideare-finishes-expanded")),false);
   await page.locator("#studio-finish-library [data-ideare-finish-expand]").tap();
   await page.locator("#ideare-option-back").tap();
   await page.locator('[data-option-focus="frame"]').waitFor();
   assert.equal(await page.locator("#inspector").evaluate(el=>el.classList.contains("ideare-finishes-expanded")),false);
   assert.equal(await page.evaluate(()=>localStorage.getItem("ideare3d_draft_v1")),null);
  });
 }
 await session("home-staff-preview",{width:1440,height:900},async(page,visit)=>{
  const ref="ab".repeat(12);
  await page.route("**/staff/home/"+ref+"/viewer-data",route=>route.fulfill({json:{reference:ref,plan:{version:2,level:0,settings:{},floors:[[{type:"Room",x:0,y:0,w:4,h:5,color:"#d9c7ac",label:"Synthetic home room"}]]}}}));
  await visit("/home-configurator/build.php?staff_design="+ref);
  await page.waitForFunction(()=>document.querySelector("#hc-load")?.hidden===true&&!document.querySelector("#hc")?.inert,{},{timeout:90000});
  assert.equal(await page.locator("#hc").getAttribute("data-stage"),"build");
  assert.match(await page.locator("#status").textContent(),/Staff preview/);
  assert.equal(await page.locator("#share").isVisible(),false);
  assert.equal(await page.evaluate(()=>localStorage.getItem("ideare-home-plan")),null);
 });
}finally{await browser.close();}
assert.deepEqual(failures,[],"Browser smoke checks failed; inspect screenshots and logs.");
