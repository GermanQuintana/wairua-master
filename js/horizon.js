/* ===========================================================
   Wairua · Horizon 2027
   1) Entrada de 18 s: lluvia ligera de código, un electro de
      neón que recorre la pantalla, una huella trazada a línea y
      la W de Wairua, que acaba siendo el logo real. Con sonido
      opcional (el navegador solo lo permite tras un clic).
      Se puede saltar (botón o Esc) y no corre con movimiento reducido.
   2) Lluvia tenue de fondo en la portada.
   3) Revelado de secciones, brillo que sigue al ratón y un latido
      que cruza de vez en cuando el borde inferior.
   4) Cronograma desplegable y mascotas de píxeles del hackatón.
   5) Un golpe de rueda o de tecla lleva a la sección siguiente.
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

  /* Un latido de electro en coordenadas 0..1 (x) y -1..1 (y, hacia arriba negativo) */
  const BEAT = [[0, 0], [.16, 0], [.2, -.05], [.235, -.11], [.27, -.05], [.3, 0], [.4, 0], [.425, .1], [.455, -1], [.49, .3], [.515, 0], [.63, 0], [.68, -.08], [.73, -.2], [.78, -.08], [.82, 0], [1, 0]];
  function ecgPath(n, beats) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = Math.min(i / n * beats, beats - 1e-6), b = Math.floor(u), x = u - b;
      let k = 0; while (k < BEAT.length - 2 && BEAT[k + 1][0] < x) k++;
      const a = BEAT[k], c = BEAT[k + 1], f = (x - a[0]) / (c[0] - a[0] || 1);
      out.push([i / n, a[1] + (c[1] - a[1]) * f]);
    }
    return out;
  }

  /* ---------------- Sonido (Web Audio, sin archivos) ---------------- */
  let ac = null, soundOn = true;
  function audioReady() {
    if (!soundOn) return false;
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { return false; }
    return ac && ac.state === 'running';
  }
  function tone(freq, dur, vol, type, glide) {
    if (!audioReady()) return;
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (glide) o.frequency.exponentialRampToValueAtTime(glide, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + .05);
  }
  const beep = () => tone(392, .16, .06, 'sine');                 /* monitor, grave y corto */
  const thump = () => { tone(82, .2, .16, 'sine', 44); setTimeout(() => tone(70, .22, .12, 'sine', 40), 190); };
  function swell() {
    if (!audioReady()) return;
    [196, 293.66, 392].forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
      o.type = i ? 'sine' : 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.035, t + 1.4); g.gain.linearRampToValueAtTime(0, t + 4.2);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 4.3);
    });
  }

  /* ---------------- 1) Entrada ---------------- */
  const intro = $('#hz-intro'), cv = $('#hz-canvas');
  const capBox = $('#hz-cap'), capK = $('#hz-cap-k'), capT = $('#hz-cap-t'), bar = $('#hz-bar'), sndBtn = $('#hz-sound');
  const TOTAL = 18;
  const PHASES = [
    { t: 0, shape: null, k: ['pasado · 2022', 'past · 2022'], s: ['La IA aprendió a escribir.', 'AI learned to write.'] },
    { t: 3.6, shape: 'ecg', k: ['presente · 2026', 'present · 2026'], s: ['Ahora razona, actúa y demuestra teoremas.', 'Now it reasons, acts and proves theorems.'] },
    { t: 7.8, shape: 'paw', k: ['la pregunta', 'the question'], s: ['¿Quién construirá la IA de la veterinaria?', 'Who will build the AI of veterinary medicine?'] },
    { t: 12, shape: 'w', k: ['futuro · 2027', 'future · 2027'], s: ['Construyámosla juntos.', 'Let us build it together.'] },
  ];
  const FADE_AT = 16.6;
  let raf = 0, running = false, wImg = null;

  function syncSound() {
    if (!sndBtn) return;
    const live = soundOn && ac && ac.state === 'running';
    sndBtn.setAttribute('aria-pressed', live ? 'true' : 'false');
    sndBtn.textContent = live ? W.tx('Quitar sonido', 'Turn sound off') : W.tx('Activar sonido', 'Turn sound on');
  }
  if (sndBtn) sndBtn.addEventListener('click', () => {
    const live = soundOn && ac && ac.state === 'running';
    soundOn = !live;
    if (soundOn) { audioReady(); setTimeout(() => { beep(); syncSound(); }, 80); } else if (ac) ac.suspend();
    syncSound();
  });

  function wPoints(w, h, max) {
    /* Contorno de la W real, como puntos de pantalla */
    const c = document.createElement('canvas'), cw = 360, ch = 145;
    c.width = cw; c.height = ch;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#fff';
    let ok = false;
    if (wImg && wImg.naturalWidth) { try { g.drawImage(wImg, 0, 0, cw, ch); g.getImageData(0, 0, 1, 1); ok = true; } catch (e) { ok = false; } }
    if (!ok) { /* con file:// el lienzo queda bloqueado: W tipográfica */
      g.clearRect(0, 0, cw, ch); g.font = 'italic 170px "Instrument Serif",Georgia,serif';
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('W', cw / 2, ch / 2 + 8);
    }
    const d = g.getImageData(0, 0, cw, ch).data, on = (x, y) => x >= 0 && y >= 0 && x < cw && y < ch && d[(y * cw + x) * 4 + 3] > 110;
    let pts = [];
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) if (on(x, y) && (!on(x - 1, y) || !on(x + 1, y) || !on(x, y - 1) || !on(x, y + 1))) pts.push([x / cw, y / ch]);
    if (pts.length > max) { const k = pts.length / max; pts = Array.from({ length: max }, (_, i) => pts[(i * k) | 0]); }
    let bw = Math.min(w * .5, 620), bh = bw * ch / cw;
    if (bh > h * .36) { bh = h * .36; bw = bh * cw / ch; }
    const ox = (w - bw) / 2, oy = h * .4 - bh / 2;
    for (let i = pts.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [pts[i], pts[j]] = [pts[j], pts[i]]; }
    return { pts: pts.map(([x, y]) => [ox + x * bw, oy + y * bh]), box: [ox, oy, bw, bh] };
  }

  /* Huella a línea: almohadilla de tres lóbulos y cuatro dedos */
  function pawPaths(cx, cy, s) {
    const P = (x, y) => [cx + (x - .5) * s, cy + (y - .55) * s];
    const pad = new Path2D(), p = P(.5, .5); pad.moveTo(p[0], p[1]);
    const C = (a, b, c, d, e, f) => { const q = P(a, b), r = P(c, d), u = P(e, f); pad.bezierCurveTo(q[0], q[1], r[0], r[1], u[0], u[1]); };
    C(.62, .5, .7, .6, .76, .71); C(.83, .83, .77, .95, .65, .93); C(.59, .92, .56, .88, .5, .88);
    C(.44, .88, .41, .92, .35, .93); C(.23, .95, .17, .83, .24, .71); C(.3, .6, .38, .5, .5, .5); pad.closePath();
    const toe = (x, y, rx, ry, rot) => { const t = new Path2D(), q = P(x, y); t.ellipse(q[0], q[1], rx * s, ry * s, rot, 0, Math.PI * 2); return t; };
    return [pad, toe(.165, .43, .072, .108, -.42), toe(.37, .2, .078, .122, -.13), toe(.63, .2, .078, .122, .13), toe(.835, .43, .072, .108, .42)];
  }

  function play() {
    if (!intro || !cv || running) return;
    running = true;
    intro.hidden = false; intro.classList.remove('is-out');
    document.body.classList.add('hz-lock');
    const g = cv.getContext('2d'), logo = $('#hz-intro-w');
    if (logo) logo.classList.remove('is-on');
    audioReady(); setTimeout(syncSound, 150);
    let w = 0, h = 0, dpr = 1, parts = [], wShape = null, ecg = [], paw = [], cell = 22, pawSize = 0;
    const fired = {};

    function build() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = intro.clientWidth; h = intro.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
      cell = w < 600 ? 18 : 24;
      const n = clamp(Math.round(w * h / 1000), 560, 1200);
      wShape = wPoints(w, h, n);
      if (logo) { const b = wShape.box; logo.style.cssText = 'left:' + b[0] + 'px;top:' + b[1] + 'px;width:' + b[2] + 'px;height:' + b[3] + 'px'; }
      const ew = Math.min(w * .84, 1180), ex = (w - ew) / 2, ey = h * .42, amp = Math.min(h * .2, 150);
      ecg = ecgPath(520, 3).map(([x, y]) => [ex + x * ew, ey + y * amp]);
      pawSize = Math.min(w * .3, h * .42, 340);
      paw = pawPaths(w / 2, h * .4, pawSize);
      const cols = Math.ceil(w / cell);
      parts = Array.from({ length: n }, (_, i) => {
        const cx = ((Math.random() * cols) | 0) * cell + cell / 2;
        return { cx, x: cx, y: Math.random() * h * 1.2 - h * .2, v: 2.4 + Math.random() * 4.5, ch: glyph(), i, a: .4 + Math.random() * .6, rain: i % 4 === 0, dot: 0 };
      });
      g.fillStyle = '#02060a'; g.fillRect(0, 0, w, h);
    }
    build();
    const onResize = () => build();
    addEventListener('resize', onResize);

    let t0 = performance.now(), phase = -1, lastHead = 0;
    function setCap(i) {
      capBox.classList.remove('is-on');
      setTimeout(() => {
        const p = PHASES[i];
        capK.textContent = W.tx(p.k[0], p.k[1]); capT.textContent = W.tx(p.s[0], p.s[1]);
        capBox.style.setProperty('--capc', i >= 3 ? '#22c1f1' : '#58f0a0');
        capBox.classList.add('is-on');
      }, i === 0 ? 250 : 420);
    }
    const once = (k, fn) => { if (!fired[k]) { fired[k] = 1; fn(); } };
    const neon = (col, blur, width) => { g.strokeStyle = col; g.shadowColor = col; g.shadowBlur = blur; g.lineWidth = width; g.lineJoin = g.lineCap = 'round'; };

    function drawEcg(since, alpha) {
      /* línea base tenue y un tramo brillante que avanza, como en un monitor */
      const n = ecg.length - 1, head = (since * .44) % 1.18, hi = Math.min(n, Math.floor(head * n));
      g.save();
      neon('rgba(88,240,160,' + (.24 * alpha).toFixed(3) + ')', 0, 1.4);
      g.beginPath(); ecg.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke();
      const tail = Math.floor(n * .5), from = Math.max(0, hi - tail), steps = 9;
      for (let s = 0; s < steps; s++) {
        const a = from + Math.floor((hi - from) * s / steps), b = from + Math.floor((hi - from) * (s + 1) / steps);
        if (b <= a) continue;
        const k = (s + 1) / steps;
        neon('rgba(88,240,160,' + ((.18 + .82 * k) * alpha).toFixed(3) + ')', 10 + 18 * k, 2 + 1.8 * k);
        g.beginPath(); g.moveTo(ecg[a][0], ecg[a][1]); for (let i = a + 1; i <= b; i++) g.lineTo(ecg[i][0], ecg[i][1]); g.stroke();
      }
      if (head <= 1) { g.shadowColor = '#b8ffe0'; g.shadowBlur = 22; g.fillStyle = 'rgba(235,255,245,' + alpha.toFixed(3) + ')'; g.beginPath(); g.arc(ecg[hi][0], ecg[hi][1], 3.2, 0, 7); g.fill(); }
      g.restore();
      /* pitido al pasar por cada pico R */
      [.455 / 3, 1.455 / 3, 2.455 / 3].forEach((r) => { if (lastHead < r && head >= r) beep(); });
      lastHead = head;
    }

    function drawPaw(since, alpha, rgb) {
      const L = pawSize * 3.2;
      g.save();
      paw.forEach((path, i) => {
        const p = ease(clamp((since - i * .16) / 1.15, 0, 1)); if (p <= 0) return;
        g.shadowBlur = 0; g.fillStyle = 'rgba(' + rgb + ',' + (.07 * p * alpha).toFixed(3) + ')'; g.fill(path);
        g.setLineDash([L * p, L]);
        neon('rgba(' + rgb + ',' + (.35 * alpha).toFixed(3) + ')', 26, 5); g.stroke(path);
        neon('rgba(' + rgb + ',' + alpha.toFixed(3) + ')', 12, 2.2); g.stroke(path);
      });
      g.restore();
    }

    function frame(now) {
      const t = (now - t0) / 1000;
      if (t >= TOTAL) return stop();
      let pi = 0; for (let i = 0; i < PHASES.length; i++) if (t >= PHASES[i].t) pi = i;
      if (pi !== phase) { setCap(pi); phase = pi; }
      if (t > FADE_AT) capBox.classList.remove('is-on');
      if (logo && t > 14.1) logo.classList.add('is-on');
      if (t > 8.5) once('thump', thump);
      if (t > 13.6) once('swell', swell);
      bar.style.setProperty('--p', (t / TOTAL).toFixed(4));

      const ph = PHASES[pi], since = t - ph.t;
      const pts = ph.shape === 'w' ? wShape.pts : null, shaped = !!ph.shape;
      const mix = ease(clamp((t - 10.6) / 2.6, 0, 1));          /* verde → cian */
      const r = Math.round(88 + (34 - 88) * mix), gg = Math.round(240 + (193 - 240) * mix), b = Math.round(160 + (241 - 160) * mix);
      const rgb = r + ',' + gg + ',' + b;
      const pull = pts ? .04 + .1 * ease(clamp(since / 1.4, 0, 1)) : 0;
      const fade = t > FADE_AT ? 1 - (t - FADE_AT) / (TOTAL - FADE_AT) : 1;
      const melt = t > 14.4 ? 1 - ease(clamp((t - 14.4) / 1.4, 0, 1)) : 1;   /* los puntos ceden ante el logo */

      g.fillStyle = shaped ? 'rgba(2,6,10,.34)' : 'rgba(2,6,10,.16)';
      g.fillRect(0, 0, w, h);

      if (ph.shape === 'ecg') drawEcg(since, clamp(Math.min(since / .5, (PHASES[2].t - t) / .5), 0, 1));
      if (t > PHASES[2].t - .1 && t < PHASES[3].t + .7) drawPaw(t - PHASES[2].t, clamp((PHASES[3].t + .7 - t) / .9, 0, 1), rgb);

      g.font = '500 ' + (cell * .6 | 0) + 'px ui-monospace,Menlo,Consolas,monospace';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      for (let k = 0; k < parts.length; k++) {
        const p = parts[k];
        const target = pts && p.i < pts.length ? pts[p.i] : null;
        if (target) {
          p.dot = Math.min(1, p.dot + .05);
          p.x += (target[0] - p.x) * pull; p.y += (target[1] - p.y) * pull;
          const alpha = (.5 + .5 * p.a) * p.dot * melt;
          g.fillStyle = 'rgba(' + rgb + ',' + (alpha * .16 * fade).toFixed(3) + ')'; g.fillRect(p.x - 3, p.y - 3, 6, 6);
          g.fillStyle = 'rgba(' + rgb + ',' + (alpha * fade).toFixed(3) + ')'; g.fillRect(p.x - 1, p.y - 1, 2.2, 2.2);
        } else {
          p.dot = Math.max(0, p.dot - .05);
          p.x += (p.cx - p.x) * .1; p.y += p.v * (shaped ? .5 : 1);
          if (p.y > h + 20) { p.y = -20 - Math.random() * 160; p.ch = glyph(); }
          if (!p.rain) continue;
          if (Math.random() < .04) p.ch = glyph();
          const alpha = (shaped ? .09 : .34 + .4 * p.a) * fade * melt;
          g.fillStyle = 'rgba(' + rgb + ',' + alpha.toFixed(3) + ')';
          g.fillText(p.ch, p.x, p.y);
        }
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
  W.onLang(syncSound);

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

  /* ---------------- 3) Revelado, brillo al pasar el ratón y latido ocasional ---------------- */
  const rev = $$('.hz-reveal');
  if (reduced || !('IntersectionObserver' in window)) rev.forEach((el) => el.classList.add('is-seen'));
  else {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-seen'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    rev.forEach((el) => io.observe(el));
  }

  $$('.hz-card, .hz-plan, .hz-voice, .hz-steps li, .hz-prin, .hz-term').forEach((el) => el.classList.add('hz-glow'));
  if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', (e) => {
    const el = e.target.closest && e.target.closest('.hz-glow'); if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });

  const amb = $('#hz-ambient');
  if (amb && !reduced) {
    const g = amb.getContext('2d'), line = ecgPath(160, 1);
    let w = 0, start = 0, busyAmb = false;
    const size = () => { w = amb.clientWidth; amb.width = w; amb.height = 56; };
    size(); addEventListener('resize', size);
    const run = (now) => {
      if (!start) start = now;
      const p = (now - start) / 2600;
      g.clearRect(0, 0, w, 56);
      if (p >= 1.25) { busyAmb = false; start = 0; return; }
      const span = Math.min(260, w * .3), x0 = -span + (w + span) * p, col = W.day() ? '11,108,192' : '34,193,241';
      g.lineWidth = 1.8; g.lineJoin = g.lineCap = 'round'; g.shadowColor = 'rgba(' + col + ',.9)'; g.shadowBlur = 10;
      const grad = g.createLinearGradient(x0, 0, x0 + span, 0);
      grad.addColorStop(0, 'rgba(' + col + ',0)'); grad.addColorStop(1, 'rgba(' + col + ',.85)');
      g.strokeStyle = grad; g.beginPath();
      line.forEach(([x, y], i) => { const px = x0 + x * span, py = 34 + y * 24; if (i) g.lineTo(px, py); else g.moveTo(px, py); });
      g.stroke();
      requestAnimationFrame(run);
    };
    const again = () => setTimeout(() => {
      if (!document.hidden && !running && !busyAmb) { busyAmb = true; requestAnimationFrame(run); }
      again();
    }, 15000 + Math.random() * 11000);
    again();
  }

  /* ---------------- 4) Cronograma ---------------- */
  const STAGES = [
    { es: '<b>Noviembre de 2022: llega ChatGPT.</b> Conversas, redactas y resumes. Se equivoca con aplomo y no usa herramientas. En clínica: el borrador de una carta a un cliente.',
      en: '<b>November 2022: ChatGPT arrives.</b> You chat, draft and summarise. It gets things wrong confidently and uses no tools. In practice: a draft letter to a client.' },
    { es: '<b>Modelos que piensan antes de responder.</b> Razonan paso a paso y entienden imagen y voz. En clínica: repasar un diferencial complicado o comentar una imagen.',
      en: '<b>Models that think before answering.</b> They reason step by step and understand images and voice. In practice: going over a difficult differential or discussing an image.' },
    { es: '<b>Dejan de solo hablar.</b> Usan el ordenador, programas y conexiones para acabar una tarea de principio a fin. En clínica: conciliar facturas o montar un informe con los datos del laboratorio.',
      en: '<b>They stop just talking.</b> They use the computer, software and connections to finish a task end to end. In practice: reconciling invoices or building a report from lab data.' },
    { es: '<b>Empiezan a producir resultados nuevos:</b> demostraciones matemáticas y modelos biomédicos. Parte sigue en revisión, y lo decimos caso por caso en las dos pantallas siguientes.',
      en: '<b>They start producing new results:</b> mathematical proofs and biomedical models. Some is still under review, and we say so case by case on the next two screens.' },
    { es: '<b>La pregunta ya no es si usarla.</b> Es cómo, con qué datos y bajo el control de quién. Para responderla en tu caso existe Horizon 2027.',
      en: '<b>The question is no longer whether to use it.</b> It is how, with what data and under whose control. Horizon 2027 exists to answer that for your case.' },
  ];
  const time = $('#hz-time'), more = $('#hz-time-more');
  if (time && more) {
    let cur = 3;
    const show = () => {
      more.innerHTML = W.lang && W.lang() === 'en' ? STAGES[cur].en : STAGES[cur].es;
      $$('button', time).forEach((b) => { const on = +b.dataset.i === cur; b.setAttribute('aria-expanded', on); b.parentNode.classList.toggle('is-open', on); });
    };
    time.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; cur = +b.dataset.i; show(); });
    W.onLang(show); show();
  }

  /* ---------------- Mascotas de píxeles del hackatón ---------------- */
  /* Dibujadas aquí, píxel a píxel (media figura y se refleja). Parpadean, mueven la cola
     o las orejas, el perro jadea y el conejo salta; al pulsar la terminal saltan los tres. */
  const petsCv = $('#hz-pets');
  if (petsCv) {
    const PAL = {"K":"#1d1118","W":"#fff6e8","O":"#f0923a","B":"#a8501f","P":"#ff8fa8","R":"#e2362f","Y":"#f7c531","T":"#ff6f7d","E":"#1d1118","G":"#d9cfe6","S":"#ffffff"};
    const SPR = {"perro":{"rows":["...KKKKK","..KOOOOO",".KKOOOOW","KBBKOOOW","KBBKOOWW","KBBKOEWW","KBBKOEWW","KBBKWWWW",".KKKWWWK","...KWWWW","...KWKWW","....KKKK","...KRRRR","..KOOWWY",".KOOWWWW",".KOWWKWW",".KOWWKWW",".KKKKKKK"],"tail":[[[14,14,"K"],[15,13,"K"],[16,12,"K"],[17,11,"K"],[18,11,"K"],[19,12,"K"],[18,13,"K"],[17,14,"K"],[16,15,"K"],[15,16,"K"],[14,16,"K"],[15,14,"O"],[16,13,"O"],[17,12,"W"],[18,12,"W"],[17,13,"O"],[16,14,"O"],[15,15,"O"],[14,15,"O"]],[[14,14,"K"],[15,13,"K"],[16,13,"K"],[17,13,"K"],[18,13,"K"],[19,14,"K"],[18,15,"K"],[17,15,"K"],[16,16,"K"],[15,16,"K"],[14,16,"K"],[15,14,"O"],[16,14,"O"],[17,14,"W"],[18,14,"W"],[16,15,"O"],[15,15,"O"],[14,15,"O"]]]},"gato":{"rows":["..KK....",".KOOK...",".KOPOK..",".KOPOOKK",".KOOOOOO","KOOOOOWW","KOOOOWWW","KOOEOWWW","KOWEWWWW","KWWWWWWP","KWWWWWKW",".KWWWWWK","..KKRRRR","..KWWWWY",".KOWWWWW",".KOWWKWW",".KOWWKWW",".KKKKKKK"],"tail":[[[14,13,"K"],[15,12,"K"],[16,11,"K"],[17,11,"K"],[18,12,"K"],[18,13,"K"],[17,14,"K"],[16,15,"K"],[15,16,"K"],[14,17,"K"],[15,13,"O"],[16,12,"W"],[17,12,"W"],[16,13,"O"],[17,13,"O"],[15,14,"O"],[16,14,"O"],[14,14,"O"],[14,15,"O"],[15,15,"O"],[14,16,"O"]],[[14,14,"K"],[15,13,"K"],[16,13,"K"],[17,13,"K"],[18,14,"K"],[18,15,"K"],[17,16,"K"],[16,17,"K"],[15,17,"K"],[14,17,"K"],[15,14,"O"],[16,14,"W"],[17,14,"W"],[15,15,"O"],[16,15,"O"],[17,15,"O"],[14,15,"O"],[14,16,"O"],[15,16,"O"],[16,16,"O"]]]},"conejo":{"rows":["..KK....",".KWWK...",".KWPK...",".KWPK...",".KWPK...",".KWPWK..",".KWWWKKK",".KWWWWWW","KWWWWWWW","KWWEWWWW","KWWEWWWW","KWPWWWWP","KWWWWWKW",".KWWWWWK","..KKGGGG","..KWWWWW",".KWWWKWW",".KWWWKWW",".KKKKKKK"],"tail":[]}};
    const g = petsCv.getContext('2d'), S = 4, names = ['perro', 'gato', 'conejo'];
    const pets = names.map((n, i) => {
      const sp = SPR[n], rows = sp.rows.map((r) => r + r.split('').reverse().join('')), eyes = [];
      rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] === 'E') eyes.push([x, y]); });
      return { n, rows, eyes, tail: sp.tail, lid: n === 'conejo' ? 'W' : 'O', ears: n === 'perro' ? 0 : (n === 'gato' ? 4 : 6),
        blink: 0, nextBlink: 900 + i * 700, ear: 0, nextEar: 2600 + i * 1300, hop: 0, nextHop: n === 'conejo' ? 3200 : 1e12, heart: 0, f: 0 };
    });
    let w = 0, last = 0, clock = 0;
    const size = () => { w = petsCv.clientWidth; petsCv.width = w; petsCv.height = 104; };
    const px = (x, y, c) => { if (c !== '.') { g.fillStyle = PAL[c]; g.fillRect(x, y, S, S); } };
    function draw() {
      g.clearRect(0, 0, w, 104);
      g.fillStyle = 'rgba(88,240,160,.3)';
      for (let i = 0; i < w; i += 12) g.fillRect(i, 100, 6, 2);
      pets.forEach((p, i) => {
        const ox = Math.round(w * (i + 1) / 4 - 8 * S), hopY = p.hop > 0 ? -Math.round(Math.sin(Math.PI * (1 - p.hop / 420)) * 5) * S : 0;
        const oy = 100 - p.rows.length * S + hopY;
        if (p.tail.length) p.tail[p.f % 2].forEach(([x, y, c]) => px(ox + x * S, oy + y * S, c));
        p.rows.forEach((r, y) => {
          const shift = p.ear > 0 && y < p.ears ? S : 0;                       /* oreja derecha que se mueve */
          for (let x = 0; x < r.length; x++) px(ox + x * S + (x >= 8 ? shift : 0), oy + y * S, r[x]);
        });
        if (p.blink > 0) p.eyes.forEach(([x, y], k) => px(ox + x * S, oy + y * S, k % 2 ? 'K' : p.lid));
        else p.eyes.forEach(([x, y], k) => { if (k % 2 === 0) { g.fillStyle = '#fff'; g.fillRect(ox + x * S + 2, oy + y * S, 2, 2); } });   /* brillo del ojo */
        if (p.n === 'perro' && p.f % 4 < 2) [[7, 10], [8, 10], [7, 11], [8, 11]].forEach(([x, y]) => px(ox + x * S, oy + y * S, 'T'));   /* jadeo */
        if (p.heart > 0) { g.fillStyle = PAL.T; const hx = ox + 13 * S, hy = oy - 16 + Math.round(p.heart / 90);
          [[1, 0], [3, 0], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [1, 2], [2, 2], [3, 2], [2, 3]].forEach(([a, b]) => g.fillRect(hx + a * 3, hy + b * 3, 3, 3)); }
      });
    }
    const jump = () => pets.forEach((p, i) => { p.hop = 420 + i * 90; p.heart = 1100; });
    petsCv.parentNode.addEventListener('click', jump);
    size(); addEventListener('resize', () => { size(); draw(); });
    if (reduced) draw(); else {
      const tick = (now) => {
        requestAnimationFrame(tick);
        const dt = Math.min(200, now - (last || now));
        if (document.hidden || dt < 80) { if (!last) last = now; return; }
        last = now; clock += dt;
        pets.forEach((p) => {
          p.f = Math.floor(clock / 260);
          ['blink', 'ear', 'hop', 'heart'].forEach((k) => { if (p[k] > 0) p[k] = Math.max(0, p[k] - dt); });
          if (clock > p.nextBlink) { p.blink = 150; p.nextBlink = clock + 1800 + Math.random() * 3200; }
          if (p.ears && clock > p.nextEar) { p.ear = 260; p.nextEar = clock + 2500 + Math.random() * 4000; }
          if (clock > p.nextHop) { p.hop = 420; p.nextHop = clock + 3500 + Math.random() * 3500; if (Math.random() < .4) p.heart = 1100; }
        });
        draw();
      };
      requestAnimationFrame(tick);
    }
  }

  /* ---------------- 5) Una sección por gesto ---------------- */
  /* El ajuste por pantalla lo hace CSS (scroll-snap). Esto solo consigue que un golpe de rueda
     o de tecla lleve a la sección siguiente en vez de volver a la actual. Si una sección no
     cabe en la pantalla (zoom, ventana baja), se deja el scroll normal dentro de ella. */
  const screens = $$('.hz-hero, .hz-sec');
  const snapOn = () => !reduced && matchMedia('(min-width:981px) and (min-height:680px)').matches;
  let busy = 0;
  function step(dir) {
    const vh = innerHeight, now = Date.now();
    let cur = 0;
    screens.forEach((el, i) => { if (el.getBoundingClientRect().top <= vh * .5) cur = i; });
    const r = screens[cur].getBoundingClientRect();
    if (dir > 0 && r.bottom > vh + 8) return false;          /* aún queda sección por debajo */
    if (dir < 0 && r.top < -8) return false;                 /* aún queda por arriba */
    const next = screens[cur + dir];
    if (!next) return false;
    if (now < busy) return true;
    busy = now + 750;
    next.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return true;
  }
  addEventListener('wheel', (e) => {
    if (!snapOn() || running || e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
    if (e.target.closest && e.target.closest('textarea, select')) return;
    if (step(e.deltaY > 0 ? 1 : -1)) e.preventDefault();
  }, { passive: false });
  addEventListener('keydown', (e) => {
    if (!snapOn() || running || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target.closest && e.target.closest('input, textarea, select, button, a')) return;
    const dir = { ArrowDown: 1, PageDown: 1, ' ': e.shiftKey ? -1 : 1, ArrowUp: -1, PageUp: -1 }[e.key];
    if (dir && step(dir)) e.preventDefault();
  });
})();
