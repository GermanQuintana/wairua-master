/* ===========================================================
   Laboratorio de genética
   1) Del ADN a la proteína: hebra complementaria, ARNm, codones,
      aminoácidos y efecto de una mutación.
   2) Cuadro de Punnett para una enfermedad autosómica recesiva.
   =========================================================== */
(function () {
  'use strict';
  const W = window.W, $ = (s, el = document) => el.querySelector(s);
  const e = W.esc;

  /* Código genético estándar (orden TCAG) */
  const AA = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
  const IDX = { T: 0, C: 1, A: 2, G: 3 };
  const NAMES = {
    A: ['Ala', 'alanina', 'alanine'], R: ['Arg', 'arginina', 'arginine'], N: ['Asn', 'asparagina', 'asparagine'], D: ['Asp', 'ácido aspártico', 'aspartic acid'],
    C: ['Cys', 'cisteína', 'cysteine'], Q: ['Gln', 'glutamina', 'glutamine'], E: ['Glu', 'ácido glutámico', 'glutamic acid'], G: ['Gly', 'glicina', 'glycine'],
    H: ['His', 'histidina', 'histidine'], I: ['Ile', 'isoleucina', 'isoleucine'], L: ['Leu', 'leucina', 'leucine'], K: ['Lys', 'lisina', 'lysine'],
    M: ['Met', 'metionina (inicio)', 'methionine (start)'], F: ['Phe', 'fenilalanina', 'phenylalanine'], P: ['Pro', 'prolina', 'proline'], S: ['Ser', 'serina', 'serine'],
    T: ['Thr', 'treonina', 'threonine'], W: ['Trp', 'triptófano', 'tryptophan'], Y: ['Tyr', 'tirosina', 'tyrosine'], V: ['Val', 'valina', 'valine'], '*': ['Stop', 'parada', 'stop'],
  };
  const COMP = { A: 'T', T: 'A', G: 'C', C: 'G' };
  const tr = (cod) => AA[IDX[cod[0]] * 16 + IDX[cod[1]] * 4 + IDX[cod[2]]];
  const translate = (s) => { const out = []; for (let i = 0; i + 3 <= s.length; i += 3) out.push(tr(s.slice(i, i + 3))); return out; };
  const protein = (s) => { const p = translate(s); const k = p.indexOf('*'); return (k < 0 ? p : p.slice(0, k + 1)).join(''); };

  const PRESETS = {
    corto: 'ATGGCTCTGAAAGATTGCGGTTAA',
    largo: 'ATGGAACCTCTGTTTGCAGGATATCGGCTGAAAGTGTAA',
  };

  const box = $('#lab-adn'); if (!box) return;
  let seq = PRESETS.corto, ref = seq, mode = 'change', lastIdx = -1;

  function render() {
    const strand = $('#dna-view', box);
    const comp = [...seq].map((b) => COMP[b]).join('');
    const mrna = seq.replace(/T/g, 'U');
    const cods = []; for (let i = 0; i + 3 <= seq.length; i += 3) cods.push(seq.slice(i, i + 3));
    const p = translate(seq), stopAt = p.indexOf('*');
    const refP = translate(ref);
    const row = (label, html) => `<div class="dna-row"><span class="lbl">${label}</span>${html}</div>`;
    strand.innerHTML =
      row(W.tx('ADN 5′→3′', 'DNA 5′→3′'), [...seq].map((b, i) => `<button type="button" class="nt${i === lastIdx ? ' is-new' : ''}${ref[i] && ref.length === seq.length && ref[i] !== b ? ' is-changed' : ''}" data-b="${b}" data-i="${i}" aria-label="${W.tx('Base', 'Base')} ${i + 1}: ${b}">${b}</button>`).join('')) +
      row('', [...seq].map((b) => `<span class="bond" aria-hidden="true"><i class="${b === 'G' || b === 'C' ? 'gc' : ''}"></i></span>`).join('')) +
      row(W.tx('ADN 3′→5′', 'DNA 3′→5′'), [...comp].map((b) => `<span class="nt" data-b="${b}">${b}</span>`).join('')) +
      row(W.tx('ARNm', 'mRNA'), [...mrna].map((b) => `<span class="nt" data-b="${b}">${b}</span>`).join('')) +
      row(W.tx('Proteína', 'Protein'), `<div class="codons">${cods.map((c, i) => {
        const a = p[i], after = stopAt > -1 && i > stopAt;
        const diff = refP[i] !== undefined && refP[i] !== a;
        return `<span class="codon${a === '*' ? ' is-stop' : ''}${a === 'M' && i === 0 ? ' is-start' : ''}${diff ? ' is-diff' : ''}" style="${after ? 'opacity:.35' : ''}"><b>${c.replace(/T/g, 'U')}</b><span>${NAMES[a][0]}</span></span>`;
      }).join('')}</div>`);
    // ancho de codón = 3 bases + 2 huecos
    strand.querySelectorAll('.codon').forEach((c) => { c.style.width = (30 * 3 + 4 * 2) + 'px'; });

    const gc = seq.length ? Math.round((seq.match(/[GC]/g) || []).length / seq.length * 100) : 0;
    $('#adn-len', box).textContent = seq.length;
    $('#adn-gc', box).textContent = gc + '%';
    $('#adn-aa', box).textContent = protein(seq).replace('*', '').length;
    explain();
  }

  function explain() {
    const out = $('#adn-result', box);
    const pr = protein(ref), pc = protein(seq);
    const names = (s) => [...s].map((a) => NAMES[a][0]).join('-');
    let v, txt;
    if (seq === ref) {
      v = ['v-none', W.tx('Sin cambios', 'No change')];
      txt = W.tx('Toca una base de la hebra de arriba para cambiarla, o elige «Insertar» o «Borrar».', 'Tap a base on the top strand to change it, or choose “Insert” or “Delete”.');
    } else if ((seq.length - ref.length) % 3 !== 0) {
      v = ['v-frameshift', W.tx('Cambio de marco de lectura', 'Frameshift')];
      txt = W.tx('Al sumar o quitar bases que no son múltiplo de 3, todos los codones siguientes se leen desplazados. La proteína cambia por completo a partir de ahí y suele aparecer una parada prematura. Es lo que ocurre en la mutación MDR1 del collie: faltan 4 bases y la proteína sale truncada y sin función.', 'Adding or removing a number of bases that isn’t a multiple of 3 shifts every codon after it. The protein changes completely from that point and a premature stop usually appears. This is what happens in the collie MDR1 mutation: 4 bases are missing and the protein comes out truncated and non-functional.');
    } else if (seq.length !== ref.length) {
      v = ['v-missense', W.tx('Inserción o deleción en marco', 'In-frame insertion or deletion')];
      txt = W.tx('Has sumado o quitado un múltiplo de 3 bases: se gana o se pierde algún aminoácido, pero el resto de la proteína se lee igual.', 'You added or removed a multiple of 3 bases: an amino acid is gained or lost, but the rest of the protein reads the same.');
    } else if (pc === pr) {
      v = ['v-silent', W.tx('Mutación silenciosa', 'Silent mutation')];
      txt = W.tx('La base cambia pero el aminoácido no: varios codones codifican el mismo aminoácido. El código genético es redundante.', 'The base changes but the amino acid doesn’t: several codons code for the same amino acid. The genetic code is redundant.');
    } else if (pc.indexOf('*') > -1 && pc.length < pr.length) {
      v = ['v-nonsense', W.tx('Mutación sin sentido', 'Nonsense mutation')];
      txt = W.tx('Un codón se ha convertido en una señal de parada. La proteína se corta antes de tiempo y casi siempre deja de funcionar.', 'A codon has turned into a stop signal. The protein is cut short and almost always stops working.');
    } else {
      v = ['v-missense', W.tx('Mutación de sentido erróneo', 'Missense mutation')];
      txt = W.tx('Cambia un aminoácido por otro. El efecto depende de dónde caiga: puede no notarse o puede alterar la función de la proteína.', 'One amino acid is swapped for another. The effect depends on where it lands: it may go unnoticed or may disrupt the protein’s function.');
    }
    out.innerHTML = `<h4>${W.tx('Efecto', 'Effect')} <span class="verdict ${v[0]}">${v[1]}</span></h4><p>${txt}</p>
      <p><strong>${W.tx('Original', 'Original')}:</strong> ${e(names(pr))}</p>
      <p><strong>${W.tx('Ahora', 'Now')}:</strong> ${e(names(pc)) || '—'}</p>`;
  }

  box.addEventListener('click', (ev) => {
    const nt = ev.target.closest('button.nt');
    if (nt) {
      const i = +nt.dataset.i;
      const s = [...seq];
      if (mode === 'change') { const order = 'ACGT'; s[i] = order[(order.indexOf(s[i]) + 1) % 4]; lastIdx = i; }
      else if (mode === 'insert') { s.splice(i + 1, 0, 'ACGT'[Math.floor(Math.random() * 4)]); lastIdx = i + 1; }
      else if (mode === 'delete' && s.length > 3) { s.splice(i, 1); lastIdx = -1; }
      seq = s.join(''); render(); return;
    }
    const b = ev.target.closest('[data-act]'); if (!b) return;
    const act = b.dataset.act;
    if (act === 'mode') {
      mode = b.dataset.mode;
      box.querySelectorAll('[data-act=mode]').forEach((x) => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', x === b); });
    } else if (act === 'add') { if (seq.length < 45) { seq += b.dataset.b; lastIdx = seq.length - 1; ref = seq; render(); } }
    else if (act === 'pop') { if (seq.length > 3) { seq = seq.slice(0, -1); ref = seq; lastIdx = -1; render(); } }
    else if (act === 'reset') { seq = ref; lastIdx = -1; render(); }
    else if (act === 'preset') { seq = ref = PRESETS[b.dataset.p]; lastIdx = -1; render(); }
    else if (act === 'random') {
      let s = 'ATG'; for (let i = 0; i < 7; i++) { let c; do { c = [0, 1, 2].map(() => 'ACGT'[Math.floor(Math.random() * 4)]).join(''); } while (tr(c) === '*'); s += c; }
      seq = ref = s + 'TAA'; lastIdx = -1; render();
    } else if (act === 'mdr1') {
      // ejemplo didáctico: borra 4 bases tras el codón 3 (no es la secuencia real de ABCB1)
      seq = ref.slice(0, 9) + ref.slice(13); lastIdx = -1; render();
    }
  });
  const inp = $('#adn-input', box);
  inp.addEventListener('input', () => {
    const v = inp.value.toUpperCase().replace(/U/g, 'T').replace(/[^ACGT]/g, '').slice(0, 45);
    if (v.length >= 3) { seq = ref = v; lastIdx = -1; render(); }
  });

  /* ---------- Punnett ---------- */
  const pbox = $('#lab-punnett');
  function punnett() {
    if (!pbox) return;
    const a = $('#p1', pbox).value, b = $('#p2', pbox).value;
    const ga = a.split('/'), gb = b.split('/');
    let html = `<div class="h"></div>${gb.map((x) => `<div class="h">${x}</div>`).join('')}`;
    const counts = { ok: 0, car: 0, aff: 0 };
    ga.forEach((x) => {
      html += `<div class="h">${x}</div>`;
      gb.forEach((y) => {
        const g = [x, y].sort((p, q) => (p === 'N' ? -1 : 1)).join('/');
        const cls = g === 'N/N' ? 'ok' : g === 'm/m' ? 'aff' : 'car';
        counts[cls]++;
        html += `<div class="${cls}">${g}</div>`;
      });
    });
    $('#punnett-grid', pbox).innerHTML = html;
    const pc = (n) => (n * 25) + '%';
    $('#punnett-out', pbox).innerHTML = `
      <h4>${W.tx('En cada cachorro', 'For each puppy')}</h4>
      <p><strong>${pc(counts.ok)}</strong> ${W.tx('sano y no portador (N/N)', 'healthy, not a carrier (N/N)')}</p>
      <p><strong>${pc(counts.car)}</strong> ${W.tx('portador sano (N/m): no enferma, pero puede transmitirlo', 'healthy carrier (N/m): not ill, but can pass it on')}</p>
      <p><strong>${pc(counts.aff)}</strong> ${W.tx('afectado (m/m)', 'affected (m/m)')}</p>
      <p class="lab-tip">${counts.aff === 0 && counts.car > 0 ? W.tx('Ningún cachorro enfermará, pero la variante sigue en la línea: por eso conviene testar antes de criar.', 'No puppy will be ill, but the variant stays in the line: that’s why testing before breeding helps.') : counts.aff > 0 && (a === 'N/m' && b === 'N/m') ? W.tx('Dos portadores sanos pueden tener cachorros enfermos sin que nadie lo sospechara.', 'Two healthy carriers can have affected puppies without anyone suspecting it.') : ''}</p>`;
  }
  if (pbox) { pbox.addEventListener('change', punnett); }

  function all() { render(); punnett(); }
  W.onLang(all);
  all();
})();

/* ===========================================================
   Juego: empareja las bases (replicación del ADN o transcripción a ARN)
   =========================================================== */
(function () {
  'use strict';
  const W = window.W, $ = (s, el = document) => el.querySelector(s);
  const box = $('#lab-bases'); if (!box) return;
  const N = 10;
  const PAIR = { dna: { A: 'T', T: 'A', G: 'C', C: 'G' }, rna: { A: 'U', T: 'A', G: 'C', C: 'G' } };
  let mode = 'dna', tpl = '', got = [], t0 = 0, errors = 0, done = false, tick = 0;

  function newRound() {
    tpl = Array.from({ length: N }, () => 'ATGC'[Math.floor(Math.random() * 4)]).join('');
    got = []; errors = 0; done = false; t0 = 0;
    draw(); msg(W.tx('Toca la base que encaja con la marcada, o usa el teclado (A, T, G, C, U).', 'Tap the base that pairs with the highlighted one, or use the keyboard (A, T, G, C, U).'), '');
  }
  function draw() {
    const cur = got.length;
    $('#bases-tpl', box).innerHTML = [...tpl].map((b, i) => `<span class="nt${i === cur && !done ? ' is-cur' : ''}" data-b="${b}">${b}</span>`).join('');
    $('#bases-bonds', box).innerHTML = [...tpl].map((b, i) => `<span class="bond${i < cur ? ' is-on' : ''}" aria-hidden="true"><i class="${b === 'G' || b === 'C' ? 'gc' : ''}"></i></span>`).join('');
    $('#bases-new', box).innerHTML = [...tpl].map((b, i) => i < cur ? `<span class="nt is-new" data-b="${got[i]}">${got[i]}</span>` : `<span class="nt slot${i === cur && !done ? ' is-cur' : ''}"></span>`).join('');
    $('#bases-lbl-new', box).textContent = mode === 'dna' ? W.tx('ADN nuevo', 'New DNA') : W.tx('ARN', 'RNA');
    $('#bases-score', box).textContent = `${cur}/${N}`;
    $('#bases-err', box).textContent = errors;
    box.querySelectorAll('[data-pick]').forEach((b) => { b.classList.toggle('is-dim', mode === 'dna' ? b.dataset.pick === 'U' : b.dataset.pick === 'T'); });
  }
  function msg(text, cls) { const m = $('#bases-msg', box); m.className = 'lab-out bases-msg ' + (cls || ''); m.innerHTML = text; }
  function why(b, want) {
    if (mode === 'rna' && b === 'T') return W.tx('En el ARN no hay timina: frente a la A va el <strong>uracilo (U)</strong>.', 'RNA has no thymine: opposite A goes <strong>uracil (U)</strong>.');
    if (mode === 'dna' && b === 'U') return W.tx('El uracilo es del ARN. En el ADN, frente a la A va la <strong>timina (T)</strong>.', 'Uracil belongs to RNA. In DNA, opposite A goes <strong>thymine (T)</strong>.');
    const pur = (x) => x === 'A' || x === 'G';
    if (pur(b) === pur(tpl[got.length])) return W.tx('Dos ' + (pur(b) ? 'purinas' : 'pirimidinas') + ' no caben juntas: una purina (A, G) siempre va con una pirimidina (C, T, U).', 'Two ' + (pur(b) ? 'purines' : 'pyrimidines') + ' don’t fit together: a purine (A, G) always pairs with a pyrimidine (C, T, U).');
    return W.tx(`Casi: ${tpl[got.length]} se empareja con <strong>${want}</strong>.`, `Close: ${tpl[got.length]} pairs with <strong>${want}</strong>.`);
  }
  function pick(b) {
    if (done) return;
    if (!t0) { t0 = performance.now(); clearInterval(tick); tick = setInterval(() => { if (!done) $('#bases-time', box).textContent = ((performance.now() - t0) / 1000).toFixed(1) + ' s'; }, 100); }
    const want = PAIR[mode][tpl[got.length]];
    if (b === want) {
      got.push(b);
      const bonds = (b === 'G' || b === 'C') ? 3 : 2;
      msg(W.tx(`${tpl[got.length - 1]}–${b}: ${bonds} puentes de hidrógeno.`, `${tpl[got.length - 1]}–${b}: ${bonds} hydrogen bonds.`), 'ok');
      if (got.length === N) {
        done = true; const s = ((performance.now() - t0) / 1000).toFixed(1);
        $('#bases-time', box).textContent = s + ' s';
        msg(`<strong>${W.tx('¡Hebra completa!', 'Strand complete!')}</strong> ${N} ${W.tx('bases en', 'bases in')} ${s} s ${W.tx('con', 'with')} ${errors} ${W.tx(errors === 1 ? 'fallo' : 'fallos', errors === 1 ? 'mistake' : 'mistakes')}. ${mode === 'dna' ? W.tx('En la célula, la ADN polimerasa hace esto mismo en milisegundos y casi sin errores.', 'In the cell, DNA polymerase does the same in milliseconds and almost without mistakes.') : W.tx('Este ARN mensajero ya podría salir del núcleo hacia el ribosoma.', 'This messenger RNA could now leave the nucleus for the ribosome.')}`, 'ok');
      }
    } else {
      errors++;
      const slot = box.querySelector('#bases-new .is-cur'); if (slot) { slot.classList.remove('shake'); void slot.offsetWidth; slot.classList.add('shake'); }
      msg(why(b, want), 'bad');
    }
    draw();
  }
  box.addEventListener('click', (e) => {
    const p = e.target.closest('[data-pick]'); if (p) { pick(p.dataset.pick); return; }
    const m = e.target.closest('[data-mode2]');
    if (m) { mode = m.dataset.mode2; box.querySelectorAll('[data-mode2]').forEach((x) => { x.classList.toggle('is-on', x === m); x.setAttribute('aria-pressed', x === m); }); newRound(); return; }
    if (e.target.closest('[data-act=again]')) newRound();
  });
  box.addEventListener('keydown', (e) => { const k = e.key.toUpperCase(); if ('ATGCU'.includes(k) && k.length === 1) { e.preventDefault(); pick(k); } });
  W.onLang(() => { draw(); });
  newRound();
})();
