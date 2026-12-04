/* IDEARE About: diagonal editorial reveals; no wheel interception. */
(() => {
  'use strict';
  const script = document.currentScript;
  const page = document.querySelector('main.ae-page');
  if (!page || page.dataset.aeReady) return;
  page.dataset.aeReady = 'true';
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const header = document.querySelector('.site-header');
  const chapters = [...page.querySelectorAll(':scope > .ae-chapter')];
  const nav = [...page.querySelectorAll('[data-ae-nav]')];
  let frame = 0, io = null, lastCurrent = '';
  const mark = section => section.setAttribute('data-ae-seen','');
  for (const section of chapters) section.querySelectorAll('[data-ae-reveal]').forEach((el,i) => el.style.setProperty('--ae-delay',`${Math.min(i,4)*65}ms`));
  function update() {
    frame = 0;
    const h = header?.getBoundingClientRect().bottom || 0;
    const centre = h + (innerHeight-h)*.48;
    let nearest = null, best = Infinity;
    for (const section of chapters) {
      const rect = section.getBoundingClientRect();
      const distance = centre < rect.top ? rect.top-centre : centre > rect.bottom ? centre-rect.bottom : 0;
      if (distance < best) { best=distance;nearest=section; }
      if (!reduce.matches && section.querySelector('.ae-diagonal') && rect.bottom > h && rect.top < innerHeight) {
        const shift = Math.max(-36, Math.min(36, (centre-(rect.top+rect.height/2))*.075));
        section.style.setProperty('--ae-pan',`${shift.toFixed(1)}px`);
      }
    }
    if (nearest && nearest.id !== lastCurrent) {
      lastCurrent = nearest.id;
      for (const link of nav) {
        if (link.hash === '#'+lastCurrent) link.setAttribute('aria-current','location');
        else link.removeAttribute('aria-current');
      }
    }
  }
  function schedule() { if (!frame) frame=requestAnimationFrame(update); }
  function motion() {
    io?.disconnect();
    page.classList.toggle('ae-motion',!reduce.matches);
    if (!reduce.matches && 'IntersectionObserver' in window) {
      io=new IntersectionObserver(entries => {
        for (const entry of entries) if (entry.isIntersecting) {mark(entry.target);io.unobserve(entry.target);}
      },{threshold:.12});
      for (const section of chapters) if (!section.hasAttribute('data-ae-seen')) io.observe(section);
    } else for (const section of chapters) mark(section);
    if (reduce.matches) for (const section of chapters) section.style.removeProperty('--ae-pan');
    schedule();
  }
  // Open one value at a time; native details remains operable without JS.
  const values=[...page.querySelectorAll('.ae-value-list details')];
  for (const item of values) item.addEventListener('toggle',()=>{
    if (item.open) for (const other of values) if (other!==item) other.open=false;
  });
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule,{passive:true});
  window.addEventListener('pageshow',motion);
  if (reduce.addEventListener) reduce.addEventListener('change',motion); else reduce.addListener(motion);
  motion();
  // Reuse the exact gallery controller from the separate portfolio page.
  // It accepts either an already-built gallery or the portfolio:ready event.
  if (script?.src) {
    import(new URL('../responsive/portfolio-init.js?v=about-merge1',script.src).href)
      .then(module => module.mountPortfolioWhenReady())
      .catch(error => console.warn('IDEARE gallery layout fallback',error));
  }
})();
