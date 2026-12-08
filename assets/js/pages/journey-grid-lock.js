/* Only the aperture moves. The viewport layer never receives a translation,
   scroll offset, animated background position or section-relative sizing. */
(() => {
  'use strict';
  const root = document.documentElement;
  if (root.dataset.idearePage !== 'home' || !window.CSS?.supports('clip-path','inset(0)')) return;
  const body = document.body;
  const section = document.querySelector('main > #project-journey.pj-section');
  if (!body || !section || document.getElementById('ideare-pj-viewport-grid')) return;
  const layer = document.createElement('div');
  layer.id = 'ideare-pj-viewport-grid';
  layer.setAttribute('aria-hidden','true');
  body.prepend(layer);
  let frame = 0, last = '';
  const clamp = (v, min, max) => Math.min(max, Math.max(min,v));
  function update() {
    frame = 0;
    if (!section.isConnected || !layer.isConnected) {
      body.removeAttribute('data-pj-grid-lock');
      layer.remove();
      return;
    }
    const r = section.getBoundingClientRect();
    const v = layer.getBoundingClientRect();
    const top = clamp(r.top-v.top,0,v.height);
    const bottom = clamp(v.bottom-r.bottom,0,v.height);
    const left = clamp(r.left-v.left,0,v.width);
    const right = clamp(v.right-r.right,0,v.width);
    const mask = r.width <= 0 || r.height <= 0 || top+bottom >= v.height || left+right >= v.width
      ? 'inset(100% 0 0 0)'
      : `inset(${top.toFixed(2)}px ${right.toFixed(2)}px ${bottom.toFixed(2)}px ${left.toFixed(2)}px)`;
    if (mask !== last) {
      layer.style.clipPath = mask;
      last = mask;
    }
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(update); }
  // Scroll events already reflect the actual document position, including the
  // existing wheel controller. Update the mask immediately, not on a timer.
  function onScroll() { if (frame) cancelAnimationFrame(frame); update(); }
  body.setAttribute('data-pj-grid-lock','');
  update();
  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('resize',schedule,{passive:true});
  window.addEventListener('pageshow',schedule);
  window.addEventListener('load',schedule,{once:true});
  window.visualViewport?.addEventListener('resize',schedule,{passive:true});
  window.visualViewport?.addEventListener('scroll',schedule,{passive:true});
  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(schedule);
    ro.observe(section);
    if (section.parentElement) ro.observe(section.parentElement);
    if (section.previousElementSibling) ro.observe(section.previousElementSibling);
  }
  document.fonts?.ready.then(schedule);
})();
