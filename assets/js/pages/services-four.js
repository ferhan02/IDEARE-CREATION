/* Four-chapter Services page. No dependency on the removed process showcase. */
(() => {
  'use strict';
  const page = document.querySelector('.sp-four');
  if (!page) return;
  const root = document.documentElement;
  const header = document.querySelector('.site-header');
  const measure = () => {
    const h = header ? Math.ceil(header.getBoundingClientRect().height) : 0;
    root.style.setProperty('--sp-header-height', `${h}px`);
  };
  measure();
  if (header && 'ResizeObserver' in window) new ResizeObserver(measure).observe(header);
  window.addEventListener('resize', measure, {passive:true});
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if ('IntersectionObserver' in window && !reduced.matches) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) entry.target.classList.toggle('sp-visible', entry.isIntersecting);
    }, {threshold:0.04});
    page.querySelectorAll('[data-sp-reveal]').forEach(el => {
      el.classList.toggle('sp-visible', el.getBoundingClientRect().top < innerHeight && el.getBoundingClientRect().bottom > 0);
      el.classList.add('sp-armed');
      observer.observe(el);
    });
  }
  let choices;
  try { choices = JSON.parse(document.getElementById('sx-services-data').textContent).choices; } catch (_) { choices = {}; }
  const buttons = [...page.querySelectorAll('[data-sx-choice]')];
  const title = page.querySelector('[data-sx-result-title]');
  const copy = page.querySelector('[data-sx-result-copy]');
  const primary = page.querySelector('[data-sx-result-primary]');
  const secondary = page.querySelector('[data-sx-result-secondary]');
  function selectChoice(key) {
    if (!Object.prototype.hasOwnProperty.call(choices || {}, key) || !title || !copy || !primary || !secondary) return;
    const choice = choices[key];
    for (const button of buttons) {
      const selected = button.dataset.sxChoice === key;
      button.classList.toggle('is-selected', selected);
      button.setAttribute('aria-pressed', String(selected));
    }
    title.textContent = choice.title;
    copy.textContent = choice.copy;
    for (const [anchor, data] of [[primary, choice.primary], [secondary, choice.secondary]]) {
      anchor.setAttribute('href', data[1]);
      const arrow = document.createElement('span');
      arrow.setAttribute('aria-hidden','true');
      arrow.textContent = '↗';
      anchor.replaceChildren(document.createTextNode(data[0] + ' '), arrow);
    }
  }
  buttons.forEach(btn => btn.addEventListener('click', () => selectChoice(btn.dataset.sxChoice)));
  // Old bookmarks and external links to removed chapters still land on useful content.
  const legacy = {'#services-presentation':'#services-overview', '#services-journey':'#services-guidance', '#services-studio':'#services-guidance'};
  function redirectLegacyAnchor() {
    const target = legacy[location.hash];
    if (!target) return;
    const url = new URL(location.href);
    url.hash = target;
    try { history.replaceState(history.state, '', url); } catch (_) {}
    document.querySelector(target)?.scrollIntoView({block:'start',behavior:'instant'});
  }
  window.addEventListener('hashchange', redirectLegacyAnchor);
  redirectLegacyAnchor();
})();
