/* IDEARE Phase 5. One-shot presentation effects only. No wheel/scroll
   listeners, layout writes, recurring animation loops, or new dependencies. */
(() => {
  'use strict';
  const root = document.documentElement;
  const page = root.dataset.idearePage;
  const main = document.querySelector('main');
  if (!main || ['designer','home-configurator'].includes(page) ||
      main.matches('#hc,#id3-app,.hc-native-studio,.id3-studio') || main.dataset.imReady) return;
  if (!['home','about','services','portfolio','materials','location'].includes(page) && !main.matches('.ci-page')) return;
  main.dataset.imReady = 'true';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const seen = new WeakSet();
  const pending = new Map();
  const cleanup = new Map();
  const definitions = [];
  const add = (type, selector, step = 0, limit = Infinity) => definitions.push({type,selector,step,limit});
  if (page === 'home') {
    // The homepage replay controller owns this section (including static fallback).
    if (!main.dataset.homeMotion) {
      add('copy','#home-connect .eh-copy');
      add('image','#home-connect .eh-connect-image');
    }
    add('heading','#services-overview .service-story-header h2, #services-overview .service-story-header-side');
    add('heading','#project-journey .pj-heading-main, #project-journey .pj-intro');
    add('heading','#cabinet-designer .hc-home-title');
    // Art only; do not animate the link's box or its hover transform.
    add('image','#cabinet-designer .hc-home-art',65);
  } else if (page === 'services') {
    add('copy','.sx-hero-copy, .sx-guidance-inner > header');
    add('heading','.sx-showcase-heading');
  } else if (page === 'materials') {
    add('copy','.material-library-hero > .site-wrap, .catalogue-hero-grid > div:first-child');
    add('material','.material-library-card',65);
    add('heading','.material-library-help-card h2, .catalogue-results-head h2');
    add('card','.catalogue-summary-card');
  } else if (page === 'location') {
    add('copy','.visit-info');
  } else if (main.matches('.ci-page')) {
    // The detail route asynchronously creates and replaces its content.
    // Animate the first few new cards, never the draggable orbit or dialog.
    add('heading','.ci-detail-heading h1');
    add('image','.ci-concept-photo',55,3);
  }
  // About already has its own observer and stagger. No competing trigger.
  let observer = null, mutations = null, frame = 0;
  const finish = el => { observer?.unobserve(el); pending.delete(el); seen.add(el); };
  function clearEffect(el) {
    clearTimeout(cleanup.get(el)); cleanup.delete(el);
    delete el.dataset.imEnter; el.style.removeProperty('--im-delay');
  }
  function enter(el, data) {
    finish(el);
    if (reduce.matches || !el.isConnected || el.matches(':focus-within')) return;
    el.style.setProperty('--im-delay', `${data.delay}ms`);
    el.dataset.imEnter = data.type;
    // Release the class after the longest possible entrance. Focus changes
    // and BFCache restores must not restart a completed reveal.
    cleanup.set(el,setTimeout(()=>clearEffect(el),1100));
  }
  function scan() {
    frame = 0;
    for (const [el] of pending) if (!el.isConnected) finish(el);
    for (const def of definitions) {
      [...main.querySelectorAll(def.selector)].slice(0,def.limit).forEach((el,i) => {
        if (seen.has(el) || pending.has(el)) return;
        if (!observer || reduce.matches) { seen.add(el); return; }
        pending.set(el,{type:def.type, delay:Math.min(i,3)*def.step});
        observer.observe(el);
      });
    }
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(scan); }
  function configure() {
    observer?.disconnect(); observer = null;
    mutations?.disconnect(); mutations = null;
    if (frame) cancelAnimationFrame(frame); frame = 0;
    if (reduce.matches || !('IntersectionObserver' in window)) {
      for (const [el] of pending) finish(el);
      for (const el of cleanup.keys()) clearEffect(el);
      scan(); return;
    }
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        const data = pending.get(entry.target);
        if (data) enter(entry.target,data);
      }
    }, {threshold:0,rootMargin:'0px 0px -7% 0px'});
    for (const [el] of pending) observer.observe(el);
    scan();
    if (definitions.length && 'MutationObserver' in window) {
      mutations = new MutationObserver(records => {
        // Only actual new/removed elements, not per-frame style or class writes.
        if (records.some(record => [...record.addedNodes,...record.removedNodes].some(n=>n.nodeType===1))) schedule();
      });
      mutations.observe(main,{childList:true,subtree:true});
    }
  }
  function listen(query,fn) { if(query.addEventListener) query.addEventListener('change',fn); else query.addListener?.(fn); }
  listen(reduce,configure);
  window.addEventListener('pagehide',()=>{
    observer?.disconnect(); mutations?.disconnect();
    for (const el of cleanup.keys()) clearEffect(el);
    if(frame) cancelAnimationFrame(frame); frame=0;
  });
  window.addEventListener('pageshow',e=>{ if(e.persisted) configure(); });
  configure();

  // The existing guidance controller owns the text and destinations. Animate
  // only its freshly updated copy, canceling a previous effect on rapid changes.
  if (page === 'services' && 'MutationObserver' in window) {
    const title=main.querySelector('[data-sx-result-title]');
    const copy=main.querySelector('[data-sx-result-copy]');
    if (!title || !copy || typeof title.animate !== 'function') return;
    let last=title.textContent+'\n'+copy.textContent;
    let animations=[];
    const cancel=()=>{ animations.forEach(a=>a.cancel()); animations=[]; };
    const changes=new MutationObserver(()=>{
      const next=title.textContent+'\n'+copy.textContent;
      if(next===last) return; last=next; cancel();
      if(reduce.matches || title.closest('[data-im-enter]:focus-within')) return;
      animations=[title,copy].map((el,i)=>el.animate([
        {opacity:.35,transform:'translateY(8px)'},{opacity:1,transform:'none'}
      ],{duration:300,delay:i*35,easing:'cubic-bezier(.22,.8,.22,1)',fill:'backwards'}));
    });
    changes.observe(title,{childList:true,subtree:true,characterData:true});
    changes.observe(copy,{childList:true,subtree:true,characterData:true});
    listen(reduce,()=>{ if(reduce.matches) cancel(); });
    window.addEventListener('pagehide',cancel);
  }
})();
