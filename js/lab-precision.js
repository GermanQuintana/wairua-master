/* ===========================================================
   Laboratorio de medicina personalizada
   1) GWAS simulado: gráfico de Manhattan en 38 autosomas + X.
   2) Farmacogenética MDR1: qué cambia según el genotipo.
   =========================================================== */
(function () {
  'use strict';
  const W = window.W, $ = (s, el = document) => el.querySelector(s);
  const e = W.esc;

  /* ---------- GWAS ---------- */
  const gbox = $('#lab-gwas');
  if (gbox) {
    const cv = $('canvas', gbox), ctx = cv.getContext('2d'), tip = $('.tooltip', gbox);
    // longitudes aproximadas (Mb) decrecientes; el X al final
    const CHR = Array.from({ length: 38 }, (_, i) => ({ name: String(i + 1), len: Math.round(122 - i * 2.6) })).concat([{ name: 'X', len: 124 }]);
    const total = CHR.reduce((s, c) => s + c.len, 0);
    let off = 0; CHR.forEach((c) => { c.off = off; off += c.len; });
    // semilla fija: el mismo «estudio» cada vez
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const SNPS = []; CHR.forEach((c, ci) => { const n = Math.round(c.len * 1.6); for (let k = 0; k < n; k++) SNPS.push({ ci, pos: rnd() * c.len, u: rnd(), z: rnd() }); });
    const LOCI = [{ ci: 21, pos: 38, w: 2.2, eff: 1 }, { ci: 8, pos: 55, w: 1.6, eff: .45 }]; // cromosomas 22 y 9 (ficticios)
    let N = 400, effect = 1, hover = null, pts = [];
    const THR = -Math.log10(5e-8);

    function compute() {
      pts = SNPS.map((s) => {
        let lp = -Math.log10(Math.max(1e-12, s.u));
        LOCI.forEach((L) => {
          if (L.ci !== s.ci) return;
          const d = s.pos - L.pos, ld = Math.exp(-(d * d) / (2 * L.w * L.w));
          const peak = L.eff * effect * N / 55; // la señal crece con el tamaño de muestra
          lp = Math.max(lp, peak * ld * (0.75 + 0.5 * s.z));
        });
        return { s, lp };
      });
    }
    function size() { const dpr = Math.min(2, devicePixelRatio || 1); cv.width = cv.clientWidth * dpr; cv.height = cv.clientHeight * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    const pad = { l: 38, r: 12, t: 14, b: 26 };
    let ymax = 12;
    const X = (s) => pad.l + (CHR[s.ci].off + s.pos) / total * (cv.clientWidth - pad.l - pad.r);
    const Y = (lp) => cv.clientHeight - pad.b - Math.min(lp, ymax) / ymax * (cv.clientHeight - pad.t - pad.b);
    function draw() {
      const w = cv.clientWidth, h = cv.clientHeight, day = W.day();
      ymax = Math.max(10, Math.ceil(Math.max(...pts.map((p) => p.lp)) + 1));
      ctx.clearRect(0, 0, w, h);
      const c1 = day ? '#0b6cc0' : '#22c1f1', c2 = day ? '#6f8fb0' : '#3b5a74', txt = day ? '#5a6f84' : '#6b8193';
      ctx.font = '11px Inter, system-ui, sans-serif'; ctx.fillStyle = txt; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      for (let v = 0; v <= ymax; v += ymax > 20 ? 5 : 2) { const y = Y(v); ctx.fillText(v, pad.l - 8, y); ctx.globalAlpha = .12; ctx.fillRect(pad.l, y, w - pad.l - pad.r, 1); ctx.globalAlpha = 1; }
      ctx.save(); ctx.translate(11, h / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center'; ctx.fillText('−log₁₀(p)', 0, 0); ctx.restore();
      pts.forEach((p) => {
        const sig = p.lp >= THR;
        ctx.fillStyle = sig ? (day ? '#c0661a' : '#ffb46b') : p.s.ci % 2 ? c2 : c1;
        ctx.globalAlpha = sig ? 1 : .8;
        ctx.beginPath(); ctx.arc(X(p.s), Y(p.lp), sig ? 2.6 : 1.7, 0, 7); ctx.fill();
      });
      ctx.globalAlpha = 1;
      // umbral
      const ty = Y(THR); ctx.strokeStyle = day ? '#b3261e' : '#ff7a7a'; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(pad.l, ty); ctx.lineTo(w - pad.r, ty); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = day ? '#b3261e' : '#ff9a9a'; ctx.textAlign = 'left'; ctx.fillText('p = 5×10⁻⁸', pad.l + 6, ty - 9);
      // cromosomas
      ctx.fillStyle = txt; ctx.textAlign = 'center';
      let lastX = -99; const xX = pad.l + (CHR[38].off + CHR[38].len / 2) / total * (w - pad.l - pad.r);
      CHR.forEach((c) => {
        const x = pad.l + (c.off + c.len / 2) / total * (w - pad.l - pad.r);
        const gap = c.name.length > 1 ? 22 : 16;
        if (c.name === 'X' || (x - lastX >= gap && xX - x >= 18)) { ctx.fillText(c.name, x, h - 10); lastX = x; }
      });
      if (hover) { ctx.strokeStyle = day ? '#0c1b2c' : '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(X(hover.s), Y(hover.lp), 5, 0, 7); ctx.stroke(); }
      summary();
    }
    function summary() {
      const sig = pts.filter((p) => p.lp >= THR);
      const regions = [...new Set(sig.map((p) => p.s.ci))].map((ci) => CHR[ci].name);
      const top = pts.reduce((a, b) => (b.lp > a.lp ? b : a));
      const fcase = Math.min(.95, .3 + top.lp / 60), fctl = .3;
      $('#gwas-out', gbox).innerHTML = regions.length
        ? `<h4>${W.tx('Señales significativas', 'Significant signals')}</h4>
           <p>${W.tx('Cromosoma', 'Chromosome')} <strong>${regions.join(', ')}</strong>: ${sig.length} SNP ${W.tx('por encima del umbral', 'above the threshold')}.</p>
           <p>${W.tx('En el SNP más alto, el alelo de riesgo aparece en el', 'At the top SNP, the risk allele appears in')} <strong>${Math.round(fcase * 100)}%</strong> ${W.tx('de los casos frente al', 'of cases versus')} <strong>${Math.round(fctl * 100)}%</strong> ${W.tx('de los controles.', 'of controls.')}</p>
           <p class="lab-tip">${W.tx('Siguiente paso real: secuenciar esa región para dar con la variante causal y validarla en otra población.', 'Real next step: sequence that region to find the causal variant and validate it in another population.')}</p>`
        : `<h4>${W.tx('Nada supera el umbral', 'Nothing crosses the threshold')}</h4><p>${W.tx('Con pocos perros, la señal real se confunde con el ruido. Sube el número de perros o el tamaño del efecto.', 'With few dogs, the real signal blends into the noise. Increase the number of dogs or the effect size.')}</p>`;
    }
    cv.addEventListener('pointermove', (ev) => {
      const r = cv.getBoundingClientRect(), mx = ev.clientX - r.left, my = ev.clientY - r.top;
      let best = null, bd = 144; pts.forEach((p) => { const d = (X(p.s) - mx) ** 2 + (Y(p.lp) - my) ** 2; if (d < bd) { bd = d; best = p; } });
      hover = best; draw();
      if (best) {
        tip.innerHTML = `${W.tx('Crom.', 'Chr.')} ${CHR[best.s.ci].name} · ${best.s.pos.toFixed(1)} Mb<br>p = ${Math.pow(10, -best.lp).toExponential(1)}`;
        tip.style.left = X(best.s) + 'px'; tip.style.top = Y(best.lp) + 'px'; tip.classList.add('is-on');
      } else tip.classList.remove('is-on');
    });
    cv.addEventListener('pointerdown', (ev) => cv.dispatchEvent(new PointerEvent('pointermove', ev)));
    cv.addEventListener('pointerleave', () => { hover = null; tip.classList.remove('is-on'); draw(); });
    $('#gwas-n', gbox).addEventListener('input', (ev) => { N = +ev.target.value; $('#gwas-n-o', gbox).textContent = N; compute(); draw(); });
    $('#gwas-e', gbox).addEventListener('input', (ev) => { effect = +ev.target.value / 10; $('#gwas-e-o', gbox).textContent = effect < .7 ? W.tx('pequeño', 'small') : effect < 1.3 ? W.tx('medio', 'medium') : W.tx('grande', 'large'); compute(); draw(); });
    addEventListener('resize', () => { size(); draw(); });
    W.onTheme(draw); W.onLang(() => { $('#gwas-e', gbox).dispatchEvent(new Event('input')); });
    size(); compute(); $('#gwas-e', gbox).dispatchEvent(new Event('input'));
  }

  /* ---------- MDR1 ---------- */
  // niveles cualitativos 0–4 (no son dosis). Fuente: WSU Veterinary Clinical Pharmacology Lab.
  const DRUGS = [
    { es: 'Loperamida (antidiarreico)', en: 'Loperamide (antidiarrhoeal)', lv: [0, 4, 4], es2: 'Evitar en perros con la mutación.', en2: 'Avoid in dogs with the mutation.' },
    { es: 'Ivermectina a dosis altas (no la preventiva de filaria)', en: 'High-dose ivermectin (not the heartworm preventive)', lv: [0, 3, 4], es2: 'A dosis preventivas de filaria es segura.', en2: 'Safe at heartworm-preventive doses.' },
    { es: 'Acepromazina y butorfanol', en: 'Acepromazine and butorphanol', lv: [0, 2, 3], es2: 'Requieren reducir la dosis y vigilar la sedación.', en2: 'Need dose reduction and close monitoring.' },
    { es: 'Quimioterapia (vincristina, vinblastina, doxorrubicina)', en: 'Chemotherapy (vincristine, vinblastine, doxorubicin)', lv: [0, 2, 3], es2: 'Ajuste de dosis por el oncólogo.', en2: 'Dose adjusted by the oncologist.' },
    { es: 'Emodepsida con praziquantel', en: 'Emodepside with praziquantel', lv: [0, 1, 3], es2: 'Riesgo neurológico en homocigotos.', en2: 'Neurological risk in homozygous dogs.' },
    { es: 'Isoxazolinas (afoxolaner, fluralaner, sarolaner)', en: 'Isoxazolines (afoxolaner, fluralaner, sarolaner)', lv: [0, 0, 0], es2: 'Sin mayor riesgo según los fabricantes.', en2: 'No increased risk according to manufacturers.' },
  ];
  const BREEDS = [['Collie', 'Collie', 70], ['Pastor australiano', 'Australian Shepherd', 50], ['Whippet de pelo largo', 'Long-haired Whippet', 50], ['McNab', 'McNab', 30], ['Silken Windhound', 'Silken Windhound', 30], ['Chinook', 'Chinook', 25], ['Pastor de Shetland', 'Shetland Sheepdog', 15], ['Pastor inglés', 'English Shepherd', 15], ['Pastor alemán', 'German Shepherd', 10], ['Bobtail', 'Old English Sheepdog', 5], ['Mestizos', 'Mixed breed', 5], ['Border collie', 'Border Collie', 4]];
  const mbox = $('#lab-mdr1');
  if (mbox) {
    let g = 2;
    const GENO = [
      { k: 'N/N', es: 'Normal', en: 'Normal', d: { es: 'La glucoproteína P funciona: saca los fármacos del cerebro con normalidad.', en: 'P-glycoprotein works: it pumps drugs out of the brain as usual.' } },
      { k: 'N/m', es: 'Portador', en: 'Carrier', d: { es: 'Una copia mutada: menos bomba funcional. Sensibilidad intermedia a algunos fármacos y puede transmitir la variante.', en: 'One mutated copy: less working pump. Intermediate sensitivity to some drugs, and can pass the variant on.' } },
      { k: 'm/m', es: 'Afectado', en: 'Affected', d: { es: 'Dos copias mutadas: la proteína sale truncada y sin función. Algunos fármacos llegan al cerebro y pueden causar temblores, ceguera, convulsiones o la muerte.', en: 'Two mutated copies: the protein is truncated and non-functional. Some drugs reach the brain and can cause tremors, blindness, seizures or death.' } },
    ];
    function draw() {
      const lang = W.lang();
      $('#mdr1-geno', mbox).innerHTML = GENO.map((x, i) => `<button type="button" class="${i === g ? 'is-on' : ''}" aria-pressed="${i === g}" data-g="${i}">
        <span class="alleles" aria-hidden="true"><i class="${x.k[0] === 'm' ? 'mut' : ''}"></i><i class="${x.k[2] === 'm' ? 'mut' : ''}"></i></span><b>${x.k}</b><span>${x[lang]}</span></button>`).join('');
      $('#mdr1-desc', mbox).textContent = GENO[g].d[lang];
      $('#mdr1-drugs', mbox).innerHTML = DRUGS.map((d) => `<li><span>${e(d[lang])}<br><small style="color:var(--dim)">${e(lang === 'en' ? d.en2 : d.es2)}</small></span>
        <span class="meter l${d.lv[g]}" role="img" aria-label="${W.tx('nivel', 'level')} ${d.lv[g]} / 4"><i></i><i></i><i></i><i></i></span></li>`).join('');
      $('#mdr1-breeds', mbox).innerHTML = BREEDS.map((b) => `<li><span>${e(lang === 'en' ? b[1] : b[0])}</span><span class="bar"><i style="width:${b[2]}%"></i></span><span>${b[2] < 5 ? '<5' : b[2]}%</span></li>`).join('');
    }
    mbox.addEventListener('click', (ev) => { const b = ev.target.closest('[data-g]'); if (b) { g = +b.dataset.g; draw(); } });
    W.onLang(draw);
    draw();
  }
})();
