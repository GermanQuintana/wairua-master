/* ===========================================================
   Wairua · doble hélice de ADN en 3D (canvas 2D con proyección)
   - Columna vertebral curva (onda) o vertical
   - Esferas iluminadas con profundidad: lejos, pequeñas y desenfocadas
   - Entrada: los nucleótidos llegan dispersos y se ensamblan
   - El ratón inclina la cámara
   Uso: DNA3D(canvas, { layout: 'wave' | 'vertical', intro: true })
   =========================================================== */
(function () {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;
  const PAL = {
    night: { A: '#22c1f1', T: '#ffb46b', G: '#7fe0b0', C: '#b69cff', bb: '#d8f3ff' },
    day: { A: '#0b6cc0', T: '#d0731f', G: '#1b9a5e', C: '#6b4fc9', bb: '#3b6f9c' },
  };
  const PAIR = { A: 'T', T: 'A', G: 'C', C: 'G' };

  /* esfera con luz arriba a la izquierda, en versión nítida y desenfocada */
  function sprite(color, soft) {
    const s = 64, c = document.createElement('canvas'); c.width = c.height = s;
    const g = c.getContext('2d');
    if (soft) g.filter = 'blur(5px)';
    const r = soft ? 22 : 28;
    const grd = g.createRadialGradient(s * .38, s * .36, 2, s / 2, s / 2, r);
    grd.addColorStop(0, '#ffffff'); grd.addColorStop(.22, color); grd.addColorStop(1, shade(color, -0.45));
    g.fillStyle = grd; g.beginPath(); g.arc(s / 2, s / 2, r, 0, 7); g.fill();
    return c;
  }
  function shade(hex, k) {
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const f = (v) => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)));
    return `rgb(${f(r)},${f(g)},${f(b)})`;
  }
  function glow(color) {
    const s = 64, c = document.createElement('canvas'); c.width = c.height = s;
    const g = c.getContext('2d'), grd = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    grd.addColorStop(0, color); grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalAlpha = .55; g.fillStyle = grd; g.fillRect(0, 0, s, s); return c;
  }

  window.DNA3D = function (cv, opts) {
    opts = Object.assign({ layout: 'wave', intro: true, pairs: 64, turns: 6.5, amp: .32, depth: .15, radius: .1, center: null }, opts || {});
    const ctx = cv.getContext('2d');
    let w = 0, h = 0, raf = 0, visible = true, t0 = performance.now(), sprites = null, theme = '';
    let mx = 0, my = 0, tmx = 0, tmy = 0, spanX = 1.25;
    const seq = Array.from({ length: opts.pairs }, (_, i) => 'AGTCGATCCAGTTAGC'[(i * 5 + (i >> 1)) % 16]);
    // posición de partida dispersa para la entrada
    const scatter = seq.map(() => [(Math.random() - .5) * 3.2, (Math.random() - .5) * 2.2, (Math.random() - .5) * 2 - .5]);

    function buildSprites() {
      theme = root.dataset.tema === 'dia' ? 'day' : 'night';
      const P = PAL[theme]; sprites = {};
      ['A', 'T', 'G', 'C', 'bb'].forEach((k) => { sprites[k] = { sharp: sprite(P[k], false), soft: sprite(P[k], true), glow: glow(P[k]) }; });
    }
    function size() {
      const dpr = Math.min(2, devicePixelRatio || 1);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = Math.max(1, w * dpr); cv.height = Math.max(1, h * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    /* columna vertebral en coordenadas normalizadas: x,y en [-1,1], z profundidad */
    function spine(u, time) {
      if (opts.layout === 'vertical') {
        return [Math.sin(u * 2.2 + time * .25) * .18, (u - .5) * 2.1, Math.cos(u * 2.2 + time * .25) * .25];
      }
      return [(u - .5) * 2 * spanX, Math.sin(u * Math.PI * 1.6 + time * .18) * opts.amp, Math.cos(u * Math.PI * 1.2 + time * .12) * opts.depth];
    }

    function frame(now) {
      raf = 0; if (!visible || document.hidden) return;
      if ((root.dataset.tema === 'dia' ? 'day' : 'night') !== theme) buildSprites();
      const time = reduced ? 0 : (now - t0) / 1000;
      mx += (tmx - mx) * .05; my += (tmy - my) * .05;
      ctx.clearRect(0, 0, w, h);
      const day = theme === 'day', P = PAL[theme];
      const intro = !opts.intro || reduced ? 1 : Math.min(1, time / 3.4), ease = 1 - Math.pow(1 - intro, 3);
      const spin = time * .55;
      const yaw = mx * .35, pitch = my * .25, cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      const scale = opts.layout === 'vertical' ? Math.min(w * .7, h * .39) : Math.min(w * .42, h * .9);
      const sx = scale; spanX = (w * .53) / scale;
      const c0 = opts.center ? opts.center(w, h) : [w / 2, h / 2], cx = c0[0], cy = c0[1], R = opts.layout === 'vertical' ? .26 : opts.radius, focal = 2.6;
      const items = [];
      const project = (p) => {
        // giro de cámara
        let [x, y, z] = p;
        const x1 = x * cyw + z * syw, z1 = -x * syw + z * cyw;
        const y1 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
        const k = focal / (focal + z2);
        return { x: cx + x1 * sx * k, y: cy + y1 * scale * k, z: z2, k };
      };
      const n = seq.length, eps = 0.002;
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1);
        const S = spine(u, time), S2 = spine(u + eps, time);
        let T = [S2[0] - S[0], S2[1] - S[1], S2[2] - S[2]]; const tl = Math.hypot(...T); T = T.map((v) => v / tl);
        const up = opts.layout === 'vertical' ? [0, 0, 1] : [0, 0, 1];
        let N = [up[1] * T[2] - up[2] * T[1], up[2] * T[0] - up[0] * T[2], up[0] * T[1] - up[1] * T[0]];
        const nl = Math.hypot(...N) || 1; N = N.map((v) => v / nl);
        const B = [T[1] * N[2] - T[2] * N[1], T[2] * N[0] - T[0] * N[2], T[0] * N[1] - T[1] * N[0]];
        const th = u * Math.PI * 2 * opts.turns + spin;
        const off = (a) => [Math.cos(a) * N[0] + Math.sin(a) * B[0], Math.cos(a) * N[1] + Math.sin(a) * B[1], Math.cos(a) * N[2] + Math.sin(a) * B[2]];
        const o1 = off(th), o2 = off(th + Math.PI * .82);
        let p1 = [S[0] + o1[0] * R, S[1] + o1[1] * R, S[2] + o1[2] * R];
        let p2 = [S[0] + o2[0] * R, S[1] + o2[1] * R, S[2] + o2[2] * R];
        // entrada: de dispersas a la hélice, con un retraso por posición
        const local = Math.max(0, Math.min(1, ease * 1.5 - (opts.layout === 'vertical' ? u : Math.abs(u - .5) * 2) * .5));
        const le = 1 - Math.pow(1 - local, 3);
        const sc = scatter[i];
        p1 = p1.map((v, j) => sc[j] + (v - sc[j]) * le);
        p2 = p2.map((v, j) => sc[j] * .9 + (v - sc[j] * .9) * le);
        const a = project(p1), b = project(p2);
        const fade = Math.pow(Math.sin(Math.min(1, Math.max(0, u)) * Math.PI), .35);
        items.push({ type: 'rung', a, b, z: (a.z + b.z) / 2, base: seq[i], f: fade * le });
        if (i % 2 === 0) { items.push({ type: 'ball', p: a, key: 'bb', z: a.z, f: fade, r: 4.6 }); items.push({ type: 'ball', p: b, key: 'bb', z: b.z, f: fade, r: 4.6 }); }
        if (i > 0) { items.push({ type: 'bone', a: items.prevA, b: a, z: (a.z + items.prevA.z) / 2, f: fade * le }); items.push({ type: 'bone', a: items.prevB, b, z: (b.z + items.prevB.z) / 2, f: fade * le }); }
        items.prevA = a; items.prevB = b;
      }
      items.sort((p, q) => q.z - p.z);
      const strandCol = day ? 'rgba(59,111,156,' : 'rgba(170,225,255,';
      for (const it of items) {
        const depth = Math.max(0, Math.min(1, (it.z + .6) / 1.2)); // 0 delante, 1 detrás
        const alpha = (1 - depth * .72) * it.f * (day ? .85 : 1);
        if (alpha < .02) continue;
        if (it.type === 'bone') {
          ctx.globalAlpha = alpha * .85; ctx.strokeStyle = strandCol + '1)'; ctx.lineWidth = 3.4 * it.a.k * (opts.layout === 'vertical' ? 1.6 : 1); ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(it.a.x, it.a.y); ctx.lineTo(it.b.x, it.b.y); ctx.stroke();
        } else if (it.type === 'rung') {
          const mxp = (it.a.x + it.b.x) / 2, myp = (it.a.y + it.b.y) / 2, lw = (opts.layout === 'vertical' ? 4.5 : 2.6) * (it.a.k + it.b.k) / 2;
          ctx.globalAlpha = alpha * .9; ctx.lineCap = 'round'; ctx.lineWidth = lw;
          ctx.strokeStyle = P[it.base]; ctx.beginPath(); ctx.moveTo(it.a.x, it.a.y); ctx.lineTo(mxp, myp); ctx.stroke();
          ctx.strokeStyle = P[PAIR[it.base]]; ctx.beginPath(); ctx.moveTo(mxp, myp); ctx.lineTo(it.b.x, it.b.y); ctx.stroke();
        } else {
          const r = it.r * it.p.k * (opts.layout === 'vertical' ? 1.15 : 1), sp2 = sprites[it.key];
          const img = depth > .55 ? sp2.soft : sp2.sharp;
          if (depth < .25 && !day) { ctx.globalAlpha = alpha * .35; ctx.drawImage(sp2.glow, it.p.x - r * 2.6, it.p.y - r * 2.6, r * 5.2, r * 5.2); }
          ctx.globalAlpha = alpha; ctx.drawImage(img, it.p.x - r, it.p.y - r, r * 2, r * 2);
        }
      }
      ctx.globalAlpha = 1;
      if (!reduced) raf = requestAnimationFrame(frame);
    }

    size(); buildSprites();
    addEventListener('resize', () => { size(); if (reduced || !raf) frame(performance.now()); });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(frame); }).observe(cv);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && visible && !raf) raf = requestAnimationFrame(frame); });
    raf = requestAnimationFrame(frame);
    return {
      mouse(nx, ny) { tmx = nx; tmy = ny; },
      redraw() { buildSprites(); if (!raf) frame(performance.now()); },
    };
  };
})();
