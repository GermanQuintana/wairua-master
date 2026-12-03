/* ===========================================================
   Laboratorio: cómo funciona la secuenciación por nanoporos
   Membrana, poro, proteína motora, iones, señal («squiggle»)
   y basecalling. Animación ilustrativa, no a escala.
   =========================================================== */
(function () {
  'use strict';
  const W = window.W, $ = (s, el = document) => el.querySelector(s);
  const box = $('#lab-nanopore'); if (!box) return;
  const cv = $('#np-canvas', box), ctx = cv.getContext('2d');
  const sq = $('#np-squiggle', box), sctx = sq.getContext('2d');
  const BASES = 'ACGT';
  let mode = 'dna', playing = !W.reduced, speed = 1, noise = 0.25;
  let seq = '', p = 0, nextStep = 0, lastT = 0, calls = [], truth = [], samples = [], ions = [], raf = 0, visible = true;
  const COL = () => {
    const st = getComputedStyle(document.documentElement);
    const g = (v) => st.getPropertyValue(v).trim();
    return { A: g('--A'), C: g('--C'), G: g('--G'), T: g('--T'), U: g('--U'), text: g('--text'), dim: g('--dim'), muted: g('--muted'), line: g('--line-2'), cyan: g('--cyan'), ink: g('--ink'), warm: g('--warm') };
  };
  function reset() {
    seq = Array.from({ length: 4000 }, () => BASES[Math.floor(Math.random() * 4)]).join('');
    p = 40; calls = []; truth = []; samples = []; nextStep = 0;
    draw(performance.now()); drawCalls();
  }
  const show = (b) => (mode === 'rna' && b === 'T' ? 'U' : b);
  /* nivel de corriente según las 5 bases que ocupan el poro (k-mer) */
  function level(i) {
    let h = 0;
    for (let k = -2; k <= 2; k++) { const b = seq[i + k] || 'A'; h = (h * 7 + BASES.indexOf(b) * (3 - Math.abs(k)) + 3) % 97; }
    return 0.28 + (h / 97) * 0.55;
  }
  function gauss() { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

  function size() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    [cv, sq].forEach((c) => { c.width = c.clientWidth * dpr; c.height = c.clientHeight * dpr; c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0); });
  }

  /* recorrido de la hebra: de arriba a la izquierda, por el poro, hacia abajo a la derecha */
  function pathPoints(w, h) {
    const cx = w * 0.5, mem = h * 0.52, pts = [];
    for (let t = 0; t <= 1; t += 0.02) { const a = Math.PI * (1 - t) * 0.5; pts.push([cx - w * 0.32 * Math.cos(a) * 1.1, mem - 46 - h * 0.34 * Math.sin(a)]); }
    for (let y = mem - 46; y <= mem + 40; y += 4) pts.push([cx, y]);
    for (let t = 0; t <= 1; t += 0.02) { const a = Math.PI * t * 0.5; pts.push([cx + w * 0.3 * (1 - Math.cos(a)), mem + 40 + h * 0.36 * Math.sin(a)]); }
    const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return { pts, L, cx, mem };
  }
  function at(path, s) {
    const { pts, L } = path; if (s <= 0) return pts[0]; if (s >= L[L.length - 1]) return pts[pts.length - 1];
    let i = 1; while (L[i] < s) i++;
    const f = (s - L[i - 1]) / (L[i] - L[i - 1]);
    return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f];
  }

  function step(now) {
    // la proteína motora avanza la hebra de base en base con pausas irregulares
    const lv = level(p);
    const n = 2 + Math.round(speed * 1.5);
    for (let k = 0; k < n; k++) samples.push(lv + noise * 0.09 * gauss());
    if (samples.length > 900) samples.splice(0, samples.length - 900);
    if (now >= nextStep) {
      const b = seq[p];
      const err = Math.random() < Math.min(0.45, 0.01 + noise * noise * 0.5);
      const c = err ? BASES[(BASES.indexOf(b) + 1 + Math.floor(Math.random() * 3)) % 4] : b;
      truth.push(b); calls.push(c);
      if (truth.length > 400) { truth.shift(); calls.shift(); }
      p++;
      nextStep = now + (-Math.log(Math.random()) * 220 + 60) / speed;
      drawCalls();
    }
  }

  function draw(now) {
    const w = cv.clientWidth, h = cv.clientHeight, C = COL();
    ctx.clearRect(0, 0, w, h);
    const path = pathPoints(w, h), cx = path.cx, mem = path.mem;
    // cámaras y membrana
    ctx.fillStyle = W.day() ? 'rgba(11,108,192,.05)' : 'rgba(34,193,241,.04)'; ctx.fillRect(0, 0, w, mem - 14);
    ctx.fillStyle = C.dim; ctx.font = '12px Inter, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('−  cis', 10, 18); ctx.fillText('+  trans', 10, h - 10);
    ctx.fillStyle = W.day() ? '#c9d8e8' : '#1b2a3c';
    ctx.fillRect(0, mem - 14, cx - 26, 28); ctx.fillRect(cx + 26, mem - 14, w - cx - 26, 28);
    ctx.strokeStyle = C.line; ctx.lineWidth = 1;
    for (let x = 6; x < w; x += 12) { if (Math.abs(x - cx) < 30) continue; ctx.beginPath(); ctx.moveTo(x, mem - 14); ctx.lineTo(x, mem - 6); ctx.moveTo(x, mem + 6); ctx.lineTo(x, mem + 14); ctx.stroke(); }
    // iones atravesando el poro: más bloqueo, menos iones
    const lv = level(p);
    if (playing && Math.random() < 0.25 + (1 - lv) * 0.7) ions.push({ x: cx + (Math.random() - .5) * 14, y: mem - 70, v: 1.4 + Math.random() });
    ions = ions.filter((o) => { o.y += o.v * speed; return o.y < mem + 80; });
    ions.forEach((o) => { ctx.globalAlpha = .8; ctx.fillStyle = C.cyan; ctx.beginPath(); ctx.arc(o.x + Math.sin(o.y / 6) * 2, o.y, 2.4, 0, 7); ctx.fill(); });
    ctx.globalAlpha = 1;
    // poro (proteína en forma de embudo)
    ctx.fillStyle = W.day() ? '#7aa6cf' : '#2f5d86';
    ctx.beginPath(); ctx.moveTo(cx - 34, mem - 22); ctx.lineTo(cx - 9, mem - 4); ctx.lineTo(cx - 9, mem + 22); ctx.lineTo(cx - 20, mem + 22); ctx.lineTo(cx - 26, mem - 22); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx + 34, mem - 22); ctx.lineTo(cx + 9, mem - 4); ctx.lineTo(cx + 9, mem + 22); ctx.lineTo(cx + 20, mem + 22); ctx.lineTo(cx + 26, mem - 22); ctx.closePath(); ctx.fill();
    // lector (constricción)
    ctx.strokeStyle = C.warm; ctx.lineWidth = 2; ctx.setLineDash([3, 3]);
    ctx.beginPath(); ctx.moveTo(cx - 40, mem); ctx.lineTo(cx - 12, mem); ctx.moveTo(cx + 12, mem); ctx.lineTo(cx + 40, mem); ctx.stroke(); ctx.setLineDash([]);
    // hebra
    const L0 = path.L.findIndex((v, i) => path.pts[i][1] >= mem) >= 0 ? path.L[path.L.findIndex((v, i) => path.pts[i][1] >= mem)] : 0;
    const sp = 13, frac = playing ? Math.max(0, Math.min(1, 1 - (nextStep - now) / (200 / speed))) : 0;
    const motorS = L0 - 40;
    for (let i = p - 30; i < p + 60; i++) {
      if (i < 0) continue;
      const s = L0 + (p - i - 1 + frac) * sp;
      if (s < 0 || s > path.L[path.L.length - 1]) continue;
      const [x, y] = at(path, s), b = seq[i];
      // hebra complementaria, todavía unida por encima de la proteína motora (solo ADN)
      if (mode === 'dna' && s < motorS) {
        const [x2, y2] = at(path, s + 2); const nx = -(y2 - y), ny = x2 - x, m = Math.hypot(nx, ny) || 1;
        const ox = x + nx / m * 11, oy = y + ny / m * 11, cb = { A: 'T', T: 'A', G: 'C', C: 'G' }[b];
        ctx.strokeStyle = C.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(ox, oy); ctx.stroke();
        ctx.fillStyle = C[cb]; ctx.globalAlpha = .7; ctx.beginPath(); ctx.arc(ox, oy, 4, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      }
      ctx.fillStyle = C[show(b)];
      ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill();
    }
    // hebra complementaria liberada (ADN)
    if (mode === 'dna') {
      ctx.strokeStyle = C.muted; ctx.globalAlpha = .45; ctx.lineWidth = 2; ctx.setLineDash([2, 5]);
      ctx.beginPath(); ctx.moveTo(cx + 16, mem - 60); ctx.bezierCurveTo(cx + 60, mem - 90, cx + 110, mem - 70, cx + 160, mem - 120); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    }
    // proteína motora
    const mpos = at(path, motorS);
    ctx.fillStyle = W.day() ? '#c0661a' : '#ffb46b'; ctx.globalAlpha = .9;
    ctx.beginPath(); ctx.ellipse(mpos[0], mpos[1] - 2, 26, 16, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    // rótulos
    ctx.fillStyle = C.text; ctx.font = '600 12.5px Inter, sans-serif'; ctx.textAlign = 'left';
    const lab = (t, x, y) => { ctx.fillText(t, x, y); };
    lab(W.tx('proteína motora', 'motor protein'), mpos[0] + 32, mpos[1] - 6);
    lab(W.tx('nanoporo', 'nanopore'), cx + 44, mem + 4);
    const narrow = w < 560;
    if (!narrow) lab(W.tx('membrana', 'membrane'), w - 90, mem - 20);
    if (mode === 'dna' && !narrow) lab(W.tx('hebra complementaria', 'complementary strand'), cx + 120, mem - 128);
    lab(W.tx('iones (corriente)', 'ions (current)'), narrow ? 10 : cx - 150, mem + 60);
    drawSquiggle(C);
  }

  function drawSquiggle(C) {
    const w = sq.clientWidth, h = sq.clientHeight;
    sctx.clearRect(0, 0, w, h);
    sctx.strokeStyle = C.line; sctx.lineWidth = 1; sctx.globalAlpha = .4;
    for (let y = 0.25; y < 1; y += 0.25) { sctx.beginPath(); sctx.moveTo(0, h * y); sctx.lineTo(w, h * y); sctx.stroke(); }
    sctx.globalAlpha = 1;
    const n = samples.length, show = Math.min(n, Math.floor(w / 1.2));
    sctx.strokeStyle = C.cyan; sctx.lineWidth = 1.4; sctx.beginPath();
    for (let k = 0; k < show; k++) {
      const v = samples[n - show + k], x = w - (show - k) * 1.2, y = h - v * h * 1.05;
      k ? sctx.lineTo(x, y) : sctx.moveTo(x, y);
    }
    sctx.stroke();
    sctx.fillStyle = C.dim; sctx.font = '11.5px Inter, sans-serif';
    sctx.fillText(W.tx('corriente iónica en el tiempo', 'ionic current over time'), 8, 14);
  }

  function drawCalls() {
    const n = Math.min(36, calls.length), t = truth.slice(-n), c = calls.slice(-n);
    const cell = (b, cls) => `<span class="nt ${cls}" data-b="${show(b)}">${show(b)}</span>`;
    $('#np-true', box).innerHTML = t.map((b) => cell(b, '')).join('');
    $('#np-call', box).innerHTML = c.map((b, i) => cell(b, b === t[i] ? '' : 'is-wrong')).join('');
    const ok = calls.reduce((s, b, i) => s + (b === truth[i]), 0);
    $('#np-n', box).textContent = calls.length;
    $('#np-acc', box).textContent = calls.length ? (ok / calls.length * 100).toFixed(1) + '%' : '—';
  }

  function frame(now) {
    raf = 0; if (!visible || document.hidden) return;
    if (playing) step(now);
    draw(now);
    if (playing) raf = requestAnimationFrame(frame);
  }
  function start() { if (!raf) raf = requestAnimationFrame(frame); }

  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-np]'); if (!b) return;
    const a = b.dataset.np;
    if (a === 'play') { playing = !playing; b.textContent = playing ? W.tx('Pausa', 'Pause') : W.tx('Reproducir', 'Play'); b.setAttribute('aria-pressed', playing); if (playing) { nextStep = performance.now(); start(); } }
    else if (a === 'step') { playing = false; $('[data-np=play]', box).textContent = W.tx('Reproducir', 'Play'); nextStep = 0; step(performance.now() + 1e6); draw(performance.now()); }
    else if (a === 'dna' || a === 'rna') { mode = a; box.querySelectorAll('[data-np=dna],[data-np=rna]').forEach((x) => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', x === b); }); reset(); start(); }
  });
  $('#np-speed', box).addEventListener('input', (e) => { speed = +e.target.value; $('#np-speed-o', box).textContent = '×' + speed; });
  $('#np-noise', box).addEventListener('input', (e) => { noise = +e.target.value / 100; $('#np-noise-o', box).textContent = noise < .2 ? W.tx('baja', 'low') : noise < .5 ? W.tx('media', 'medium') : W.tx('alta', 'high'); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }).observe(box);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  addEventListener('resize', () => { size(); draw(performance.now()); });
  W.onTheme(() => draw(performance.now()));
  W.onLang(() => { $('[data-np=play]', box).textContent = playing ? W.tx('Pausa', 'Pause') : W.tx('Reproducir', 'Play'); $('#np-noise', box).dispatchEvent(new Event('input')); draw(performance.now()); drawCalls(); });
  size(); reset(); $('#np-noise', box).dispatchEvent(new Event('input')); start();
})();
