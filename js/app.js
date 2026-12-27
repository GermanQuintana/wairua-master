/* ===========================================================
   Wairua Master — comportamiento
   Sin dependencias ni compilación: funciona abriendo index.html
   con doble clic o publicado en GitHub Pages.
   =========================================================== */
(function () {
  'use strict';
  const D = window.WAIRUA_DATA;
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icon = (id) => `<svg class="ico" aria-hidden="true"><use href="#i-${id}"/></svg>`;

  /* ---------- Almacenamiento local (respeta «No guardar nada») ---------- */
  const KEYS = ['wairua-tema', 'wairua-idioma', 'wairua-aviso'];
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { if (store.off) return; try { localStorage.setItem(k, v); } catch {} },
    clear() { try { KEYS.forEach((k) => localStorage.removeItem(k)); } catch {} },
    off: false,
  };

  /* ---------- Idioma ---------- */
  let lang = root.lang === 'en' ? 'en' : 'es';
  const t = (o) => (o && typeof o === 'object' ? (o[lang] ?? o.es) : o);
  const UI = {
    open:      { es: 'Abrir', en: 'Open' },
    request:   { es: 'Solicitar acceso', en: 'Request access' },
    soon:      { es: 'Acceso con cuenta Wairua', en: 'Wairua account access' },
    ownLogin:  { es: 'Acceso propio de la herramienta', en: 'The tool’s own sign-in' },
    viaGroup:  { es: 'Acceso con el grupo de Telegram', en: 'Access through the Telegram group' },
    howTo:     { es: 'Cómo entrar', en: 'How to join' },
    play:      { es: 'Jugar', en: 'Play' },
    related:   { es: 'Para seguir', en: 'Keep going' },
    openTopic: { es: 'Abrir el tema con sus interactivos', en: 'Open the topic and its interactives' },
    min4:      { es: 'Escribe al menos 4 letras para buscar.', en: 'Type at least 4 letters to search.' },
    none:      { es: 'Nada coincide. Prueba con otra palabra, por ejemplo «dosis», «corazón» o «genética».', en: 'Nothing matches. Try another word, such as “dose”, “heart” or “genetics”.' },
    partial:   { es: 'Sin coincidencias con todas las palabras. Esto se acerca:', en: 'No results match every word. These come close:' },
    kTool:     { es: 'Herramienta', en: 'Tool' },
    kGame:     { es: 'Juego', en: 'Game' },
    kTopic:    { es: 'Aprende', en: 'Learn' },
    kPage:     { es: 'Sección', en: 'Section' },
    kLegal:    { es: 'Legal', en: 'Legal' },
    kSocial:   { es: 'Redes', en: 'Social' },
    newTab:    { es: '(se abre en otra pestaña)', en: '(opens in a new tab)' },
    dl:        { es: '(descarga la última versión)', en: '(downloads the latest version)' },
    title:     { es: 'Wairua · Medicina veterinaria de precisión', en: 'Wairua · Veterinary precision medicine' },
    desc:      { es: 'Herramientas de inteligencia artificial para clínicas veterinarias, juegos docentes y divulgación sobre IA, bioinformática y medicina genética y personalizada.', en: 'Artificial intelligence tools for veterinary clinics, teaching games and outreach on AI, bioinformatics and genetic and personalised medicine.' },
    toEs:      { es: 'Cambiar a español', en: 'Cambiar a español' },
    toEn:      { es: 'Switch to English', en: 'Switch to English' },
    toDay:     { es: 'Cambiar a modo día', en: 'Switch to light mode' },
    toNight:   { es: 'Cambiar a modo noche', en: 'Switch to dark mode' },
    mailSubj:  { es: 'Solicitud de acceso a ', en: 'Access request for ' },
  };

  function applyStaticText() {
    $$('[data-en]').forEach((el) => {
      if (el.dataset.es == null) el.dataset.es = el.textContent;
      el.textContent = lang === 'en' ? el.dataset.en : el.dataset.es;
    });
    $$('[data-en-aria]').forEach((el) => {
      if (el.dataset.esAria == null) el.dataset.esAria = el.getAttribute('aria-label') || '';
      el.setAttribute('aria-label', lang === 'en' ? el.dataset.enAria : el.dataset.esAria);
    });
    $$('[data-en-placeholder]').forEach((el) => {
      if (el.dataset.esPlaceholder == null) el.dataset.esPlaceholder = el.placeholder;
      el.placeholder = lang === 'en' ? el.dataset.enPlaceholder : el.dataset.esPlaceholder;
    });
    $$('[data-en-alt]').forEach((el) => {
      if (el.dataset.esAlt == null) el.dataset.esAlt = el.alt;
      el.alt = lang === 'en' ? el.dataset.enAlt : el.dataset.esAlt;
    });
    root.lang = lang;
    document.title = t(UI.title);
    $('meta[name=description]').setAttribute('content', t(UI.desc));
    $('#lang-label').textContent = lang === 'en' ? 'ES' : 'EN';
    $('#lang').setAttribute('aria-label', lang === 'en' ? t(UI.toEs) : t(UI.toEn));
  }

  function setLang(l) {
    lang = l;
    store.set('wairua-idioma', l);
    applyStaticText();
    renderAll();
    if (window.WSearch) window.WSearch.refresh();
  }
  $('#lang').addEventListener('click', () => setLang(lang === 'en' ? 'es' : 'en'));

  /* ---------- Tema ---------- */
  function syncThemeLabel() {
    const day = root.dataset.tema === 'dia';
    $('#tema').setAttribute('aria-label', day ? t(UI.toNight) : t(UI.toDay));
    $('meta[name=theme-color]').setAttribute('content', day ? '#ffffff' : '#05090f');
  }
  $('#tema').addEventListener('click', () => {
    root.dataset.tema = root.dataset.tema === 'dia' ? 'noche' : 'dia';
    store.set('wairua-tema', root.dataset.tema);
    syncThemeLabel();
  });

  /* ---------- Render de listas ---------- */
  const ext = (url) => /^https?:/.test(url);
  const linkAttrs = (url) => (ext(url) ? ' target="_blank" rel="noopener"' : '');
  const mailFor = (name) => `mailto:${D.CONTACT}?subject=${encodeURIComponent(t(UI.mailSubj) + name)}`;
  let toolFilter = 'all';
  const needsLogin = (x) => x.access === 'account' || x.access === 'group';

  function renderTools() {
    const list = $('#tool-list');
    list.innerHTML = D.TOOLS.filter((x) => {
      if (toolFilter === 'free') return !needsLogin(x);
      if (toolFilter === 'account') return needsLogin(x);
      return true;
    }).map((x) => {
      const href = x.url || '#acceso';
      const dl = x.download && x.url;
      const go = dl ? icon('download') : !x.url ? icon('lock') : icon(ext(x.url) ? 'ext' : 'arrow');
      const sr = dl || ext(x.url) ? ` <span class="sr">${esc(t(dl ? UI.dl : UI.newTab))}</span>` : '';
      const attrs = dl ? ` download="${esc(x.download.file)}" rel="noopener"` : linkAttrs(href);
      const plat = dl ? `<span class="tool-plat">${esc(t(x.download.platform))}</span>` : '';
      return `<li class="tool">
        <a class="tool-link${dl ? ' tool-link--dl' : ''}" href="${esc(href)}"${attrs}${x.art ? ` data-art="${esc(x.art)}"` : ''}>
          <span class="tool-ico">${icon(x.icon)}</span>
          <span class="tool-name">${esc(t(x.name))}${sr}</span>
          <span class="tool-desc">${esc(t(x.desc))}</span>
          <span class="tool-meta">${plat}<span class="badge badge--${x.access}">${esc(t(D.ACCESS[x.access]))}</span><span class="tool-go">${go}</span></span>
        </a></li>`;
    }).join('');
    bindPreview();
  }

  $$('.chip').forEach((c) => c.addEventListener('click', () => {
    toolFilter = c.dataset.filter;
    $$('.chip').forEach((o) => { o.classList.toggle('is-on', o === c); o.setAttribute('aria-pressed', o === c); });
    renderTools();
  }));

  function renderGames() {
    $('#game-list').innerHTML = D.GAMES.map((g) => `
      <a class="game" href="${esc(g.url)}" target="_blank" rel="noopener">
        <figure class="panel" data-tilt>
          <img src="${esc(g.art)}" alt="" loading="lazy" width="1024" height="576">
          <span class="game-play">${icon('play')}${esc(t(UI.play))}</span>
          <span class="game-body">
            <span class="game-who">${esc(t(g.who))}</span>
            <span class="game-name">${esc(t(g.name))}</span>
            <span class="game-desc">${esc(t(g.desc))}</span>
          </span>
        </figure>
        <span class="sr">${esc(t(UI.newTab))}</span>
      </a>`).join('');
    bindTilt();
  }

  let activeTopic = D.TOPICS[0].id;
  function findAny(id) {
    return D.TOOLS.find((x) => x.id === id) && { ...D.TOOLS.find((x) => x.id === id), kind: 'tool' }
      || D.GAMES.find((x) => x.id === id) && { ...D.GAMES.find((x) => x.id === id), kind: 'game' }
      || D.SOCIAL.find((x) => x.id === id) && { ...D.SOCIAL.find((x) => x.id === id), kind: 'social' };
  }
  function renderTopics() {
    $('#learn-tabs').innerHTML = D.TOPICS.map((x) => `
      <button type="button" class="learn-tab" role="tab" id="tab-${x.id}" aria-controls="panel-${x.id}" aria-selected="${x.id === activeTopic}" tabindex="${x.id === activeTopic ? 0 : -1}" data-topic="${x.id}">
        <span class="learn-tab-name">${esc(t(x.name))}</span>
        <span class="learn-tab-short">${esc(t(x.short))}</span>
      </button>`).join('');
    $('#learn-panels').innerHTML = D.TOPICS.map((x) => {
      const rel = (x.related || []).map(findAny).filter((r) => r && r.url).map((r) => {
        const ico = r.kind === 'game' ? 'play' : r.kind === 'social' ? 'youtube' : r.icon;
        const name = r.kind === 'social' ? t(r.handle) : t(r.name);
        return `<a href="${esc(r.url)}" target="_blank" rel="noopener">${icon(ico)}${esc(name)}<span class="sr"> ${esc(t(UI.newTab))}</span></a>`;
      }).join('');
      return `<div class="learn-panel" role="tabpanel" id="panel-${x.id}" aria-labelledby="tab-${x.id}" tabindex="0"${x.id === activeTopic ? '' : ' hidden'}>
        <h3>${esc(t(x.name))}</h3>
        ${t(x.body).map((p) => `<p>${esc(p)}</p>`).join('')}
        <a class="btn btn--small learn-open" href="${esc(x.page)}">${esc(t(UI.openTopic))}</a>
        ${rel ? `<div class="learn-related"><span>${esc(t(UI.related))}</span>${rel}</div>` : ''}
      </div>`;
    }).join('');
  }
  function selectTopic(id, focus) {
    if (!D.TOPICS.some((x) => x.id === id)) return;
    activeTopic = id;
    $$('.learn-tab').forEach((b) => {
      const on = b.dataset.topic === id;
      b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    });
    $$('.learn-panel').forEach((p) => { p.hidden = p.id !== 'panel-' + id; });
  }
  $('#learn-tabs').addEventListener('click', (e) => {
    const b = e.target.closest('.learn-tab'); if (b) selectTopic(b.dataset.topic);
  });
  $('#learn-tabs').addEventListener('keydown', (e) => {
    const ids = D.TOPICS.map((x) => x.id); let i = ids.indexOf(activeTopic);
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') i = (i + 1) % ids.length;
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') i = (i - 1 + ids.length) % ids.length;
    else if (e.key === 'Home') i = 0; else if (e.key === 'End') i = ids.length - 1; else return;
    e.preventDefault(); selectTopic(ids[i], true);
  });

  const initials = (n) => n.split(' ').filter((w) => /^[A-ZÁÉÍÓÚÑ]/.test(w)).slice(0, 2).map((w) => w[0]).join('');
  function renderPeople() {
    const plinks = (p) => (p.links || []).map((l) => `<a class="person-link" href="${esc(l.url)}" target="_blank" rel="noopener" aria-label="${esc((l.type === 'linkedin' ? 'LinkedIn' : 'Instagram ' + (l.handle || '')) + ' · ' + p.name)}" title="${esc(l.type === 'linkedin' ? 'LinkedIn' : 'Instagram ' + (l.handle || ''))}">${icon(l.type)}</a>`).join('');
    $('#team-list').innerHTML = D.TEAM.map((p) => `<li class="person"><span class="person-initials" aria-hidden="true">${esc(initials(p.name))}</span><span class="person-text"><span class="person-name">${esc(p.name)}</span><span class="person-role">${esc(t(p.role))}</span>${p.links ? `<span class="person-links">${plinks(p)}</span>` : ''}</span></li>`).join('');
    $('#advisor-list').innerHTML = D.ADVISORS.map((p) => `<li class="person"><span class="person-initials" aria-hidden="true">${esc(initials(p.name))}</span><span><span class="person-name">${esc(p.name)}</span><span class="person-role">${esc(p.place)}</span></span></li>`).join('');
  }

  function renderAccess() {
    $('#access-list').innerHTML = D.TOOLS.filter(needsLogin).map((x) => {
      const a = x.url
        ? `<a class="btn btn--small" href="${esc(x.url)}"${linkAttrs(x.url)}>${esc(t(x.access === 'group' ? UI.howTo : UI.open))}<span class="sr"> ${esc(t(x.name))}${ext(x.url) ? ' ' + esc(t(UI.newTab)) : ''}</span></a>`
        : `<a class="btn btn--small btn--ghost" href="${esc(mailFor(t(x.name)))}">${icon('mail')}${esc(t(UI.request))}</a>`;
      return `<li class="access-item"><span class="tool-ico">${icon(x.icon)}</span>
        <span><span class="access-name">${esc(t(x.name))}</span><span class="access-sub">${esc(t(x.access === 'group' ? UI.viaGroup : x.url ? UI.ownLogin : UI.soon))}</span></span>${a}</li>`;
    }).join('');
  }

  function renderSocial() {
    $('#social-list').innerHTML = D.SOCIAL.filter((s) => s.url).map((s) => `
      <li><a href="${esc(s.url)}" target="_blank" rel="noopener">${icon(s.id === 'vetai' ? 'youtube' : s.id)}
        <span><span class="social-name">${esc(s.name)}</span><span class="social-handle">${esc(t(s.handle))}</span></span><span class="sr"> ${esc(t(UI.newTab))}</span></a></li>`).join('')
      + `<li><a href="mailto:${esc(D.CONTACT)}">${icon('mail').replace('class="ico"', 'class="ico ico-mail"')}<span><span class="social-name">Email</span><span class="social-handle">${esc(D.CONTACT)}</span></span></a></li>`;
  }

  function renderAll() {
    renderTools(); renderGames(); renderTopics(); renderPeople(); renderAccess(); renderSocial();
    bindTilt();
  }

  function goTopic(id) {
    selectTopic(id);
    $('#aprende').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    history.replaceState(null, '', '#aprende-' + id);
  }
  function handleHash() {
    const h = location.hash;
    if (h.startsWith('#aprende-')) goTopic(h.slice(9));
  }
  window.addEventListener('hashchange', handleHash);

  /* ---------- Vista previa flotante sobre la lista de herramientas ---------- */
  const preview = $('#tool-preview'); const pImg = $('img', preview);
  const canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const preloaded = new Set();
  function bindPreview() {
    if (!canHover) return;
    $$('.tool-link[data-art]').forEach((a) => {
      if (!preloaded.has(a.dataset.art)) { preloaded.add(a.dataset.art); new Image().src = a.dataset.art; }
      a.addEventListener('pointerenter', () => { pImg.src = a.dataset.art; preview.classList.add('is-on'); });
      a.addEventListener('pointerleave', () => preview.classList.remove('is-on'));
      a.addEventListener('pointermove', (e) => {
        const right = e.clientX + 500 < innerWidth - 20;
        preview.style.left = (right ? e.clientX + 260 : e.clientX - 260) + 'px';
        preview.style.top = e.clientY + 'px';
      });
    });
  }

  /* ---------- Viñetas que se inclinan hacia el ratón ---------- */
  function bindTilt() {
    if (!canHover || reduced) return;
    $$('[data-tilt]').forEach((el) => {
      if (el.dataset.tiltBound) return; el.dataset.tiltBound = '1';
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty('--ty', (x * 6).toFixed(2) + 'deg');
        el.style.setProperty('--tx', (-y * 5).toFixed(2) + 'deg');
      });
      el.addEventListener('pointerleave', () => { el.style.setProperty('--tx', '0deg'); el.style.setProperty('--ty', '0deg'); });
    });
  }

  /* ---------- Portada: la cinta sigue al ratón y recoge la luz ---------- */
  const hero = $('#hero'), ribbon = $('#ribbon'), glow = $('.hero-glow');
  // Con file:// el navegador bloquea las máscaras CSS: sin máscara, sin brillo (usa iniciar.bat)
  if (location.protocol === 'file:') root.classList.add('no-mask');
  function startIntro() { requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('is-in'))); }
  const rImg = $('.ribbon-img');
  if (reduced) hero.classList.add('is-in');
  else if (rImg.complete) startIntro(); else { rImg.addEventListener('load', startIntro); rImg.addEventListener('error', startIntro); }

  if (canHover && !reduced) {
    hero.addEventListener('pointermove', (e) => {
      const r = ribbon.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const nx = Math.max(-1, Math.min(1, (e.clientX - cx) / (innerWidth / 2)));
      const ny = Math.max(-1, Math.min(1, (e.clientY - cy) / (innerHeight / 2)));
      ribbon.style.setProperty('--ry', (nx * 16).toFixed(2) + 'deg');
      ribbon.style.setProperty('--rx', (-ny * 12).toFixed(2) + 'deg');
      const sx = Math.max(-20, Math.min(120, ((e.clientX - r.left) / r.width) * 100));
      const sy = Math.max(-20, Math.min(120, ((e.clientY - r.top) / r.height) * 100));
      ribbon.style.setProperty('--sx', sx.toFixed(1) + '%');
      ribbon.style.setProperty('--sy', sy.toFixed(1) + '%');
      const hr = hero.getBoundingClientRect();
      glow.style.setProperty('--gx', (e.clientX - hr.left) + 'px');
      glow.style.setProperty('--gy', (e.clientY - hr.top) + 'px');
      
    });
    hero.addEventListener('pointerleave', () => {
      ['--rx', '--ry'].forEach((p) => ribbon.style.setProperty(p, '0deg'));
      ribbon.style.setProperty('--sx', '30%'); ribbon.style.setProperty('--sy', '30%');
      glow.style.removeProperty('--gx'); glow.style.removeProperty('--gy');
    });
  } else if (!reduced) {
    // En pantallas táctiles la luz recorre la cinta sola, despacio
    let t0 = performance.now();
    (function drift(now) {
      const k = (now - t0) / 1000;
      ribbon.style.setProperty('--sx', (50 + 45 * Math.sin(k * 0.6)).toFixed(1) + '%');
      ribbon.style.setProperty('--sy', (40 + 30 * Math.sin(k * 0.9)).toFixed(1) + '%');
      ribbon.style.setProperty('--ry', (6 * Math.sin(k * 0.5)).toFixed(2) + 'deg');
      requestAnimationFrame(drift);
    })(t0);
  }

  /* Doble hélice de ADN en 3D detrás de la cinta */
  const dna = window.DNA3D && $('#helix') ? window.DNA3D($('#helix'), {
    layout: 'wave', pairs: 104, turns: 8, amp: .12, depth: .12, radius: .085,
    center: (w, h) => { const rr = ribbon.getBoundingClientRect(), hr = hero.getBoundingClientRect(); return [w / 2, rr.top - hr.top + rr.height * .55]; },
  }) : null;
  if (dna && canHover) hero.addEventListener('pointermove', (e) => { const r = hero.getBoundingClientRect(); dna.mouse((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1); });

  /* ---------- Cabecera, menú y sección activa ---------- */
  const bar = $('#topbar');
  const onScroll = () => bar.classList.toggle('is-scrolled', scrollY > 30);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const menuBtn = $('#menu'), mnav = $('#mobile-nav');
  menuBtn.addEventListener('click', () => {
    const open = menuBtn.getAttribute('aria-expanded') !== 'true';
    menuBtn.setAttribute('aria-expanded', open); mnav.hidden = !open;
  });
  mnav.addEventListener('click', (e) => { if (e.target.closest('a')) { menuBtn.setAttribute('aria-expanded', 'false'); mnav.hidden = true; } });

  const navLinks = $$('.nav a');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) navLinks.forEach((a) => a.classList.toggle('is-here', a.getAttribute('href') === '#' + en.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['herramientas', 'juegos', 'aprende', 'nosotros'].forEach((id) => io.observe(document.getElementById(id)));

  /* ---------- Aviso de almacenamiento ---------- */
  const cookie = $('#cookie');
  const choice = store.get('wairua-aviso');
  if (!choice) setTimeout(() => { cookie.hidden = false; }, reduced ? 0 : 1800);
  $('#cookie-ok').addEventListener('click', () => {
    store.off = false; store.set('wairua-aviso', 'ok');
    store.set('wairua-tema', root.dataset.tema); store.set('wairua-idioma', lang);
    cookie.hidden = true;
  });
  $('#cookie-min').addEventListener('click', () => { store.clear(); store.off = true; cookie.hidden = true; });
  $('#cookie-reopen').addEventListener('click', () => { cookie.hidden = false; $('#cookie-ok').focus(); });
  // Mientras no se acepte el aviso, no guardamos nada
  if (choice !== 'ok') store.off = true;

  /* ---------- Varios ---------- */
  $('#contact-link').href = 'mailto:' + D.CONTACT;
  $('#year').textContent = new Date().getFullYear();

  applyStaticText();
  syncThemeLabel();
  renderAll();
  handleHash();
})();
