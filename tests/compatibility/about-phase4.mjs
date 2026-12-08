/* Live local regression: uses the existing Playwright dependency. */
import { chromium, firefox, webkit } from 'playwright';
import assert from 'node:assert/strict';
const base=(process.argv[2]||'http://localhost/IDEARE CREATION/').replace(/\/?$/,'/');
const url=new URL('public/pages/about.php',base).href;
const engines=[['Chrome',chromium,{channel:'chrome'}],['Edge',chromium,{channel:'msedge'}],['Firefox',firefox,{}],['WebKit',webkit,{}]];
let failures=0,passed=0,skipped=0;
for(const [name,engine,options] of engines){
  let browser;
  try{browser=await engine.launch({headless:true,...options});}
  catch(error){console.log(`SKIP ${name}: ${String(error.message).split('\n')[0]}`);skipped++;continue;}
  try{
    for(const [width,height] of [[1440,900],[1024,768],[390,844]]){
      const page=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference',hasTouch:width<768,isMobile:width<768&&name!=='Firefox'});
      const errors=[];page.on('pageerror',error=>errors.push(error.message));page.on('console',m=>{if(m.type()==='warning'&&m.text().includes('IDEARE About motion disabled'))errors.push(m.text());});
      try{
        await page.goto(url,{waitUntil:'domcontentloaded',timeout:30000});
        await page.waitForSelector('main.ae-page[data-about-replay="phase2"]');
        await page.waitForSelector('[data-about-replay-target]',{state:'attached'});
        const story=page.locator('#our-story');assert.equal(await story.locator('[data-about-replay-target],.ae-cinema-background').count(),0);
        if(width>=1200){
          await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
          await page.mouse.move(width/2,height/2);await page.mouse.wheel(0,120);
          await page.waitForFunction(()=>{const r=document.querySelector('#our-story').getBoundingClientRect(),h=document.querySelector('.site-header').getBoundingClientRect().bottom;return Math.abs(r.top-h)<8;},{},{timeout:5000});
          await page.waitForTimeout(250);await page.mouse.wheel(0,-120);
          await page.waitForFunction(()=>scrollY<8,{},{timeout:5000});
        }
        await page.evaluate(()=>{window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'});});
        await page.waitForTimeout(350);
        const visibleFull=()=>page.evaluate(()=>{const h=document.querySelector('.site-header').getBoundingClientRect().bottom;return [...document.querySelectorAll('[data-about-replay-target]')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>h&&r.top<innerHeight;}).every(e=>Number(getComputedStyle(e).opacity)>.99);});
        assert(await visibleFull(),'Bottom contains partly revealed content');
        await page.evaluate(()=>{const e=document.querySelector('#portfolio');scrollTo({top:scrollY+e.getBoundingClientRect().top-document.querySelector('.site-header').getBoundingClientRect().height,behavior:'instant'});});
        const gallery=page.locator('.portfolio-viewport');
        try{await gallery.waitFor({state:'attached',timeout:8000});}catch{throw new Error('Portfolio API did not mount; check local database and project assets.');}
        await gallery.evaluate(e=>{e.scrollLeft=e.scrollWidth;});await page.waitForTimeout(300);
        assert.equal(await page.locator('.ae-gallery-progress').count(),1);
        assert(await page.locator('.portfolio-project').evaluateAll(cards=>cards.every(e=>Number(getComputedStyle(e).opacity)>.99)),'Gallery cards dim after browsing');
        await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(200);
        assert.equal(await page.locator('[data-about-replay-target]').count(),0);
        assert.equal(await page.locator('.ae-gallery-progress').evaluate(e=>getComputedStyle(e).display),'none');
        assert.deepEqual(errors,[]);
        console.log(`PASS ${name} ${width}x${height}`);passed++;
      }catch(error){console.error(`FAIL ${name} ${width}x${height}: ${error.message}`);failures++;}
      finally{await page.close();}
    }
  }finally{await browser.close();}
}
console.log(`Passed: ${passed}; failed: ${failures}; browsers skipped: ${skipped}. WebKit is a Safari-engine proxy, not actual Safari.`);
process.exitCode=failures||!passed?1:0;
