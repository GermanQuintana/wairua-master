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
    runSearch();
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

  function renderTools() {
    const list = $('#tool-list');
    list.innerHTML = D.TOOLS.filter((x) => {
      if (toolFilter === 'free') return x.access !== 'account';
      if (toolFilter === 'account') return x.access === 'account';
      return true;
    }).map((x) => {
      const href = x.url || '#acceso';
      const go = x.url ? icon('ext') : icon('lock');
      const sr = x.url ? ` <span class="sr">${esc(t(UI.newTab))}</span>` : '';
      return `<li class="tool">
        <a class="tool-link" href="${esc(href)}"${linkAttrs(href)}${x.art ? ` data-art="${esc(x.art)}"` : ''}>
          <span class="tool-ico">${icon(x.icon)}</span>
          <span class="tool-name">${esc(t(x.name))}${sr}</span>
          <span class="tool-desc">${esc(t(x.desc))}</span>
          <span class="tool-meta"><span class="badge badge--${x.access}">${esc(t(D.ACCESS[x.access]))}</span><span class="tool-go">${go}</span></span>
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
    $('#access-list').innerHTML = D.TOOLS.filter((x) => x.access === 'account').map((x) => {
      const a = x.url
        ? `<a class="btn btn--small" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(t(UI.open))}<span class="sr"> ${esc(t(UI.newTab))}</span></a>`
        : `<a class="btn btn--small btn--ghost" href="${esc(mailFor(t(x.name)))}">${icon('mail')}${esc(t(UI.request))}</a>`;
      return `<li class="access-item"><span class="tool-ico">${icon(x.icon)}</span>
        <span><span class="access-name">${esc(t(x.name))}</span><span class="access-sub">${esc(t(x.url ? UI.ownLogin : UI.soon))}</span></span>${a}</li>`;
    }).join('');
  }

  function renderSocial() {
    $('#social-list').innerHTML = D.SOCIAL.filter((s) => s.url).map((s) => `
      <li><a href="${esc(s.url)}" target="_blank" rel="noopener">${icon(s.id === 'vetai' ? 'youtube' : s.id)}
        <span><span class="social-name">${esc(s.name)}</span><span class="social-handle">${esc(t(s.handle))}</span></span><span class="sr"> ${esc(t(UI.newTab))}</span></a></li>`).join('')
      + `<li><a href="mailto:${esc(D.CONTACT)}">${icon('mail')}<span><span class="social-name">Email</span><span class="social-handle">${esc(D.CONTACT)}</span></span></a></li>`;
  }

  function renderAll() {
    renderTools(); renderGames(); renderTopics(); renderPeople(); renderAccess(); renderSocial();
    bindTilt();
  }

  /* ---------- Buscador ---------- */
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  function buildIndex() {
    const idx = [];
    D.TOOLS.forEach((x) => idx.push({ kind: 'kTool', ico: x.icon, name: x.name, desc: x.desc, tags: x.tags, href: x.url || '#acceso' }));
    D.GAMES.forEach((x) => idx.push({ kind: 'kGame', ico: 'play', name: x.name, desc: x.who, tags: x.tags + ' ' + norm(x.desc.es) + ' ' + norm(x.desc.en), href: x.url }));
    D.TOPICS.forEach((x) => idx.push({ kind: 'kTopic', ico: 'spark', name: x.name, desc: x.short, tags: x.tags + ' ' + norm(x.body.es.join(' ')) + ' ' + norm(x.body.en.join(' ')), href: x.page || '#aprende-' + x.id }));
    D.PAGES.forEach((x) => idx.push({ kind: x.href.startsWith('legal') ? 'kLegal' : x.id.startsWith('lab-') ? 'kTopic' : 'kPage', ico: x.href.startsWith('legal') ? 'doc' : x.id.startsWith('lab-') ? 'spark' : 'search', name: x.name, desc: { es: '', en: '' }, tags: x.tags, href: x.href }));
    D.SOCIAL.filter((s) => s.url).forEach((s) => idx.push({ kind: 'kSocial', ico: 'youtube', name: { es: s.name + ' · ' + s.handle.es, en: s.name + ' · ' + s.handle.en }, desc: { es: '', en: '' }, tags: 'video videos canal youtube vetai ia inteligencia artificial ' + s.id, href: s.url }));
    D.TEAM.concat(D.ADVISORS).forEach((p) => idx.push({ kind: 'kPage', ico: 'search', name: { es: p.name, en: p.name }, desc: p.role || { es: p.place, en: p.place }, tags: 'equipo team asesor advisor', href: '#nosotros' }));
    idx.forEach((e) => {
      e.nTitle = norm(e.name.es) + ' | ' + norm(e.name.en);
      e.nTags = norm(e.tags);
      e.nDesc = norm(e.desc.es) + ' ' + norm(e.desc.en);
    });
    return idx;
  }
  const INDEX = buildIndex();

  function scoreToken(e, tok) {
    const words = e.nTitle.split(/[^a-z0-9ñ]+/);
    if (words.some((w) => w.startsWith(tok))) return 6;
    if (tok.length <= 2) { // siglas cortas («ia», «ai»): solo palabra completa
      const exact = (str) => str.split(/[^a-z0-9ñ]+/).includes(tok);
      return exact(e.nTags) ? 3 : exact(e.nDesc) ? 2 : 0;
    }
    if (e.nTitle.includes(tok)) return 4;
    if (e.nTags.split(/\s+/).some((w) => w.startsWith(tok))) return 3;
    if (e.nTags.includes(tok)) return 2.5;
    if (e.nDesc.includes(tok)) return 2;
    return 0;
  }
  function scoreEntry(e, tokens) {
    let total = 0, hit = 0;
    tokens.forEach((tok) => {
      let s = scoreToken(e, tok);
      // tolerancia: plurales y una letra de más («pulgas», «genomas», «cardiacos»)
      if (!s && tok.length >= 5) s = scoreToken(e, tok.slice(0, -1)) * 0.7;
      if (!s && tok.length >= 6) s = scoreToken(e, tok.slice(0, -2)) * 0.5;
      if (s) { hit++; total += s; }
    });
    return { total, hit };
  }

  const q = $('#q'), panel = $('#q-panel'), results = $('#q-results'), hint = $('#q-hint');
  let current = [], sel = -1;

  function highlight(title, tokens) {
    const n = norm(title);
    const marks = new Array(title.length).fill(false);
    tokens.forEach((tok) => {
      let i = n.indexOf(tok);
      while (i > -1) { for (let k = i; k < i + tok.length && k < marks.length; k++) marks[k] = true; i = n.indexOf(tok, i + tok.length); }
    });
    let out = '', open = false;
    [...title].forEach((ch, i) => {
      if (marks[i] && !open) { out += '<mark>'; open = true; }
      if (!marks[i] && open) { out += '</mark>'; open = false; }
      out += esc(ch);
    });
    return out + (open ? '</mark>' : '');
  }

  function runSearch() {
    const raw = q.value.trim();
    const nq = norm(raw);
    const letters = nq.replace(/[^a-z0-9ñ]/g, '').length;
    sel = -1;
    if (!raw) { closeSearch(); return; }
    panel.hidden = false; q.setAttribute('aria-expanded', 'true');
    if (letters < 4) { hint.textContent = t(UI.min4); results.innerHTML = ''; current = []; return; }
    const tokens = [...new Set(nq.split(/[^a-z0-9ñ]+/).filter((x) => x.length >= 2))];
    const scored = INDEX.map((e) => ({ e, ...scoreEntry(e, tokens) })).filter((r) => r.hit > 0);
    const full = scored.filter((r) => r.hit === tokens.length).sort((a, b) => b.total - a.total);
    let list = full, partial = false;
    if (!full.length) { list = scored.sort((a, b) => b.hit - a.hit || b.total - a.total); partial = list.length > 0; }
    // sin duplicados por destino
    const seen = new Set(); list = list.filter((r) => !seen.has(r.e.href + t(r.e.name)) && seen.add(r.e.href + t(r.e.name))).slice(0, 8);
    current = list.map((r) => r.e);
    hint.textContent = !list.length ? t(UI.none) : partial ? t(UI.partial) : '';
    results.innerHTML = list.map((r, i) => {
      const e = r.e; const d = t(e.desc);
      return `<li role="none"><a role="option" id="qr-${i}" aria-selected="false" href="${esc(e.href)}"${linkAttrs(e.href)}>
        <span class="sr-ico">${icon(e.ico)}</span>
        <span><span class="sr-title">${highlight(t(e.name), tokens)}</span>${d ? `<span class="sr-desc">${esc(d)}</span>` : ''}</span>
        <span class="sr-kind">${esc(t(UI[e.kind]))}${ext(e.href) ? ' ' + icon('ext').replace('class="ico"', 'class="ico" style="width:12px;height:12px;vertical-align:-1px"') : ''}</span>
      </a></li>`;
    }).join('');
  }
  function closeSearch() {
    panel.hidden = true; q.setAttribute('aria-expanded', 'false'); q.removeAttribute('aria-activedescendant');
  }
  function moveSel(d) {
    const opts = $$('[role=option]', results); if (!opts.length) return;
    sel = (sel + d + opts.length) % opts.length;
    opts.forEach((o, i) => o.setAttribute('aria-selected', i === sel));
    q.setAttribute('aria-activedescendant', opts[sel].id);
    opts[sel].scrollIntoView({ block: 'nearest' });
  }
  q.addEventListener('input', runSearch);
  q.addEventListener('focus', () => { if (q.value.trim()) runSearch(); });
  q.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); moveSel(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); moveSel(-1); }
    else if (e.key === 'Enter') {
      const opts = $$('[role=option]', results);
      const target = opts[sel >= 0 ? sel : 0];
      if (target) { e.preventDefault(); target.click(); }
    } else if (e.key === 'Escape') { if (q.value) { q.value = ''; closeSearch(); } else q.blur(); }
  });
  results.addEventListener('click', (e) => {
    const a = e.target.closest('a'); if (!a) return;
    closeSearch(); q.blur();
    const h = a.getAttribute('href');
    if (h.startsWith('#aprende-')) { e.preventDefault(); goTopic(h.slice(9)); }
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('#search')) closeSearch(); });
  document.addEventListener('keydown', (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
    if ((e.key === '/' && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) { e.preventDefault(); q.focus(); q.select(); }
  });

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
  function bindPreview() {
    if (!canHover) return;
    $$('.tool-link[data-art]').forEach((a) => {
      a.addEventListener('pointerenter', () => { pImg.src = a.dataset.art; preview.classList.add('is-on'); });
      a.addEventListener('pointerleave', () => preview.classList.remove('is-on'));
      a.addEventListener('pointermove', (e) => {
        const right = e.clientX + 230 < innerWidth - 20;
        preview.style.left = (right ? e.clientX + 210 : e.clientX - 210) + 'px';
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

  let mouse = { x: -1, y: -1, active: false };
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
      mouse = { x: e.clientX - hr.left, y: e.clientY - hr.top, active: true };
    });
    hero.addEventListener('pointerleave', () => {
      ['--rx', '--ry'].forEach((p) => ribbon.style.setProperty(p, '0deg'));
      ribbon.style.setProperty('--sx', '30%'); ribbon.style.setProperty('--sy', '30%');
      glow.style.removeProperty('--gx'); glow.style.removeProperty('--gy');
      mouse.active = false;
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

  /* Doble hélice de ADN detrás de la cinta: dos hebras y sus pares de bases */
  (function helix() {
    const cv = $('#helix'); if (!cv || reduced) return;
    const ctx = cv.getContext('2d');
    let w = 0, h = 0, visible = true, raf = 0;
    const BASES = { night: ['#22c1f1', '#ffb46b', '#7fe0b0', '#b69cff'], day: ['#0b6cc0', '#c0661a', '#1b8a55', '#6b4fc9'] };
    // secuencia fija para que los pares no parpadeen: 0=A 1=T 2=G 3=C
    const seq = Array.from({ length: 400 }, (_, i) => [0, 2, 1, 3, 0, 0, 2, 3, 1, 2, 3, 0][(i * 7 + (i >> 2)) % 12]);
    const pair = [1, 0, 3, 2];
    function size() {
      const dpr = Math.min(2, devicePixelRatio || 1);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size(); addEventListener('resize', size);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(draw); }).observe(hero);
    function draw(now) {
      raf = 0; if (!visible || document.hidden) return;
      ctx.clearRect(0, 0, w, h);
      const day = root.dataset.tema === 'dia';
      const strand = day ? '6,66,138' : '120,215,255';
      const cols = day ? BASES.day : BASES.night;
      const rr = ribbon.getBoundingClientRect(), hr = hero.getBoundingClientRect();
      const yc = rr.top - hr.top + rr.height * 0.5, step = 16, n = Math.ceil(w / step) + 1, ph = now / 3200;
      const baseA = Math.max(40, Math.min(84, h * 0.085));
      const pts = [];
      for (let i = 0; i < n; i++) {
        const x = i * step;
        let amp = baseA;
        if (mouse.active) { const d = (x - mouse.x) / w; amp *= 1 + 0.55 * Math.exp(-d * d * 40); }
        const a = i * 0.36 + ph;
        const fade = Math.pow(Math.sin(Math.min(1, Math.max(0, i / (n - 1))) * Math.PI), 0.6);
        pts.push({ x, y1: yc + Math.sin(a) * amp, y2: yc - Math.sin(a) * amp, z: Math.cos(a), fade });
      }
      const peak = day ? 0.5 : 0.62;
      // pares de bases (por detrás de las hebras)
      for (let i = 0; i < n; i++) {
        const p = pts[i]; if (p.fade < 0.05) continue;
        const b = seq[i % seq.length], al = peak * 0.55 * p.fade * (0.45 + 0.55 * Math.abs(p.z));
        const ym = (p.y1 + p.y2) / 2;
        ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.globalAlpha = al;
        ctx.strokeStyle = cols[b]; ctx.beginPath(); ctx.moveTo(p.x, p.y1); ctx.lineTo(p.x, ym); ctx.stroke();
        ctx.strokeStyle = cols[pair[b]]; ctx.beginPath(); ctx.moveTo(p.x, ym); ctx.lineTo(p.x, p.y2); ctx.stroke();
      }
      // hebras: tramo a tramo, más gruesas y brillantes cuando pasan por delante
      for (const k of ['y1', 'y2']) {
        for (let i = 1; i < n; i++) {
          const p0 = pts[i - 1], p1 = pts[i];
          const front = k === 'y1' ? (p1.z + 1) / 2 : (1 - p1.z) / 2;
          ctx.globalAlpha = peak * p1.fade * (0.25 + 0.75 * front);
          ctx.strokeStyle = `rgb(${strand})`; ctx.lineWidth = 1 + 2.2 * front;
          ctx.beginPath(); ctx.moveTo(p0.x, p0[k]); ctx.lineTo(p1.x, p1[k]); ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    }
    document.addEventListener('visibilitychange', () => { if (!document.hidden && visible && !raf) raf = requestAnimationFrame(draw); });
    raf = requestAnimationFrame(draw);
  })();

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
