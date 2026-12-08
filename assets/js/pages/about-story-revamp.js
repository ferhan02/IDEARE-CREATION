/* IDEARE — replayable heritage chapter; no scroll interception. */
(() => {
  'use strict';
  const section = document.querySelector('#our-story.ae-story-revamp');
  const counter = section?.querySelector('[data-story-counter]');
  if (!section || !counter || section.dataset.storyReady) return;
  const years = Number(counter.dataset.years);
  if (!Number.isSafeInteger(years) || years < 0) return;
  section.dataset.storyReady = 'true';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const items = [...section.querySelectorAll('[data-story-reveal]')];
  const experience = counter.closest('.ae-story-experience');
  const header = document.querySelector('.site-header');
  let frame = 0, counterFrame = 0, current = years, goal = years;
  let previous = null, active = false, printing = false;
  const clamp = n => Math.max(0, Math.min(1, n));
  const ease = p => 1 - Math.pow(1 - p, 3);
  function draw(n) {
    const value = Math.round(n);
    if (counter.textContent !== String(value)) counter.textContent = String(value);
  }
  function countTo(next) {
    if (next === goal) return;
    goal = next;
    cancelAnimationFrame(counterFrame);
    const from = current, start = performance.now();
    const duration = next === years ? 1050 : 420;
    const step = now => {
      const p = clamp((now - start) / duration);
      current = from + (next - from) * ease(p);
      draw(current);
      counterFrame = p < 1 ? requestAnimationFrame(step) : 0;
    };
    counterFrame = requestAnimationFrame(step);
  }
  function staticMode() {
    cancelAnimationFrame(frame); cancelAnimationFrame(counterFrame);
    frame = counterFrame = 0; active = false; previous = null;
    delete section.dataset.storyMotion; delete section.dataset.storyInView;
    items.forEach(el => {
      el.style.removeProperty('--story-reveal-opacity');
      el.style.removeProperty('--story-reveal-y');
    });
    current = goal = years; draw(years);
  }
  function update() {
    frame = 0;
    if (reduce.matches || printing || document.hidden) return;
    const top = Math.max(0, header?.getBoundingClientRect().bottom || 0);
    const bottom = window.innerHeight;
    const usable = Math.max(1, bottom - top);
    const bounds = section.getBoundingClientRect();
    const visible = bounds.bottom > top && bounds.top < bottom;
    const direction = previous === null || window.scrollY >= previous ? 1 : -1;
    previous = window.scrollY;
    section.toggleAttribute('data-story-in-view', visible);
    if (!visible && !active) return;
    // Track real geometry, so scrolling out reverses the reveal in either
    // direction. A tall mobile chapter reveals each element independently.
    const base = new Map();
    for (const el of items) base.set(el, el.getBoundingClientRect());
    for (const el of items) {
      const rect = base.get(el);
      // Remove the small CSS translation from the measurement to avoid feedback.
      const matrix = getComputedStyle(el).transform;
      const dy = matrix === 'none' ? 0 : (typeof DOMMatrixReadOnly === 'function' ? new DOMMatrixReadOnly(matrix).m42 : 0);
      const y1 = rect.top - dy, y2 = rect.bottom - dy;
      const overlap = Math.max(0, Math.min(y2, bottom) - Math.max(y1, top));
      const p = clamp(overlap / Math.max(1, Math.min(rect.height, usable) * .65));
      el.style.setProperty('--story-reveal-opacity', String(.16 + .84 * p));
      el.style.setProperty('--story-reveal-y', `${(1-p)*direction*17}px`);
    }
    const stat = experience.getBoundingClientRect();
    const statOverlap = Math.max(0, Math.min(stat.bottom, bottom) - Math.max(stat.top, top));
    const statRatio = statOverlap / Math.max(1, Math.min(stat.height, usable));
    // Start only once the number is substantially in view; retain the final
    // value until it almost exits, avoiding flicker near the threshold.
    if (statRatio >= .45) countTo(years);
    else if (statRatio < .12) countTo(0);
    active = visible;
  }
  function schedule() { if (!frame && !reduce.matches && !printing && !document.hidden) frame = requestAnimationFrame(update); }
  function configure() {
    staticMode();
    if (reduce.matches || printing || document.hidden) return;
    section.dataset.storyMotion = '';
    const rect = experience.getBoundingClientRect();
    const top = Math.max(0, header?.getBoundingClientRect().bottom || 0);
    // Avoid flashing a zero when restoring a page directly to the story.
    if (rect.bottom <= top || rect.top >= innerHeight) { current = goal = 0; draw(0); }
    active = true;
    update();
  }
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule, {passive:true});
  window.addEventListener('pagehide', staticMode);
  window.addEventListener('pageshow', e => { if (e.persisted) configure(); });
  window.addEventListener('beforeprint', () => { printing = true; staticMode(); });
  window.addEventListener('afterprint', () => { printing = false; configure(); });
  document.addEventListener('visibilitychange', configure);
  if (reduce.addEventListener) reduce.addEventListener('change', configure);
  else reduce.addListener(configure);
  configure();
})();
