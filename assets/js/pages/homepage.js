/* IDEARE homepage: scroll-responsive hero fade, refined parallax and section reveals. */
(() => {
    'use strict';
    const script = document.currentScript;
    const assetBase = script?.src ? new URL('../../', script.src) : new URL('assets/', document.baseURI);
    const motionStylesheet = new URL('css/homepage/home-motion.css', assetBase).href;
    if (!document.querySelector('link[data-ideare-home-motion]')) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = motionStylesheet;
        link.dataset.ideareHomeMotion = 'true';
        document.head.appendChild(link);
    }
    const hero = document.querySelector('.home-hero');
    const studio = document.querySelector('.home-studio');
    const root = document.documentElement;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const phoneLayout = window.matchMedia('(max-width: 767px)');
    const tabletLayout = window.matchMedia('(min-width: 768px) and (max-width: 1199px)');
    const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
    let frame = 0;
    let revealObserver = null;
    const observed = new WeakSet();
    const updateScrollEffects = () => {
        frame = 0;
        if (hero) {
            const scrolled = Math.max(0, -hero.getBoundingClientRect().top);
            const range = Math.max(1, hero.offsetHeight * .72);
            const progress = prefersReducedMotion.matches ? 0 : Math.min(1, scrolled / range);
            const maxHeroShift = phoneLayout.matches ? 14 : tabletLayout.matches ? 26 : 48;
            const heroShift = prefersReducedMotion.matches ? 0 : Math.min(maxHeroShift, scrolled * (phoneLayout.matches ? .035 : .075));
            hero.style.setProperty('--hero-scroll-progress', progress.toFixed(3));
            hero.style.setProperty('--hero-image-shift', `${heroShift.toFixed(1)}px`);
        }
        if (studio) {
            const rect = studio.getBoundingClientRect();
            const centerOffset = rect.top + rect.height * .5 - window.innerHeight * .5;
            const maxStudioShift = phoneLayout.matches ? 8 : tabletLayout.matches ? 14 : 24;
            const studioShift = prefersReducedMotion.matches ? 0 : clamp(centerOffset * -.025, -maxStudioShift, maxStudioShift);
            studio.style.setProperty('--studio-parallax-y', `${studioShift.toFixed(1)}px`);
        }
    };
    const requestScrollUpdate = () => { if (!frame) frame = window.requestAnimationFrame(updateScrollEffects); };
    if (hero || studio) {
        window.addEventListener('scroll', requestScrollUpdate, { passive: true });
        window.addEventListener('resize', requestScrollUpdate);
        updateScrollEffects();
    }
    const markVisible = element => {
        if (element.classList.contains('home-reveal')) element.classList.add('is-visible');
        else element.classList.add('is-motion-visible');
    };
    if (!prefersReducedMotion.matches && 'IntersectionObserver' in window) {
        revealObserver = new IntersectionObserver(entries => {
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                markVisible(entry.target);
                revealObserver.unobserve(entry.target);
            }
        }, { threshold: .12, rootMargin: '0px 0px -38px 0px' });
        root.classList.add('home-motion-ready');
    }
    const observeReveal = element => {
        if (!element || observed.has(element)) return;
        observed.add(element);
        if (revealObserver && !prefersReducedMotion.matches) revealObserver.observe(element);
        else markVisible(element);
    };
    const observePageSections = () => {
        document.querySelectorAll('.home-reveal, .home-studio, .service-story-opening, .service-story-outro').forEach(observeReveal);
    };
    const attachPortfolioMotion = () => {
        const portfolio = document.getElementById('portfolio');
        if (!portfolio) return;
        portfolio.classList.add('portfolio-motion-ready');
        portfolio.querySelectorAll('.portfolio-intro, .portfolio-intro-side, .portfolio-project, [data-portfolio-card]').forEach(observeReveal);
    };
    observePageSections();
    attachPortfolioMotion();
    document.addEventListener('portfolio:ready', attachPortfolioMotion);
    const revealEverything = () => {
        document.querySelectorAll('.home-reveal').forEach(element => element.classList.add('is-visible'));
        document.querySelectorAll('.home-studio, .service-story-opening, .service-story-outro').forEach(element => element.classList.add('is-motion-visible'));
        document.querySelectorAll('#portfolio .portfolio-intro, #portfolio .portfolio-intro-side, #portfolio .portfolio-project, #portfolio [data-portfolio-card]').forEach(element => element.classList.add('is-motion-visible'));
    };
    const onMotionPreferenceChange = () => {
        if (prefersReducedMotion.matches) {
            root.classList.remove('home-motion-ready');
            revealObserver?.disconnect();
            revealEverything();
        }
        requestScrollUpdate();
    };
    if (typeof prefersReducedMotion.addEventListener === 'function') prefersReducedMotion.addEventListener('change', onMotionPreferenceChange);
    else if (typeof prefersReducedMotion.addListener === 'function') prefersReducedMotion.addListener(onMotionPreferenceChange);
})();

