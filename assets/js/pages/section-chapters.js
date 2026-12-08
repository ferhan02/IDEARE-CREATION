/* IDEARE / Fast, monotonic customer-page wheel navigation.
   Scroll coordinates remain the real document coordinates, including during hero exit.
   No release-time snap, delayed queue, CSS scroll-snap, or viewport transforms. */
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
  // IDEARE_SERVICES_WHEEL_20261208: actual wheel input on desktop Services
  // also works on hybrid/touchscreen laptops. Touch swipes stay native.
  const servicesPage = page === 'services' && main.classList.contains('sp-four');
  const servicesDesktop = matchMedia('(min-width: 1200px)');
  // IDEARE_ABOUT_WHEEL_20261208: same shared wheel motion on About,
  // including mouse input on hybrid desktop-size devices. Touch stays native.
  const aboutPage = page === 'about' && main.classList.contains('ae-page');
  const enabled = () => !reduced.matches && (desktop.matches || ((servicesPage || aboutPage) && servicesDesktop.matches));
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
    // Only the four outer Services chapters are wheel destinations. The
    // embedded designer, cards and other nested elements are not chapters.
    const serviceChapters = '#services-hero,#services-overview,#services-guidance,#services-contact';
    const aboutChapters = '#about,#our-story,#our-values,#credentials,#portfolio,#connect';
    const chapterSelector = servicesPage ? `section:is(${serviceChapters})` : aboutPage ? `section:is(${aboutChapters})` : 'section';
    let sections = [...main.children].filter(el => el.matches(chapterSelector));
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
      // Small responsive height differences should not create an extra
      // near-identical wheel landing. Longer chapters still get interior stops.
      const extra = (servicesPage || aboutPage) && servicesDesktop.matches ? Math.min(60,Math.max(24,view*.08)) : 24;
      if (end - start > extra) {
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
      // The About gallery is horizontal. A vertical wheel gesture must still
      // navigate chapters, even over project photos or the server fallback.
      // Do not bypass native scrolling for any other explicitly exempt widget.
      const aboutGallery = aboutPage && el.matches('#portfolio .ae-fallback-track[data-scroll-native], #portfolio [data-portfolio-viewport][data-scroll-native]');
      if (el.matches(exclusions) && !aboutGallery) return true;
      const style = getComputedStyle(el);
      // These Services wrappers are presentation surfaces, not independently
      // scrollable widgets. Decorative hover/animation overflow must not
      // steal the wheel from the page. Explicit data-scroll-native, form
      // controls, dialogs and real inner scrollers above/below remain exempt.
      const presentation = servicesPage && (el === main || el.matches('.service-card,.service-card-media,.service-card-body,.hc-home-card,.hc-home-art'));
      // Keep any genuine vertical scroller native, including a gallery that
      // becomes vertically scrollable at an unusual viewport or zoom level.
      if (!presentation && /(auto|scroll)/.test(style.overflowY) && el.scrollHeight > el.clientHeight + 4) return true;
      el = el.parentElement;
    }
    return false;
  }
  // IDEARE_WHEEL_MODAL_VISIBILITY_FIX: a closed portfolio modal contains a
  // permanent aria-modal panel. Check its ancestors, not just the panel itself.
  function visibleModal(el) {
    if (el.closest('[hidden],[inert],[aria-hidden="true"]')) return false;
    if (!el.getClientRects().length) return false;
    for (let node = el; node && node !== root; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (style.display === 'none' || style.visibility === 'hidden' || style.visibility === 'collapse') return false;
    }
    return true;
  }
  function blocked() {
    if (/hidden|clip/.test(document.body.style.overflow)) return true;
    if (document.querySelector('.site-nav.open')) return true;
    return [...document.querySelectorAll('dialog[open],.portfolio-modal[aria-hidden="false"],[role="dialog"][aria-modal="true"]')].some(visibleModal);
  }

  // Select the destination during wheel input, never on release. One damped
  // motion curve retargets in place; there is no backwards snap correction.
  const burstGap = 160;
  let frame = 0, active = false, target = 0, position = 0, velocity = 0;
  let direction = 0, lastInput = -Infinity, lastFrame = 0, lastWritten = null, credit = 0;
  function cancel() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0; active = false; lastWritten = null; lastFrame = 0;
    velocity = 0; credit = 0; direction = 0; lastInput = -Infinity;
  }
  const instant = top => {
    window.scrollTo({top, behavior:'instant'});
    lastWritten = window.scrollY;
  };
  function nextStop(points, from, dir) {
    return dir > 0 ? points.find(p => p > from + 3) : [...points].reverse().find(p => p < from - 3);
  }
  function tick(now) {
    frame = 0;
    if (!active || !enabled() || blocked()) { cancel(); return; }
    if (lastWritten !== null && Math.abs(window.scrollY-lastWritten) > 3) { cancel(); return; }
    const dt = clamp(lastFrame ? (now-lastFrame)/1000 : .0167, .001, .05);
    lastFrame = now;
    target = clamp(target, 0, maxY());
    // Critically damped, frame-rate independent motion with subpixel state.
    const omega = 16;
    const error = position-target;
    const c = velocity + omega*error;
    const decay = Math.exp(-omega*dt);
    let next = target + (error + c*dt)*decay;
    let speed = (velocity - omega*c*dt)*decay;
    next = clamp(next, Math.min(position,target), Math.max(position,target));
    if (Math.abs(target-next) <= 1 || next === target) {
      position = target; instant(target); cancel(); return;
    }
    if (Math.sign(speed) !== Math.sign(target-next)) speed = 0;
    position = next; velocity = speed;
    instant(position);
    frame = requestAnimationFrame(tick);
  }
  window.addEventListener('wheel', event => {
    if (!enabled() || event.ctrlKey || event.metaKey || event.shiftKey || event.defaultPrevented || !event.cancelable ||
        !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)*1.15 ||
        (aboutPage && event.target instanceof Element && event.target.closest('#portfolio .ae-fallback-track, #portfolio [data-portfolio-viewport]') && Math.abs(event.deltaX) >= Math.abs(event.deltaY)) ||
        blocked() || nativeArea(event.target)) {
      cancel(); return;
    }
    const limit = maxY();
    if (limit < 8) { cancel(); return; }
    const current = window.scrollY, dir = Math.sign(event.deltaY), view = usable();
    if (!active && (dir > 0 ? current >= limit-1 : current <= 1)) return;
    const now = performance.now();
    const raw = Math.abs(event.deltaY) * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? view : 1);
    const reverse = direction !== 0 && direction !== dir;
    const fresh = direction === 0 || reverse || now-lastInput > burstGap;
    if (!active || reverse) {
      position = current; target = current; velocity = 0; lastWritten = current;
    }
    if (fresh) credit = 0;
    direction = dir; lastInput = now;
    const points = stops();
    if (points.length) {
      credit = Math.min(110, credit + raw);
      const moving = active && !reverse && Math.abs(target-current)>3;
      const threshold = moving && !fresh ? 72 : 18;
      // Keep moving on continued wheel input, but never accumulate a long
      // queue. No additional chapter is selected once the input stops.
      if (credit >= threshold && (!moving || Math.abs(target-current) <= view*.48)) {
        const next = nextStop(points, moving ? target : current, dir);
        if (next !== undefined) { target = next; credit = 0; }
      }
    } else {
      target = clamp(target + dir*Math.min(view*.7,raw*1.55),
        Math.max(0,current-view*.9), Math.min(limit,current+view*.9));
      credit = 0;
    }
    event.preventDefault();
    event.stopPropagation();
    if (Math.abs(target-current) <= 1) {
      if (active) {
        const savedCredit = credit;
        cancel();
        credit = savedCredit; direction = dir; lastInput = now;
      }
      return;
    }
    active = true;
    if (!frame) { lastFrame = 0; frame = requestAnimationFrame(tick); }
  }, {capture:true, passive:false});

  document.addEventListener('pointerdown', cancel, {capture:true,passive:true});
  document.addEventListener('click', e => { if (e.target.closest?.('a[href*="#"]')) cancel(); }, true);
  window.addEventListener('keydown', e => {
    if (['Escape','Home','End','PageUp','PageDown','ArrowUp','ArrowDown',' ','Tab'].includes(e.key)) cancel();
  });
  window.addEventListener('scroll', () => {
    if (active && lastWritten !== null && Math.abs(window.scrollY-lastWritten)>3) cancel();
  }, {passive:true});
  window.addEventListener('resize', () => { cancel(); measure(); }, {passive:true});
  window.addEventListener('pagehide', cancel);
  window.addEventListener('popstate', cancel);
  window.addEventListener('hashchange', cancel);
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancel(); });
  for (const query of [desktop,servicesDesktop,reduced]) {
    if (query.addEventListener) query.addEventListener('change', cancel);
    else if (query.addListener) query.addListener(cancel);
  }
})();
