/* Doble hélice de ADN animada para cabeceras (canvas.helix dentro de un contenedor) */
(function () {
  'use strict';
  const cv = document.querySelector('canvas.helix');
  if (!cv || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = cv.getContext('2d'), root = document.documentElement;
  const COLS = { n: ['#22c1f1', '#ffb46b', '#7fe0b0', '#b69cff'], d: ['#0b6cc0', '#c0661a', '#1b8a55', '#6b4fc9'] };
  const pair = [1, 0, 3, 2];
  let w = 0, h = 0, raf = 0, visible = true;
  function size() { const dpr = Math.min(2, devicePixelRatio || 1); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  size(); addEventListener('resize', size);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(draw); }).observe(cv);
  function draw(now) {
    raf = 0; if (!visible || document.hidden) return;
    ctx.clearRect(0, 0, w, h);
    const day = root.dataset.tema === 'dia', cols = day ? COLS.d : COLS.n, strand = day ? '6,66,138' : '120,215,255';
    const yc = h / 2, amp = Math.min(70, h * .32), step = 16, n = Math.ceil(w / step) + 1, ph = now / 3200, peak = day ? .45 : .55;
    const pts = [];
    for (let i = 0; i < n; i++) { const a = i * .36 + ph, f = Math.pow(Math.sin(Math.min(1, i / (n - 1)) * Math.PI), .6); pts.push({ x: i * step, y1: yc + Math.sin(a) * amp, y2: yc - Math.sin(a) * amp, z: Math.cos(a), f }); }
    pts.forEach((p, i) => {
      const b = (i * 7 + (i >> 2)) % 4, ym = (p.y1 + p.y2) / 2; ctx.lineWidth = 2; ctx.globalAlpha = peak * .55 * p.f * (.45 + .55 * Math.abs(p.z));
      ctx.strokeStyle = cols[b]; ctx.beginPath(); ctx.moveTo(p.x, p.y1); ctx.lineTo(p.x, ym); ctx.stroke();
      ctx.strokeStyle = cols[pair[b]]; ctx.beginPath(); ctx.moveTo(p.x, ym); ctx.lineTo(p.x, p.y2); ctx.stroke();
    });
    ['y1', 'y2'].forEach((k) => { for (let i = 1; i < n; i++) { const p0 = pts[i - 1], p1 = pts[i], fr = k === 'y1' ? (p1.z + 1) / 2 : (1 - p1.z) / 2; ctx.globalAlpha = peak * p1.f * (.25 + .75 * fr); ctx.strokeStyle = `rgb(${strand})`; ctx.lineWidth = 1 + 2.2 * fr; ctx.beginPath(); ctx.moveTo(p0.x, p0[k]); ctx.lineTo(p1.x, p1[k]); ctx.stroke(); } });
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(draw);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && visible && !raf) raf = requestAnimationFrame(draw); });
  raf = requestAnimationFrame(draw);
})();
