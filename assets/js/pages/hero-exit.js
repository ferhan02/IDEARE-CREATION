/* IDEARE / Scroll-linked hero exit. No wheel interception or layout writes. */
(() => {
  'use strict';
  if (document.documentElement.dataset.idearePage !== 'home') return;
  const hero = document.querySelector('main > #home.home-hero');
  const services = document.querySelector('main > #services-overview[data-services-cards]');
  const inner = hero?.querySelector(':scope > .home-hero-inner');
  if (!hero || !services || !inner || hero.querySelector('.ideare-hero-scene')) return;
  const header = document.querySelector('.site-header');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const phone = matchMedia('(max-width: 767px)');
  const scene = document.createElement('div');
  scene.className = 'ideare-hero-scene';
  scene.setAttribute('aria-hidden', 'true');
  hero.prepend(scene);

  let frame = 0;
  let last = '';
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  function clear() {
    hero.removeAttribute('data-ideare-exit-active');
    for (const name of ['--ideare-scene-y','--ideare-copy-y','--ideare-copy-alpha']) hero.style.removeProperty(name);
    last = '';
  }
  function update() {
    frame = 0;
    if (reduce.matches) { clear(); return; }
    // Read only the untransformed chapter boxes, never the moving layer.
    const rect = hero.getBoundingClientRect();
    const next = services.getBoundingClientRect();
    const headerBottom = clamp(header?.getBoundingClientRect().bottom || 0, 0, innerHeight);
    const height = Math.max(1, rect.height);
    const distance = clamp(headerBottom - rect.top, 0, height);
    if (distance <= 0 || next.top <= headerBottom || rect.bottom <= headerBottom) {
      clear(); return;
    }
    const progress = distance / height;
    // Positive visual offset slows the picture relative to normal document scroll.
    // The hero text moves in the opposite direction and fades during the exit.
    const sceneY = distance * (phone.matches ? .22 : .38);
    const copyY = -distance * (phone.matches ? .15 : .28);
    const alpha = 1 - smooth((progress - .07) / .56);
    const values = [sceneY.toFixed(2) + 'px', copyY.toFixed(2) + 'px', alpha.toFixed(3)];
    const key = values.join('|');
    if (key === last) return;
    last = key;
    hero.style.setProperty('--ideare-scene-y', values[0]);
    hero.style.setProperty('--ideare-copy-y', values[1]);
    hero.style.setProperty('--ideare-copy-alpha', values[2]);
    hero.setAttribute('data-ideare-exit-active', '');
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(update); }
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule, {passive:true});
  window.addEventListener('pageshow', schedule);
  window.addEventListener('pagehide', () => { cancelAnimationFrame(frame); frame = 0; clear(); });
  for (const mq of [reduce, phone]) {
    if (mq.addEventListener) mq.addEventListener('change', schedule);
    else if (mq.addListener) mq.addListener(schedule);
  }
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(schedule);
    observer.observe(hero);
    if (header) observer.observe(header);
  }
  update();
})();
