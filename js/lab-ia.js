/* ===========================================================
   Laboratorio de IA
   1) Mapa de embeddings: palabras clínicas como vectores de 8
      dimensiones hechos a mano, proyectados a 2D con PCA.
   2) La siguiente palabra: probabilidades, temperatura y muestreo.
   =========================================================== */
(function () {
  'use strict';
  const W = window.W, $ = (s, el = document) => el.querySelector(s);
  const e = W.esc;

  /* dimensiones: digestivo, endocrino, renal, piel, corazón, fármaco, gato, perro */
  const DIMS = { es: ['digestivo', 'endocrino', 'renal', 'piel', 'corazón', 'fármaco', 'gato', 'perro'], en: ['digestive', 'endocrine', 'renal', 'skin', 'heart', 'drug', 'cat', 'dog'] };
  const GROUPS = {
    dig: { c: '#22c1f1', es: 'Digestivo', en: 'Digestive' },
    end: { c: '#ffb46b', es: 'Endocrino', en: 'Endocrine' },
    ren: { c: '#7fe0b0', es: 'Renal', en: 'Renal' },
    der: { c: '#ff8fb1', es: 'Dermatología', en: 'Dermatology' },
    car: { c: '#b69cff', es: 'Cardiología', en: 'Cardiology' },
    esp: { c: '#c9d6e2', es: 'Especie', en: 'Species' },
  };
  const WORDS = [
    ['vómito', 'vomiting', 'dig', [1, 0, .1, 0, 0, 0, .15, .15]],
    ['diarrea', 'diarrhoea', 'dig', [1, 0, 0, 0, 0, 0, .15, .2]],
    ['gastroenteritis', 'gastroenteritis', 'dig', [.95, 0, 0, 0, 0, 0, .1, .25]],
    ['pancreatitis', 'pancreatitis', 'dig', [.8, .35, 0, 0, 0, 0, .15, .3]],
    ['maropitant', 'maropitant', 'dig', [.65, 0, 0, 0, 0, .9, .2, .3]],
    ['diabetes', 'diabetes', 'end', [0, 1, .25, 0, 0, 0, .5, .35]],
    ['insulina', 'insulin', 'end', [0, .9, 0, 0, 0, .75, .4, .3]],
    ['hipertiroidismo', 'hyperthyroidism', 'end', [.15, .9, .2, 0, .35, 0, 1, 0]],
    ['Cushing', 'Cushing’s', 'end', [0, .9, 0, .35, 0, 0, 0, .9]],
    ['poliuria', 'polyuria', 'ren', [0, .55, .8, 0, 0, 0, .3, .3]],
    ['enfermedad renal crónica', 'chronic kidney disease', 'ren', [0, .1, 1, 0, .1, 0, .65, .25]],
    ['creatinina', 'creatinine', 'ren', [0, .1, .95, 0, 0, 0, .3, .3]],
    ['dermatitis atópica', 'atopic dermatitis', 'der', [0, 0, 0, 1, 0, 0, .2, .85]],
    ['prurito', 'pruritus', 'der', [0, 0, 0, .95, 0, 0, .3, .4]],
    ['oclacitinib', 'oclacitinib', 'der', [0, 0, 0, .8, 0, .9, 0, .6]],
    ['otitis', 'otitis', 'der', [0, 0, 0, .8, 0, 0, .2, .6]],
    ['soplo', 'murmur', 'car', [0, 0, 0, 0, 1, 0, .3, .35]],
    ['miocardiopatía hipertrófica', 'hypertrophic cardiomyopathy', 'car', [0, 0, 0, 0, .95, 0, 1, 0]],
    ['pimobendán', 'pimobendan', 'car', [0, 0, 0, 0, .8, .9, 0, .6]],
    ['gato', 'cat', 'esp', [.1, .1, .1, .1, .1, 0, 1, 0]],
    ['perro', 'dog', 'esp', [.1, .1, .1, .1, .1, 0, 0, 1]],
  ];
  const norm = (v) => Math.hypot(...v);
  const cos = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0) / (norm(a) * norm(b));

  /* PCA a 2D por iteración de potencias */
  function pca2(vs) {
    const n = vs.length, d = vs[0].length;
    const mean = Array(d).fill(0); vs.forEach((v) => v.forEach((x, i) => (mean[i] += x / n)));
    const X = vs.map((v) => v.map((x, i) => x - mean[i]));
    const C = Array.from({ length: d }, (_, i) => Array.from({ length: d }, (_, j) => X.reduce((s, r) => s + r[i] * r[j], 0) / n));
    const comps = [];
    for (let k = 0; k < 2; k++) {
      let v = Array.from({ length: d }, (_, i) => Math.sin(i * 1.7 + k + 1));
      for (let it = 0; it < 200; it++) {
        let w = C.map((row) => row.reduce((s, x, j) => s + x * v[j], 0));
        comps.forEach((c) => { const p = w.reduce((s, x, i) => s + x * c[i], 0); w = w.map((x, i) => x - p * c[i]); });
        const m = norm(w); v = w.map((x) => x / m);
      }
      comps.push(v);
    }
    return X.map((r) => comps.map((c) => r.reduce((s, x, i) => s + x * c[i], 0)));
  }

  const embBox = $('#lab-embeddings');
  if (embBox) {
    // MDS: parte de la PCA y ajusta las distancias en el plano a (1 − coseno)
    const P = pca2(WORDS.map((w) => w[3]));
    const n = WORDS.length;
    let pos = P.map(([x, y]) => [x, y]);
    const D = WORDS.map((a) => WORDS.map((b) => 1 - cos(a[3], b[3])));
    for (let it = 0; it < 600; it++) {
      const lr = 0.05 * (1 - it / 600) + 0.005;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        if (i === j) continue;
        const dx = pos[j][0] - pos[i][0], dy = pos[j][1] - pos[i][1], d = Math.hypot(dx, dy) || 1e-6;
        const target = D[i][j] * 1.4 + 0.08;
        const f = lr * (d - target) / d * (D[i][j] < 0.35 ? 1.5 : 1);
        pos[i][0] += dx * f / 2; pos[i][1] += dy * f / 2;
      }
    }
    const xs = pos.map((p) => p[0]), ys = pos.map((p) => p[1]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    pos = pos.map(([x, y]) => [12 + 76 * (x - x0) / (x1 - x0 || 1), 8 + 84 * (y - y0) / (y1 - y0 || 1)]);
    // separa etiquetas que se pisan (las etiquetas son anchas: se pesa más la distancia vertical)
    for (let it = 0; it < 200; it++) for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const wi = (WORDS[i][0].length + WORDS[j][0].length) * 0.55 + 4;
      const dx = pos[j][0] - pos[i][0], dy = pos[j][1] - pos[i][1];
      if (Math.abs(dx) < wi && Math.abs(dy) < 7) {
        const push = (7 - Math.abs(dy)) / 2 * 0.6;
        const sy = dy >= 0 ? 1 : -1; pos[i][1] -= sy * push; pos[j][1] += sy * push;
        const pushx = (wi - Math.abs(dx)) / 2 * 0.15, sx = dx >= 0 ? 1 : -1; pos[i][0] -= sx * pushx; pos[j][0] += sx * pushx;
      }
    }
    pos.forEach((p) => { p[0] = Math.max(10, Math.min(90, p[0])); p[1] = Math.max(5, Math.min(95, p[1])); });

    const map = $('.emb', embBox);
    let sel = -1;
    function drawMap() {
      const lang = W.lang();
      map.innerHTML = `<svg aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 100 100"></svg>` + WORDS.map((w, i) =>
        `<button type="button" class="emb-word" data-i="${i}" style="left:${pos[i][0]}%;top:${pos[i][1]}%"><i style="background:${GROUPS[w[2]].c}"></i>${e(lang === 'en' ? w[1] : w[0])}</button>`).join('');
      // recoloca en píxeles para que no se pisen ni se salgan, mida lo que mida la pantalla
      const W0 = map.clientWidth, H0 = map.clientHeight;
      const els = [...map.querySelectorAll('.emb-word')];
      const bx = els.map((b) => ({ b, i: +b.dataset.i, w: b.offsetWidth + 6, h: b.offsetHeight + 4, x: pos[+b.dataset.i][0] / 100 * W0, y: pos[+b.dataset.i][1] / 100 * H0 }));
      for (let it = 0; it < 80; it++) {
        for (let a = 0; a < bx.length; a++) for (let c = a + 1; c < bx.length; c++) {
          const A = bx[a], C = bx[c];
          const ox = (A.w + C.w) / 2 - Math.abs(A.x - C.x), oy = (A.h + C.h) / 2 - Math.abs(A.y - C.y);
          if (ox > 0 && oy > 0) {
            if (oy < ox) { const s2 = (A.y <= C.y ? -1 : 1) * oy / 2; A.y += s2; C.y -= s2; }
            else { const s2 = (A.x <= C.x ? -1 : 1) * ox / 2; A.x += s2; C.x -= s2; }
          }
        }
        bx.forEach((o) => { o.x = Math.max(o.w / 2, Math.min(W0 - o.w / 2, o.x)); o.y = Math.max(o.h / 2, Math.min(H0 - o.h / 2, o.y)); });
      }
      bx.forEach((o) => { o.b.style.left = (o.x / W0 * 100) + '%'; o.b.style.top = (o.y / H0 * 100) + '%'; });
      $('#emb-legend', embBox).innerHTML = Object.values(GROUPS).map((g) => `<span><i style="background:${g.c}"></i>${g[lang]}</span>`).join('');
      if (sel > -1) select(sel);
    }
    function select(i) {
      sel = i;
      const lang = W.lang();
      const sims = WORDS.map((w, j) => [j, cos(WORDS[i][3], w[3])]).filter(([j]) => j !== i).sort((a, b) => b[1] - a[1]);
      const near = sims.slice(0, 4), far = sims[sims.length - 1];
      map.classList.add('has-sel');
      map.querySelectorAll('.emb-word').forEach((b) => {
        const j = +b.dataset.i;
        b.classList.toggle('is-sel', j === i);
        b.classList.toggle('is-near', near.some(([k]) => k === j));
      });
      const svg = map.querySelector('svg');
      const px = (k) => parseFloat(map.querySelector(`[data-i="${k}"]`).style.left);
      const py = (k) => parseFloat(map.querySelector(`[data-i="${k}"]`).style.top);
      svg.innerHTML = near.map(([j, s]) => `<line x1="${px(i)}" y1="${py(i)}" x2="${px(j)}" y2="${py(j)}" stroke="var(--cyan)" stroke-width="${0.15 + s * 0.45}" stroke-opacity="${0.35 + s * 0.5}" vector-effect="non-scaling-stroke" style="stroke-width:${1 + s * 2}px"/>`).join('');
      const name = (k) => e(lang === 'en' ? WORDS[k][1] : WORDS[k][0]);
      $('#emb-out', embBox).innerHTML = `<h4>${W.tx('Más cerca de', 'Closest to')} «${name(i)}»</h4>
        <ul class="near-list">${near.map(([j, s]) => `<li><span>${name(j)}</span><span class="bar"><i style="width:${Math.max(0, s) * 100}%"></i></span><span>${Math.round(s * 100)}%</span></li>`).join('')}</ul>
        <p class="lab-tip">${W.tx('Lo más lejano', 'Furthest away')}: ${name(far[0])} (${Math.round(far[1] * 100)}%)</p>
        <p class="vec">[${WORDS[i][3].map((x, k) => `${DIMS[lang][k]} ${x.toFixed(2)}`).join(', ')}]</p>`;
    }
    map.addEventListener('click', (ev) => { const b = ev.target.closest('.emb-word'); if (b) select(+b.dataset.i); });
    W.onLang(drawMap);
    addEventListener('resize', drawMap);
    drawMap();
    select(WORDS.findIndex((w) => w[0] === 'insulina'));
  }

  /* ---------- La siguiente palabra ---------- */
  const PROMPTS = [
    { es: 'Gata de 13 años que adelgaza aunque come más que nunca. Lo primero que sospecho es…', en: '13-year-old cat losing weight despite eating more than ever. My first suspicion is…',
      opts: [['hipertiroidismo', 'hyperthyroidism', .55], ['diabetes mellitus', 'diabetes mellitus', .17], ['linfoma intestinal', 'intestinal lymphoma', .09], ['enfermedad renal', 'kidney disease', .08], ['parásitos', 'parasites', .05], ['estrés', 'stress', .04], ['que está embarazada', 'that she is pregnant', .02]] },
    { es: 'Perro de 9 años con poliuria, polidipsia y…', en: '9-year-old dog with polyuria, polydipsia and…',
      opts: [['polifagia', 'polyphagia', .38], ['pérdida de peso', 'weight loss', .2], ['abdomen abultado', 'pot belly', .14], ['vómitos', 'vomiting', .12], ['alopecia', 'alopecia', .09], ['cojera', 'lameness', .04], ['tos', 'cough', .03]] },
  ];
  const tokBox = $('#lab-token');
  if (tokBox) {
    let pi = 0, temp = 1, last = -1, history = [];
    const probs = () => {
      const o = PROMPTS[pi].opts, w = o.map((x) => Math.pow(x[2], 1 / temp)), s = w.reduce((a, b) => a + b, 0);
      return w.map((x) => x / s);
    };
    function draw() {
      const lang = W.lang(), P = PROMPTS[pi], pr = probs();
      const pick = last > -1 ? `<span class="gen">${e(lang === 'en' ? P.opts[last][1] : P.opts[last][0])}</span>` : '<span style="opacity:.4">▍</span>';
      $('#tok-prompt', tokBox).innerHTML = `${e(P[lang])} ${pick}`;
      $('#tok-probs', tokBox).innerHTML = P.opts.map((o, i) => `<li class="${i === last ? 'is-pick' : ''}"><span>${e(lang === 'en' ? o[1] : o[0])}</span><span class="bar"><i style="width:${pr[i] * 100}%"></i></span><span>${(pr[i] * 100).toFixed(pr[i] < .1 ? 1 : 0)}%</span></li>`).join('');
      $('#tok-temp-out', tokBox).textContent = temp.toFixed(1);
      const rare = history.filter((h) => P.opts[h][2] < .06).length;
      $('#tok-hist', tokBox).innerHTML = history.length
        ? `${W.tx('Últimas respuestas', 'Last answers')}: ${history.map((h) => e(lang === 'en' ? P.opts[h][1] : P.opts[h][0])).join(', ')}.<br>${rare ? `<strong>${rare}</strong> ${W.tx('de ellas eran muy poco probables: así suena una alucinación, con la misma seguridad que una respuesta buena.', 'of them were very unlikely: that is what a hallucination sounds like, just as confident as a good answer.')}` : W.tx('Todas razonables por ahora. Sube la temperatura y vuelve a generar.', 'All reasonable so far. Turn up the temperature and generate again.')}`
        : W.tx('Pulsa «Generar» varias veces.', 'Press “Generate” several times.');
    }
    tokBox.addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-act]'); if (!b) return;
      if (b.dataset.act === 'gen') {
        const pr = probs(); let r = Math.random(), i = 0; while (r > pr[i] && i < pr.length - 1) { r -= pr[i]; i++; }
        last = i; history = [i, ...history].slice(0, 8);
      } else if (b.dataset.act === 'prompt') {
        pi = +b.dataset.p; last = -1; history = [];
        tokBox.querySelectorAll('[data-act=prompt]').forEach((x) => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', x === b); });
      }
      draw();
    });
    $('#tok-temp', tokBox).addEventListener('input', (ev) => { temp = +ev.target.value; draw(); });
    W.onLang(draw);
    draw();
  }
})();
