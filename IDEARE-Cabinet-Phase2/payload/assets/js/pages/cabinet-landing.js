(() => {
  'use strict';
  if (document.documentElement.dataset.idearePage !== 'cabinet-landing') return;
  const status = document.getElementById('cd-draft-status');
  if (!status) return;
  function refresh() {
    try {
      const raw = localStorage.getItem('ideare3d_draft_v1');
      const scene = raw ? JSON.parse(raw)?.scene : null;
      if (scene && typeof scene.room === 'object' && scene.room) {
        const names = ['Room shape','Define space','Make it yours','Finalize'];
        const stage = Number.isInteger(scene.studioStep) && scene.studioStep >= 1 && scene.studioStep <= 4 ? names[scene.studioStep-1] : '';
        status.textContent = 'Browser draft available' + (stage ? ' · ' + stage : '') + '. Continue where you left off, or confirm starting a new design.';
      } else {
        status.textContent = 'No local draft found. You can start a design or reopen a private saved-design link.';
      }
    } catch (_) {
      status.textContent = 'Browser draft status is unavailable. Open the studio to check, or use your private saved-design link.';
    }
  }
  refresh();
  window.addEventListener('pageshow', refresh);
  window.addEventListener('storage', event => { if (!event.key || event.key === 'ideare3d_draft_v1') refresh(); });
})();
