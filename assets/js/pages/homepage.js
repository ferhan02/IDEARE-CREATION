/* IDEARE / Reversible homepage chapter animations.
 * Owns homepage entrances, signature phrases and hero scroll presentation.
 * The wheel controller, project journey and concept orbit retain their own
 * interaction logic. Never transform a section box or intercept user input. */
(() => {
  'use strict';
  const root = document.documentElement;
  const main = document.querySelector('main');
  const isHomepage = root.dataset.idearePage === 'home';
  const isServicesStudio = root.dataset.idearePage === 'services' && Boolean(main?.querySelector('#services-guidance #cabinet-designer'));
  if ((!isHomepage && !isServicesStudio) || !main || main.dataset.homeMotion) return;
  const supportsReplay = typeof Element.prototype.getAnimations === 'function' && typeof Animation !== 'undefined' && typeof KeyframeEffect !== 'undefined' && typeof KeyframeEffect.prototype.updateTiming === 'function';
  main.dataset.homeMotion = supportsReplay ? 'replay' : 'static';
  const hero = main.querySelector(':scope > #home.home-hero');
  const next = isHomepage ? main.querySelector(':scope > #services-overview') : null;
  const closing = main.querySelector(':scope > #home-connect');
  const header = document.querySelector('.site-header');
  const footer = document.querySelector('.site-footer');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const phone = matchMedia('(max-width: 767px)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  let pointer = null, studioPointer = null, tiltedCard = null;
  const depthValues = new Map();
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  const smooth = n => { n = clamp(n, 0, 1); return n*n*(3-2*n); };
  let frame = 0, scrollDirty = true, scanDirty = true, tiltDirty = true, suspended = false;
  let lastHero = '', changes = null, sizes = null;
  let lastScroll=window.scrollY, direction=1, lastFrame=0;
  const records = new Map();
  const definitions = [
    ['cinema', ':scope > #home, :scope > #services-overview, :scope > #home-connect'],
    ['heading', '#inspiration .home-section-heading, #inspiration .ci-heading, #inspiration .ci-masthead'],
    ['soft', '#inspiration .ci-orbit-frame'],
    ['heading', '#inspiration .ci-orbit-controls'],
    ['heading', '#cabinet-designer .hc-studio-heading'],
    ['architecture', '#cabinet-designer .hc-home-art'],
    ['heading', '#cabinet-designer .hc-panel-copy', 65],
    ['heading', '#cabinet-designer .hc-panel-action', 90],
    ['phrase', '#inspiration .ci-home-landing .ci-heading h2 > em']
  ].filter(([, selector]) => isHomepage || selector.startsWith('#cabinet-designer '));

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

  /* IDEARE_JOURNEY_SCROLL_20261208 — scroll position owns the journey's content only.
     The fixed grid is painted by CSS and clipped to the untransformed chapter. */
  let journeyNode=null, journeyKey='';
  function clearJourney() {
    if (journeyNode) {
      journeyNode.removeAttribute('data-pj-scroll');
      journeyNode.style.removeProperty('--pj-scroll-alpha');
      journeyNode.style.removeProperty('--pj-scroll-y');
    }
    journeyNode=null; journeyKey='';
  }
  function updateJourney() {
    if (!isHomepage || reduce.matches) { clearJourney(); return; }
    const section=main.querySelector(':scope > #project-journey.pj-section');
    if (!section || !section.querySelector('.pj-shell')) { clearJourney(); return; }
    if (journeyNode!==section) { clearJourney(); journeyNode=section; }
    // Read the section, never the animated shell. This prevents feedback/drift.
    const rect=section.getBoundingClientRect();
    const top=clamp(header?.getBoundingClientRect().bottom || 0,0,innerHeight);
    const view=Math.max(1,innerHeight-top);
    const ratio=clamp((Math.min(rect.bottom,innerHeight)-Math.max(rect.top,top))/Math.max(1,Math.min(rect.height,view)),0,1);
    // A tall mobile chapter remains fully readable while filling the viewport.
    // Signed displacement is determined by WHICH edge is entering/exiting,
    // not by a one-shot direction flag. Reversing the wheel reverses the pose.
    const below=clamp((rect.top-top)/view,0,1);
    const above=clamp((innerHeight-rect.bottom)/view,0,1);
    const displacement=(below-above)*(1-smooth((ratio-.08)/.74));
    const active=document.activeElement;
    const keyboard=Boolean(active && section.contains(active) && active.matches(':focus-visible'));
    const alpha=keyboard ? 1 : smooth((ratio-.045)/.775);
    const offset=keyboard ? 0 : displacement*(phone.matches?30:72);
    const key=alpha.toFixed(3)+'|'+offset.toFixed(2);
    if (key===journeyKey) return;
    journeyKey=key;
    section.style.setProperty('--pj-scroll-alpha',alpha.toFixed(3));
    section.style.setProperty('--pj-scroll-y',offset.toFixed(2)+'px');
    section.setAttribute('data-pj-scroll','');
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

  // The original CSS animations become reversible, finite playheads. No
  // section box, carousel card or scroll position is changed here.
  const names = {
    cinema: /^cinema-/, heading: /^ideare-replay-rise$/, phrase: /^ideare-home-phrase$/,
    architecture: /^ideare-arch-(assemble|dimension)$/, 'architecture-icon': /^ideare-arch-draw$/,
    'journey-step': /^ideare-replay-(rise|soft)$/, 'journey-rail': /^ideare-replay-rail(?:-vertical)?$/,
    soft: /^ideare-replay-soft$/
  };
  function clearEntrance(record) {
    const {el} = record;
    for (const a of record.animations) a.cancel();
    record.animations = [];
    if (!el.hasAttribute('data-home-replay')) return;
    delete el.dataset.imEnter;
    delete el.dataset.homeCinema;
    delete el.dataset.homePhrase;
    delete el.dataset.homeArchitectureIcon;
    delete el.dataset.homeReplay;
    delete el.dataset.homeReplayEffect;
    delete el.dataset.homeReplayState;
    for (const key of ['--im-delay','--ideare-phrase-steps','--ideare-phrase-duration','--replay-y','--replay-title-y']) el.style.removeProperty(key);
  }
  function focused(el) {
    const active=document.activeElement;
    return Boolean(active?.matches(':focus-visible') && (el.contains(active) || el.closest('.hc-home-card,.pj-step,.ci-orbit-area')?.contains(active)));
  }
  function start(record) {
    const {el,type,delay} = record;
    if (record.animations.length || record.unsupported) return;
    if (type === 'architecture' && !prepareArchitecture(el) || type === 'architecture-icon' && !prepareJourney(el)) {
      record.unsupported = true; return;
    }
    el.dataset.homeReplay = '';
    el.style.setProperty('--replay-y', `${record.direction * 16}px`);
    el.style.setProperty('--replay-title-y', `${record.direction * 10}px`);
    el.style.setProperty('--im-delay', `${delay}ms`);
    if (type === 'phrase') {
      const chars = Math.max(1, Array.from(el.textContent.trim()).length);
      el.style.setProperty('--ideare-phrase-steps', String(chars));
      el.style.setProperty('--ideare-phrase-duration', `${clamp(chars * 83, 1050, 2350)}ms`);
      el.dataset.homePhrase = '';
    } else if (type === 'cinema') el.dataset.homeCinema = '';
    else if (type === 'architecture') el.dataset.imEnter = 'architecture';
    else if (type === 'architecture-icon') el.dataset.homeArchitectureIcon = '';
    else if (type === 'heading') el.dataset.imEnter = 'heading';
    else el.dataset.homeReplayEffect = type;
    // Resolve CSS once per transition, not on every scroll frame. Only own
    // named CSS animations; leave carousel, hover and infinite cues alone.
    try {
      const animations = el.getAnimations({subtree:true}).filter(a => names[type].test(a.animationName || ''));
      for (const a of animations) {
        const end = a.effect?.getComputedTiming().endTime;
        if (!Number.isFinite(end) || end <= 0) continue;
        a.effect.updateTiming({fill:'both'});
        a.pause();
        record.animations.push(a);
      }
      if (record.animations.length) {
        record.duration = Math.max(...record.animations.map(a => a.effect.getComputedTiming().endTime));
        for (const a of record.animations) a.currentTime = record.progress * record.duration;
      } else { clearEntrance(record); record.unsupported = true; }
    } catch (_) { clearEntrance(record); record.unsupported = true; }
  }
  function scan() {
    for (const [el,record] of records) if (!el.isConnected || el.closest('[hidden]')) { clearEntrance(record); records.delete(el); }
    for (const [type,selector,step=0] of definitions) {
      main.querySelectorAll(selector).forEach((el,i) => {
        if (records.has(el) || el.closest('[hidden]')) return;
        const section = el.closest('main > section');
        if (!section) return;
        records.set(el,{el,type,section,delay:Math.min(i,4)*step,progress:0,goal:0,ratio:0,reference:0,
          direction:1,exiting:false,exitRatio:1,exitProgress:1,animations:[],duration:700,unsupported:false});
      });
    }
  }
  function anchor(record, view, rects) {
    const {el,type,section} = record;
    if (!rects.has(section)) rects.set(section,section.getBoundingClientRect());
    if (type === 'cinema' || rects.get(section).height <= view*1.35) return section;
    // On long phone sections, each step/card can replay independently.
    if (type === 'architecture' || el.matches('.hc-panel-copy,.hc-panel-action')) return el.closest('.hc-home-card') || el;
    if (type === 'architecture-icon' || type === 'journey-step') return el.closest('.pj-step') || el;
    if (type === 'phrase') return el.closest('h2') || el;
    return el;
  }
  function measure() {
    const y = window.scrollY;
    const scrollDelta = Math.abs(y-lastScroll);
    if (scrollDelta > .5) direction = y > lastScroll ? 1 : -1;
    lastScroll = y;
    const top = clamp(header?.getBoundingClientRect().bottom || 0,0,innerHeight);
    const view = Math.max(1,innerHeight-top), rects = new Map();
    // The footer reduces the visible closing chapter area without leaving it.
    // A scrollbar/End-key jump can also bypass the normal reveal interval.
    const atBottom = y >= Math.max(0,root.scrollHeight-innerHeight)-4;
    const footerVisible = !!footer && footer.getBoundingClientRect().top < innerHeight-1;
    const jumped = scrollDelta >= view*.75;
    // Batch layout reads before changing animation styles.
    const measurements = Array.from(records.values(),record => {
      const target = anchor(record,view,rects);
      if (!rects.has(target)) rects.set(target,target.getBoundingClientRect());
      const r = rects.get(target);
      return [record, r.height > 0 ? clamp((Math.min(r.bottom,innerHeight)-Math.max(r.top,top))/Math.min(r.height,view),0,1) : 0];
    });
    for (const [r,ratio] of measurements) {
      r.ratio = ratio;
      // IDEARE closing chapter: settle at the footer, not halfway in reverse.
      // Clear the animation trigger and paused WAAPI effects so the complete
      // heading, copy and links are painted immediately. Normal scrolling
      // away from the footer and back out of the chapter can still replay.
      if (r.el === closing && ratio > .015 && (atBottom || footerVisible || (jumped && ratio >= .10))) {
        clearEntrance(r);
        r.progress = r.goal = 1;
        r.reference = ratio;
        r.exiting = false;
        r.exitRatio = r.exitProgress = 1;
        continue;
      }
      if (ratio <= .015) {
        clearEntrance(r); r.progress = r.goal = r.reference = 0; r.exiting = false; r.unsupported = false;
        continue;
      }
      if (focused(r.el)) {
        clearEntrance(r); r.progress = r.goal = 1; r.reference = ratio; r.exiting = false; continue;
      }
      if (r.reference === 0) {
        if (ratio < .10) continue;
        r.direction = direction; r.reference = ratio; r.exiting = false; r.goal = 1;
      } else if (ratio >= .89) {
        r.reference = ratio; r.exiting = false; r.goal = 1;
      } else if (ratio < r.reference - .022) {
        if (!r.exiting) { r.exiting = true; r.exitRatio = Math.max(r.reference,.1); r.exitProgress = r.progress; }
        r.reference = ratio;
      } else if (ratio > r.reference + .022) {
        r.reference = ratio; r.exiting = false; r.goal = 1;
      }
      if (r.exiting) r.goal = Math.min(r.progress,r.exitProgress * clamp(ratio/r.exitRatio,0,1));
    }
  }
  function advance(dt) {
    let busy = false;
    for (const r of records.values()) {
      if (!r.ratio || r.unsupported || focused(r.el)) continue;
      if (Math.abs(r.goal-r.progress) < .0001) continue;
      start(r);
      if (r.unsupported) { r.progress = r.goal; continue; }
      const backwards = r.goal < r.progress;
      // Leaving follows the disappearing portion of the chapter, with a
      // shorter reverse duration. A scroll-direction change uses the same time.
      const delta = dt / r.duration * (backwards ? 3.5 : 1);
      r.progress = backwards ? Math.max(r.goal,r.progress-delta) : Math.min(r.goal,r.progress+delta);
      r.el.dataset.homeReplayState = backwards ? 'reverse' : 'forward';
      for (const a of r.animations) a.currentTime = r.progress * r.duration;
      if (r.progress >= .9999 && r.goal === 1) { r.progress = 1; clearEntrance(r); }
      else if (Math.abs(r.goal-r.progress) > .0001) busy = true;
    }
    return busy;
  }
  function tick(t) {
    frame = 0;
    if (suspended || document.hidden) { lastFrame=0; return; }
    if (reduce.matches) { disconnect(); reset(); return; }
    const dt = lastFrame ? clamp(t-lastFrame,1,50) : 16.7;
    lastFrame=t;
    if (scanDirty) { scanDirty=false; scan(); scrollDirty=true; }
    if (scrollDirty) { scrollDirty=false; measure(); updateHero(); updateDepth(); updateJourney(); tiltDirty=true; }
    if (tiltDirty) { tiltDirty=false; updateStudioTilt(); }
    if (advance(dt)) schedule(); else lastFrame=0;
  }
  function schedule({scroll=false,scan=false,tilt=false}={}) {
    scrollDirty ||= scroll; scanDirty ||= scan; tiltDirty ||= tilt;
    if (!frame && !suspended && !document.hidden && !reduce.matches && supportsReplay) frame=requestAnimationFrame(tick);
  }
  const requestScroll=()=>schedule({scroll:true});
  function disconnect() {
    changes?.disconnect(); changes=null;
    sizes?.disconnect(); sizes=null;
    if (frame) cancelAnimationFrame(frame);
    frame=0; lastFrame=0;
  }
  function configure() {
    disconnect();
    if (suspended || document.hidden) return;
    if (reduce.matches || !supportsReplay) { reset(); return; }
    if ('MutationObserver' in window) {
      changes=new MutationObserver(changes => {
        if (changes.some(r => !r.target.closest?.('.hc-home-art svg,.ci-orbit-ring') &&
          [...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1))) schedule({scan:true,scroll:true});
      });
      changes.observe(main,{childList:true,subtree:true});
    }
    if ('ResizeObserver' in window) {
      sizes=new ResizeObserver(requestScroll);
      sizes.observe(main); if(header) sizes.observe(header);
    }
    schedule({scan:true,scroll:true,tilt:true});
  }
  function reset() {
    for (const r of records.values()) clearEntrance(r);
    records.clear(); clearHero(); clearDepth(); clearJourney(); studioPointer=null; clearStudioTilt();
  }
  function listen(query, fn) { if (query.addEventListener) query.addEventListener('change',fn); else query.addListener?.(fn); }
  listen(reduce, configure);
  const viewportModeChanged=()=>{reset();configure();};
  listen(phone, viewportModeChanged); listen(fine, viewportModeChanged);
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
  main.addEventListener('focusin', () => {
    for (const r of records.values()) if (focused(r.el)) { clearEntrance(r); r.progress=r.goal=1; r.exiting=false; }
    requestScroll();
  });
  main.addEventListener('focusout', requestScroll);
  function pause() { disconnect(); reset(); }
  document.addEventListener('visibilitychange', () => { if(document.hidden) pause(); else configure(); });
  window.addEventListener('pagehide', () => { suspended=true; pause(); });
  window.addEventListener('pageshow', event => { if(event.persisted) { suspended=false; configure(); } });
  configure();
})();
