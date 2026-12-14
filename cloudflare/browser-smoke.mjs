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
 const context=await browser.newContext({viewport,deviceScaleFactor:1,reducedMotion:"reduce"});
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
}finally{await browser.close();}
assert.deepEqual(failures,[],"Browser smoke checks failed; inspect screenshots and logs.");
