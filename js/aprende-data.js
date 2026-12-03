/* ===========================================================
   Wairua · Aprende — temas y píldoras
   Para añadir una píldora, añade una entrada al array del tema.
   Tipos: video | juego | herramienta | lectura | laboratorio
   Un vídeo de YouTube solo necesita su id (lo que va tras v= en la URL):
     { type: 'video', youtube: 'dQw4w9WgXcQ', title: {es,en}, desc: {es,en} }
   Se carga desde youtube-nocookie.com y solo al pulsar «reproducir».
   =========================================================== */
(function () {
  'use strict';
  const VETAI = 'https://www.youtube.com/@VetAI-qd6vq';

  const TOPICS = [
    { id: 'ia', file: 'ia.html', img: 'piloto.webp',
      name: { es: 'Inteligencia artificial', en: 'Artificial intelligence' },
      short: { es: 'Embeddings, modelos de lenguaje y buen uso en clínica', en: 'Embeddings, language models and good clinical use' } },
    { id: 'genetica', file: 'genetica.html', img: 'ornitorrinco.webp',
      name: { es: 'Medicina genética', en: 'Genetic medicine' },
      short: { es: 'Nucleótidos, mutaciones y herencia', en: 'Nucleotides, mutations and inheritance' } },
    { id: 'bioinformatica', file: 'bioinformatica.html', img: 'delfin.webp',
      name: { es: 'Bioinformática', en: 'Bioinformatics' },
      short: { es: 'Alinear secuencias y leer el microbioma', en: 'Aligning sequences and reading the microbiome' } },
    { id: 'precision', file: 'medicina-personalizada.html', img: 'arquero.webp',
      name: { es: 'Medicina personalizada', en: 'Personalised medicine' },
      short: { es: 'GWAS y farmacogenética: el caso MDR1', en: 'GWAS and pharmacogenetics: the MDR1 case' } },
  ];

  const PILDORAS = {
    ia: [
      { type: 'laboratorio', href: '#lab-nn', art: 'nn', title: { es: 'Mira cómo aprende una red', en: 'Watch a network learn' }, desc: { es: 'Una red neuronal entrenándose delante de ti.', en: 'A neural network training in front of you.' } },
      { type: 'laboratorio', href: '#lab-embeddings', art: 'emb', title: { es: 'Mapa de embeddings', en: 'Embedding map' }, desc: { es: 'Toca una palabra y mira cuáles quedan cerca.', en: 'Tap a word and see which ones sit nearby.' } },
      { type: 'laboratorio', href: '#lab-token', art: 'token', title: { es: 'La siguiente palabra', en: 'The next word' }, desc: { es: 'Sube la temperatura y verás nacer una alucinación.', en: 'Turn up the temperature and watch a hallucination appear.' } },
      { type: 'video', url: VETAI, title: { es: 'Canal VetAI', en: 'VetAI channel' }, desc: { es: 'Vídeos sobre IA aplicada a la clínica veterinaria.', en: 'Videos on AI applied to the veterinary clinic.' } },
      { type: 'herramienta', url: 'https://germanquintana.github.io/wairua-scribe/', title: { es: 'Prueba Wairua Scribe', en: 'Try Wairua Scribe' }, desc: { es: 'Un modelo de voz que corre en tu navegador.', en: 'A speech model running in your browser.' } },
    ],
    genetica: [
      { type: 'juego', href: '#lab-bases', art: 'bases', title: { es: 'Empareja las bases', en: 'Pair the bases' }, desc: { es: 'Copia ADN o fabrica ARN contra el reloj.', en: 'Copy DNA or make RNA against the clock.' } },
      { type: 'laboratorio', href: '#lab-adn', art: 'dna', title: { es: 'Del ADN a la proteína', en: 'From DNA to protein' }, desc: { es: 'Escribe una secuencia y tradúcela.', en: 'Write a sequence and translate it.' } },
      { type: 'laboratorio', href: '#lab-punnett', art: 'punnett', title: { es: 'Cruza dos perros', en: 'Cross two dogs' }, desc: { es: 'Probabilidades de una enfermedad recesiva.', en: 'Odds of a recessive disease.' } },
      { type: 'juego', img: '../assets/img/juego-escaperoom.webp', url: 'https://germanquintana.github.io/wairua_escaperoom/', title: { es: 'La guardia de Brisa', en: 'Brisa’s night shift' }, desc: { es: 'Escape room de medicina interna.', en: 'Internal medicine escape room.' } },
    ],
    bioinformatica: [
      { type: 'laboratorio', href: '#lab-nanopore', art: 'nanopore', title: { es: 'Dentro de un nanoporo', en: 'Inside a nanopore' }, desc: { es: 'Así lee el ADN un secuenciador de Oxford Nanopore.', en: 'How an Oxford Nanopore sequencer reads DNA.' } },
      { type: 'laboratorio', href: '#lab-align', art: 'align', title: { es: 'Alinea dos secuencias', en: 'Align two sequences' }, desc: { es: 'El algoritmo que está detrás de BLAST, paso a paso.', en: 'The idea behind BLAST, step by step.' } },
      { type: 'laboratorio', href: '#lab-meta', art: 'meta', title: { es: '¿Quién vive en la muestra?', en: 'Who lives in the sample?' }, desc: { es: 'Simula una metagenómica de heces.', en: 'Simulate a faecal metagenome.' } },
      { type: 'video', url: VETAI, title: { es: 'Canal VetAI', en: 'VetAI channel' }, desc: { es: 'Próximos vídeos de bioinformática.', en: 'Upcoming bioinformatics videos.' } },
    ],
    precision: [
      { type: 'laboratorio', href: '#lab-gwas', art: 'gwas', title: { es: 'Haz tu propio GWAS', en: 'Run your own GWAS' }, desc: { es: 'Un gráfico de Manhattan con datos simulados.', en: 'A Manhattan plot with simulated data.' } },
      { type: 'laboratorio', href: '#lab-mdr1', art: 'mdr1', title: { es: 'Genotipo MDR1', en: 'MDR1 genotype' }, desc: { es: 'Qué cambia según las copias del gen.', en: 'What changes with each gene copy.' } },
      { type: 'herramienta', url: 'https://guia-terapeutica.vercel.app/', title: { es: 'Guía terapéutica', en: 'Therapeutic guide' }, desc: { es: 'Medicamentos con datos de CIMA y CIMAVET.', en: 'Medicines with CIMA and CIMAVET data.' } },
    ],
  };

  const KIND = {
    video: { es: 'Vídeo', en: 'Video', ico: 'play' },
    juego: { es: 'Juego', en: 'Game', ico: 'play' },
    herramienta: { es: 'Herramienta', en: 'Tool', ico: 'ext' },
    lectura: { es: 'Lectura', en: 'Reading', ico: 'doc' },
    laboratorio: { es: 'Interactivo', en: 'Interactive', ico: 'flask' },
  };

  /* Dibujos pequeños para las píldoras interactivas */
  function art(kind) {
    const C = ['var(--A)', 'var(--T)', 'var(--G)', 'var(--C)'];
    let g = '';
    if (kind === 'emb') {
      const P = [[30, 30], [52, 22], [44, 48], [120, 34], [140, 52], [128, 70], [70, 86], [92, 96], [60, 70]];
      [[0, 1], [0, 2], [1, 2], [3, 4], [4, 5], [6, 7], [6, 8], [2, 8]].forEach(([a, b]) => { g += `<line x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}" stroke="var(--cyan)" stroke-opacity=".5"/>`; });
      P.forEach((p, i) => { g += `<circle cx="${p[0]}" cy="${p[1]}" r="${i % 3 ? 5 : 7}" fill="${C[Math.floor(i / 3)]}"/>`; });
    } else if (kind === 'token') {
      [96, 60, 38, 22, 12].forEach((w, i) => { g += `<rect x="30" y="${22 + i * 16}" width="${w}" height="10" rx="5" fill="var(--cyan)" opacity="${1 - i * .16}"/>`; });
    } else if (kind === 'dna') {
      for (let i = 0; i < 12; i++) { const x = 20 + i * 11, a = i * .62, y1 = 60 + Math.sin(a) * 30, y2 = 60 - Math.sin(a) * 30; g += `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="${C[i % 4]}" stroke-width="3" stroke-linecap="round" opacity=".85"/><circle cx="${x}" cy="${y1}" r="3.5" fill="var(--text)"/><circle cx="${x}" cy="${y2}" r="3.5" fill="var(--text)" opacity=".5"/>`; }
    } else if (kind === 'punnett') {
      const f = ['var(--G)', 'var(--T)', 'var(--T)', '#ff7a7a'];
      [0, 1, 2, 3].forEach((k) => { g += `<rect x="${52 + (k % 2) * 30}" y="${30 + Math.floor(k / 2) * 30}" width="26" height="26" rx="6" fill="${f[k]}" opacity=".85"/>`; });
    } else if (kind === 'align') {
      const a = 'AGTCAGTA', b = 'AGTC-GTA';
      [...a].forEach((x, i) => { g += `<rect x="${20 + i * 15}" y="34" width="12" height="16" rx="3" fill="${C['ATGC'.indexOf(x)]}"/>`; const y = b[i]; g += y === '-' ? `<rect x="${20 + i * 15}" y="70" width="12" height="16" rx="3" fill="none" stroke="var(--dim)" stroke-dasharray="2 2"/>` : `<rect x="${20 + i * 15}" y="70" width="12" height="16" rx="3" fill="${C['ATGC'.indexOf(y)]}"/><line x1="${26 + i * 15}" y1="53" x2="${26 + i * 15}" y2="67" stroke="var(--dim)"/>`; });
    } else if (kind === 'meta') {
      [[40, '#22c1f1'], [30, '#4f8cff'], [24, '#7fe0b0'], [18, '#ffd36b'], [12, '#ff6b6b']].forEach(([w, c], i) => { g += `<rect x="30" y="${22 + i * 16}" width="${w * 2.2}" height="10" rx="5" fill="${c}"/>`; });
    } else if (kind === 'gwas') {
      for (let i = 0; i < 60; i++) { const x = 16 + i * 2.2, peak = Math.abs(i - 38) < 3 ? 60 - Math.abs(i - 38) * 14 : 0, y = 96 - (peak + ((i * 37) % 17)); g += `<circle cx="${x}" cy="${y}" r="1.8" fill="${peak > 30 ? 'var(--T)' : (Math.floor(i / 6) % 2 ? 'var(--cyan)' : 'var(--dim)')}"/>`; }
      g += '<line x1="14" y1="44" x2="150" y2="44" stroke="#ff7a7a" stroke-dasharray="3 3"/>';
    } else if (kind === 'nn') {
      const L = [[30, [40, 80]], [82, [24, 52, 80, 108]], [134, [64]]];
      L.forEach(([x, ys], l) => { if (l < 2) ys.forEach((y) => L[l + 1][1].forEach((y2) => { g += `<line x1="${x}" y1="${y}" x2="${L[l + 1][0]}" y2="${y2}" stroke="${(y + y2) % 3 ? 'var(--cyan)' : 'var(--warm)'}" stroke-opacity=".6"/>`; })); });
      L.forEach(([x, ys]) => ys.forEach((y) => { g += `<circle cx="${x}" cy="${y}" r="7" fill="var(--ink)" stroke="var(--cyan)" stroke-width="2"/>`; }));
    } else if (kind === 'bases') {
      const t = 'ATGCA', c = 'TACGU';
      [...t].forEach((b, i) => { g += `<rect x="${24 + i * 24}" y="28" width="20" height="20" rx="5" fill="var(--${b})"/>`; g += i < 4 ? `<rect x="${24 + i * 24}" y="72" width="20" height="20" rx="5" fill="var(--${c[i]})"/><line x1="${34 + i * 24}" y1="50" x2="${34 + i * 24}" y2="70" stroke="var(--dim)" stroke-dasharray="2 3"/>` : `<rect x="${24 + i * 24}" y="72" width="20" height="20" rx="5" fill="none" stroke="var(--cyan)" stroke-dasharray="3 3"/>`; });
    } else if (kind === 'nanopore') {
      g += '<rect x="0" y="54" width="68" height="12" fill="var(--line-2)"/><rect x="96" y="54" width="68" height="12" fill="var(--line-2)"/><path d="M70 50l10 10v10h-6M94 50l-10 10v10h6" fill="none" stroke="var(--cyan)" stroke-width="3"/><ellipse cx="82" cy="40" rx="16" ry="9" fill="var(--T)"/>';
      for (let i = 0; i < 7; i++) g += `<circle cx="${82 + (i > 3 ? (i - 3) * 9 : -(3 - i) * 7)}" cy="${i > 3 ? 70 + (i - 3) * 10 : 30 - (3 - i) * 6}" r="3.5" fill="${C[i % 4]}"/>`;
      g += '<path d="M10 104h20v-8h14v12h16v-6h18v10h14v-14h20v8h20" fill="none" stroke="var(--cyan)" stroke-width="2"/>';
    } else if (kind === 'mdr1') {
      g += '<rect x="62" y="24" width="16" height="72" rx="8" fill="var(--G)"/><rect x="86" y="24" width="16" height="72" rx="8" fill="none" stroke="var(--T)" stroke-width="2.5"/>';
      for (let k = 0; k < 6; k++) g += `<rect x="89" y="${30 + k * 11}" width="10" height="6" rx="2" fill="var(--T)"/>`;
    }
    return `<svg viewBox="0 0 164 120" class="pill-art" aria-hidden="true">${g}</svg>`;
  }

  const icon = (id) => `<svg class="ico" aria-hidden="true"><use href="#i-${id}"/></svg>`;

  function renderPills(el, ids) {
    const W = window.W, t = (o) => o[W.lang()] || o.es, e = W.esc;
    const seen = new Set();
    const items = ids.flatMap((id) => (PILDORAS[id] || []).map((p) => ({ ...p, topic: id })))
      .filter((p) => { const k = p.url || p.topic + p.href; if (seen.has(k)) return false; seen.add(k); return true; });
    if (!items.length) {
      el.innerHTML = `<p class="pill-empty">${W.tx('Aún no hay píldoras aquí. Mientras tanto, ', 'No pills here yet. Meanwhile, ')}<a href="${VETAI}" target="_blank" rel="noopener">${W.tx('suscríbete al canal VetAI', 'subscribe to the VetAI channel')}</a>.</p>`;
      return;
    }
    el.innerHTML = items.map((p, i) => {
      const k = KIND[p.type] || KIND.lectura;
      const kind = `<span class="pill-kind">${e(k[W.lang()])}</span>`;
      const body = `<span class="pill-body">${kind}<span class="pill-title">${e(t(p.title))}</span><span class="pill-desc">${e(t(p.desc))}</span></span>`;
      if (p.type === 'video' && p.youtube) {
        return `<button type="button" class="pill" data-yt="${e(p.youtube)}" aria-label="${e(W.tx('Reproducir: ', 'Play: ') + t(p.title))}">
          <span class="pill-media"><img src="https://i.ytimg.com/vi/${e(p.youtube)}/hqdefault.jpg" alt="" loading="lazy"><span class="play">${icon('play')}</span></span>${body}</button>`;
      }
      const href = p.href ? (p.topic && ids.length > 1 ? TOPICS.find((x) => x.id === p.topic).file + p.href : p.href) : p.url;
      const ext = /^https?:/.test(href);
      return `<a class="pill" href="${e(href)}"${ext ? ' target="_blank" rel="noopener"' : ''}>
        <span class="pill-media">${p.img ? `<img src="${e(p.img)}" alt="" loading="lazy">` : p.art ? art(p.art) : `<svg class="ico big-ico" aria-hidden="true"><use href="#i-${k.ico}"/></svg>`}</span>${body}${ext ? `<span class="sr"> ${W.tx('(se abre en otra pestaña)', '(opens in a new tab)')}</span>` : ''}</a>`;
    }).join('');
    el.querySelectorAll('[data-yt]').forEach((b) => b.addEventListener('click', () => {
      const m = b.querySelector('.pill-media');
      m.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(b.dataset.yt)}?autoplay=1&rel=0" title="${e(b.getAttribute('aria-label'))}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
      b.replaceWith(Object.assign(document.createElement('div'), { className: 'pill', innerHTML: b.innerHTML }));
    }, { once: true }));
  }

  function renderTopicCards(el, exclude, base) {
    const W = window.W, t = (o) => o[W.lang()] || o.es, e = W.esc;
    el.innerHTML = TOPICS.filter((x) => x.id !== exclude).map((x) => `
      <a class="topic-card" href="${base}${x.file}">
        <figure class="panel" data-tilt><img src="${base === '' ? '../' : ''}assets/img/aprende/${x.img}" alt="" loading="lazy"></figure>
        <span class="topic-card-body"><span class="topic-card-name">${e(t(x.name))}</span><span class="topic-card-short">${e(t(x.short))}</span></span>
      </a>`).join('');
  }

  window.APRENDE = { TOPICS, PILDORAS, renderPills, renderTopicCards, VETAI };

  /* Auto-render en las páginas que tengan los contenedores */
  function auto() {
    const pills = document.getElementById('pill-list');
    const cards = document.getElementById('topic-cards');
    const topic = document.body.dataset.topic;
    if (pills) renderPills(pills, topic ? [topic] : TOPICS.map((x) => x.id));
    if (cards) renderTopicCards(cards, topic, '');
  }
  if (window.W) { auto(); window.W.onLang(auto); }
})();