/* Service card images and entrance; the canonical markup now lives in index.php. */
(() => {
  'use strict';
  const render = () => {
    const section = document.querySelector('#services-overview[data-services-cards]');
    if (!section) return;
    section.querySelectorAll('.service-card-media img').forEach(img => {
      const handleError = () => {
        img.hidden = true;
        img.classList.add('image-unavailable');
        const media = img.closest('.service-card-media');
        if (media && !media.querySelector('img:not(.image-unavailable)')) media.classList.add('service-card-media-missing');
      };
      img.addEventListener('error', handleError, {once:true});
      if (img.complete && img.naturalWidth === 0) handleError();
    });
    /* IDEARE / Services card entrance. No pinned sections and no scroll interception. */
(() => {
  'use strict';
  const section = document.querySelector('.service-story[data-services-cards]');
  if (!section) return;
  const cards = [...section.querySelectorAll('.service-card')];
  if (!cards.length) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-in-view');
      observer.unobserve(entry.target);
    }
  }, {threshold:.08,rootMargin:'0px 0px -28px 0px'});
  cards.forEach((card, index) => {
    card.style.setProperty('--reveal-delay', `${(index % 4) * 75}ms`);
    observer.observe(card);
  });
  section.classList.add('cards-motion-ready');
  /* Make cards visible if the user enables reduced motion while browsing. */
  const revealAll = () => {
    if (!reduced.matches) return;
    section.classList.remove('cards-motion-ready');
    cards.forEach(card => card.classList.add('is-in-view'));
    observer.disconnect();
  };
  reduced.addEventListener?.('change', revealAll);
  window.addEventListener('pagehide', () => observer.disconnect(), {once:true});
})();

  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render, {once:true});
  else render();
})();


/** IDEARE homepage: single owner for all editorial headings and section visibility. */
(() => {
  'use strict';
  if (document.documentElement.dataset.idearePage !== 'home') return;
  const main = document.querySelector('main');
  if (!main) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const groups = [
    {
      selector: '#home-hero-title > span, #home-about-title > span, #pj-title > em, #ci-home-title > em, #service-title-04 > em',
      classes: ['ideare-artistic-phrase', 'ideare-typewriter'],
      pending: 'is-type-pending', typing: 'is-typing', complete: 'is-type-complete', animation: 'ideare-type-reveal'
    },
    {
      selector: '#services-overview .service-story-header h2 > em, #inspiration .ci-home-landing .ci-heading h2 > em',
      classes: ['ideare-editorial-reveal'],
      pending: 'is-editorial-pending', typing: 'is-editorial-typing', animation: 'ideare-editorial-reveal'
    }
  ];
  const unwanted = '#materials-overview, .home-materials, #services-overview .service-story-footer, #services-overview .service-story-outro';
  const initialized = new WeakSet();
  const pending = new Map();
  const active = new Map();
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const state = pending.get(entry.target);
      observer.unobserve(entry.target);
      pending.delete(entry.target);
      if (state?.element.isConnected) activate(state.element, state.group);
    }
  }, {threshold: .2, rootMargin: '0px 0px -6% 0px'}) : null;

  function finish(element, state) {
    element.classList.remove(state.pending, state.typing);
    if (state.complete) element.classList.add(state.complete);
    const dispose = active.get(element);
    if (dispose) dispose();
    active.delete(element);
  }
  function activate(element, state) {
    element.classList.remove(state.pending);
    if (reduced.matches || !observer) { finish(element, state); return; }
    const complete = event => {
      if (event.target === element && event.animationName === state.animation) finish(element, state);
    };
    element.addEventListener('animationend', complete);
    element.addEventListener('animationcancel', complete);
    active.set(element, () => {
      element.removeEventListener('animationend', complete);
      element.removeEventListener('animationcancel', complete);
    });
    element.classList.add(state.typing);
  }
  function reconcile() {
    main.querySelectorAll(unwanted).forEach(node => node.remove());
    for (const [heading, state] of pending) {
      if (!state.element.isConnected) { observer?.unobserve(heading); pending.delete(heading); }
    }
    for (const [element, dispose] of active) {
      if (!element.isConnected) { dispose(); active.delete(element); }
    }
    for (const state of groups) {
      main.querySelectorAll(state.selector).forEach(element => {
        if (initialized.has(element)) return;
        initialized.add(element);
        element.classList.add(...state.classes);
        const chars = Math.max(1, Array.from(element.textContent.trim()).length);
        element.style.setProperty('--ideare-typing-chars', String(chars));
        element.style.setProperty('--ideare-typing-duration', `${Math.min(2.35, Math.max(1.05, chars * .083)).toFixed(2)}s`);
        if (!observer || reduced.matches) { finish(element, state); return; }
        // Observe the visible heading, not the clipped phrase inside it.
        const heading = element.parentElement || element;
        element.classList.add(state.pending);
        pending.set(heading, {element, group: state});
        observer.observe(heading);
      });
    }
  }
  const aboutCopy = document.querySelector('#about .studio-description');
  if (aboutCopy) aboutCopy.textContent = aboutCopy.textContent.replace('under one roof \u2014 from', 'under one roof, from');
  const changes = new MutationObserver(reconcile);
  changes.observe(main, {childList: true, subtree: true});
  reconcile();
  const onMotionChange = () => {
    if (!reduced.matches) return;
    for (const [heading, state] of pending) { observer?.unobserve(heading); finish(state.element, state.group); }
    pending.clear();
    for (const [element] of active) {
      const state = groups.find(group => element.classList.contains(group.typing));
      if (state) finish(element, state);
    }
  };
  if (reduced.addEventListener) reduced.addEventListener('change', onMotionChange);
  else reduced.addListener?.(onMotionChange);
})();
