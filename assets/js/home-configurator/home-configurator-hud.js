/* IDEARE: transient tool hints, persistent camera shortcuts and fast HUD tooltips. */
(() => {
  'use strict';
  const hc = document.getElementById('hc');
  const stage = hc?.querySelector('.hc-stage');
  const hint = document.getElementById('hint');
  const consoleBar = hc?.querySelector('.hc-hud-center');
  if (!stage || !hint || !consoleBar || hc.classList.contains('hc-partner')) return;

  const camera = document.createElement('div');
  camera.id = 'hc-camera-guide';
  camera.setAttribute('aria-label', 'Camera controls');
  camera.innerHTML = '<strong>Camera controls</strong>' +
    '<span class="hc-camera-mouse"><b>Left drag</b> Pan · <b>Right drag</b> Orbit</span>' +
    '<span class="hc-camera-mouse"><b>Scroll</b> Zoom · <b>WASD</b> Move</span>' +
    '<span class="hc-camera-touch"><b>Two fingers</b> Pan · <b>Pinch</b> Zoom</span>' +
    '<span class="hc-camera-mouse"><b>Esc</b> Cancel · <b>Del</b> Delete selected</span>';
  stage.append(camera);
  hint.removeAttribute('title');
  let hintTimer = 0, fadeTimer = 0, lastMessage = null, lastStage = null;
  const clearHintTimers = () => { clearTimeout(hintTimer); clearTimeout(fadeTimer); };
  function hideHint() {
    clearHintTimers();
    hint.classList.add('hc-hint-fading');
    fadeTimer = setTimeout(() => { hint.hidden = true; }, 230);
  }
  function updateHint(force = false) {
    const message = hint.textContent.trim(), mode = hc.dataset.stage;
    // The controller often rewrites identical text on camera movement and renders.
    // Do not restart the countdown unless the instruction or stage really changes.
    if (!force && message === lastMessage && mode === lastStage) return;
    lastMessage = message; lastStage = mode;
    clearHintTimers();
    if (!message || mode !== 'build') { hint.hidden = true; hint.classList.remove('hc-hint-fading'); return; }
    hint.hidden = false;
    hint.classList.remove('hc-hint-fading');
    // Allow roughly 3 words/second with a short orientation allowance.
    const duration = Math.max(6000, Math.min(10000, 1800 + message.split(/\s+/).length * 330));
    hintTimer = setTimeout(hideHint, duration);
  }
  const observer = new MutationObserver(() => updateHint());
  observer.observe(hint, {childList:true, characterData:true, subtree:true});
  observer.observe(hc, {attributes:true, attributeFilter:['data-stage']});
  // Explicitly picking a tool again is allowed to repeat its instruction.
  hc.addEventListener('click', e => {
    if (e.target.closest('.hc-hud-center .hc-hud-btn, .hc-catalog-card, .hc-item-swatch')) {
      queueMicrotask(() => updateHint(true));
    }
  });
  updateHint();

  const tooltip = document.createElement('div');
  tooltip.id = 'hc-hud-tooltip';
  tooltip.hidden = true;
  tooltip.setAttribute('aria-hidden', 'true'); // buttons already have accessible names
  stage.append(tooltip);
  let pending = 0, target = null;
  function dismiss() {
    clearTimeout(pending); pending = 0; target = null; tooltip.hidden = true;
  }
  function position() {
    if (!target || tooltip.hidden) return;
    const s = stage.getBoundingClientRect(), b = target.getBoundingClientRect();
    const x = b.left - s.left + b.width / 2;
    tooltip.style.left = Math.max(6, Math.min(s.width - tooltip.offsetWidth - 6, x - tooltip.offsetWidth / 2)) + 'px';
    const below = b.bottom - s.top + 7;
    tooltip.style.top = Math.max(4, below + tooltip.offsetHeight <= s.height - 4 ? below : b.top - s.top - tooltip.offsetHeight - 7) + 'px';
  }
  function show(button, delay) {
    dismiss(); target = button;
    pending = setTimeout(() => {
      if (target !== button || !button.getClientRects().length) return;
      tooltip.textContent = button.dataset.hcTooltip;
      tooltip.hidden = false; position();
    }, delay);
  }
  for (const button of consoleBar.querySelectorAll('.hc-hud-btn')) {
    const label = button.getAttribute('title') || button.getAttribute('aria-label');
    if (!label) continue;
    button.dataset.hcTooltip = label;
    button.removeAttribute('title'); // avoid a second, slower native tooltip
    button.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') show(button, 250); });
    button.addEventListener('pointerleave', () => { if (target === button) dismiss(); });
    button.addEventListener('focus', () => { if (button.matches(':focus-visible')) show(button, 0); });
    button.addEventListener('blur', () => { if (target === button) dismiss(); });
    button.addEventListener('click', dismiss);
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') dismiss(); });
  window.addEventListener('blur', dismiss);
  window.addEventListener('resize', position);
  window.addEventListener('scroll', dismiss, true);
})();

/* IDEARE JUNCTION HUD 20261202 */
