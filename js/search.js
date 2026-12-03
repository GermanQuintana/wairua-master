/* ===========================================================
   Wairua · buscador común (portada y páginas de Aprende)
   Busca a partir de 4 letras, sin tildes, con varias palabras y plurales.
   La ruta base sale de <html data-base="../"> en las páginas interiores.
   =========================================================== */
(function () {
  'use strict';
  const D = window.WAIRUA_DATA; if (!D) return;
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icon = (id) => `<svg class="ico" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const t = (o) => (o && typeof o === 'object' ? (o[root.lang === 'en' ? 'en' : 'es'] ?? o.es) : o);
  const BASE = root.dataset.base || '';
  const ext = (url) => /^https?:|^mailto:/.test(url);
  const resolve = (h) => (ext(h) ? h : h.startsWith('#') ? (BASE ? BASE + 'index.html' + h : h) : BASE + h);
  const linkAttrs = (url) => (ext(url) ? ' target="_blank" rel="noopener"' : '');
  const UI = {
    min4: { es: 'Escribe al menos 4 letras para buscar.', en: 'Type at least 4 letters to search.' },
    none: { es: 'Nada coincide. Prueba con otra palabra, por ejemplo «dosis», «corazón» o «genética».', en: 'Nothing matches. Try another word, such as “dose”, “heart” or “genetics”.' },
    partial: { es: 'Sin coincidencias con todas las palabras. Esto se acerca:', en: 'No results match every word. These come close:' },
    kTool: { es: 'Herramienta', en: 'Tool' }, kGame: { es: 'Juego', en: 'Game' }, kTopic: { es: 'Aprende', en: 'Learn' },
    kPage: { es: 'Sección', en: 'Section' }, kLegal: { es: 'Legal', en: 'Legal' }, kSocial: { es: 'Redes', en: 'Social' },
  };
  if (!$('#q')) return;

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
      return `<li role="none"><a role="option" id="qr-${i}" aria-selected="false" href="${esc(resolve(e.href))}"${linkAttrs(e.href)}>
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
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('#search')) closeSearch(); });
  document.addEventListener('keydown', (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
    if ((e.key === '/' && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) { e.preventDefault(); q.focus(); q.select(); }
  });


  window.WSearch = { refresh: () => { if ($('#q').value.trim()) runSearch(); } };
})();
