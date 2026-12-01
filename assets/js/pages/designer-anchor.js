/* Align the shared design-tools chapter to the visible edge of the sticky header.
   A short correction window handles late-loading portfolio/layout content. */
(() => {
  'use strict';
  const section = document.getElementById('cabinet-designer');
  const header = document.querySelector('.site-header');
  if (!section || !header) return;
  const hash = '#cabinet-designer';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let tracking = false, correction = 0, expiry = 0, notBefore = 0, observer;
  function align(behavior) {
    const top = Math.max(0, window.scrollY + section.getBoundingClientRect().top - header.getBoundingClientRect().height);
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
    const link = event.target.closest?.('a[href$="#cabinet-designer"]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    if (location.hash !== hash) history.pushState(null, '', hash);
    begin(true);
  });
  window.addEventListener('hashchange', () => {
    if (location.hash === hash) begin(true); else stop();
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
  if (location.hash === hash) begin(false);
})();
