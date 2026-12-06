/* ===========================================================
   Wairua · Horizon 2027
   1) Entrada de 18 s: lluvia de código (A C G T, 0 1) que se
      ordena en un latido, una huella y la W de Wairua.
      Verde terminal → cian Wairua. Se puede saltar (botón o Esc)
      y no se reproduce con prefers-reduced-motion.
   2) Lluvia tenue de fondo en la portada.
   3) Revelado de secciones al llegar a ellas.
   No guarda nada en el navegador.
   =========================================================== */
(function () {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const W = window.W || { tx: (es) => es, reduced: false, day: () => false, onLang() {}, onTheme() {} };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const GLYPHS = 'ACGTACGTACGTACGT0101UN+-<>/{}=*';
  const glyph = () => GLYPHS[(Math.random() * GLYPHS.length) | 0];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = (t) => t * t * (3 - 2 * t);

  /* ---------------- 1) Entrada ---------------- */
  const intro = $('#hz-intro'), cv = $('#hz-canvas');
  const capBox = $('#hz-cap'), capK = $('#hz-cap-k'), capT = $('#hz-cap-t'), bar = $('#hz-bar');
  const TOTAL = 18;
  const PHASES = [
    { t: 0, shape: null, k: ['pasado · 2022', 'past · 2022'], s: ['La IA aprendió a escribir.', 'AI learned to write.'] },
    { t: 3.6, shape: 'ecg', k: ['presente · 2026', 'present · 2026'], s: ['Ahora razona, actúa y demuestra teoremas.', 'Now it reasons, acts and proves theorems.'] },
    { t: 7.8, shape: 'paw', k: ['la pregunta', 'the question'], s: ['¿Quién construirá la IA de la veterinaria?', 'Who will build the AI of veterinary medicine?'] },
    { t: 12, shape: 'w', k: ['futuro · 2027', 'future · 2027'], s: ['Construyámosla nosotros.', 'Let us build it ourselves.'] },
  ];
  const FADE_AT = 16.6;
  let raf = 0, running = false, wImg = null;

  function shapePoints(kind, w, h) {
    /* Dibuja la forma en un lienzo pequeño y devuelve puntos (0..1) de sus píxeles opacos */
    const c = document.createElement('canvas');
    const cw = 320, ch = kind === 'ecg' ? 110 : kind === 'w' ? 128 : 300;
    c.width = cw; c.height = ch;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.fillStyle = g.strokeStyle = '#fff';
    if (kind === 'ecg') {
      g.lineWidth = 3.2; g.lineJoin = 'round'; g.beginPath();
      const beat = [[0, 0], [.18, 0], [.24, -.12], [.3, 0], [.38, 0], [.42, .14], [.47, -.92], [.52, .34], [.57, 0], [.68, 0], [.76, -.2], [.84, 0], [1, 0]];
      for (let b = 0; b < 2; b++) beat.forEach(([x, y], i) => {
        const px = (b + x) * cw / 2, py = ch * .6 + y * ch * .55;
        if (b === 0 && i === 0) g.moveTo(px, py); else g.lineTo(px, py);
      });
      g.stroke();
    } else if (kind === 'paw') {
      const e = (x, y, rx, ry, r) => { g.beginPath(); g.ellipse(x * cw, y * ch, rx * cw, ry * ch, r, 0, 7); g.fill(); };
      e(.5, .66, .2, .19, 0); e(.36, .75, .1, .1, 0); e(.64, .75, .1, .1, 0);
      e(.2, .42, .075, .105, -.35); e(.39, .25, .08, .115, -.1); e(.61, .25, .08, .115, .1); e(.8, .42, .075, .105, .35);
    } else {
      let ok = false;
      if (wImg && wImg.naturalWidth) {
        try { g.drawImage(wImg, 0, 0, cw, ch); g.getImageData(0, 0, 1, 1); ok = true; } catch (e) { ok = false; }
      }
      if (!ok) { /* con file:// el lienzo queda bloqueado: W tipográfica */
        g.clearRect(0, 0, cw, ch); g.font = 'italic 150px "Instrument Serif",Georgia,serif';
        g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('W', cw / 2, ch / 2 + 8);
      }
    }
    const d = g.getImageData(0, 0, cw, ch).data, pts = [];
    const step = kind === 'ecg' ? 1 : 2;
    for (let y = 0; y < ch; y += step) for (let x = 0; x < cw; x += step) if (d[(y * cw + x) * 4 + 3] > 110) pts.push([x / cw, y / ch]);
    /* Encaja la forma en la pantalla */
    const ar = cw / ch;
    let bw = Math.min(w * (kind === 'ecg' ? .86 : kind === 'w' ? .62 : .34), kind === 'ecg' ? 1100 : kind === 'w' ? 760 : 380);
    let bh = bw / ar;
    const maxH = h * (kind === 'paw' ? .46 : .4);
    if (bh > maxH) { bh = maxH; bw = bh * ar; }
    const ox = (w - bw) / 2, oy = h * .42 - bh / 2;
    for (let i = pts.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [pts[i], pts[j]] = [pts[j], pts[i]]; }
    return pts.map(([x, y]) => [ox + x * bw, oy + y * bh]);
  }

  function play() {
    if (!intro || !cv || running) return;
    running = true;
    intro.hidden = false; intro.classList.remove('is-out');
    document.body.classList.add('hz-lock');
    const g = cv.getContext('2d');
    let w = 0, h = 0, dpr = 1, parts = [], shapes = {}, cell = 16;

    function build() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = intro.clientWidth; h = intro.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
      cell = w < 600 ? 13 : 16;
      const n = clamp(Math.round(w * h / 620), 650, 2200);
      shapes = { ecg: shapePoints('ecg', w, h), paw: shapePoints('paw', w, h), w: shapePoints('w', w, h) };
      const cols = Math.ceil(w / cell);
      parts = Array.from({ length: n }, (_, i) => {
        const cx = ((Math.random() * cols) | 0) * cell + cell / 2;
        return { cx, x: cx, y: Math.random() * h * 1.2 - h * .2, v: 2.2 + Math.random() * 5.5, ch: glyph(), i, a: .35 + Math.random() * .65 };
      });
      g.fillStyle = '#02060a'; g.fillRect(0, 0, w, h);
    }
    build();
    const onResize = () => build();
    addEventListener('resize', onResize);

    let t0 = performance.now(), phase = -1;
    function setCap(i) {
      capBox.classList.remove('is-on');
      setTimeout(() => {
        const p = PHASES[i];
        capK.textContent = W.tx(p.k[0], p.k[1]); capT.textContent = W.tx(p.s[0], p.s[1]);
        capBox.style.setProperty('--capc', i >= 3 ? '#22c1f1' : '#58f0a0');
        capBox.classList.add('is-on');
      }, phase <= 0 && i === 0 ? 250 : 420);
    }

    function frame(now) {
      const t = (now - t0) / 1000;
      if (t >= TOTAL) return stop();
      let pi = 0; for (let i = 0; i < PHASES.length; i++) if (t >= PHASES[i].t) pi = i;
      if (pi !== phase) { setCap(pi); phase = pi; }
      if (t > FADE_AT) capBox.classList.remove('is-on');
      bar.style.setProperty('--p', (t / TOTAL).toFixed(4));

      const ph = PHASES[pi], pts = ph.shape ? shapes[ph.shape] : null;
      const since = t - ph.t;
      const mix = ease(clamp((t - 11.6) / 2.6, 0, 1));          /* verde → cian */
      const r = Math.round(88 + (34 - 88) * mix), gg = Math.round(240 + (193 - 240) * mix), b = Math.round(160 + (241 - 160) * mix);
      const pull = pts ? .035 + .09 * ease(clamp(since / 1.6, 0, 1)) : 0;
      const sweep = ph.shape === 'ecg' ? ((since * .42) % 1.25) * w : -999;
      const fade = t > FADE_AT ? 1 - (t - FADE_AT) / (TOTAL - FADE_AT) : 1;

      g.fillStyle = pts ? 'rgba(2,6,10,.26)' : 'rgba(2,6,10,.13)';
      g.fillRect(0, 0, w, h);
      g.font = '600 ' + (cell - 2) + 'px ui-monospace,Menlo,Consolas,monospace';
      g.textAlign = 'center'; g.textBaseline = 'middle';

      for (let k = 0; k < parts.length; k++) {
        const p = parts[k];
        const target = pts && p.i < pts.length ? pts[p.i] : null;
        if (Math.random() < .03) p.ch = glyph();
        let alpha;
        if (target) {
          p.x += (target[0] - p.x) * pull; p.y += (target[1] - p.y) * pull;
          alpha = .55 + .45 * p.a;
          if (sweep > -900) { const dx = Math.abs(target[0] - sweep); alpha = dx < 70 ? 1 : .32 + .3 * p.a; }
          const hot = sweep > -900 ? Math.abs(target[0] - sweep) < 26 : Math.random() < .012;
          g.fillStyle = hot ? 'rgba(235,255,250,' + fade + ')' : 'rgba(' + r + ',' + gg + ',' + b + ',' + (alpha * fade).toFixed(3) + ')';
        } else {
          p.x += (p.cx - p.x) * .08; p.y += p.v * (pts ? .55 : 1);
          if (p.y > h + 20) { p.y = -20 - Math.random() * 120; p.ch = glyph(); }
          alpha = (pts ? .16 : .5) * p.a + (pts ? .05 : .2);
          g.fillStyle = 'rgba(' + r + ',' + gg + ',' + b + ',' + (alpha * fade).toFixed(3) + ')';
        }
        g.fillText(p.ch, p.x, p.y);
      }
      raf = requestAnimationFrame(frame);
    }

    function stop() {
      if (!running) return;
      running = false;
      cancelAnimationFrame(raf);
      removeEventListener('resize', onResize);
      removeEventListener('keydown', onKey);
      intro.classList.add('is-out');
      document.body.classList.remove('hz-lock');
      setTimeout(() => { if (!running) intro.hidden = true; }, 950);
    }
    function onKey(e) { if (e.key === 'Escape') stop(); }
    addEventListener('keydown', onKey);
    $('#hz-skip').onclick = stop;
    raf = requestAnimationFrame((n) => { t0 = n; frame(n); });
  }

  if (intro && !reduced) {
    wImg = new Image();
    let started = false;
    const go = () => { if (!started) { started = true; play(); } };
    wImg.onload = go; wImg.onerror = go;
    wImg.src = intro.dataset.w;
    setTimeout(go, 700);
  }
  const replay = $('#hz-replay');
  if (replay) { if (reduced) replay.hidden = true; else replay.addEventListener('click', play); }

  /* ---------------- 2) Lluvia tenue de la portada ---------------- */
  const hero = $('#hz-rain');
  if (hero && !reduced) {
    const g = hero.getContext('2d');
    let w = 0, h = 0, drops = [], last = 0, seen = true;
    const size = () => {
      w = hero.clientWidth; h = hero.clientHeight; hero.width = w; hero.height = h;
      drops = Array.from({ length: Math.ceil(w / 18) }, () => Math.random() * -60);
    };
    size(); addEventListener('resize', size);
    if ('IntersectionObserver' in window) new IntersectionObserver((e) => { seen = e[0].isIntersecting; }).observe(hero);
    const tick = (now) => {
      requestAnimationFrame(tick);
      if (!seen || document.hidden || running || now - last < 70) return;
      last = now;
      const day = W.day();
      g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.09)'; g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'source-over';
      g.font = '600 13px ui-monospace,Menlo,Consolas,monospace'; g.textAlign = 'center';
      g.fillStyle = day ? 'rgba(11,108,192,.75)' : 'rgba(34,193,241,.8)';
      for (let i = 0; i < drops.length; i++) {
        if (drops[i] > 0) g.fillText(glyph(), i * 18 + 9, drops[i] * 18);
        drops[i] += 1;
        if (drops[i] * 18 > h && Math.random() > .96) drops[i] = Math.random() * -30;
      }
    };
    requestAnimationFrame(tick);
  }

  /* ---------------- 3) Revelado ---------------- */
  const rev = $$('.hz-reveal');
  if (reduced || !('IntersectionObserver' in window)) rev.forEach((el) => el.classList.add('is-seen'));
  else {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-seen'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    rev.forEach((el) => io.observe(el));
  }
})();
