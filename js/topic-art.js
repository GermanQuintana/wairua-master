/* ===========================================================
   Wairua · ilustraciones animadas de cada tema (cabecera)
   ia: red neuronal con señales viajando
   genetica: doble hélice 3D vertical (dna3d.js)
   bioinformatica: lecturas que se alinean sobre la referencia
   precision: gráfico de Manhattan con la diana fijando el pico
   =========================================================== */
(function () {
  'use strict';
  const el = document.querySelector('.topic-visual'); if (!el) return;
  const kind = el.dataset.visual;
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const day = () => root.dataset.tema === 'dia';
  const pal = () => day()
    ? { A: '#0b6cc0', T: '#d0731f', G: '#1b9a5e', C: '#6b4fc9', text: '#0c1b2c', dim: '#9fb4ca', line: 'rgba(12,52,96,.16)', cyan: '#0b6cc0', warm: '#c0661a', bg: '#f2f6fb' }
    : { A: '#22c1f1', T: '#ffb46b', G: '#7fe0b0', C: '#b69cff', text: '#eaf3f9', dim: '#3b5a74', line: 'rgba(160,205,235,.14)', cyan: '#22c1f1', warm: '#ffb46b', bg: '#0a121d' };

  if (kind === 'genetica') {
    const cv = document.createElement('canvas'); el.appendChild(cv);
    window.DNA3D && window.DNA3D(cv, { layout: 'vertical', pairs: 46, turns: 3.2, intro: true });
    return;
  }

  const cv = document.createElement('canvas'); el.appendChild(cv);
  const ctx = cv.getContext('2d');
  let w = 0, h = 0, raf = 0, visible = true, t0 = performance.now();
  function size() { const dpr = Math.min(2, devicePixelRatio || 1); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  size(); addEventListener('resize', size);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop); }).observe(el);

  /* ---------- IA: red neuronal ---------- */
  const LAYERS = [3, 5, 5, 2];
  let pulses = [];
  function drawNet(time) {
    const P = pal(), cols = LAYERS.length;
    const pos = LAYERS.map((n, l) => Array.from({ length: n }, (_, i) => [w * (.14 + l * .72 / (cols - 1)), h / 2 + (i - (n - 1) / 2) * Math.min(h * .17, 70)]));
    // conexiones
    ctx.lineWidth = 1.2;
    pos.forEach((col, l) => { if (l < cols - 1) col.forEach((a) => pos[l + 1].forEach((b) => { ctx.strokeStyle = P.line; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); })); });
    // nuevas señales
    if (!reduced && Math.random() < .22) { const i = Math.floor(Math.random() * LAYERS[0]); pulses.push({ l: 0, from: i, to: Math.floor(Math.random() * LAYERS[1]), t: 0, c: [P.A, P.G, P.C, P.T][Math.floor(Math.random() * 4)] }); }
    const fired = pos.map((c) => c.map(() => 0));
    pulses = pulses.filter((p) => {
      p.t += .018;
      const a = pos[p.l][p.from], b = pos[p.l + 1][p.to], k = Math.min(1, p.t), x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k;
      const g = ctx.createRadialGradient(x, y, 0, x, y, 14); g.addColorStop(0, p.c); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.globalAlpha = .9; ctx.beginPath(); ctx.arc(x, y, 14, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      ctx.strokeStyle = p.c; ctx.globalAlpha = .55; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(x, y); ctx.stroke(); ctx.globalAlpha = 1;
      if (p.t >= 1) {
        fired[p.l + 1][p.to] = 1;
        if (p.l + 2 < cols) { const n = 1 + (Math.random() < .5 ? 1 : 0); for (let k2 = 0; k2 < n; k2++) pulses.push({ l: p.l + 1, from: p.to, to: Math.floor(Math.random() * LAYERS[p.l + 2]), t: 0, c: p.c }); }
        return false;
      }
      return true;
    });
    pos.forEach((col, l) => col.forEach(([x, y], i) => {
      const r = l === 0 || l === cols - 1 ? 13 : 10;
      const glow = .35 + .35 * Math.sin(time * 2 + l + i);
      ctx.fillStyle = day() ? '#ffffff' : '#05090f'; ctx.strokeStyle = P.cyan; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.globalAlpha = .6 + glow * .4; ctx.stroke(); ctx.globalAlpha = 1;
      ctx.fillStyle = P.cyan; ctx.globalAlpha = .25 + glow * .4; ctx.beginPath(); ctx.arc(x, y, r * .45, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    }));
  }

  /* ---------- Bioinformática: lecturas que se alinean ---------- */
  const REF = 'ATGGCTCTGAAAGATTGCGGTTACCAGTAGCTTAGGCA';
  let reads = [], rows = [];
  function drawReads(time) {
    const P = pal(), n = REF.length, cw = (w * .86) / n, x0 = w * .07, refY = h * .78, rh = Math.max(7, Math.min(12, h * .028));
    // referencia
    for (let i = 0; i < n; i++) { ctx.fillStyle = P[REF[i]]; ctx.globalAlpha = .9; ctx.fillRect(x0 + i * cw + 1, refY, cw - 2, rh * 1.6); }
    ctx.globalAlpha = 1;
    ctx.fillStyle = P.dim; ctx.font = '12px Inter, sans-serif'; ctx.fillText(root.lang === 'en' ? 'reference genome' : 'genoma de referencia', x0, refY + rh * 1.6 + 18);
    // lecturas nuevas
    if (!reduced && Math.random() < .07 && reads.length < 40) {
      const len = 6 + Math.floor(Math.random() * 8), start = Math.floor(Math.random() * (n - len));
      let row = 0; while (rows[row] && rows[row].some(([s, e]) => !(start + len < s - 1 || start > e + 1))) row++;
      if (row < 12) { (rows[row] = rows[row] || []).push([start, start + len]); const mut = Math.random() < .35 ? start + Math.floor(Math.random() * len) : -1; reads.push({ start, len, row, t: 0, mut, y0: Math.random() * h * .4, x0: w + Math.random() * 60 }); }
    }
    reads.forEach((r) => {
      r.t = Math.min(1, r.t + .012); const e = 1 - Math.pow(1 - r.t, 3);
      const tx = x0 + r.start * cw, ty = refY - 14 - r.row * (rh + 4) - rh;
      const x = r.x0 + (tx - r.x0) * e, y = r.y0 + (ty - r.y0) * e;
      for (let k = 0; k < r.len; k++) {
        const i = r.start + k, b = i === r.mut ? 'ACGT'.replace(REF[i], '')[0] : REF[i];
        ctx.fillStyle = P[b]; ctx.globalAlpha = .35 + .55 * e;
        ctx.fillRect(x + k * cw + 1, y, cw - 2, rh);
        if (i === r.mut && e > .98) { ctx.globalAlpha = .9; ctx.strokeStyle = P.text; ctx.lineWidth = 1.5; ctx.strokeRect(x + k * cw + .5, y - .5, cw - 1, rh + 1); }
      }
      ctx.globalAlpha = 1;
    });
    // reinicio suave
    if (reads.length >= 40 && reads.every((r) => r.t >= 1)) { if (!drawReads.hold) drawReads.hold = time; if (time - drawReads.hold > 2.5) { reads = []; rows = []; drawReads.hold = 0; } }
  }

  /* ---------- Medicina personalizada: Manhattan con diana ---------- */
  let snps = null;
  function drawGwas(time) {
    const P = pal();
    if (!snps) { let sd = 3; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647); snps = Array.from({ length: 420 }, (_, i) => ({ x: i / 419, v: -Math.log10(Math.max(1e-4, r())) * .85, peak: Math.exp(-Math.pow((i - 296) / 9, 2)) * (.7 + .3 * r()) })); }
    const x0 = w * .08, x1 = w * .94, base = h * .82, top = h * .12;
    const grow = reduced ? 1 : Math.min(1, ((time % 9) / 3.2));
    const Y = (v) => base - v / 9 * (base - top);
    // umbral
    ctx.strokeStyle = day() ? '#b3261e' : '#ff7a7a'; ctx.setLineDash([5, 5]); ctx.globalAlpha = .7; ctx.beginPath(); ctx.moveTo(x0, Y(6.2)); ctx.lineTo(x1, Y(6.2)); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    let peakPt = null;
    snps.forEach((s, i) => {
      const v = Math.min(9, s.v * .9 + s.peak * 7.4 * grow), x = x0 + s.x * (x1 - x0), y = Y(v);
      const sig = v > 6.2;
      ctx.fillStyle = sig ? P.warm : (Math.floor(i / 35) % 2 ? P.cyan : P.dim);
      ctx.globalAlpha = sig ? 1 : .85; ctx.beginPath(); ctx.arc(x, y, sig ? 3.6 : 2.6, 0, 7); ctx.fill();
      if (!peakPt || v > peakPt.v) peakPt = { x, y, v };
    });
    ctx.globalAlpha = 1;
    // diana
    if (grow > .85) {
      const k = Math.min(1, (grow - .85) / .15), pulse = (time * 1.4) % 1;
      ctx.strokeStyle = P.text; ctx.lineWidth = 2; ctx.globalAlpha = k;
      ctx.beginPath(); ctx.arc(peakPt.x, peakPt.y, 16, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(peakPt.x - 26, peakPt.y); ctx.lineTo(peakPt.x - 8, peakPt.y); ctx.moveTo(peakPt.x + 8, peakPt.y); ctx.lineTo(peakPt.x + 26, peakPt.y);
      ctx.moveTo(peakPt.x, peakPt.y - 26); ctx.lineTo(peakPt.x, peakPt.y - 8); ctx.moveTo(peakPt.x, peakPt.y + 8); ctx.lineTo(peakPt.x, peakPt.y + 26); ctx.stroke();
      ctx.globalAlpha = k * (1 - pulse); ctx.beginPath(); ctx.arc(peakPt.x, peakPt.y, 16 + pulse * 26, 0, 7); ctx.stroke();
      ctx.globalAlpha = k; ctx.fillStyle = P.text; ctx.font = '600 13px Inter, sans-serif'; ctx.textAlign = 'right';
      ctx.fillText(root.lang === 'en' ? 'candidate variant' : 'variante candidata', peakPt.x - 30, peakPt.y - 22); ctx.textAlign = 'left'; ctx.globalAlpha = 1;
    }
    ctx.fillStyle = P.dim; ctx.font = '12px Inter, sans-serif'; ctx.fillText(root.lang === 'en' ? 'chromosomes' : 'cromosomas', x0, base + 22);
  }

  function loop(now) {
    raf = 0; if (!visible || document.hidden) return;
    const time = (now - t0) / 1000;
    ctx.clearRect(0, 0, w, h);
    if (kind === 'ia') drawNet(time); else if (kind === 'bioinformatica') drawReads(time); else if (kind === 'precision') drawGwas(time);
    if (!reduced) raf = requestAnimationFrame(loop);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && visible && !raf) raf = requestAnimationFrame(loop); });
  raf = requestAnimationFrame(loop);
})();
