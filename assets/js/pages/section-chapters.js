/* IDEARE About / Services: one deliberate wheel gesture per full-screen chapter. */
(() => {
  'use strict';
  const root = document.documentElement;
  if (!['about', 'services'].includes(root.dataset.idearePage)) return;
  const main = document.querySelector('main.ideare-about-page, main.sx-page');
  if (!main || main.dataset.chapterScrollReady) return;
  main.dataset.chapterScrollReady = 'true';
  const header = document.querySelector('.site-header');
  const desktop = matchMedia('(min-width: 1200px) and (hover: hover) and (pointer: fine)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const enabled = () => desktop.matches && !reduced.matches;
  const height = () => Math.ceil(header?.getBoundingClientRect().height || 70);
  const measure = () => root.style.setProperty('--ideare-chapter-header', `${height()}px`);
  measure();
  window.addEventListener('resize', measure, {passive: true});
  if (header && 'ResizeObserver' in window) new ResizeObserver(measure).observe(header);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const maxY = () => Math.max(0, root.scrollHeight - innerHeight);
  const topY = el => el.getBoundingClientRect().top + window.scrollY;
  const epsilon = 5;
  const idle = 420;
  let active = false, lastInput = -Infinity, frame = 0, release = 0, locked = false;
  const instant = top => window.scrollTo({top, behavior: 'instant'});
  function stops() {
    const lim = maxY(), h = height(), usable = Math.max(1, innerHeight - h);
    const result = [0];
    for (const section of main.children) {
      if (section.tagName !== 'SECTION' || section.hidden || !section.getClientRects().length) continue;
      const rect = section.getBoundingClientRect();
      if (rect.height <= 1) continue;
      const start = clamp(topY(section) - h, 0, lim);
      const end = clamp(topY(section) + rect.height - innerHeight, start, lim);
      result.push(start);
      // Fit content that genuinely exceeds the available viewport without skipping it.
      if (end - start > epsilon) {
        const segments = Math.ceil((end - start) / Math.max(1, usable * .85));
        for (let i = 1; i <= segments; i++) result.push(start + (end - start) * i / segments);
      }
    }
    result.push(lim); // Footer remains reachable even though it is not a chapter.
    return result.map(Math.round).sort((a,b) => a-b).reduce((points, value) => {
      if (!points.length || value - points[points.length-1] > epsilon) points.push(value);
      return points;
    }, []);
  }
  function nativeArea(target, dir) {
    let el = target instanceof Element ? target : target?.parentElement;
    while (el && el !== document.body && el !== root) {
      if (el.matches('input,textarea,select,[contenteditable],[data-scroll-native],dialog,[role="dialog"],.modal,.site-nav.open')) return true;
      const style = getComputedStyle(el);
      if (/(auto|scroll)/.test(style.overflowY) && el.scrollHeight > el.clientHeight + 4) {
        if (dir > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 3 : el.scrollTop > 3) return true;
      }
      el = el.parentElement;
    }
    return false;
  }
  function cancel() {
    cancelAnimationFrame(frame); frame = 0; active = false;
    clearTimeout(release); release = 0; locked = false; lastInput = -Infinity;
  }
  function scheduleRelease() {
    clearTimeout(release);
    release = setTimeout(() => {
      if (!active && performance.now() - lastInput >= idle - 5) locked = false;
      else if (!active) scheduleRelease();
    }, idle);
  }
  function animate(to) {
    const from = window.scrollY, dist = to - from;
    const started = performance.now(), duration = clamp(570 + Math.abs(dist) * .16, 600, 900);
    active = true;
    function tick(now) {
      const progress = clamp((now - started) / duration, 0, 1);
      instant(from + dist * (1 - Math.pow(1 - progress, 4)));
      if (progress < 1) frame = requestAnimationFrame(tick);
      else {
        instant(to); active = false; frame = 0;
        if (performance.now() - lastInput >= idle) locked = false;
        else scheduleRelease();
      }
    }
    frame = requestAnimationFrame(tick);
  }
  window.addEventListener('wheel', event => {
    if (!enabled() || event.ctrlKey || event.metaKey || event.shiftKey || event.defaultPrevented || !event.cancelable) return;
    if (!event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY) * 1.25) return;
    if (document.querySelector('dialog[open],.site-nav.open,[role="dialog"][aria-modal="true"]') || /hidden|clip/.test(document.body.style.overflow)) return;
    const dir = Math.sign(event.deltaY);
    if (nativeArea(event.target, dir)) return;
    lastInput = performance.now();
    if (locked || active) { event.preventDefault(); scheduleRelease(); return; }
    const current = window.scrollY, points = stops();
    const next = dir > 0 ? points.find(p => p > current + epsilon) : [...points].reverse().find(p => p < current - epsilon);
    if (next === undefined) return;
    event.preventDefault(); locked = true; scheduleRelease(); animate(next);
  }, {capture: true, passive: false});
  // Keyboard, links, scrollbars and device changes can always interrupt an animation.
  document.addEventListener('pointerdown', cancel, {capture: true, passive: true});
  document.addEventListener('click', e => { if (e.target.closest?.('a[href*="#"]')) cancel(); }, true);
  window.addEventListener('keydown', e => {
    if (['Escape','Home','End','PageUp','PageDown','ArrowUp','ArrowDown',' ','Tab'].includes(e.key)) cancel();
  });
  window.addEventListener('resize', cancel, {passive: true});
  window.addEventListener('pagehide', cancel);
  window.addEventListener('popstate', cancel);
  window.addEventListener('hashchange', cancel);
  for (const query of [desktop, reduced]) {
    if (query.addEventListener) query.addEventListener('change', cancel);
    else if (query.addListener) query.addListener(cancel);
  }
})();
