/* ===========================================================
   Laboratorio: una red neuronal aprendiendo en directo
   Perceptrón multicapa (tanh + sigmoide) entrenado con descenso
   de gradiente sobre datos de juguete de dos clases.
   =========================================================== */
(function () {
  'use strict';
  const W = window.W, $ = (s, el = document) => el.querySelector(s);
  const box = $('#lab-nn'); if (!box) return;
  const cv = $('#nn-plot', box), ctx = cv.getContext('2d');
  const svg = $('#nn-net', box), lossCv = $('#nn-loss', box), lctx = lossCv.getContext('2d');

  let data = [], hidden = [4], net = null, lr = 0.3, training = false, epoch = 0, losses = [], raf = 0, probe = [0.3, 0.3], addClass = 1, dataset = 'circle';

  /* ---------- datos ---------- */
  const rnd = (a, b) => a + Math.random() * (b - a);
  function makeData(kind) {
    const d = [];
    for (let i = 0; i < 160; i++) {
      let x, y, c;
      if (kind === 'easy') { c = i % 2; x = rnd(-.9, .9); y = c ? rnd(.05, .9) - x * .3 : rnd(-.9, -.05) - x * .3; }
      else if (kind === 'circle') { c = i % 2; const r = c ? rnd(0, .45) : rnd(.6, .95), a = rnd(0, 6.283); x = r * Math.cos(a); y = r * Math.sin(a); }
      else if (kind === 'xor') { x = rnd(-.95, .95); y = rnd(-.95, .95); if (Math.abs(x) < .06 || Math.abs(y) < .06) { i--; continue; } c = x * y > 0 ? 1 : 0; }
      else { c = i % 2; const t = (i >> 1) / 80 * 3.2, r = .1 + t * .27, a = t * 2.2 + c * Math.PI; x = r * Math.cos(a) + rnd(-.04, .04); y = r * Math.sin(a) + rnd(-.04, .04); }
      d.push([x, y, c]);
    }
    return d;
  }

  /* ---------- red ---------- */
  function makeNet() {
    const sizes = [2, ...hidden, 1];
    const Ws = [], bs = [];
    for (let l = 0; l < sizes.length - 1; l++) {
      const s = Math.sqrt(1 / sizes[l]);
      Ws.push(Array.from({ length: sizes[l + 1] }, () => Array.from({ length: sizes[l] }, () => rnd(-1, 1) * s * 1.6)));
      bs.push(Array.from({ length: sizes[l + 1] }, () => rnd(-.1, .1)));
    }
    return { sizes, Ws, bs };
  }
  function forward(x) {
    const acts = [x];
    let a = x;
    net.Ws.forEach((Wl, l) => {
      const last = l === net.Ws.length - 1;
      a = Wl.map((row, j) => { const z = row.reduce((s, w, k) => s + w * a[k], net.bs[l][j]); return last ? 1 / (1 + Math.exp(-z)) : Math.tanh(z); });
      acts.push(a);
    });
    return acts;
  }
  function trainStep() {
    const gW = net.Ws.map((Wl) => Wl.map((r) => r.map(() => 0))), gb = net.bs.map((b) => b.map(() => 0));
    let loss = 0, ok = 0;
    data.forEach(([x, y, c]) => {
      const acts = forward([x, y]), out = acts[acts.length - 1][0];
      loss += -(c * Math.log(out + 1e-9) + (1 - c) * Math.log(1 - out + 1e-9));
      if ((out > .5) === (c === 1)) ok++;
      let delta = [out - c];
      for (let l = net.Ws.length - 1; l >= 0; l--) {
        const aPrev = acts[l];
        delta.forEach((d, j) => { gb[l][j] += d; aPrev.forEach((ap, k) => { gW[l][j][k] += d * ap; }); });
        if (l > 0) delta = aPrev.map((ap, k) => net.Ws[l].reduce((s, row, j) => s + row[k] * delta[j], 0) * (1 - ap * ap));
      }
    });
    const n = data.length;
    net.Ws.forEach((Wl, l) => Wl.forEach((row, j) => { row.forEach((_, k) => { row[k] -= lr * gW[l][j][k] / n; }); net.bs[l][j] -= lr * gb[l][j] / n; }));
    epoch++;
    return { loss: loss / n, acc: ok / n };
  }

  /* ---------- dibujo ---------- */
  function size() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    [cv, lossCv].forEach((c) => { c.width = c.clientWidth * dpr; c.height = c.clientHeight * dpr; c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0); });
  }
  const off = document.createElement('canvas'); off.width = off.height = 48; const octx = off.getContext('2d');
  function drawPlot() {
    const w = cv.clientWidth, h = cv.clientHeight, day = W.day();
    const img = octx.createImageData(48, 48);
    const cA = day ? [192, 102, 26] : [255, 180, 107], cB = day ? [11, 108, 192] : [34, 193, 241], bg = day ? [255, 255, 255] : [5, 9, 15];
    for (let j = 0; j < 48; j++) for (let i = 0; i < 48; i++) {
      const x = i / 47 * 2 - 1, y = 1 - j / 47 * 2, p = forward([x, y])[net.Ws.length][0];
      const c = p > .5 ? cB : cA, k = Math.abs(p - .5) * 2 * (day ? .45 : .55), o = (j * 48 + i) * 4;
      img.data[o] = bg[0] + (c[0] - bg[0]) * k; img.data[o + 1] = bg[1] + (c[1] - bg[1]) * k; img.data[o + 2] = bg[2] + (c[2] - bg[2]) * k; img.data[o + 3] = 255;
    }
    octx.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = true; ctx.drawImage(off, 0, 0, w, h);
    const X = (x) => (x + 1) / 2 * w, Y = (y) => (1 - y) / 2 * h;
    data.forEach(([x, y, c]) => {
      ctx.beginPath(); ctx.arc(X(x), Y(y), 4.2, 0, 7);
      ctx.fillStyle = c ? `rgb(${cB})` : `rgb(${cA})`; ctx.fill();
      ctx.lineWidth = 1.2; ctx.strokeStyle = day ? '#fff' : '#05090f'; ctx.stroke();
    });
    // punto sonda
    ctx.beginPath(); ctx.arc(X(probe[0]), Y(probe[1]), 8, 0, 7); ctx.lineWidth = 2; ctx.strokeStyle = day ? '#0c1b2c' : '#fff'; ctx.stroke();
  }
  function buildSvg() {
    const S = net.sizes, cols = S.length, Wd = 440, Hd = 260;
    const pos = S.map((n, l) => Array.from({ length: n }, (_, i) => [30 + l * (Wd - 60) / (cols - 1), Hd / 2 + (i - (n - 1) / 2) * Math.min(44, (Hd - 40) / Math.max(1, n - 1))]));
    let edges = '', flows = '', nodes = '';
    net.Ws.forEach((Wl, l) => Wl.forEach((row, j) => row.forEach((_, k) => {
      const [x1, y1] = pos[l][k], [x2, y2] = pos[l + 1][j];
      edges += `<line class="nn-e" data-l="${l}" data-j="${j}" data-k="${k}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
      flows += `<line class="nn-f" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="animation-delay:${-(Math.random() * 1.2).toFixed(2)}s"/>`;
    })));
    pos.forEach((col, l) => col.forEach(([x, y], i) => {
      nodes += `<circle class="nn-n" data-l="${l}" data-i="${i}" cx="${x}" cy="${y}" r="${l === 0 || l === cols - 1 ? 14 : 11}"/>`;
    }));
    const lab = (t, x, y, a) => `<text x="${x}" y="${y}" text-anchor="${a}" class="nn-t">${t}</text>`;
    svg.setAttribute('viewBox', `0 0 ${Wd} ${Hd + 26}`);
    svg.innerHTML = edges + flows + nodes +
      lab('x₁', pos[0][0][0] - 20, pos[0][0][1] + 4, 'end') + lab('x₂', pos[0][1][0] - 20, pos[0][1][1] + 4, 'end') +
      lab(W.tx('entrada', 'input'), pos[0][0][0], Hd + 18, 'middle') +
      (cols > 2 ? lab(W.tx('capas ocultas', 'hidden layers'), (pos[1][0][0] + pos[cols - 2][0][0]) / 2, Hd + 18, 'middle') : '') +
      lab(W.tx('salida', 'output'), pos[cols - 1][0][0], Hd + 18, 'middle') +
      `<text x="${pos[cols - 1][0][0]}" y="${pos[cols - 1][0][1] + 4}" text-anchor="middle" class="nn-p" id="nn-pout"></text>`;
  }
  function updateSvg() {
    const acts = forward(probe);
    svg.querySelectorAll('.nn-e').forEach((e) => {
      const w = net.Ws[+e.dataset.l][+e.dataset.j][+e.dataset.k];
      e.style.strokeWidth = Math.min(6, .4 + Math.abs(w) * 1.6);
      e.style.stroke = w > 0 ? 'var(--cyan)' : 'var(--warm)';
      e.style.opacity = Math.min(.9, .2 + Math.abs(w) * .4);
    });
    svg.querySelectorAll('.nn-n').forEach((n) => {
      const l = +n.dataset.l, a = acts[l][+n.dataset.i], v = l === acts.length - 1 ? a * 2 - 1 : Math.max(-1, Math.min(1, a));
      n.style.fill = v >= 0 ? `color-mix(in srgb, var(--cyan) ${Math.round(Math.abs(v) * 85)}%, var(--ink))` : `color-mix(in srgb, var(--warm) ${Math.round(Math.abs(v) * 85)}%, var(--ink))`;
    });
    const po = $('#nn-pout', box); if (po) po.textContent = Math.round(acts[acts.length - 1][0] * 100) + '%';
    svg.classList.toggle('is-flowing', training);
  }
  function drawLoss() {
    const w = lossCv.clientWidth, h = lossCv.clientHeight;
    lctx.clearRect(0, 0, w, h);
    if (losses.length < 2) return;
    const mx = Math.max(.75, ...losses);
    lctx.strokeStyle = W.day() ? '#0b6cc0' : '#22c1f1'; lctx.lineWidth = 1.6; lctx.beginPath();
    losses.forEach((v, i) => { const x = i / (losses.length - 1) * w, y = h - 4 - v / mx * (h - 8); i ? lctx.lineTo(x, y) : lctx.moveTo(x, y); });
    lctx.stroke();
  }
  function stats(r) {
    $('#nn-epoch', box).textContent = epoch;
    if (r) { $('#nn-lossv', box).textContent = r.loss.toFixed(3); $('#nn-acc', box).textContent = Math.round(r.acc * 100) + '%'; }
  }
  function evalOnly() { let loss = 0, ok = 0; data.forEach(([x, y, c]) => { const o = forward([x, y])[net.Ws.length][0]; loss += -(c * Math.log(o + 1e-9) + (1 - c) * Math.log(1 - o + 1e-9)); if ((o > .5) === (c === 1)) ok++; }); return { loss: loss / data.length, acc: ok / data.length }; }
  function render(r) { drawPlot(); updateSvg(); drawLoss(); stats(r || evalOnly()); }

  function loop() {
    raf = 0; if (!training) return;
    let r; for (let i = 0; i < 6; i++) r = trainStep();
    if (epoch % 6 === 0) { losses.push(r.loss); if (losses.length > 300) losses.shift(); }
    render(r);
    if (r.acc === 1 && r.loss < .05) { setTraining(false); return; }
    raf = requestAnimationFrame(loop);
  }
  function setTraining(on) {
    training = on; const b = $('[data-nn=train]', box);
    b.textContent = on ? W.tx('Pausar', 'Pause') : W.tx('Entrenar', 'Train'); b.setAttribute('aria-pressed', on);
    svg.classList.toggle('is-flowing', on);
    if (on && !raf) raf = requestAnimationFrame(loop);
  }
  function rebuild(keepData) {
    if (!keepData) data = makeData(dataset);
    net = makeNet(); epoch = 0; losses = [];
    buildSvg(); render();
  }

  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-nn]'); if (!b) return;
    const a = b.dataset.nn;
    if (a === 'train') setTraining(!training);
    else if (a === 'step') { setTraining(false); let r; for (let i = 0; i < 10; i++) r = trainStep(); losses.push(r.loss); render(r); }
    else if (a === 'reset') { setTraining(false); rebuild(true); }
    else if (a === 'data') { dataset = b.dataset.d; box.querySelectorAll('[data-nn=data]').forEach((x) => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', x === b); }); setTraining(false); rebuild(false); }
    else if (a === 'layers') { hidden = b.dataset.v === '2' ? [hidden[0], hidden[0]] : [hidden[0]]; box.querySelectorAll('[data-nn=layers]').forEach((x) => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', x === b); }); setTraining(false); rebuild(true); }
    else if (a === 'cls') { addClass = +b.dataset.c; box.querySelectorAll('[data-nn=cls]').forEach((x) => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', x === b); }); }
  });
  $('#nn-h', box).addEventListener('input', (e) => { const v = +e.target.value; $('#nn-h-o', box).textContent = v; hidden = hidden.map(() => v); setTraining(false); rebuild(true); });
  $('#nn-lr', box).addEventListener('input', (e) => { lr = +e.target.value; $('#nn-lr-o', box).textContent = lr.toFixed(2); });
  const toXY = (e) => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2]; };
  cv.addEventListener('pointermove', (e) => { probe = toXY(e); if (!training) { drawPlot(); updateSvg(); } });
  cv.addEventListener('click', (e) => { const [x, y] = toXY(e); data.push([x, y, addClass]); probe = [x, y]; render(); });
  addEventListener('resize', () => { size(); render(); });
  W.onTheme(() => render());
  W.onLang(() => { buildSvg(); render(); setTraining(training); });
  size(); rebuild(false);
})();
