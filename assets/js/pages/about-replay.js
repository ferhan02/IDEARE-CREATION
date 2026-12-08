/* IDEARE About Phase 4: cinematic replay, viewport culling and gallery safety.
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
  const canTranslate = typeof CSS !== 'undefined' && typeof CSS.supports==='function' && CSS.supports('translate','0px 12px');
  // Explicit allowlist: no Story, section geometry, gallery track or controls.
  // The portfolio entrance uses opacity only; gallery input stays independent.
  const selectors = {
    'about':'[data-ae-reveal]',
    'our-values':'[data-ae-reveal]',
    'portfolio':'.portfolio-intro, .ae-fallback > :is(.ae-kicker,h2,p), .portfolio-project',
    'connect':'[data-ae-reveal]',
    'credentials':'.ae-credentials-meta, .ic-intro > :is(h2,p), .ae-credentials-company > div, .ic-item, .ic-disclaimer, .ae-credentials-top'
  };
  const records = new Map();
  const clamp = n => Math.max(0,Math.min(1,n));
  let frame=0, idle=0, moving=false, lastFrame=0, previousY=window.scrollY;
  let geometryDirty=true, scanDirty=true, snap=false, suspended=false, printing=false;
  let observer=null, resizeObserver=null;
  let galleryBrowsing=false;
  const portfolio=main.querySelector(':scope > #portfolio');
  const owns=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
  const allowed = () => canAnimate && !reduce.matches && !forced.matches && !printing && !suspended && !document.hidden;
  const focused = el => el.contains(document.activeElement);
  main.dataset.aboutReplay = 'phase2';
  const ease='cubic-bezier(.22,.8,.22,1)';
  // Wrap only the two authored line breaks; never touch Our Story or text copy.
  function prepareHeadline(el) {
    if(!el || el.querySelector('.ae-cinema-line') || !el.querySelector(':scope > br'))return;
    const nodes=[...el.childNodes];
    let line=document.createElement('span');line.className='ae-cinema-line';
    const fragment=document.createDocumentFragment();
    for(const node of nodes){
      if(node.nodeName==='BR'){
        fragment.append(line,node);line=document.createElement('span');line.className='ae-cinema-line';
      }else line.append(node);
    }
    fragment.append(line);el.append(fragment);
  }
  function prepare(section){
    if(section.id==='about'||section.id==='connect'){
      prepareHeadline(section.querySelector(section.id==='about'?'#ae-title':'#ae-connect-title'));
      if(!section.querySelector(':scope > .ae-cinema-background')){
        const layer=document.createElement('div');layer.className='ae-cinema-background';
        layer.setAttribute('aria-hidden','true');section.prepend(layer);
      }
    }
  }
  function addEffect(r,el,frames,duration,delay=0){
    const effect=el.animate(frames,{duration,delay,easing:ease,fill:'both'});
    effect.pause();effect.currentTime=r.progress*r.total;
    r.effects.push(effect);
  }
  function paint(r){
    const time=r.progress*r.total;
    r.animation.currentTime=time;
    for(const effect of r.effects)effect.currentTime=time;
    if(r.rule){
      const p=clamp((time-r.delay)/Math.max(1,r.duration*.72));
      r.el.style.setProperty('--about-cinema-rule',String(1-Math.pow(1-p,3)));
    }
  }
  function clear(r) {
    if (r.animation) { r.animation.cancel(); r.animation=null; }
    for(const effect of r.effects)effect.cancel();r.effects=[];
    r.el.style.removeProperty('--about-cinema-rule');
    delete r.el.dataset.aboutReplayState;
  }
  function settle(r) {
    if(r.animation||r.effects.length)clear(r);r.progress=r.goal=1;
  }
  function reset(r) {
    clear(r);r.progress=r.goal=r.ratio=0;r.inView=false;
  }
  function scan() {
    const found=new Set();
    for(const section of main.children) {
      if (!owns(selectors,section.id)) continue;
      prepare(section);
      const candidates=[...section.querySelectorAll(selectors[section.id]+', :scope > .ae-cinema-background')];
      let i=0;
      for(const el of candidates) {
        // Don't stack two reveals on a parent and its child.
        if(candidates.some(other=>other!==el&&other.contains(el))) continue;
        found.add(el);
        if(records.has(el)) { if(!el.matches('.ae-cinema-background,.portfolio-project')) i++; continue; }
        const background=el.classList.contains('ae-cinema-background');
        const card=el.classList.contains('portfolio-project');
        const lines=[...el.querySelectorAll(':scope > .ae-cinema-line')];
        const icon=section.id==='our-values'&&el.matches('.ae-reference-values-list li');
        const credential=section.id==='credentials'&&el.matches('.ic-item');
        const rule=icon&&!!el.previousElementSibling || section.id==='credentials'&&el.matches('.ae-credentials-company > div:not(:last-child), .ic-item + .ic-item, .ic-disclaimer');
        const row=card?(Number.parseInt(getComputedStyle(el).getPropertyValue('--project-grid-row'),10)||((Number(el.dataset.projectIndex)||0)%3+1)):0;
        const duration=background?1150:card?500:icon?650:el.matches('.ae-kicker,.ae-credentials-meta')?350:el.matches('h1,h2,.portfolio-intro')?750:500;
        const delay=background?0:card?Math.max(0,Math.min(2,row-1))*100:Math.min(i++,5)*80;
        const total=Math.max(duration+delay,lines.length?delay+650+(lines.length-1)*100:0,icon?delay+650:0,credential?delay+600:0);
        if(rule)el.setAttribute('data-about-cinema-rule','');
        records.set(el,{el,section,duration,delay,total,background,card,lines,icon,credential,rule,effects:[],animation:null,progress:0,goal:0,ratio:0,inView:false,sign:1});
        el.dataset.aboutReplayTarget='';
      }
    }
    for(const [el,r] of records) if(!found.has(el)) {
      clear(r);delete el.dataset.aboutReplayTarget;delete el.dataset.aboutCinemaRule;records.delete(el);
    }
  }
  function begin(r) {
    if(r.animation) return;
    // Individual translate avoids overriding transforms on interactive children.
    let first={opacity:.12},last={opacity:1};
    if(r.background){first={transform:'scale(1.045)'};last={transform:'scale(1)'};}
    else if(r.lines.length){first={opacity:.55};last={opacity:1};}
    else if(canTranslate&&!r.card){first.translate=`0px ${r.sign*18}px`;last.translate='0px 0px';}
    const animation=r.el.animate([first,last],{duration:r.duration,delay:r.delay,easing:ease,fill:'both'});
    animation.pause();r.animation=animation;
    // Secondary effects share this record's clock; no second scroll controller.
    r.lines.forEach((line,i)=>addEffect(r,line,[{clipPath:'inset(0% 0% 100% 0%)'},{clipPath:'inset(0% 0% 0% 0%)'}],650,r.delay+i*100));
    if(r.icon){
      for(const shape of r.el.querySelectorAll('.ae-value-icon svg :is(path,circle,line,polyline,polygon,ellipse,rect)')){
        if(typeof shape.getTotalLength!=='function')continue;
        const length=r.lengths?.get(shape)??shape.getTotalLength();if(!Number.isFinite(length)||length<=0)continue;
        (r.lengths??=new Map()).set(shape,length);
        addEffect(r,shape,[{strokeDasharray:`${length}px ${length}px`,strokeDashoffset:`${length}px`},{strokeDasharray:`${length}px ${length}px`,strokeDashoffset:'0px'}],650,r.delay);
      }
    }
    if(r.credential){const logo=r.el.querySelector('.ic-logo img');if(logo)addEffect(r,logo,[{opacity:.15},{opacity:1}],520,r.delay+80);}
    paint(r);
  }
  function measuredRect(r) {
    const rect=(r.background?r.section:r.el).getBoundingClientRect();
    let shift=0;
    // Subtract our own translation so visibility does not feed back into motion.
    if(r.animation && canTranslate && !r.background && !r.card) {
      const parts=getComputedStyle(r.el).translate.split(/\s+/);
      shift=Number.parseFloat(parts[1])||0;
    }
    return {top:rect.top-shift,bottom:rect.bottom-shift,height:rect.height,width:rect.width,left:rect.left,right:rect.right};
  }
  function measure() {
    const top=Math.max(0,header?.getBoundingClientRect().bottom||0), bottom=innerHeight;
    const view=Math.max(1,bottom-top), y=window.scrollY;
    const delta=y-previousY, jumped=snap||Math.abs(delta)>=view*.75;
    const direction=delta===0?0:Math.sign(delta);previousY=y;snap=false;
    const atBottom=y>=Math.max(0,root.scrollHeight-innerHeight)-4;
    const footerVisible=!!footer&&footer.getBoundingClientRect().top<bottom-1;
    const metrics=[], sectionRects=new Map();
    const gallery=portfolio?.querySelector('.portfolio-viewport');
    let galleryRect=null;
    // Cull entire off-screen chapters before measuring their children. Read
    // the gallery viewport only once, and do not measure cards during a drag.
    for(const r of records.values()) {
      let bounds=sectionRects.get(r.section);
      if(!bounds){bounds=r.section.getBoundingClientRect();sectionRects.set(r.section,bounds);}
      if(bounds.bottom<=top||bounds.top>=bottom){
        if(r.inView||r.animation||r.ratio>0)metrics.push([r,0]);
        continue;
      }
      if(r.card&&galleryBrowsing){metrics.push([r,1]);continue;}
      const rect=r.background?bounds:measuredRect(r);
      const overlap=Math.max(0,Math.min(rect.bottom,bottom)-Math.max(rect.top,top));
      if(r.card&&gallery&&!galleryRect)galleryRect=gallery.getBoundingClientRect();
      const viewport=r.card?galleryRect:null;
      const horizontallyVisible=!viewport||(rect.right>viewport.left&&rect.left<viewport.right);
      const ratio=rect.width>0&&rect.height>0&&horizontallyVisible?clamp(overlap/Math.max(1,Math.min(rect.height,view))):0;
      metrics.push([r,ratio]);
    }
    const galleryBounds=sectionRects.get(portfolio);
    if(galleryBounds&&(galleryBounds.bottom<=top||galleryBounds.top>=bottom))galleryBrowsing=false;
    for(const [r,ratio] of metrics) {
      const prior=r.ratio;r.ratio=ratio;
      if(ratio<=.005){if(r.inView||r.animation||prior>0)reset(r);continue;}
      // A direct anchor/scrollbar jump, bottom-of-page stop or keyboard focus
      // must never leave copy/buttons hidden or half-reversed.
      if(jumped||atBottom||footerVisible||focused(r.el)||(r.card&&galleryBrowsing)){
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
      paint(r);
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
    for(const r of records.values()){clear(r);delete r.el.dataset.aboutReplayTarget;delete r.el.dataset.aboutCinemaRule;}
    records.clear();
  }
  function configure({restore=false}={}){
    stop();if(!allowed())return;
    previousY=window.scrollY;snap=restore||!!location.hash||previousY>4;
    geometryDirty=scanDirty=true;
    galleryBrowsing=false;
    if(portfolio&&typeof MutationObserver==='function'){
      // Ignore decorative indicators and text updates. Real card/intro changes
      // still trigger a rescan, including async API replacement of the gallery.
      const relevant=node=>node.nodeType===1&&(node.matches('.portfolio-project,.portfolio-intro,.ae-fallback,.portfolio-viewport')||node.querySelector('.portfolio-project,.portfolio-intro,.ae-fallback,.portfolio-viewport'));
      observer=new MutationObserver(changes=>{
        if(changes.some(change=>[...change.addedNodes,...change.removedNodes].some(relevant)))rescan();
      });observer.observe(portfolio,{childList:true,subtree:true});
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
  const settlePortfolio=()=>{
    if(!allowed()||galleryBrowsing||!portfolio)return;
    const bounds=portfolio.getBoundingClientRect();
    if(bounds.bottom<=(header?.getBoundingClientRect().bottom||0)||bounds.top>=innerHeight)return;
    galleryBrowsing=true;
    // Finish all card entrances for this visit. Newly dragged-in cards must
    // never retain an old paused opacity effect. Replay resumes on re-entry.
    for(const r of records.values())if(r.section===portfolio&&(r.card||r.ratio>0)){r.inView=true;settle(r);}
  };
  document.addEventListener('portfolio:modal-open',settlePortfolio);
  portfolio?.addEventListener('pointerdown',settlePortfolio,{passive:true});
  portfolio?.addEventListener('keydown',event=>{if(event.key==='ArrowLeft'||event.key==='ArrowRight')settlePortfolio();});
  portfolio?.addEventListener('scroll',event=>{if(event.target.matches?.('.portfolio-viewport'))settlePortfolio();},{capture:true,passive:true});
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
