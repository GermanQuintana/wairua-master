/* Viñetas que se inclinan hacia el ratón (páginas interiores) */
(function () {
  'use strict';
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.addEventListener('pointermove', (e) => {
    const el = e.target.closest && e.target.closest('[data-tilt]'); if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--ty', (((e.clientX - r.left) / r.width - 0.5) * 6).toFixed(2) + 'deg');
    el.style.setProperty('--tx', (-((e.clientY - r.top) / r.height - 0.5) * 5).toFixed(2) + 'deg');
  });
  document.addEventListener('pointerout', (e) => {
    const el = e.target.closest && e.target.closest('[data-tilt]');
    if (el && !el.contains(e.relatedTarget)) { el.style.setProperty('--tx', '0deg'); el.style.setProperty('--ty', '0deg'); }
  });
})();
