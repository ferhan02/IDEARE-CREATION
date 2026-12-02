/* Align the shared design-tools chapter to the visible edge of the sticky header.
   A short correction window handles late-loading portfolio/layout content. */
(() => {
  'use strict';
  const sections = new Set(['#cabinet-designer', '#contact', '#portfolio']);
  let section = null;
  const header = document.querySelector('.site-header');
  if (!header) return;
  let hash = null;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let tracking = false, correction = 0, expiry = 0, notBefore = 0, observer;
  function align(behavior) {
    const top = Math.max(0, window.scrollY + section.getBoundingClientRect().top - header.getBoundingClientRect().bottom);
    if (Math.abs(window.scrollY - top) > 0.5) window.scrollTo({ top, behavior });
  }
  function stop() {
    tracking = false;
    clearTimeout(correction);
    clearTimeout(expiry);
    observer?.disconnect();
  }
  function schedule() {
    if (!tracking) return;
    clearTimeout(correction);
    correction = setTimeout(() => {
      if (tracking && location.hash === hash) align('instant');
    }, Math.max(75, notBefore - performance.now()));
  }
  function begin(smooth) {
    stop();
    hash = location.hash;
    section = sections.has(hash) ? document.getElementById(hash.slice(1)) : null;
    if (!section) return;
    tracking = true;
    const animate = smooth && !reduce.matches;
    notBefore = performance.now() + (animate ? 850 : 0);
    align(animate ? 'smooth' : 'instant');
    schedule();
    if ('ResizeObserver' in window) {
      observer = new ResizeObserver(schedule);
      observer.observe(header);
      observer.observe(section);
      // Changes in any earlier chapter can move the design tools anchor.
      for (let node = section.previousElementSibling; node; node = node.previousElementSibling) observer.observe(node);
    }
    expiry = setTimeout(stop, 8000);
  }
  header.addEventListener('click', event => {
    const link = event.target.closest?.('a[href*="#"]');
    if (!link || !sections.has(link.hash) || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    begin(true);
  });
  window.addEventListener('hashchange', () => {
    if (sections.has(location.hash)) begin(true); else stop();
  });
  // Once the visitor deliberately navigates, never pull them back to this section.
  for (const type of ['wheel', 'touchstart', 'pointerdown']) window.addEventListener(type, stop, { capture: true, passive: true });
  window.addEventListener('keydown', event => {
    if (['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' ','Tab','Escape'].includes(event.key)) stop();
  }, true);
  window.addEventListener('load', schedule, { once: true });
  document.addEventListener('portfolio:ready', schedule);
  document.fonts?.ready.then(schedule);
  window.addEventListener('pagehide', stop);
  if (sections.has(location.hash)) begin(false);
})();
