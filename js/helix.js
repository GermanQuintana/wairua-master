/* Cabecera de Aprende: la misma doble hélice 3D de la portada */
(function () {
  'use strict';
  const cv = document.querySelector('canvas.helix');
  if (cv && window.DNA3D) window.DNA3D(cv, { layout: 'wave', pairs: 120, turns: 11, amp: .18, depth: .12, radius: .2 });
})();
