/* ===========================================================
   Wairua · Horizon 2027
   1) Entrada de 18 s: una lluvia ligera de código (A C G T, 0 1)
      de la que salen puntos de luz que dibujan un latido, una
      huella y la W de Wairua, que al final se vuelve el logo real.
      Verde terminal → cian Wairua. Se puede saltar (botón o Esc)
      y no se reproduce con prefers-reduced-motion.
   2) Lluvia tenue de fondo en la portada.
   3) Revelado de secciones al llegar a ellas.
   4) Botones de plan y formulario de solicitud (prepara un correo).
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

  function shapePoints(kind, w, h, max) {
    /* Dibuja la forma en un lienzo pequeño y devuelve solo su contorno, como puntos de pantalla */
    const c = document.createElement('canvas');
    const cw = 360, ch = kind === 'ecg' ? 120 : kind === 'w' ? 145 : 330;
    c.width = cw; c.height = ch;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.fillStyle = g.strokeStyle = '#fff';
    if (kind === 'ecg') {
      g.lineWidth = 1.5; g.lineJoin = 'round'; g.beginPath();
      const beat = [[0, 0], [.2, 0], [.25, -.1], [.3, 0], [.4, 0], [.43, .12], [.47, -.9], [.51, .32], [.55, 0], [.68, 0], [.76, -.18], [.84, 0], [1, 0]];
      for (let b = 0; b < 2; b++) beat.forEach(([x, y], i) => {
        const px = (b + x) * cw / 2, py = ch * .62 + y * ch * .58;
        if (b === 0 && i === 0) g.moveTo(px, py); else g.lineTo(px, py);
      });
      g.stroke();
    } else if (kind === 'paw') {
      const e = (x, y, rx, ry, r) => { g.beginPath(); g.ellipse(x * cw, y * ch, rx * cw, ry * ch, r, 0, 7); g.fill(); };
      e(.5, .68, .2, .17, 0); e(.37, .76, .1, .09, 0); e(.63, .76, .1, .09, 0);
      e(.2, .43, .07, .1, -.35); e(.39, .25, .075, .11, -.1); e(.61, .25, .075, .11, .1); e(.8, .43, .07, .1, .35);
    } else {
      let ok = false;
      if (wImg && wImg.naturalWidth) {
        try { g.drawImage(wImg, 0, 0, cw, ch); g.getImageData(0, 0, 1, 1); ok = true; } catch (e) { ok = false; }
      }
      if (!ok) { /* con file:// el lienzo queda bloqueado: W tipográfica */
        g.clearRect(0, 0, cw, ch); g.font = 'italic 170px "Instrument Serif",Georgia,serif';
        g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('W', cw / 2, ch / 2 + 8);
      }
    }
    const d = g.getImageData(0, 0, cw, ch).data, on = (x, y) => x >= 0 && y >= 0 && x < cw && y < ch && d[(y * cw + x) * 4 + 3] > 110;
    let pts = [];
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      if (!on(x, y)) continue;
      if (kind === 'ecg' || !on(x - 1, y) || !on(x + 1, y) || !on(x, y - 1) || !on(x, y + 1)) pts.push([x / cw, y / ch]);
    }
    if (pts.length > max) { const k = pts.length / max; pts = Array.from({ length: max }, (_, i) => pts[(i * k) | 0]); }
    const ar = cw / ch;
    let bw = Math.min(w * (kind === 'ecg' ? .8 : kind === 'w' ? .5 : .28), kind === 'ecg' ? 1000 : kind === 'w' ? 620 : 330);
    let bh = bw / ar;
    const maxH = h * (kind === 'paw' ? .42 : .36);
    if (bh > maxH) { bh = maxH; bw = bh * ar; }
    const ox = (w - bw) / 2, oy = h * .4 - bh / 2;
    for (let i = pts.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [pts[i], pts[j]] = [pts[j], pts[i]]; }
    return { pts: pts.map(([x, y]) => [ox + x * bw, oy + y * bh]), box: [ox, oy, bw, bh] };
  }

  function play() {
    if (!intro || !cv || running) return;
    running = true;
    intro.hidden = false; intro.classList.remove('is-out');
    document.body.classList.add('hz-lock');
    const g = cv.getContext('2d'), logo = $('#hz-intro-w');
    if (logo) logo.classList.remove('is-on');
    let w = 0, h = 0, dpr = 1, parts = [], shapes = {}, cell = 22;

    function build() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = intro.clientWidth; h = intro.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
      cell = w < 600 ? 18 : 24;
      const n = clamp(Math.round(w * h / 1000), 560, 1200);
      shapes = { ecg: shapePoints('ecg', w, h, n), paw: shapePoints('paw', w, h, n), w: shapePoints('w', w, h, n) };
      if (logo) { const b = shapes.w.box; logo.style.cssText = 'left:' + b[0] + 'px;top:' + b[1] + 'px;width:' + b[2] + 'px;height:' + b[3] + 'px'; }
      const cols = Math.ceil(w / cell);
      parts = Array.from({ length: n }, (_, i) => {
        const cx = ((Math.random() * cols) | 0) * cell + cell / 2;
        /* solo una de cada cuatro partículas llueve como letra; el resto espera para dibujar */
        return { cx, x: cx, y: Math.random() * h * 1.2 - h * .2, v: 2.4 + Math.random() * 4.5, ch: glyph(), i, a: .4 + Math.random() * .6, rain: i % 4 === 0, dot: 0 };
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
      }, i === 0 ? 250 : 420);
    }

    function frame(now) {
      const t = (now - t0) / 1000;
      if (t >= TOTAL) return stop();
      let pi = 0; for (let i = 0; i < PHASES.length; i++) if (t >= PHASES[i].t) pi = i;
      if (pi !== phase) { setCap(pi); phase = pi; }
      if (t > FADE_AT) capBox.classList.remove('is-on');
      if (logo && t > 14.1) logo.classList.add('is-on');
      bar.style.setProperty('--p', (t / TOTAL).toFixed(4));

      const ph = PHASES[pi], pts = ph.shape ? shapes[ph.shape].pts : null;
      const since = t - ph.t;
      const mix = ease(clamp((t - 11.6) / 2.4, 0, 1));          /* verde → cian */
      const r = Math.round(88 + (34 - 88) * mix), gg = Math.round(240 + (193 - 240) * mix), b = Math.round(160 + (241 - 160) * mix);
      const rgb = r + ',' + gg + ',' + b;
      const pull = pts ? .04 + .1 * ease(clamp(since / 1.4, 0, 1)) : 0;
      const sweep = ph.shape === 'ecg' ? ((since * .4) % 1.3) * w : -999;
      const fade = t > FADE_AT ? 1 - (t - FADE_AT) / (TOTAL - FADE_AT) : 1;
      const melt = t > 14.4 ? 1 - ease(clamp((t - 14.4) / 1.4, 0, 1)) : 1;   /* los puntos ceden ante el logo */

      g.fillStyle = pts ? 'rgba(2,6,10,.3)' : 'rgba(2,6,10,.16)';
      g.fillRect(0, 0, w, h);
      g.font = '500 ' + (cell * .6 | 0) + 'px ui-monospace,Menlo,Consolas,monospace';
      g.textAlign = 'center'; g.textBaseline = 'middle';

      for (let k = 0; k < parts.length; k++) {
        const p = parts[k];
        const target = pts && p.i < pts.length ? pts[p.i] : null;
        if (target) {
          p.dot = Math.min(1, p.dot + .05);
          p.x += (target[0] - p.x) * pull; p.y += (target[1] - p.y) * pull;
          let alpha = (.5 + .5 * p.a) * p.dot * melt, hot = false;
          if (sweep > -900) { const dx = sweep - target[0]; hot = dx > 0 && dx < 18; alpha = dx > 0 && dx < 260 ? 1 - dx / 330 : .22; }
          g.fillStyle = 'rgba(' + rgb + ',' + (alpha * .16 * fade).toFixed(3) + ')';
          g.fillRect(p.x - 3, p.y - 3, 6, 6);
          g.fillStyle = hot ? 'rgba(240,255,250,' + fade + ')' : 'rgba(' + rgb + ',' + (alpha * fade).toFixed(3) + ')';
          g.fillRect(p.x - 1, p.y - 1, 2.2, 2.2);
        } else {
          p.dot = Math.max(0, p.dot - .05);
          p.x += (p.cx - p.x) * .1; p.y += p.v * (pts ? .5 : 1);
          if (p.y > h + 20) { p.y = -20 - Math.random() * 160; p.ch = glyph(); }
          if (!p.rain) continue;
          if (Math.random() < .04) p.ch = glyph();
          const alpha = (pts ? .1 : .34 + .4 * p.a) * fade * melt;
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
  /* ---------------- 4) Planes y formulario ---------------- */
  /* Hoy el formulario prepara un correo. Si algún día hay un servicio que reciba los datos
     (hoja de cálculo, base de datos), pon aquí su dirección y se enviará por POST en JSON;
     en ese caso hay que actualizar legal.html#privacidad. */
  const ENDPOINT = '';
  const MAILTO = 'wairuagenetics@gmail.com';
  const form = $('#hz-form'), msg = $('#hz-form-msg'), planSel = $('#hz-plan');
  $$('[data-plan]').forEach((a) => a.addEventListener('click', () => { if (planSel) planSel.value = a.dataset.plan; }));
  if (form) form.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = form.elements, bad = [];
    const mailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.correo.value.trim());
    [[f.nombre, f.nombre.value.trim().length > 1], [f.correo, mailOk]].forEach(([el, ok]) => { el.classList.toggle('is-bad', !ok); if (!ok) bad.push(el); });
    msg.classList.remove('is-ok');
    if (bad.length) { msg.textContent = W.tx('Revisa el nombre y el correo.', 'Please check the name and email.'); bad[0].focus(); return; }
    if (!f.acepto.checked) { msg.textContent = W.tx('Marca la casilla de privacidad para poder responderte.', 'Tick the privacy box so we can reply.'); f.acepto.focus(); return; }
    const data = {
      nombre: f.nombre.value.trim(), correo: f.correo.value.trim(), telefono: f.telefono.value.trim(), centro: f.centro.value.trim(),
      pais: f.pais.value, perfil: f.perfil.value, equipo: f.equipo.value, plan: f.plan.value, uso_ia: f.uso.value,
      hackaton: f.hackaton.checked ? 'sí' : 'no', reto: f.reto.value.trim(), idioma: W.lang ? W.lang() : 'es',
    };
    const done = () => { msg.classList.add('is-ok'); msg.textContent = W.tx('Gracias. Te responderemos para concertar la primera cita.', 'Thank you. We will reply to arrange the first meeting.'); };
    if (ENDPOINT) {
      fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then((r) => { if (!r.ok) throw 0; done(); form.reset(); })
        .catch(() => { msg.textContent = W.tx('No se pudo enviar. Escríbenos a ', 'It could not be sent. Write to ') + MAILTO; });
      return;
    }
    const lines = ['Nombre: ' + data.nombre, 'Correo: ' + data.correo, 'Teléfono: ' + data.telefono, 'Clínica o empresa: ' + data.centro, 'País: ' + data.pais,
      'Perfil: ' + data.perfil, 'Personas en el equipo: ' + data.equipo, 'Plan: ' + data.plan, 'Uso actual de IA: ' + data.uso_ia,
      'Hackatón: ' + data.hackaton, '', 'Qué me gustaría resolver:', data.reto];
    location.href = 'mailto:' + MAILTO + '?subject=' + encodeURIComponent('Horizon 2027 · Solicitud de invitación (' + data.plan + ')') + '&body=' + encodeURIComponent(lines.join('\n'));
    msg.classList.add('is-ok');
    msg.textContent = W.tx('Se ha abierto tu correo con la solicitud: envíala y te respondemos. Si no se abre, escríbenos a ', 'Your mail app has opened with the request: send it and we will reply. If it did not open, write to ') + MAILTO + '.';
  });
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
    if (e.target.closest && e.target.closest('textarea, select, .hz-term')) return;
    if (step(e.deltaY > 0 ? 1 : -1)) e.preventDefault();
  }, { passive: false });
  addEventListener('keydown', (e) => {
    if (!snapOn() || running || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target.closest && e.target.closest('input, textarea, select, button, a')) return;
    const dir = { ArrowDown: 1, PageDown: 1, ' ': e.shiftKey ? -1 : 1, ArrowUp: -1, PageUp: -1 }[e.key];
    if (dir && step(dir)) e.preventDefault();
  });
})();
