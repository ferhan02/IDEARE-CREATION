// Local-only Phase 2 integration checks. Isolated browser contexts; no database writes.
import assert from 'node:assert/strict';
import { chromium, firefox } from 'playwright';
const arg=process.argv[2];let base;
try{base=new URL(arg);if(!['http:','https:'].includes(base.protocol)||!['localhost','127.0.0.1','[::1]'].includes(base.hostname)||base.username||base.password||base.search||base.hash)throw Error();if(!base.pathname.endsWith('/'))base.pathname+='/';}catch{console.error('Provide a local XAMPP URL without credentials, query or hash.');process.exit(2);}
const url=p=>new URL(p,base).href;
const draftKey='ideare3d_draft_v1';
const opts={timeout:30000};
let passed=0,failed=0;
async function test(name,fn){try{await fn();passed++;console.log('PASS  '+name);}catch(e){failed++;console.error('FAIL  '+name+' — '+String(e?.message||e).replace(/([?&](?:token|code|csrf)=)[^\s&]+/gi,'$1[redacted]').slice(0,350));}}
async function get(p){return fetch(url(p),{redirect:'manual',signal:AbortSignal.timeout(15000)});}
async function goto(page,p){const response=await page.goto(url(p),{waitUntil:'domcontentloaded',timeout:30000});assert.ok(response?.ok(),'Expected a successful local page');}
async function stage(page,n){await page.locator(`[data-panel="${n}"]`).waitFor({state:'visible',...opts});await page.waitForFunction(n=>document.querySelector('#id3-app')?.dataset.studioStep===String(n),n,opts);}
async function ready(page){await page.waitForFunction(()=>document.querySelector('#canvas-loader')?.hidden===true&&!new URL(location.href).searchParams.has('intent'),undefined,opts);}
async function readDraft(page){return page.evaluate(k=>localStorage.getItem(k),draftKey);}
async function waitDraft(page,n){await page.waitForFunction(({k,n})=>{try{return JSON.parse(localStorage.getItem(k))?.scene?.studioStep===n;}catch{return false;}},{k:draftKey,n},opts);}
console.log('IDEARE Cabinet Phase 2 — local landing and editor entry tests');
await test('Landing route and distinct entry URLs',async()=>{const r=await get('cabinet-designer.php');assert.equal(r.status,200);const s=await r.text();for(const re of [/data-ideare-page="cabinet-landing"/,/id="inspiration"/,/designer\/index\.php\?intent=new/,/designer\/index\.php\?intent=resume/,/concept-orbit\.js\?v=20261202-cabinet-phase2/])assert.ok(re.test(s),'Missing expected landing markup');});
await test('Original homepage and legacy editor entry retained',async()=>{const r=await get('index.php');assert.equal(r.status,200);const s=await r.text();assert.ok(/id="cabinet-designer"/.test(s),'Original selector missing');const red=await get('designer.php?code=phase2-test&token=dummy');assert.equal(red.status,302);assert.equal(new URL(red.headers.get('location'),url('designer.php')).href,url('designer/index.php?code=phase2-test&token=dummy'));});
await test('Missing style redirects to the correct gallery',async()=>{for(const [p,d] of [['pages/inspiration.php','index.php#inspiration'],['pages/inspiration.php?from=cabinet','cabinet-designer.php#inspiration']]){const r=await get(p);assert.equal(r.status,302);assert.equal(new URL(r.headers.get('location'),url(p)).href,url(d));}});
for(const [name,engine,launch] of [['Chrome',chromium,{channel:'chrome'}],['Firefox',firefox,{}]]){
  let browser;
  await test(name+' launch',async()=>{browser=await engine.launch(launch);});if(!browser)continue;
  try{
    for(const [device,viewport] of [['desktop',{width:1440,height:900}],['phone',{width:390,height:844}]]){
      await test(name+' '+device+' landing, theme, gallery and detail return',async()=>{
        const context=await browser.newContext({viewport});try{const page=await context.newPage();await goto(page,'cabinet-designer.php');await page.locator('#cd-start').waitFor({state:'visible',...opts});await page.locator('#cd-resume').waitFor({state:'visible',...opts});
          await page.locator('#inspiration .ci-orbit-card').first().waitFor({state:'visible',...opts});
          assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+3),'Landing horizontal overflow');
          const toggle=page.locator('[data-theme-toggle]').first();if(!await toggle.isVisible())await page.locator('.nav-toggle').click();const before=await page.locator('html').getAttribute('data-theme');const next=before==='dark'?'light':'dark';await toggle.click();await page.waitForFunction(n=>document.documentElement.dataset.theme===n,next,opts);await page.reload({waitUntil:'domcontentloaded'});assert.equal(await page.locator('html').getAttribute('data-theme'),next);
          const href=await page.locator('#inspiration .ci-orbit-card').first().getAttribute('href',opts);assert.equal(new URL(href).searchParams.get('from'),'cabinet');await page.goto(href,{waitUntil:'domcontentloaded',timeout:30000});const back=page.locator('.ci-back');await back.waitFor({state:'visible',...opts});assert.equal(await back.getAttribute('href'),url('cabinet-designer.php#inspiration'));await back.click();await page.waitForURL(url('cabinet-designer.php#inspiration'),opts);
        }finally{await context.close();}
      });
    }
    await test(name+' explicit continue, cancel new, confirm new, and reload',async()=>{
      const context=await browser.newContext({viewport:{width:1440,height:900}});try{const page=await context.newPage();await goto(page,'cabinet-designer.php');await page.locator('#cd-start').click();await ready(page);await stage(page,1);
        await page.locator('[data-step="2"]').click();await stage(page,2);await waitDraft(page,2);const old=await readDraft(page);assert.ok(old,'Draft did not persist');
        await goto(page,'cabinet-designer.php');await page.waitForFunction(()=>document.querySelector('#cd-draft-status')?.textContent.includes('Browser draft available'),undefined,opts);await page.locator('#cd-resume').click();await ready(page);await stage(page,2);assert.equal(await readDraft(page),old,'Resume changed draft unexpectedly');
        await goto(page,'cabinet-designer.php');await page.locator('#cd-start').click();await page.locator('.swal2-cancel').waitFor({state:'visible',...opts});await page.locator('.swal2-cancel').click();await ready(page);await stage(page,2);assert.equal(await readDraft(page),old,'Cancel changed draft unexpectedly');
        await goto(page,'cabinet-designer.php');await page.locator('#cd-start').click();await page.locator('.swal2-confirm').waitFor({state:'visible',...opts});await page.locator('.swal2-confirm').click();await ready(page);await stage(page,1);assert.equal(await readDraft(page),old,'Start new cleared the old draft before editing');
        await page.locator('[data-step="3"]').click();await stage(page,3);await waitDraft(page,3);await page.reload({waitUntil:'domcontentloaded'});await page.locator('.swal2-confirm').waitFor({state:'visible',...opts});await page.locator('.swal2-confirm').click();await ready(page);await stage(page,3);
      }finally{await context.close();}
    });
  }finally{await browser.close();}
}
console.log(`Phase 2: ${passed} passed, ${failed} failed.`);console.log('No design saves, submissions or PDF uploads were performed. Run Phase 1 and the full existing browser suite as regression checks.');process.exitCode=failed?1:0;
