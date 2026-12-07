/* IDEARE / Premium homepage phase 6: verified cinematic and architectural integration.
 * Owns homepage entrances, signature phrases and hero scroll presentation.
 * The wheel controller, project journey and concept orbit retain their own
 * interaction logic. Never transform a section box or intercept user input. */
(() => {
  'use strict';
  const root = document.documentElement;
  const main = document.querySelector('main');
  if (root.dataset.idearePage !== 'home' || !main || main.dataset.homeMotion) return;
  main.dataset.homeMotion = 'phase6';
  const hero = main.querySelector(':scope > #home.home-hero');
  const next = main.querySelector(':scope > #services-overview');
  const closing = main.querySelector(':scope > #home-connect');
  const header = document.querySelector('.site-header');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const phone = matchMedia('(max-width: 767px)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  let pointer = null, studioPointer = null, tiltedCard = null;
  const depthValues = new Map();
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  const smooth = n => { n = clamp(n, 0, 1); return n*n*(3-2*n); };
  let frame = 0, scrollDirty = true, scanDirty = true, tiltDirty = true, suspended = false;
  let lastHero = '', observer = null, changes = null, sizes = null;
  const seen = new WeakSet(), pending = new Map(), running = new Map();
  const definitions = [
    ['cinema', ':scope > #home, :scope > #services-overview, :scope > #home-connect'],
    ['heading', '#project-journey .pj-heading-main, #project-journey .pj-intro'],
    ['heading', '#inspiration .home-section-heading'],
    ['heading', '#cabinet-designer .hc-studio-heading'],
    ['architecture', '#cabinet-designer .hc-home-art'],
    ['architecture-icon', '#project-journey .pj-marker', 75],
    ['heading', '#cabinet-designer .hc-panel-copy', 65],
    ['phrase', '#pj-title > em, #inspiration .ci-home-landing .ci-heading h2 > em']
  ];

  // Group the reviewed SVG's painter-order geometry without changing any
  // coordinates, existing transforms, colors, links or final stacking order.
  const plans = [
    {selector:'.hc-home-card--home', view:'0 -25 640 380', count:101, anchors:[[19,'466.7,189.8'],[67,'432.9,56.7'],[79,'502.0,253.3']], groups:[
      ['ground',18,0,0,0],['foundation',21,90,0,0],['lower-walls',24,200,0,-4],['lower-glazing',43,360,4,2],['upper-slab',46,450,0,-8],['upper-walls',66,540,0,-12],['roof',70,720,0,-17],['balcony',78,780,-4,0],['pool',90,850,4,3],['landscape',98,930,0,0],['dimensions',101,1050,0,0]]},
    {selector:'.hc-home-card--cabinet', view:'60 25 513 317', count:110, anchors:[[25,'528.9,275.4'],[51,'537.6,204.8'],[99,'533.3,145.3']], groups:[
      ['ground',4,0,0,0],['back-wall',24,90,0,0],['plinth',27,180,0,0],['base-units',30,280,0,-3],['door-fronts',50,430,-7,5],['countertop',53,560,0,-12],['fixtures',61,650,0,-12],['upper-left',68,720,-4,-13],['shelves',98,800,0,-9],['upper-right',107,850,4,-13],['dimensions',110,1050,0,0]]}
  ];
  function prepareArchitecture(art) {
    if (art.dataset.archReady) return true;
    const plan = plans.find(p => art.closest(p.selector));
    const svg = art.querySelector('svg');
    if (!plan || !svg || svg.getAttribute('viewBox') !== plan.view) return false;
    const parts = Array.from(svg.children);
    if (parts.length !== plan.count || !plan.anchors.every(([i,p]) => parts[i-1].getAttribute('points')?.startsWith(p))) return false;
    let start = 0;
    for (const [name,end,delay,x,y] of plan.groups) {
      const group = document.createElementNS('http://www.w3.org/2000/svg','g');
      group.setAttribute('data-arch-part',name);
      group.style.setProperty('--arch-delay', `${delay}ms`);
      group.style.setProperty('--arch-x', `${x}px`);
      group.style.setProperty('--arch-y', `${y}px`);
      svg.insertBefore(group,parts[start]);
      for (const part of parts.slice(start,end)) group.appendChild(part);
      start = end;
    }
    art.dataset.archReady = 'true';
    return true;
  }
  function prepareJourney(marker) {
    const shapes = marker.querySelectorAll('svg :is(path,circle,polyline,line,rect)');
    if (!shapes.length) return false;
    shapes.forEach(shape => { shape.setAttribute('pathLength','1'); shape.setAttribute('data-arch-stroke',''); });
    return true;
  }

  if (hero && next && !hero.querySelector('.ideare-hero-scene')) {
    const scene = document.createElement('div');
    scene.className = 'ideare-hero-scene';
    scene.setAttribute('aria-hidden', 'true');
    hero.prepend(scene);
  }
  function clearHero() {
    if (!hero) return;
    hero.removeAttribute('data-ideare-exit-active');
    hero.removeAttribute('data-home-visible');
    for (const key of ['--ideare-scene-y','--ideare-copy-y','--ideare-copy-alpha','--hero-scroll-progress','--hero-image-shift']) hero.style.removeProperty(key);
    hero.style.removeProperty('--cinema-pointer-x');
    hero.style.removeProperty('--cinema-pointer-y');
    pointer = null;
    lastHero = '';
  }
  function updateHero() {
    if (!hero || !next || reduce.matches) { if(lastHero) clearHero(); return; }
    const rect = hero.getBoundingClientRect();
    const height = Math.max(1, rect.height);
    const headerBottom = clamp(header?.getBoundingClientRect().bottom || 0, 0, innerHeight);
    const visible = rect.bottom > headerBottom && rect.top < innerHeight;
    if (!visible) { if(lastHero) clearHero(); return; }
    if (!hero.hasAttribute('data-home-visible')) hero.setAttribute('data-home-visible','');
    const distance = clamp(headerBottom - rect.top, 0, height);
    const fade = clamp(-rect.top / (height * .72), 0, 1).toFixed(3);
    const active = distance > 0 && rect.bottom > headerBottom && next.getBoundingClientRect().top > headerBottom;
    const sceneY = active ? (distance * (phone.matches ? .22 : .38)).toFixed(2) : '0';
    const copyY = active ? (-distance * (phone.matches ? .15 : .28)).toFixed(2) : '0';
    const alpha = active ? (1-smooth((distance/height-.07)/.56)).toFixed(3) : '1';
    const canTrack = pointer && fine.matches && !phone.matches && !active && rect.bottom > headerBottom;
    const px = canTrack ? clamp((pointer.x-rect.left)/Math.max(1,rect.width)*2-1,-1,1)*5 : 0;
    const py = canTrack ? clamp((pointer.y-rect.top)/height*2-1,-1,1)*4 : 0;
    const key = [fade, active, sceneY, copyY, alpha, px.toFixed(1), py.toFixed(1)].join('|');
    if (key === lastHero) return;
    lastHero = key;
    hero.style.setProperty('--hero-scroll-progress', fade);
    // One moving image layer, not a second independently shifted background.
    hero.style.setProperty('--hero-image-shift', '0px');
    hero.style.setProperty('--ideare-scene-y', `${sceneY}px`);
    hero.style.setProperty('--ideare-copy-y', `${copyY}px`);
    hero.style.setProperty('--ideare-copy-alpha', alpha);
    hero.toggleAttribute('data-ideare-exit-active', active);
    hero.style.setProperty('--cinema-pointer-x', `${px.toFixed(1)}px`);
    hero.style.setProperty('--cinema-pointer-y', `${py.toFixed(1)}px`);
  }

  // Only image layers move; no changes to chapter geometry or scroll stops.
  function clearDepth() {
    for (const section of depthValues.keys()) section.style.removeProperty('--cinema-depth-y');
    depthValues.clear();
  }
  function updateDepth() {
    if (reduce.matches || phone.matches || !fine.matches) { clearDepth(); return; }
    const values = [next, closing].filter(Boolean).map(section => {
      const r = section.getBoundingClientRect();
      const visible = r.top < innerHeight && r.bottom > 0;
      const progress = clamp((innerHeight/2 - (r.top+r.height/2))/Math.max(1,(innerHeight+r.height)/2),-1,1);
      return [section,visible ? (progress*Math.min(10,Math.max(0,r.height*.02-1))).toFixed(1) : null];
    });
    for (const [section,value] of values) {
      if (value === null) { if (depthValues.delete(section)) section.style.removeProperty('--cinema-depth-y'); continue; }
      if (depthValues.get(section) === value) continue;
      depthValues.set(section,value);
      section.style.setProperty('--cinema-depth-y', `${value}px`);
    }
  }

  // Reuse the same frame scheduler; never move the card or its click target.
  function clearStudioTilt() {
    if (tiltedCard) {
      tiltedCard.style.removeProperty('--arch-tilt-x');
      tiltedCard.style.removeProperty('--arch-tilt-y');
    }
    tiltedCard = null;
  }
  function updateStudioTilt() {
    if (!studioPointer || reduce.matches || phone.matches || !fine.matches) { clearStudioTilt(); return; }
    const {card,x,y} = studioPointer;
    if (!card.isConnected) { studioPointer = null; clearStudioTilt(); return; }
    const rect = card.getBoundingClientRect();
    if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom || rect.bottom <= 0 || rect.top >= innerHeight) {
      studioPointer = null; clearStudioTilt(); return;
    }
    if (tiltedCard !== card) { clearStudioTilt(); tiltedCard = card; }
    const rx = -clamp((y-rect.top)/Math.max(1,rect.height)*2-1,-1,1)*3;
    const ry = clamp((x-rect.left)/Math.max(1,rect.width)*2-1,-1,1)*4;
    card.style.setProperty('--arch-tilt-x', `${rx.toFixed(2)}deg`);
    card.style.setProperty('--arch-tilt-y', `${ry.toFixed(2)}deg`);
  }

  function clearEntrance(el) {
    const entry = running.get(el);
    if (entry) clearTimeout(entry);
    running.delete(el);
    delete el.dataset.imEnter;
    delete el.dataset.homeCinema;
    delete el.dataset.homePhrase;
    delete el.dataset.homeArchitectureIcon;
    el.style.removeProperty('--im-delay');
    el.style.removeProperty('--ideare-phrase-steps');
    el.style.removeProperty('--ideare-phrase-duration');
  }
  function enter(el, type, delay) {
    seen.add(el);
    if (!el.isConnected || reduce.matches || el.closest('[hidden]') || el.matches(':focus-within')) return;
    if (type === 'architecture' && !prepareArchitecture(el)) return;
    if (type === 'architecture-icon' && !prepareJourney(el)) return;
    if ((type === 'architecture' || type === 'architecture-icon') && el.closest('.hc-home-card,.pj-step')?.matches(':focus-within')) return;
    el.style.setProperty('--im-delay', `${delay}ms`);
    let lifetime = 1800;
    if (type === 'phrase') {
      const chars = Math.max(1, Array.from(el.textContent.trim()).length);
      const duration = clamp(chars * 83, 1050, 2350);
      el.style.setProperty('--ideare-phrase-steps', String(chars));
      el.style.setProperty('--ideare-phrase-duration', `${duration}ms`);
      el.dataset.homePhrase = '';
      lifetime = duration + 150;
    } else if (type === 'cinema') {
      el.dataset.homeCinema = '';
      lifetime = 2200;
    } else if (type === 'architecture') {
      el.dataset.imEnter = 'architecture';
      lifetime = 1900;
    } else if (type === 'architecture-icon') {
      el.dataset.homeArchitectureIcon = '';
      lifetime = 1200;
    } else {
      el.dataset.imEnter = type;
    }
    running.set(el, setTimeout(() => clearEntrance(el), lifetime));
  }
  function scan() {
    for (const [target, entries] of pending) {
      const alive = entries.filter(({el}) => el.isConnected && !seen.has(el));
      if (!target.isConnected || !alive.length) { observer?.unobserve(target); pending.delete(target); }
      else pending.set(target, alive);
    }
    for (const el of running.keys()) if (!el.isConnected) clearEntrance(el);
    const queued = new Set([...pending.values()].flat().map(entry => entry.el));
    for (const [type, selector, step = 0] of definitions) {
      main.querySelectorAll(selector).forEach((el, i) => {
        if (seen.has(el) || queued.has(el) || el.closest('[hidden]')) return;
        if (!observer || reduce.matches) { seen.add(el); return; }
        // Observe a visible, unclipped ancestor for inline phrases.
        const target = type === 'phrase' ? (el.parentElement || el) : el;
        const entries = pending.get(target) || [];
        entries.push({el, type, delay: Math.min(i,3)*step});
        pending.set(target, entries); queued.add(el);
        observer.observe(target);
      });
    }
  }
  function tick() {
    frame = 0;
    if (suspended || document.hidden) return;
    if (scrollDirty) { scrollDirty = false; updateHero(); updateDepth(); tiltDirty = true; }
    if (tiltDirty) { tiltDirty = false; updateStudioTilt(); }
    if (scanDirty) { scanDirty = false; scan(); }
  }
  function schedule({scroll = false, scan = false, tilt = false} = {}) {
    scrollDirty ||= scroll; scanDirty ||= scan; tiltDirty ||= tilt;
    if (!frame && !suspended && !document.hidden) frame = requestAnimationFrame(tick);
  }
  const requestScroll = () => { if (!reduce.matches) schedule({scroll:true}); };
  function disconnect() {
    observer?.disconnect(); observer = null;
    changes?.disconnect(); changes = null;
    sizes?.disconnect(); sizes = null;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  }
  function configure() {
    disconnect();
    if (suspended || document.hidden) return;
    if (reduce.matches || !('IntersectionObserver' in window)) {
      for (const entries of pending.values()) for (const {el} of entries) seen.add(el);
      pending.clear();
      for (const el of running.keys()) clearEntrance(el);
      clearHero(); clearDepth(); studioPointer = null; clearStudioTilt();
    } else {
      observer = new IntersectionObserver(entries => {
        if (suspended || document.hidden || reduce.matches) return;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const items = pending.get(entry.target) || [];
          const ready = items.filter(item => !['cinema','architecture'].includes(item.type) || item.el === hero || entry.intersectionRatio >= .18);
          const later = items.filter(item => !ready.includes(item));
          if (later.length) pending.set(entry.target, later);
          else { observer?.unobserve(entry.target); pending.delete(entry.target); }
          for (const item of ready) enter(item.el, item.type, item.delay);
        }
      }, {threshold:[0,.18], rootMargin:'0px 0px -7% 0px'});
      for (const target of pending.keys()) if(target.isConnected) observer.observe(target);
    }
    if ('MutationObserver' in window) {
      changes = new MutationObserver(records => {
        // Ignore per-frame carousel style/class changes and text-only updates.
        if (records.some(r => !r.target.closest?.('.hc-home-art svg,.ci-orbit-ring') &&
          [...r.addedNodes,...r.removedNodes].some(n => n.nodeType === 1))) schedule({scan:true,scroll:true});
      });
      changes.observe(main, {childList:true, subtree:true});
    }
    if ('ResizeObserver' in window && hero && next && !reduce.matches) {
      sizes = new ResizeObserver(requestScroll);
      sizes.observe(hero); sizes.observe(next); if (closing) sizes.observe(closing); if (header) sizes.observe(header);
    }
    schedule({scan:true,scroll:true});
  }
  function listen(query, fn) { if (query.addEventListener) query.addEventListener('change',fn); else query.addListener?.(fn); }
  listen(reduce, configure); listen(phone, () => { studioPointer = null; requestScroll(); }); listen(fine, () => { pointer = null; studioPointer = null; requestScroll(); });
  for (const card of main.querySelectorAll('#cabinet-designer .hc-home-card')) {
    card.addEventListener('pointermove', event => {
      if (document.hidden || !fine.matches || phone.matches || reduce.matches || event.pointerType !== 'mouse') return;
      studioPointer = {card,x:event.clientX,y:event.clientY}; schedule({tilt:true});
    }, {passive:true});
    card.addEventListener('pointerleave', () => { if (studioPointer?.card === card) studioPointer = null; schedule({tilt:true}); }, {passive:true});
    card.addEventListener('pointercancel', () => { if (studioPointer?.card === card) studioPointer = null; schedule({tilt:true}); }, {passive:true});
  }
  hero?.addEventListener('pointermove', event => {
    if (!fine.matches || phone.matches || reduce.matches || event.pointerType !== 'mouse') return;
    pointer = {x:event.clientX,y:event.clientY}; requestScroll();
  }, {passive:true});
  hero?.addEventListener('pointerleave', () => { pointer = null; requestScroll(); }, {passive:true});
  hero?.addEventListener('pointercancel', () => { pointer = null; requestScroll(); }, {passive:true});
  window.addEventListener('scroll', requestScroll, {passive:true});
  window.addEventListener('resize', requestScroll, {passive:true});
  main.addEventListener('focusin', event => {
    const control = event.target.closest('.hc-home-card,.pj-step');
    for (const el of running.keys()) if (el.contains(event.target) || (control && control.contains(el))) clearEntrance(el);
  });
  function pause() {
    disconnect();
    for (const el of running.keys()) clearEntrance(el);
    clearHero(); clearDepth(); studioPointer = null; clearStudioTilt();
  }
  document.addEventListener('visibilitychange', () => { if(document.hidden) pause(); else configure(); });
  window.addEventListener('pagehide', () => { suspended = true; pause(); });
  window.addEventListener('pageshow', event => { if(event.persisted) { suspended = false; configure(); } });
  if (hero && !document.hidden && !reduce.matches && 'IntersectionObserver' in window && window.scrollY < 8 && !location.hash) enter(hero,'cinema',0);
  configure();
})();
