/* ===========================================================
   Laboratorio de bioinformática
   1) Alineamiento global (Needleman–Wunsch) con matriz y camino.
   2) Metagenómica simulada: lecturas que se clasifican por género.
   =========================================================== */
(function () {
  'use strict';
  const W = window.W, $ = (s, el = document) => el.querySelector(s);

  /* ---------- Alineamiento ---------- */
  const PRESETS = {
    snp: ['GATTACAGCTTAGGCA', 'GATTACAGCATAGGCA'],
    del: ['ATGCCTTTGAGATACCGTGA', 'ATGCCTTTGATACCGTGA'],
    del4: ['ATGGAACCTCTGTTTGCAGG', 'ATGGAACCTTTTGCAGG'],
  };
  const abox = $('#lab-align');
  function nw(a, b, M, X, G) {
    const n = a.length, m = b.length;
    const S = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    const T = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0)); // 0 diag 1 up 2 left
    for (let i = 1; i <= n; i++) { S[i][0] = i * G; T[i][0] = 1; }
    for (let j = 1; j <= m; j++) { S[0][j] = j * G; T[0][j] = 2; }
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
      const d = S[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? M : X), u = S[i - 1][j] + G, l = S[i][j - 1] + G;
      const best = Math.max(d, u, l); S[i][j] = best; T[i][j] = best === d ? 0 : best === u ? 1 : 2;
    }
    let i = n, j = m, A = '', B = '', path = [[i, j]];
    while (i > 0 || j > 0) {
      const t = T[i][j];
      if (i > 0 && j > 0 && t === 0) { A = a[--i] + A; B = b[--j] + B; }
      else if (i > 0 && (t === 1 || j === 0)) { A = a[--i] + A; B = '-' + B; }
      else { A = '-' + A; B = b[--j] + B; }
      path.push([i, j]);
    }
    return { A, B, score: S[n][m], S, path };
  }
  function drawMatrix(cv, r, a, b) {
    const ctx = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1);
    const n = a.length + 1, m = b.length + 1;
    const cs = Math.min(22, Math.floor((cv.clientWidth - 20) / (m + 1)));
    cv.width = cv.clientWidth * dpr; cv.height = (cs * (n + 1) + 10) * dpr; cv.style.height = (cs * (n + 1) + 10) + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const st = getComputedStyle(document.documentElement);
    const cyan = st.getPropertyValue('--cyan').trim(), dim = st.getPropertyValue('--dim').trim(), text = st.getPropertyValue('--text').trim();
    let lo = Infinity, hi = -Infinity; r.S.forEach((row) => row.forEach((v) => { lo = Math.min(lo, v); hi = Math.max(hi, v); }));
    const onPath = new Set(r.path.map(([i, j]) => i + ',' + j));
    ctx.font = `600 ${Math.max(9, cs * .5)}px ui-monospace, Menlo, monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = dim;
    [...b].forEach((c, j) => ctx.fillText(c, cs * (j + 2.5), cs * .5));
    [...a].forEach((c, i) => ctx.fillText(c, cs * .5, cs * (i + 2.5)));
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const v = r.S[i][j], k = (v - lo) / (hi - lo || 1);
      ctx.globalAlpha = .12 + .55 * k; ctx.fillStyle = cyan;
      ctx.fillRect(cs * (j + 1) + 1, cs * (i + 1) + 1, cs - 2, cs - 2);
      ctx.globalAlpha = 1;
      if (onPath.has(i + ',' + j)) { ctx.strokeStyle = text; ctx.lineWidth = 2; ctx.strokeRect(cs * (j + 1) + 1.5, cs * (i + 1) + 1.5, cs - 3, cs - 3); }
    }
  }
  function align() {
    if (!abox) return;
    const clean = (s) => s.toUpperCase().replace(/[^ACGT]/g, '').slice(0, 30);
    const a = clean($('#al-a', abox).value), b = clean($('#al-b', abox).value);
    const M = +$('#al-m', abox).value, X = +$('#al-x', abox).value, G = +$('#al-g', abox).value;
    $('#al-m-o', abox).textContent = '+' + M; $('#al-x-o', abox).textContent = X; $('#al-g-o', abox).textContent = G;
    if (!a || !b) return;
    const r = nw(a, b, M, X, G);
    let rowA = '', mid = '', rowB = '', match = 0, gaps = 0;
    for (let k = 0; k < r.A.length; k++) {
      const x = r.A[k], y = r.B[k], cls = x === '-' || y === '-' ? 'g' : x === y ? 'm' : 'x';
      if (cls === 'm') match++; if (cls === 'g') gaps++;
      rowA += `<span class="${cls}">${x}</span>`; rowB += `<span class="${cls}">${y}</span>`;
      mid += `<span>${cls === 'm' ? '|' : cls === 'x' ? '·' : ' '}</span>`;
    }
    $('#al-view', abox).innerHTML = `<div class="align-row">${rowA}</div><div class="align-row mid">${mid}</div><div class="align-row">${rowB}</div>`;
    $('#al-score', abox).textContent = r.score;
    $('#al-id', abox).textContent = Math.round(match / r.A.length * 100) + '%';
    $('#al-gaps', abox).textContent = gaps;
    drawMatrix($('#al-matrix', abox), r, a, b);
  }
  if (abox) {
    abox.addEventListener('input', align);
    abox.addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-preset]'); if (!b) return;
      const [x, y] = PRESETS[b.dataset.preset]; $('#al-a', abox).value = x; $('#al-b', abox).value = y; align();
    });
    addEventListener('resize', align);
    W.onTheme(align);
    align();
  }

  /* ---------- Metagenómica simulada ---------- */
  const TAXA = [
    ['Fusobacterium', '#22c1f1', 24, 10],
    ['Bacteroides', '#4f8cff', 18, 18],
    ['Prevotella', '#7fe0b0', 11, 7],
    ['Blautia', '#b69cff', 12, 5],
    ['Clostridium hiranonis', '#ffd36b', 10, 1],
    ['Faecalibacterium', '#9fe6a0', 8, 2],
    ['Turicibacter', '#ff8fb1', 6, 2],
    ['Escherichia coli', '#ff6b6b', 2, 27],
    ['Streptococcus', '#ff9f43', 2, 18],
    ['Lactobacillus', '#c9d6e2', 3, 6],
  ]; // nombre, color, % sano, % disbiosis (ilustrativos)
  const mbox = $('#lab-meta');
  if (mbox) {
    const cv = $('canvas', mbox), ctx = cv.getContext('2d');
    let dys = 0, counts = new Array(TAXA.length).fill(0), unk = 0, total = 0, reads = [], raf = 0, queue = 0;
    const mix = () => { const w = TAXA.map((t) => t[2] * (1 - dys) + t[3] * dys), s = w.reduce((a, b) => a + b, 0); return w.map((x) => x / s); };
    function size() { const dpr = Math.min(2, devicePixelRatio || 1); cv.width = cv.clientWidth * dpr; cv.height = cv.clientHeight * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); addEventListener('resize', () => { size(); if (!raf) frame(); });
    function spawn() {
      const p = mix(); let r = Math.random(), k = 0;
      const isUnk = Math.random() < 0.06;
      if (!isUnk) { while (r > p[k] && k < p.length - 1) { r -= p[k]; k++; } }
      const h = cv.clientHeight;
      reads.push({ k: isUnk ? -1 : k, x: 30, y: h / 2 + (Math.random() - .5) * 60, ty: isUnk ? h - 14 : 14 + (k + .5) * ((h - 28) / TAXA.length), t: 0, len: 14 + Math.random() * 16 });
    }
    function frame() {
      raf = 0;
      const w = cv.clientWidth, h = cv.clientHeight;
      ctx.clearRect(0, 0, w, h);
      // tubo de muestra
      ctx.fillStyle = W.day() ? '#e4edf7' : '#101b29'; ctx.fillRect(10, h / 2 - 50, 40, 100);
      ctx.strokeStyle = W.day() ? '#9fb4ca' : 'rgba(160,205,235,.3)'; ctx.strokeRect(10, h / 2 - 50, 40, 100);
      // casillas de destino
      const bx = w - 18;
      TAXA.forEach((t, k) => { const y = 14 + (k + .5) * ((h - 28) / TAXA.length); ctx.fillStyle = t[1]; ctx.globalAlpha = .9; ctx.beginPath(); ctx.arc(bx, y, 5, 0, 7); ctx.fill(); });
      ctx.globalAlpha = .5; ctx.fillStyle = W.day() ? '#5a6f84' : '#6b8193'; ctx.beginPath(); ctx.arc(bx, h - 14, 5, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      if (queue > 0) { const n = Math.min(queue, 4); for (let i = 0; i < n; i++) spawn(); queue -= n; }
      reads = reads.filter((r) => {
        r.t += W.reduced ? 1 : 0.025;
        const t = Math.min(1, r.t), ease = 1 - Math.pow(1 - t, 3);
        const x = r.x + (bx - 16 - r.x) * ease, y = r.y + (r.ty - r.y) * ease;
        ctx.strokeStyle = r.k < 0 ? (W.day() ? '#5a6f84' : '#6b8193') : TAXA[r.k][1];
        ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.globalAlpha = .9;
        ctx.beginPath(); ctx.moveTo(x - r.len, y); ctx.lineTo(x, y); ctx.stroke(); ctx.globalAlpha = 1;
        if (t >= 1) { if (r.k < 0) unk++; else counts[r.k]++; total++; return false; }
        return true;
      });
      if (reads.length || queue > 0) { if (total % 8 === 0) bars(); raf = requestAnimationFrame(frame); } else bars();
    }
    function bars() {
      const p = mix(), clas = total - unk;
      $('#meta-bars', mbox).innerHTML = TAXA.map((t, k) => {
        const obs = clas ? counts[k] / clas : 0;
        return `<li><em>${t[0]}</em><span class="bar" style="--c:${t[1]}"><i style="width:${obs * 100 * 2.5}%"></i></span><span>${clas ? (obs * 100).toFixed(0) + '%' : '—'}</span></li>`;
      }).join('');
      const err = clas ? TAXA.reduce((s, t, k) => s + Math.abs(counts[k] / clas - p[k]), 0) / 2 : 1;
      $('#meta-total', mbox).textContent = total;
      $('#meta-unk', mbox).textContent = total ? Math.round(unk / total * 100) + '%' : '—';
      $('#meta-err', mbox).textContent = clas ? Math.round(err * 100) + '%' : '—';
    }
    function go(n) { queue += n; if (!raf) raf = requestAnimationFrame(frame); }
    mbox.addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-act]'); if (!b) return;
      if (b.dataset.act === 'seq') go(+b.dataset.n);
      else { counts.fill(0); unk = 0; total = 0; reads = []; queue = 0; bars(); frame(); }
    });
    $('#meta-dys', mbox).addEventListener('input', (ev) => {
      dys = +ev.target.value / 100;
      $('#meta-dys-o', mbox).textContent = dys < .25 ? W.tx('sano', 'healthy') : dys < .7 ? W.tx('alterado', 'altered') : W.tx('disbiosis', 'dysbiosis');
      counts.fill(0); unk = 0; total = 0; reads = []; bars();
    });
    W.onLang(() => { $('#meta-dys', mbox).dispatchEvent(new Event('input')); });
    W.onTheme(() => { if (!raf) frame(); });
    $('#meta-dys', mbox).dispatchEvent(new Event('input')); frame();
  }
})();
