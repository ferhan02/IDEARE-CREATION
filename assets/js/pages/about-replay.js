/* IDEARE About Phase 1: reversible presentation, no wheel interception.
   Never change #our-story or its animation/counter script. */
(() => {
  'use strict';
  const root = document.documentElement;
  const main = document.querySelector('main.ae-page');
  if (root.dataset.idearePage !== 'about' || !main || main.hasAttribute('data-about-replay')) return;
  const header = document.querySelector('.site-header');
  const footer = document.querySelector('.site-footer');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const forced = matchMedia('(forced-colors: active)');
  const canAnimate = typeof Element.prototype.animate === 'function';
  const canTranslate = typeof CSS !== 'undefined' && CSS.supports('translate','0px 12px');
  // Explicit allowlist: no Story, section geometry, gallery track, project
  // cards, controls, or popup animation is owned by this controller.
  const selectors = {
    'about':'[data-ae-reveal]',
    'our-values':'[data-ae-reveal]',
    'portfolio':'.portfolio-intro, .ae-fallback > :is(.ae-kicker,h2,p)',
    'connect':'[data-ae-reveal]',
    'credentials':'.ae-credentials-meta, .ic-intro > :is(h2,p), .ae-credentials-company > div, .ic-item, .ic-disclaimer, .ae-credentials-top'
  };
  const records = new Map();
  const clamp = n => Math.max(0,Math.min(1,n));
  let frame=0, idle=0, moving=false, lastFrame=0, previousY=window.scrollY;
  let geometryDirty=true, scanDirty=true, snap=false, suspended=false, printing=false;
  let observer=null, resizeObserver=null;
  const allowed = () => canAnimate && !reduce.matches && !forced.matches && !printing && !suspended && !document.hidden;
  const focused = el => el.contains(document.activeElement);
  main.dataset.aboutReplay = 'phase1';
  function clear(r) {
    if (r.animation) { r.animation.cancel(); r.animation=null; }
    delete r.el.dataset.aboutReplayState;
  }
  function settle(r) {
    clear(r);r.progress=r.goal=1;
  }
  function reset(r) {
    clear(r);r.progress=r.goal=r.ratio=0;r.inView=false;
  }
  function scan() {
    const found=new Set();
    for(const section of main.children) {
      if (!Object.hasOwn(selectors,section.id)) continue;
      const candidates=[...section.querySelectorAll(selectors[section.id])];
      let i=0;
      for(const el of candidates) {
        // Don't stack two reveals on a parent and its child.
        if(candidates.some(other=>other!==el&&other.contains(el))) continue;
        found.add(el);
        if(records.has(el)) continue;
        const duration=el.matches('.ae-kicker,.ae-credentials-meta')?350:el.matches('h1,h2,.portfolio-intro')?750:500;
        const delay=Math.min(i++,4)*65;
        records.set(el,{el,section,duration,delay,total:duration+delay,animation:null,progress:0,goal:0,ratio:0,inView:false,sign:1});
        el.dataset.aboutReplayTarget='';
      }
    }
    for(const [el,r] of records) if(!found.has(el)) {
      clear(r);delete el.dataset.aboutReplayTarget;records.delete(el);
    }
  }
  function begin(r) {
    if(r.animation) return;
    // Individual translate avoids overriding transforms on interactive children.
    const first={opacity:.12}, last={opacity:1};
    if(canTranslate){first.translate=`0px ${r.sign*18}px`;last.translate='0px 0px';}
    const animation=r.el.animate([first,last],{duration:r.duration,delay:r.delay,easing:'cubic-bezier(.22,.8,.22,1)',fill:'both'});
    animation.pause();animation.currentTime=r.progress*r.total;r.animation=animation;
  }
  function measuredRect(r) {
    const rect=r.el.getBoundingClientRect();
    let shift=0;
    // Subtract our own translation so visibility does not feed back into motion.
    if(r.animation && canTranslate) {
      const parts=getComputedStyle(r.el).translate.split(/\s+/);
      shift=Number.parseFloat(parts[1])||0;
    }
    return {top:rect.top-shift,bottom:rect.bottom-shift,height:rect.height,width:rect.width};
  }
  function measure() {
    const top=Math.max(0,header?.getBoundingClientRect().bottom||0), bottom=innerHeight;
    const view=Math.max(1,bottom-top), y=window.scrollY;
    const delta=y-previousY, jumped=snap||Math.abs(delta)>=view*.75;
    const direction=delta===0?0:Math.sign(delta);previousY=y;snap=false;
    const atBottom=y>=Math.max(0,root.scrollHeight-innerHeight)-4;
    const footerVisible=!!footer&&footer.getBoundingClientRect().top<bottom-1;
    const metrics=[];
    // Batch reads before animation writes; avoid layout feedback.
    for(const r of records.values()) {
      const rect=measuredRect(r);
      const overlap=Math.max(0,Math.min(rect.bottom,bottom)-Math.max(rect.top,top));
      const ratio=rect.width>0&&rect.height>0?clamp(overlap/Math.max(1,Math.min(rect.height,view))):0;
      metrics.push([r,ratio]);
    }
    for(const [r,ratio] of metrics) {
      const prior=r.ratio;r.ratio=ratio;
      if(ratio<=.005){reset(r);continue;}
      // A direct anchor/scrollbar jump, bottom-of-page stop or keyboard focus
      // must never leave copy/buttons hidden or half-reversed.
      if(jumped||atBottom||footerVisible||focused(r.el)){
        r.inView=true;settle(r);continue;
      }
      if(!r.inView){
        r.inView=true;r.sign=direction<0?-1:1;r.progress=0;r.goal=1;
        begin(r);
      }
      // A retreating element reverses only while the viewport is moving.
      // If a visitor stops on a partly visible item, restore it to full opacity.
      if(moving&&ratio<.85&&ratio<prior-.002) r.goal=Math.min(r.progress,clamp(ratio/.85));
      else if(!moving||ratio>prior+.002||ratio>=.85) r.goal=1;
    }
  }
  function advance(dt) {
    let busy=false;
    for(const r of records.values()) {
      if(!r.inView||!r.ratio||Math.abs(r.goal-r.progress)<.0001)continue;
      begin(r);
      const reverse=r.goal<r.progress;
      const step=dt/r.total*(reverse?2.4:1);
      r.progress=reverse?Math.max(r.goal,r.progress-step):Math.min(r.goal,r.progress+step);
      r.el.dataset.aboutReplayState=reverse?'reverse':'forward';
      r.animation.currentTime=r.progress*r.total;
      if(r.progress>=.9999&&r.goal===1)settle(r);
      else if(Math.abs(r.goal-r.progress)>.0001)busy=true;
    }
    return busy;
  }
  function request(){if(!frame&&allowed())frame=requestAnimationFrame(tick);}
  function tick(now){
    frame=0;if(!allowed()){lastFrame=0;return;}
    try {
      const dt=lastFrame?Math.min(50,Math.max(1,now-lastFrame)):16.7;lastFrame=now;
      if(scanDirty){scanDirty=false;scan();geometryDirty=true;}
      if(geometryDirty){geometryDirty=false;measure();}
      if(advance(dt))request();else lastFrame=0;
    } catch(error) {
      // Fail open: never leave a paused effect concealing content.
      stop();suspended=true;console.warn('IDEARE About motion disabled',error);
    }
  }
  function dirty(){geometryDirty=true;request();}
  function rescan(){scanDirty=true;dirty();}
  function onScroll(){
    if(!allowed())return;
    moving=true;dirty();clearTimeout(idle);
    idle=setTimeout(()=>{moving=false;dirty();},150);
  }
  function stop(){
    cancelAnimationFrame(frame);clearTimeout(idle);frame=idle=lastFrame=0;moving=false;
    observer?.disconnect();observer=null;resizeObserver?.disconnect();resizeObserver=null;
    for(const r of records.values()){clear(r);delete r.el.dataset.aboutReplayTarget;}
    records.clear();
  }
  function configure({restore=false}={}){
    stop();if(!allowed())return;
    previousY=window.scrollY;snap=restore||!!location.hash||previousY>4;
    geometryDirty=scanDirty=true;
    const portfolio=main.querySelector(':scope > #portfolio');
    if(portfolio&&typeof MutationObserver==='function'){
      observer=new MutationObserver(rescan);observer.observe(portfolio,{childList:true,subtree:true});
    }
    if(typeof ResizeObserver==='function'){
      resizeObserver=new ResizeObserver(dirty);resizeObserver.observe(main);if(header)resizeObserver.observe(header);
    }
    request();
  }
  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('resize',()=>{snap=true;dirty();},{passive:true});
  window.addEventListener('hashchange',()=>{snap=true;dirty();});
  document.addEventListener('portfolio:ready',rescan);
  main.addEventListener('focusin',()=>{for(const r of records.values())if(focused(r.el)){r.inView=true;settle(r);}dirty();});
  window.addEventListener('pagehide',()=>{suspended=true;stop();});
  window.addEventListener('pageshow',event=>{if(event.persisted){suspended=false;configure({restore:true});}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else configure({restore:true});});
  window.addEventListener('beforeprint',()=>{printing=true;stop();});
  window.addEventListener('afterprint',()=>{printing=false;configure({restore:true});});
  for(const query of [reduce,forced]) {
    const changed=()=>configure({restore:true});
    if(query.addEventListener)query.addEventListener('change',changed);else query.addListener(changed);
  }
  configure();
})();
