import { chromium, firefox } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';

const input = process.argv[2] || process.env.IDEARE_BASE_URL;
if (!input) throw new Error('Usage: npm test -- "http://localhost/IDEARE%20CREATION/"');
const base = new URL(input);
if (base.protocol !== 'http:' && base.protocol !== 'https:') throw new Error('HTTP(S) URL required');
if (!['localhost','127.0.0.1','[::1]'].includes(base.hostname) || base.username || base.password || base.search || base.hash) throw new Error('Use a local XAMPP URL, without credentials, query or hash. Never test production.');
if (!base.pathname.endsWith('/')) base.pathname += '/';
// Fail fast on an incorrect base URL, before launching any browsers.
const probe = new URL('index.php', base);
console.log('Checking website: ' + probe.href);
try {
  const response = await fetch(probe, {redirect:'manual', signal:AbortSignal.timeout(12000)});
  if (!response.ok) throw new Error('HTTP ' + response.status);
  const html = await response.text();
  if (!/data-ideare-page=["']home["']/i.test(html)) throw new Error('Response is not the IDEARE homepage');
} catch (error) {
  console.error('Preflight stopped: ' + error.message);
  console.error('Open the homepage in your browser, confirm Apache is running, and enter the correct local project URL. No browser tests have been run.');
  process.exit(2);
}

const stamp = new Date().toISOString().replace(/[:.]/g,'-');
const out = path.join(path.dirname(fileURLToPath(import.meta.url)), 'results', stamp);
await mkdir(out, {recursive:true});
const report = {base:base.href, started:new Date().toISOString(), results:[], notes:['Touch and viewport emulation are not physical-device testing. Firefox is Playwright-managed Firefox; use installed Firefox manually as well.','No forms are submitted, no server-side design is saved, and browser storage is isolated.','Exact 768/1200px rounded boundaries may use the adjacent lower layout only if actual CSS viewport is within 1px below the threshold, the correct stylesheet is active and the JS controller agrees. Every such case is logged in layoutChecks. Adjacent widths are tested strictly.']};
const variants = [
  {name:'desktop', width:1440,height:900,touch:false,mode:'desktop'},
  {name:'tablet-landscape',width:1024,height:768,touch:true,mode:'tablet'},
  {name:'tablet-portrait',width:768,height:1024,touch:true,mode:'tablet'},
  {name:'phone-portrait',width:390,height:844,touch:true,mode:'phone'},
  {name:'phone-landscape',width:844,height:390,touch:true,mode:'tablet'},
];
const browsers = [ ['Chrome', chromium, {channel:'chrome'}], ['Firefox-engine',firefox,{}] ];
const local = u=>{try {return new URL(u).origin===base.origin;}catch{return false;}};
const cleanUrl = u=>{try{const v=new URL(u);return v.origin+v.pathname;}catch{return String(u).slice(0,200);}};
const errorText = e=>String(e?.message||e).replace(/([?&](?:token|code|csrf|editToken)=)[^\s&]+/gi,'$1[redacted]').slice(0,500);
const check = (v,msg)=>assert.ok(v,msg);
async function waitAttr(page,selector,attribute,value){
 try { await page.waitForFunction(({selector,attribute,value})=>document.querySelector(selector)?.getAttribute(attribute)===value,{selector,attribute,value},{polling:100,timeout:12000}); }
 catch(e){const actual=await page.locator(selector).first().getAttribute(attribute,{timeout:1000}).catch(()=>null);const dimensions=await page.evaluate(()=>({innerWidth,clientWidth:document.documentElement.clientWidth,desktop:matchMedia('(min-width: 1200px)').matches,tablet:matchMedia('(min-width: 768px)').matches})).catch(()=>null);throw new Error(`Expected ${selector} ${attribute}=${value}; actual=${actual}; viewport=${JSON.stringify(dimensions)}; ${e.message}`);}
}
// Firefox can round innerWidth to an integer while CSS media queries use a
// fractional viewport. Keep strict checks outside the exact boundaries, and
// verify that the real CSS links and JS controller agree at every width.
const layoutDiagnostics = new WeakMap();
function validateLayoutBoundary(d,expected,requestedWidth){
 const boundary=expected==='desktop'?1200:expected==='tablet'?768:null;
 const lower=expected==='desktop'?'tablet':'phone';
 const roundedBoundary=boundary!==null&&requestedWidth===boundary&&d.innerWidth===boundary&&d.actual===lower&&d.nearBoundary;
 check(d.actual===expected||roundedBoundary,`Browser media-query layout ${d.actual}, expected ${expected}; viewport=${JSON.stringify(d)}`);
 check(d.activeStyles.length===1&&d.activeStyles[0]===d.actual,`Responsive stylesheet selection disagrees with browser media queries: ${JSON.stringify(d)}`);
 check(d.cssProbe===d.actual,`Computed CSS layout disagrees with media queries: ${JSON.stringify(d)}`);
 return roundedBoundary;
}
async function checkLayout(page,expected,requestedWidth){
 // Wait until resizing has reached the requested integer viewport, not until
 // a potentially impossible media-query state becomes true.
 await page.waitForFunction(w=>innerWidth===w,requestedWidth,{polling:100,timeout:12000});
 const d=await page.evaluate(({expected})=>{
   const actual=matchMedia('(min-width: 1200px)').matches?'desktop':matchMedia('(min-width: 768px)').matches?'tablet':'phone';
   const boundary=expected==='desktop'?1200:expected==='tablet'?768:null;
   const nearBoundary=boundary!==null&&matchMedia(`(min-width: ${boundary-1}px) and (width < ${boundary}px)`).matches;
   const links=[...document.querySelectorAll('link[rel="stylesheet"][media]')].map(link=>({name:new URL(link.href).pathname.match(/\/assets\/css\/responsive\/(desktop|tablet|phone)\.css$/)?.[1],media:link.media})).filter(x=>x.name);
   const activeStyles=links.filter(x=>matchMedia(x.media).matches).map(x=>x.name);
   const style=document.createElement('style');
   style.textContent=':root{--ideare-test-layout:phone}@media(min-width:768px){:root{--ideare-test-layout:tablet}}@media(min-width:1200px){:root{--ideare-test-layout:desktop}}';
   document.head.append(style);
   let cssProbe;try{cssProbe=getComputedStyle(document.documentElement).getPropertyValue('--ideare-test-layout').trim();}finally{style.remove();}
   return {actual,innerWidth,clientWidth:document.documentElement.clientWidth,outerWidth,devicePixelRatio,nearBoundary,activeStyles,cssProbe};
 },{expected});
 const rounded=validateLayoutBoundary(d,expected,requestedWidth);
 // Do not merely accept the browser's answer: the site's controller and
 // loaded, active stylesheet must independently agree with it.
 await page.waitForFunction(mode=>[...document.querySelectorAll('link[rel="stylesheet"][media]')].some(link=>new URL(link.href).pathname.endsWith(`/assets/css/responsive/${mode}.css`)&&matchMedia(link.media).matches&&link.sheet&&!link.disabled),d.actual,{polling:100,timeout:12000});
 await waitAttr(page,'html','data-device-layout',d.actual);
 const entries=layoutDiagnostics.get(page)||[];
 entries.push({requestedWidth,nominalLayout:expected,mediaLayout:d.actual,activeStyles:d.activeStyles,cssProbe:d.cssProbe,innerWidth:d.innerWidth,devicePixelRatio:d.devicePixelRatio,roundedBoundary:rounded});
 layoutDiagnostics.set(page,entries);
 if(rounded)console.log(`  NOTE: ${requestedWidth}px rounded boundary; CSS and JS both use ${d.actual}.`);
}
async function overflowDetails(page){return page.evaluate(()=>{const width=document.documentElement.clientWidth;return {overflow:document.documentElement.scrollWidth-width, elements:[...document.querySelectorAll('main, main > section, main > section *')].filter(el=>{if(el.closest('[hidden],dialog:not([open])'))return false;const r=el.getBoundingClientRect();return r.width>0&&(r.right>width+3||r.left< -3);}).map(el=>{const r=el.getBoundingClientRect();return {tag:el.tagName,id:el.id,className:typeof el.className==='string'?el.className.slice(0,100):'',left:Math.round(r.left),right:Math.round(r.right)};}).slice(0,20)};});}
async function hiddenFlag(page,selector){await page.waitForFunction(s=>document.querySelector(s)?.hidden===true,selector,{timeout:20000});}
async function visible(page,s){await page.locator(s).first().waitFor({state:'visible',timeout:12000});}
async function goto(page,route){const r=await page.goto(new URL(route,base).href,{waitUntil:'domcontentloaded',timeout:30000});check(r&&r.ok(),`HTTP ${r?.status()||'no response'} for ${route}`);}
async function assertDark(page){await waitAttr(page,'html','data-theme','dark');check(await page.locator('[data-theme-toggle],.theme-toggle').count()===0,'Unexpected theme toggle');}
async function theme(page){await assertDark(page);await page.evaluate(()=>localStorage.setItem('ideare-theme','light'));await page.reload({waitUntil:'domcontentloaded'});await assertDark(page);return 'Dark-only theme; legacy light preference ignored on reload';}
// IDEARE Phase 6 regression coverage
async function palette(p){
  // Wait for late styles before reading computed values.
  await p.waitForFunction(()=>[...document.querySelectorAll('link[rel="stylesheet"]')].some(l=>l.href.includes('editorial-polish.css')&&l.sheet));
  const isHome=await p.locator('html').getAttribute('data-ideare-page')==='home';
  if(isHome)await p.waitForFunction(()=>[...document.querySelectorAll('link[rel="stylesheet"]')].some(l=>l.href.includes('premium-global.css')&&l.sheet));
  const actual=await p.evaluate(()=>{const h=getComputedStyle(document.querySelector('.site-header'));return {theme:document.documentElement.dataset.theme,bg:getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(),header:h.backgroundColor,gradient:h.backgroundImage};});
  check(actual.theme==='dark'&&actual.bg===(isHome?'#271f19':'#241c17'),'Marketing palette mismatch: '+JSON.stringify(actual));
  check(isHome?actual.gradient.includes('rgb(39, 31, 25)'):actual.header==='rgb(39, 31, 25)','Header palette mismatch: '+JSON.stringify(actual));
}
const cases=[
 {name:'home',route:'index.php',run:async(p,v)=>{
   await visible(p,'#services-overview.ideare-services-intro');
   check(await p.locator('#services-overview a[href="public/pages/services.php"]').count()===1,'Homepage service link missing');
   check(await p.locator('main > section:not([hidden])').last().getAttribute('id')==='home-connect','Closing CTA is not last');
   await checkLayout(p,v.mode,v.width);
   const nav=p.locator('.nav-toggle');if(await nav.isVisible()){await nav.click();await waitAttr(p,'.nav-toggle','aria-expanded','true');await p.keyboard.press('Escape');await waitAttr(p,'.nav-toggle','aria-expanded','false');}
   const orbit=p.locator('.ci-orbit-frame');await orbit.waitFor({state:'visible',timeout:20000});await orbit.scrollIntoViewIfNeeded();await orbit.focus();await p.keyboard.press('ArrowRight');
   const orbitCard=p.locator('.ci-orbit-card[aria-current="true"]');await orbitCard.waitFor({state:'visible'});
   await p.waitForFunction(()=>{const f=document.querySelector('.ci-orbit-frame'),a=f?.querySelector('[aria-current="true"]');if(!a)return false;const r=f.getBoundingClientRect(),c=a.getBoundingClientRect();return Math.abs((r.left+r.right-c.left-c.right)/2)<3;});
   for(const art of await p.locator('#cabinet-designer .hc-home-art').all()) {await art.scrollIntoViewIfNeeded();await art.locator('[data-arch-part]').first().waitFor({state:'attached'});}
   check(await p.locator('#cabinet-designer .hc-home-art[data-arch-ready="true"]').count()===2,'Architectural SVG setup failed');
   check(await p.locator('#home a[href="public/pages/about.php#portfolio"]').count()===1,'Hero project link does not target merged portfolio');
   await palette(p);
   const result=await theme(p);await palette(p);return result;
 }},
 {name:'services',route:'public/pages/services.php',run:async p=>{await visible(p,'.sx-page');await visible(p,'#services-overview[data-services-cards]');check(await p.locator('#services-overview .service-card').count()===10,'Ten service cards missing');await palette(p);await p.locator('[data-sx-service="construction"]').click();await p.waitForFunction(()=>document.querySelector('[data-sx-name]')?.textContent.trim()==='Construction');await p.locator('[data-sx-card="1"]').click();await waitAttr(p,'[data-sx-card="1"]','aria-pressed','true');return 'Service tab and process card';}},
 {name:'about',route:'public/pages/about.php',run:async p=>{await visible(p,'.ae-page');await visible(p,'#credentials .ideare-credentials');await palette(p);const target=p.locator('#portfolio [data-portfolio-open]').first();await target.waitFor({state:'visible',timeout:20000});await target.scrollIntoViewIfNeeded();await target.click();await waitAttr(p,'.portfolio-modal','aria-hidden','false');await p.keyboard.press('Escape');await waitAttr(p,'.portfolio-modal','aria-hidden','true');return 'About, credentials, merged portfolio modal';}},
 {name:'inspiration',route:'pages/inspiration.php?style=japandi',run:async p=>{await visible(p,'.ci-detail-heading h1');await visible(p,'.ci-concept-card');await palette(p);check((await p.locator('.ci-detail-heading h1').innerText()).includes('Japandi'),'Unexpected style');await p.locator('.ci-concept-card').first().click();await visible(p,'dialog.ci-dialog[open]');await p.keyboard.press('Escape');return 'Inspiration gallery and dialog';}},
 {name:'materials',route:'material-catalogue.php',run:async p=>{await visible(p,'.material-library-card');check(await p.locator('.material-library-card').count()===2,'Material catalogue choices missing');await palette(p);return 'Material library choices';}},
 {name:'hpl',route:'hpl-catalogue.php',run:async p=>{await visible(p,'.catalogue-hero');await visible(p,'.catalogue-browser');await palette(p);return 'HPL catalogue renders';}},
 {name:'stone',route:'stone-catalogue.php',run:async p=>{await visible(p,'.catalogue-hero');await visible(p,'.catalogue-browser');await palette(p);return 'Stone catalogue renders';}},
 {name:'cabinet',route:'cabinet-designer/cabinet-designer.php',run:async p=>{await visible(p,'#id3-app');await hiddenFlag(p,'#canvas-loader');await p.locator('[data-step="2"]').click();await waitAttr(p,'#id3-app','data-studio-step','2');await visible(p,'[data-panel="2"]');await p.locator('[data-step="3"]').click();await waitAttr(p,'#id3-app','data-studio-step','3');await visible(p,'#designer-canvas');return 'Cabinet API/renderer startup and stages 2–3';}},
 {name:'home-configurator',route:'home-configurator/build.php',run:async p=>{await visible(p,'#hc');await hiddenFlag(p,'#hc-load');await p.locator('#hc-units').selectOption('mm');await p.locator('#stage-next').click();await waitAttr(p,'#hc','data-stage','build');await p.locator('#view').click();await waitAttr(p,'#view','data-wall-mode','full');await p.waitForFunction(()=>{try{return JSON.parse(localStorage.getItem('ideare-home-plan')).editor.wallMode==='full';}catch{return false;}});await p.reload({waitUntil:'domcontentloaded'});await hiddenFlag(p,'#hc-load');await waitAttr(p,'#hc','data-stage','build');await waitAttr(p,'#view','data-wall-mode','full');check(await p.locator('#hc-units').inputValue()==='mm','Unit did not persist');return '3D startup, units, wall toggle and draft restore';}},
 {name:'location',route:'pages/where-we-are.php',run:async p=>{await visible(p,'main');await palette(p);return 'Location page rendered; map provider checked manually';}}
];
async function saveReport(){await writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2));}
for(const [name,engine,options] of browsers){
 let browser;try{browser=await engine.launch({headless:true,...options});}catch(e){report.results.push({browser:name,status:'BLOCKED',reason:errorText(e)});console.error(`${name}: launch blocked: ${errorText(e)}`);await saveReport();continue;}
 try{for(const v of variants){
   for(const item of cases){
    if(process.env.IDEARE_HOME_ONLY==='1'&&item.name!=='home')continue;
    const context=await browser.newContext({viewport:{width:v.width,height:v.height},hasTouch:v.touch,deviceScaleFactor:1});
    const page=await context.newPage();page.setDefaultTimeout(12000);const errors=[],warnings=[];
    page.on('pageerror',e=>errors.push('JS: '+errorText(e)));
    page.on('console',m=>{if(m.type()==='error'){const u=m.location().url;const t='Console: '+errorText(m.text());(u&&!local(u)?warnings:errors).push(t);}});
    page.on('requestfailed',r=>{const f=r.failure()?.errorText||'';if(/ABORT|CANCEL/i.test(f))return;(local(r.url())?errors:warnings).push(`${r.resourceType()}: ${cleanUrl(r.url())} ${f}`);});
    page.on('response',r=>{if(r.status()>=400)(local(r.url())?errors:warnings).push(`HTTP ${r.status()} ${cleanUrl(r.url())}`);});
    page.on('dialog',d=>d.dismiss().catch(()=>{}));
    const row={browser:name,viewport:v.name,size:`${v.width}x${v.height}`,page:item.name,status:'PASS'};
    try{await goto(page,item.route);await assertDark(page);row.check=await item.run(page,v);const details=await overflowDetails(page);if(details.overflow>2){warnings.push(`Document horizontal overflow: ${details.overflow}px (inspect screenshot/layout)`);row.overflowCandidates=details.elements;}if(errors.length)row.status='FAIL';}catch(e){row.status='FAIL';row.reason=errorText(e);}
    if(row.status==='FAIL'||warnings.length||process.env.IDEARE_SCREENSHOTS==='1'){try{const file=`${name}-${v.name}-${item.name}.png`;await page.screenshot({path:path.join(out,file),timeout:5000});row.screenshot=file;}catch{}}
    row.layoutChecks=layoutDiagnostics.get(page)||[]; row.errors=[...new Set(errors)].slice(0,30);row.warnings=[...new Set(warnings)].slice(0,30);if(row.errors.length)row.status='FAIL';else if(row.status==='PASS'&&row.warnings.length)row.status='REVIEW';
    report.results.push(row);console.log(`${row.status.padEnd(7)} ${name} ${v.name} ${item.name}${row.reason?' | '+row.reason.split('\n')[0]:''}`);await context.close();await saveReport();
   }
   // Run layout boundary transitions and reduced-motion behavior in a separate clean context.
   if(v.name==='desktop'){
    const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});const page=await context.newPage();page.setDefaultTimeout(12000);
    const row={browser:name,viewport:'responsive-transition',page:'home',status:'PASS'};
    try{await goto(page,'index.php');await visible(page,'#services-overview.ideare-services-intro');
      for(const [width,mode] of [[1440,'desktop'],[1201,'desktop'],[1200,'desktop'],[1199,'tablet'],[769,'tablet'],[768,'tablet'],[767,'phone'],[390,'phone'],[1440,'desktop']]){await page.setViewportSize({width,height:900});await checkLayout(page,mode,width);}
      const intercepted=await page.evaluate(()=>{const e=new WheelEvent('wheel',{deltaY:120,bubbles:true,cancelable:true});document.body.dispatchEvent(e);return e.defaultPrevented;});check(!intercepted,'Reduced-motion wheel event was intercepted');row.check='Nine width samples (including both sides of each boundary), CSS/JS agreement and native reduced-motion wheel';
    }catch(e){row.status='FAIL';row.reason=errorText(e);}row.layoutChecks=layoutDiagnostics.get(page)||[];report.results.push(row);console.log(`${row.status} ${name} responsive-transition${row.reason?' | '+row.reason:''}`);await context.close();await saveReport();
   }
 }}finally{await browser.close();}
}
report.finished=new Date().toISOString();report.summary=Object.fromEntries(['PASS','REVIEW','FAIL','BLOCKED'].map(s=>[s,report.results.filter(r=>r.status===s).length]));await saveReport();console.log(report.summary);console.log('Report: '+path.join(out,'report.json'));if(report.summary.FAIL||report.summary.BLOCKED||report.summary.REVIEW)process.exitCode=1;
