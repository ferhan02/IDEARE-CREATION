/* IDEARE / Continuous customer-page wheel navigation.
   Scroll coordinates remain the real document coordinates, including during hero exit.
   No gesture lock, delayed queue, CSS scroll-snap, or viewport transforms. */
(() => {
  'use strict';
  const root = document.documentElement;
  const main = document.querySelector('main');
  const page = root.dataset.idearePage;
  if (!main || !page || ['designer', 'home-configurator'].includes(page) ||
      main.matches('#hc,#id3-app,.hc-native-studio,.id3-studio') || window.__ideareContinuousWheel) return;
  window.__ideareContinuousWheel = true;
  const header = document.querySelector('.site-header');
  const desktop = matchMedia('(min-width: 768px) and (hover: hover) and (pointer: fine)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const enabled = () => desktop.matches && !reduced.matches;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const maxY = () => Math.max(0, root.scrollHeight - window.innerHeight);
  const headerHeight = () => header ? Math.ceil(header.getBoundingClientRect().height) : 0;
  const usable = () => Math.max(120, window.innerHeight - headerHeight());
  const measure = () => root.style.setProperty('--ideare-chapter-header', `${headerHeight()}px`);
  measure();
  if (header && 'ResizeObserver' in window) new ResizeObserver(measure).observe(header);

  // Layout boxes are never animated by this controller. For very tall chapters,
  // add interior landings so a short wheel gesture cannot skip unread content.
  function stops() {
    const limit = maxY(), h = headerHeight(), view = usable();
    let sections = [...main.children].filter(el => el.matches('section'));
    // Inspiration detail is mounted inside #ci-app after the initial response.
    if (!sections.length) sections = [...main.querySelectorAll(':scope > #ci-app > section')];
    sections = sections.filter(el => !el.hidden && el.getClientRects().length && el.getBoundingClientRect().height > 1);
    if (!sections.length) return []; // Unstructured listing pages: smooth, free scrolling.
    const points = [0, limit];
    for (const section of sections) {
      const rect = section.getBoundingClientRect();
      const top = rect.top + window.scrollY;
      const start = clamp(top - h, 0, limit);
      const end = clamp(top + rect.height - window.innerHeight, start, limit);
      points.push(start);
      if (end - start > 24) {
        const n = Math.ceil((end - start) / (view * .84));
        for (let i = 1; i <= n; i++) points.push(start + (end - start) * i / n);
      }
    }
    // Do not create a forced jump across an unusually long unsectioned gap.
    const sorted = points.map(Math.round).sort((a,b) => a-b).filter((v,i,a) => !i || v-a[i-1] > 4);
    if (sorted.at(-1) !== Math.round(limit)) sorted.push(Math.round(limit));
    const result = [];
    for (const p of sorted) {
      const last = result.at(-1);
      if (last !== undefined && p-last > view * 1.35) {
        const n = Math.ceil((p-last) / view);
        for (let i=1; i<n; i++) result.push(Math.round(last+(p-last)*i/n));
      }
      if (p !== result.at(-1)) result.push(p);
    }
    return result;
  }

  const exclusions = 'input,textarea,select,[contenteditable]:not([contenteditable="false"]),[data-scroll-native],dialog,[role="dialog"],.modal,.portfolio-modal,.portfolio-image-viewer,.ci-orbit-frame,.ci-orbit-area,.site-nav.open,canvas,iframe';
  function nativeArea(target) {
    let el = target instanceof Element ? target : target?.parentElement;
    while (el && el !== document.body && el !== root) {
      if (el.matches(exclusions)) return true;
      const style = getComputedStyle(el);
      if (/(auto|scroll)/.test(style.overflowY) && el.scrollHeight > el.clientHeight + 4) return true;
      el = el.parentElement;
    }
    return false;
  }
  function blocked() {
    return /hidden|clip/.test(document.body.style.overflow) ||
      !!document.querySelector('dialog[open],.site-nav.open,.portfolio-modal[aria-hidden="false"],[role="dialog"][aria-modal="true"]:not([hidden]):not([aria-hidden="true"])');
  }

  const idle = 155; // End of a wheel burst, including trackpad momentum.
  let frame = 0, phase = '', target = 0, origin = 0, direction = 0;
  let lastInput = 0, lastFrame = 0, lastWritten = null, impulse = 0;
  function cancel() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0; phase = ''; lastWritten = null; lastFrame = 0; impulse = 0;
  }
  function snapTarget() {
    const points = stops();
    if (!points.length) return target;
    // Directional first-step guarantee for a real wheel notch. For a sustained
    // burst, settle at the closest landing to the accumulated target, not the
    // first section or a queue of every individual event.
    const aligned = points.some(p => Math.abs(p-origin) <= 5);
    let eligible = points.filter(p => direction*(p-origin) >= -4);
    if (aligned && impulse >= 8) {
      const forward = eligible.filter(p => direction*(p-origin) > 5);
      if (forward.length) eligible = forward;
    }
    if (!eligible.length) eligible = points;
    return eligible.reduce((best,p) => Math.abs(p-target) < Math.abs(best-target) ||
      (Math.abs(p-target) === Math.abs(best-target) && direction*(p-best)>0) ? p : best, eligible[0]);
  }
  const instant = top => {
    window.scrollTo({top, behavior:'instant'});
    lastWritten = window.scrollY;
  };
  function tick(now) {
    frame = 0;
    if (!phase || !enabled() || blocked()) { cancel(); return; }
    // Keyboard, native scrolling, hash jumps and scrollbar drags take precedence.
    if (lastWritten !== null && Math.abs(window.scrollY-lastWritten) > 3) { cancel(); return; }
    const dt = clamp(lastFrame ? now-lastFrame : 16.7, 4, 50);
    lastFrame = now;
    if (phase === 'follow' && now-lastInput >= idle) {
      target = snapTarget();
      phase = 'settle';
    }
    target = clamp(target, 0, maxY());
    const current = window.scrollY, distance = target-current;
    if (Math.abs(distance) <= 1.5) {
      instant(target);
      if (phase === 'settle') { cancel(); return; }
    } else {
      // Frame-rate-independent damping; follow input faster than final settling.
      const factor = 1-Math.exp(-dt/(phase === 'follow' ? 72 : 115));
      const step = Math.sign(distance)*Math.min(Math.abs(distance),Math.max(1,Math.abs(distance)*factor));
      instant(current+step);
    }
    frame = requestAnimationFrame(tick);
  }
  window.addEventListener('wheel', event => {
    if (!enabled() || event.ctrlKey || event.metaKey || event.shiftKey || event.defaultPrevented || !event.cancelable ||
        !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)*1.15 || blocked() || nativeArea(event.target)) {
      cancel(); return;
    }
    const limit = maxY();
    if (limit < 8) { cancel(); return; }
    const current = window.scrollY, dir = Math.sign(event.deltaY), view = usable();
    if (!phase && (dir > 0 ? current >= limit-1 : current <= 1)) return;
    const now = performance.now();
    const raw = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? view : 1);
    // New input always interrupts the previous landing; a reversal discards all
    // old momentum instead of waiting for an animation to finish.
    if (!phase || direction !== dir || phase === 'settle' || now-lastInput >= idle) {
      origin = current; target = current; impulse = 0;
    }
    phase = 'follow'; direction = dir; lastInput = now; lastWritten = current;
    impulse += Math.abs(raw);
    const movement = Math.min(view*.65, Math.abs(raw)*2.15);
    // Bound the lead so holding the wheel cannot build up a multi-page queue.
    target = clamp(dir > 0 ? Math.max(current,target)+movement : Math.min(current,target)-movement,
      Math.max(0,current-view*.72), Math.min(limit,current+view*.72));
    event.preventDefault();
    event.stopPropagation(); // vertical page scroll owns this event, not a gallery wheel listener
    if (!frame) { lastFrame = 0; frame = requestAnimationFrame(tick); }
  }, {capture:true, passive:false});

  document.addEventListener('pointerdown', cancel, {capture:true,passive:true});
  document.addEventListener('click', e => { if (e.target.closest?.('a[href*="#"]')) cancel(); }, true);
  window.addEventListener('keydown', e => {
    if (['Escape','Home','End','PageUp','PageDown','ArrowUp','ArrowDown',' ','Tab'].includes(e.key)) cancel();
  });
  window.addEventListener('scroll', () => {
    if (phase && lastWritten !== null && Math.abs(window.scrollY-lastWritten)>3) cancel();
  }, {passive:true});
  window.addEventListener('resize', () => { cancel(); measure(); }, {passive:true});
  window.addEventListener('pagehide', cancel);
  window.addEventListener('popstate', cancel);
  window.addEventListener('hashchange', cancel);
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancel(); });
  for (const query of [desktop,reduced]) {
    if (query.addEventListener) query.addEventListener('change', cancel);
    else if (query.addListener) query.addListener(cancel);
  }
})();
