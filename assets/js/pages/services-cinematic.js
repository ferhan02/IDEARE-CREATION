/* IDEARE_SERVICES_PHASE2 — scroll-linked, reversible Services cinema.
   No wheel listeners, scrollTo, timers, layout writes or external dependencies.
   The homepage studio controller still owns SVG assembly and card tilt. */
(() => {
  'use strict';
  const root = document.documentElement;
  const main = document.querySelector('main.sp-four');
  if (root.dataset.idearePage !== 'services' || !main || main.hasAttribute('data-sp-cinema') ||
      !window.requestAnimationFrame || !window.matchMedia || !window.CSS || !CSS.supports('translate','0 1px') ||
      getComputedStyle(main).getPropertyValue('--sp-cinema-installed').trim() !== '1') return;
  const hero = main.querySelector('#services-hero');
  const overview = main.querySelector('#services-overview');
  const guidance = main.querySelector('#services-guidance');
  const contact = main.querySelector('#services-contact');
  if (!hero || !overview || !guidance || !contact) return;
  const header = document.querySelector('.site-header');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const forced = matchMedia('(forced-colors: active)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const phone = matchMedia('(max-width: 767px)');
  const clamp = (x, lo=0, hi=1) => Math.max(lo,Math.min(hi,x));
  const ease = x => { x=clamp(x); return x*x*(3-2*x); };
  const records = [], photos = [];
  let frame=0, last=0, enabled=false, suspended=false, pointer=null, sizes=null;
  let contactScene=null;
  function add(el, anchor, kind, offset=0) {
    if (!el || !anchor) return;
    el.setAttribute('data-sp-cine-part',kind);
    records.push({el,anchor,kind,offset,p:null,side:1,key:''});
  }
  // Split only headings with explicit BRs; preserve all text nodes and em
  // elements, including the original copy and accessible name. CSS restores
  // Phase 1 typography on these new wrappers. No innerHTML round trip.
  function lines(h, section) {
    if (!h) return;
    const original=Array.from(h.childNodes), parts=[];
    let part=[];
    for (const node of original) {
      if (node.nodeName==='BR') {parts.push(part);part=[];} else part.push(node);
    }
    parts.push(part);
    if (parts.length<2) {add(h,section,'mask',.08);return;}
    const spans=parts.map((nodes,i)=>{
      const span=document.createElement('span');span.className='sp-cine-line';
      for(const node of nodes) span.appendChild(node);
      // Explicit whitespace keeps the accessible heading name readable.
      if(i<parts.length-1) span.appendChild(document.createTextNode(' '));
      add(span,section,'mask',.08+i*.095);return span;
    });
    h.replaceChildren(...spans);
  }
  function photoChapter(section,copySelector,titleSelector) {
    const copy=section.querySelector(copySelector);
    if (!copy) return;
    const title=copy.querySelector(titleSelector);
    add(copy.querySelector('.sp-kicker'),section,'copy',0);
    lines(title,section);
    const count=title?.querySelectorAll('.sp-cine-line').length || 1;
    add(copy.querySelector('p:not(.sp-kicker)'),section,'copy',.12+count*.09);
    copy.querySelectorAll('.sp-actions > a').forEach((a,i)=>add(a,section,'control',.24+count*.06+i*.06));
  }
  photoChapter(hero,'.sp-hero-copy','#sp-title');
  add(hero.querySelector('.sp-hero-foot'),hero,'copy',.25);
  photoChapter(contact,'.sp-contact-copy','#sp-contact-title');
  const overviewHeader=overview.querySelector('.service-story-header');
  if(overviewHeader){
    add(overviewHeader.querySelector('.service-story-eyebrow'),overviewHeader,'copy');
    add(overviewHeader.querySelector('#service-story-heading'),overviewHeader,'mask',.08);
    add(overviewHeader.querySelector('.sp-intro'),overviewHeader,'copy',.18);
  }
  overview.querySelectorAll('.service-card').forEach((card,i)=>{
    add(card,card,'card',i%5*.055);
  });
  const planning=guidance.querySelector('.sx-guidance-planning');
  const guideHead=planning?.querySelector('header');
  if(guideHead){
    add(guideHead.querySelector('.sx-overline'),guideHead,'copy');
    add(guideHead.querySelector('#sx-guidance-title'),guideHead,'mask',.08);
    add(guideHead.querySelector('p:last-child'),guideHead,'copy',.17);
  }
  planning?.querySelectorAll('.sx-choice').forEach((el,i)=>add(el,el,'control',i%2*.085));
  const result=planning?.querySelector('.sx-guidance-result');
  // Animate the result container, not the live-updated title/copy individually.
  // editorial-motion.js remains the owner of choice-change crossfades.
  add(result,result,'control',.08);
  const heroImage=hero.querySelector('.sp-hero-image');
  if(heroImage) photos.push({section:hero,layer:heroImage,p:null,x:0,y:0,key:''});
  contactScene=document.createElement('div');contactScene.className='sp-cine-contact-scene';contactScene.setAttribute('aria-hidden','true');contact.prepend(contactScene);
  photos.push({section:contact,layer:contactScene,p:null,x:0,y:0,key:''});
  const recordProps=['--sp-cine-alpha','--sp-cine-y','--sp-cine-top','--sp-cine-bottom','--sp-cine-mask'];
  const photoProps=['--sp-cine-scale','--sp-cine-x','--sp-cine-photo-y','--sp-cine-light'];
  function reset() {
    for(const r of records){r.p=null;r.key='';for(const prop of recordProps)r.el.style.removeProperty(prop);}
    for(const r of photos){r.p=null;r.x=0;r.y=0;r.key='';for(const prop of photoProps)r.layer.style.removeProperty(prop);}
    pointer=null;
  }
  function disable() {
    enabled=false;main.removeAttribute('data-sp-cinema');
    if(frame) cancelAnimationFrame(frame);frame=0;last=0;reset();
    // If the old observer ran before us, leave its targets fully visible.
    main.querySelectorAll('[data-sp-reveal]').forEach(el=>el.classList.remove('sp-armed'));
  }
  function configure() {
    if(reduced.matches||forced.matches||suspended){disable();return;}
    if(!enabled){enabled=true;reset();main.setAttribute('data-sp-cinema','');}
    schedule();
  }
  // Only untransformed layout boxes are measured. A section taller than the
  // viewport uses its visible window; small elements reach 1 when fully seen.
  function measure(anchor,top,bottom,cache){
    if(cache.has(anchor))return cache.get(anchor);
    const rect=anchor.getBoundingClientRect();
    const length=Math.max(1,Math.min(rect.height,bottom-top));
    const overlap=Math.max(0,Math.min(rect.bottom,bottom)-Math.max(rect.top,top));
    const ratio=clamp(overlap/length);
    const side=(rect.top+rect.bottom)/2 < (top+bottom)/2 ? -1:1;
    const p=rect.height>0?clamp((ratio-.035)/.78):1;
    const state={p,side,rect,visible:overlap>0};cache.set(anchor,state);return state;
  }
  function step(value,target,dt,tau){
    if(Math.abs(value-target)<.002)return target;
    return value+(target-value)*(1-Math.exp(-dt/tau));
  }
  function schedule(){if(enabled&&!suspended&&!document.hidden&&!frame){last=0;frame=requestAnimationFrame(tick);}}
  function tick(now){
    frame=0;if(!enabled||suspended||document.hidden)return;
    const dt=last?clamp(now-last,8,50):16;last=now;
    const top=clamp(header?.getBoundingClientRect().bottom||0,0,Math.max(0,innerHeight-80));
    const bottom=innerHeight,cache=new Map();
    const compact=phone.matches;
    const reads=records.map(r=>measure(r.anchor,top,bottom,cache));
    const photoReads=photos.map(r=>measure(r.section,top,bottom,cache));
    let moving=false;
    records.forEach((r,i)=>{
      const s=reads[i];
      if(r.p===null){r.p=0;r.side=s.side;}
      // Retain the exit side as soon as the target starts falling. When the
      // section re-enters from either direction, the same curve plays back.
      r.side=s.side;
      r.p=step(r.p,s.p,dt,105);
      if(r.p!==s.p)moving=true;
      const offset=compact?r.offset*.45:r.offset;
      const q=ease(clamp((r.p-offset)/(1-offset)));
      const travel=compact?15:r.kind==='mask'?34:22;
      const y=(r.side*(1-q)*travel).toFixed(2);
      const masked=(r.kind==='mask'||r.kind==='card')&&!compact;
      const cut=masked?(1-q)*(r.kind==='card'?100:92):0;
      // A section entering from below opens bottom-to-top; entering from
      // above reverses the mask and vertical offset naturally.
      const topCut=r.side<0?cut:0,bottomCut=r.side>0?cut:0;
      const alpha=(r.kind==='card'?.20+.80*q:q).toFixed(3);
      const mask=r.kind==='mask'&&masked&&q<.999 ? `inset(${r.side<0?cut.toFixed(2): -12}% -12% ${r.side>0?cut.toFixed(2): -12}% -12%)` : 'none';
      const vals=[alpha,`${y}px`,`${topCut.toFixed(2)}%`,`${bottomCut.toFixed(2)}%`,mask];
      const key=vals.join('|');if(key===r.key)return;r.key=key;
      recordProps.forEach((p,j)=>r.el.style.setProperty(p,vals[j]));
    });
    photos.forEach((r,i)=>{
      const s=photoReads[i];if(r.p===null)r.p=0;
      r.p=step(r.p,s.p,dt,170);if(r.p!==s.p)moving=true;
      const p=ease(r.p),active=pointer?.section===r.section&&fine.matches&&!compact&&s.visible&&pointer.x>=s.rect.left&&pointer.x<=s.rect.right&&pointer.y>=s.rect.top&&pointer.y<=s.rect.bottom;
      const px=active?clamp((pointer.x-s.rect.left)/Math.max(1,s.rect.width)*2-1,-1,1)*6:0;
      const py=active?clamp((pointer.y-s.rect.top)/Math.max(1,s.rect.height)*2-1,-1,1)*4:0;
      r.x=step(r.x,px,dt,90);r.y=step(r.y,py,dt,90);
      if(r.x!==px||r.y!==py)moving=true;
      const scale=compact?1:1.035+(1-p)*.065;
      const shift=compact?0:s.side*(1-p)*8+r.y;
      const vals=[scale.toFixed(4),`${(compact?0:r.x).toFixed(2)}px`,`${shift.toFixed(2)}px`,(compact?0:.07+.25*p).toFixed(3)];
      const key=vals.join('|');if(key===r.key)return;r.key=key;
      photoProps.forEach((prop,j)=>r.layer.style.setProperty(prop,vals[j]));
    });
    if(moving)frame=requestAnimationFrame(tick);else last=0;
  }
  for(const section of [hero,contact]){
    section.addEventListener('pointermove',e=>{
      if(!enabled||!fine.matches||phone.matches||e.pointerType!=='mouse')return;
      pointer={section,x:e.clientX,y:e.clientY};schedule();
    },{passive:true});
    const clear=()=>{if(pointer?.section===section){pointer=null;schedule();}};
    section.addEventListener('pointerleave',clear,{passive:true});section.addEventListener('pointercancel',clear,{passive:true});
  }
  const listen=(query,fn)=>query.addEventListener?query.addEventListener('change',fn):query.addListener?.(fn);
  listen(reduced,configure);listen(forced,configure);
  listen(phone,()=>{pointer=null;schedule();});listen(fine,()=>{pointer=null;schedule();});
  window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});
  main.addEventListener('focusin',schedule);main.addEventListener('focusout',schedule);
  if('ResizeObserver'in window){sizes=new ResizeObserver(schedule);[main,header,hero,overview,guidance,contact].filter(Boolean).forEach(el=>sizes.observe(el));}
  document.addEventListener('visibilitychange',()=>{if(document.hidden){if(frame)cancelAnimationFrame(frame);frame=0;last=0;pointer=null;}else schedule();});
  window.addEventListener('pagehide',()=>{suspended=true;disable();});
  window.addEventListener('pageshow',()=>{suspended=false;configure();});
  window.addEventListener('beforeprint',()=>{suspended=true;disable();});
  window.addEventListener('afterprint',()=>{suspended=false;configure();});
  configure();
})();
