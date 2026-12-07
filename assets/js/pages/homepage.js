/* IDEARE / Premium homepage phase 3: cinematic sections.
 * Owns homepage entrances, signature phrases and hero scroll presentation.
 * The wheel controller, project journey and concept orbit retain their own
 * interaction logic. Never transform a section box or intercept user input. */
(() => {
  'use strict';
  const root = document.documentElement;
  const main = document.querySelector('main');
  if (root.dataset.idearePage !== 'home' || !main || main.dataset.homeMotion) return;
  main.dataset.homeMotion = 'phase3';
  const hero = main.querySelector(':scope > #home.home-hero');
  const next = main.querySelector(':scope > #services-overview');
  const closing = main.querySelector(':scope > #home-connect');
  const header = document.querySelector('.site-header');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const phone = matchMedia('(max-width: 767px)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  let pointer = null;
  const depthValues = new Map();
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  const smooth = n => { n = clamp(n, 0, 1); return n*n*(3-2*n); };
  let frame = 0, scrollDirty = true, scanDirty = true, suspended = false;
  let lastHero = '', observer = null, changes = null, sizes = null;
  const seen = new WeakSet(), pending = new Map(), running = new Map();
  const definitions = [
    ['cinema', ':scope > #home, :scope > #services-overview, :scope > #home-connect'],
    ['heading', '#project-journey .pj-heading-main, #project-journey .pj-intro'],
    ['heading', '#inspiration .home-section-heading'],
    ['heading', '#cabinet-designer .hc-studio-heading'],
    ['image', '#cabinet-designer .hc-home-art', 65],
    ['heading', '#cabinet-designer .hc-panel-copy', 65],
    ['phrase', '#pj-title > em, #inspiration .ci-home-landing .ci-heading h2 > em']
  ];

  if (hero && next && !hero.querySelector('.ideare-hero-scene')) {
    const scene = document.createElement('div');
    scene.className = 'ideare-hero-scene';
    scene.setAttribute('aria-hidden', 'true');
    hero.prepend(scene);
  }
  function clearHero() {
    if (!hero) return;
    hero.removeAttribute('data-ideare-exit-active');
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
      return [section,visible ? (progress*10).toFixed(1) : null];
    });
    for (const [section,value] of values) {
      if (value === null) { if (depthValues.delete(section)) section.style.removeProperty('--cinema-depth-y'); continue; }
      if (depthValues.get(section) === value) continue;
      depthValues.set(section,value);
      section.style.setProperty('--cinema-depth-y', `${value}px`);
    }
  }

  function clearEntrance(el) {
    const entry = running.get(el);
    if (entry) clearTimeout(entry);
    running.delete(el);
    delete el.dataset.imEnter;
    delete el.dataset.homeCinema;
    delete el.dataset.homePhrase;
    el.style.removeProperty('--im-delay');
    el.style.removeProperty('--ideare-phrase-steps');
    el.style.removeProperty('--ideare-phrase-duration');
  }
  function enter(el, type, delay) {
    seen.add(el);
    if (!el.isConnected || reduce.matches || el.closest('[hidden]') || el.matches(':focus-within')) return;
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
    if (scrollDirty) { scrollDirty = false; updateHero(); updateDepth(); }
    if (scanDirty) { scanDirty = false; scan(); }
  }
  function schedule({scroll = false, scan = false} = {}) {
    scrollDirty ||= scroll; scanDirty ||= scan;
    if (!frame && !suspended && !document.hidden) frame = requestAnimationFrame(tick);
  }
  const requestScroll = () => schedule({scroll:true});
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
      clearHero(); clearDepth();
    } else {
      observer = new IntersectionObserver(entries => {
        if (suspended || document.hidden || reduce.matches) return;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const items = pending.get(entry.target) || [];
          const ready = items.filter(item => item.type !== 'cinema' || item.el === hero || entry.intersectionRatio >= .18);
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
        if (records.some(r => [...r.addedNodes,...r.removedNodes].some(n => n.nodeType === 1))) schedule({scan:true,scroll:true});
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
  listen(reduce, configure); listen(phone, requestScroll); listen(fine, () => { pointer = null; requestScroll(); });
  hero?.addEventListener('pointermove', event => {
    if (!fine.matches || phone.matches || reduce.matches || event.pointerType !== 'mouse') return;
    pointer = {x:event.clientX,y:event.clientY}; requestScroll();
  }, {passive:true});
  hero?.addEventListener('pointerleave', () => { pointer = null; requestScroll(); }, {passive:true});
  window.addEventListener('scroll', requestScroll, {passive:true});
  window.addEventListener('resize', requestScroll, {passive:true});
  main.addEventListener('focusin', event => {
    for (const el of running.keys()) if (el.contains(event.target)) clearEntrance(el);
  });
  function pause() {
    disconnect();
    for (const el of running.keys()) clearEntrance(el);
    clearHero(); clearDepth();
  }
  document.addEventListener('visibilitychange', () => { if(document.hidden) pause(); else configure(); });
  window.addEventListener('pagehide', () => { suspended = true; pause(); });
  window.addEventListener('pageshow', event => { if(event.persisted) { suspended = false; configure(); } });
  if (hero && !document.hidden && !reduce.matches && 'IntersectionObserver' in window && window.scrollY < 8 && !location.hash) enter(hero,'cinema',0);
  configure();
})();
