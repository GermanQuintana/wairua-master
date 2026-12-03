/* ===========================================================
   Wairua — base común de las páginas interiores (Aprende)
   Tema, idioma, aviso de almacenamiento, cabecera y menú.
   Expone window.W para los laboratorios:
     W.lang()            → 'es' | 'en'
     W.tx(es, en)        → texto en el idioma activo
     W.onLang(fn)        → avisa cuando cambia el idioma
     W.reduced           → prefers-reduced-motion
     W.day()             → true si está en modo día
     W.onTheme(fn)       → avisa cuando cambia el tema
   =========================================================== */
(function () {
  'use strict';
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const langFns = [], themeFns = [];

  const KEYS = ['wairua-tema', 'wairua-idioma', 'wairua-aviso'];
  const store = {
    off: true,
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { if (store.off) return; try { localStorage.setItem(k, v); } catch {} },
    clear() { try { KEYS.forEach((k) => localStorage.removeItem(k)); } catch {} },
  };
  store.off = store.get('wairua-aviso') !== 'ok';

  let lang = root.lang === 'en' ? 'en' : 'es';
  const W = window.W = {
    lang: () => lang,
    tx: (es, en) => (lang === 'en' ? en : es),
    onLang: (fn) => langFns.push(fn),
    onTheme: (fn) => themeFns.push(fn),
    day: () => root.dataset.tema === 'dia',
    reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
    esc: (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
  };

  function applyStaticText() {
    $$('[data-en]').forEach((el) => {
      if (el.dataset.es == null) el.dataset.es = el.innerHTML;
      el.innerHTML = lang === 'en' ? el.dataset.en : el.dataset.es;
    });
    $$('[data-en-aria]').forEach((el) => {
      if (el.dataset.esAria == null) el.dataset.esAria = el.getAttribute('aria-label') || '';
      el.setAttribute('aria-label', lang === 'en' ? el.dataset.enAria : el.dataset.esAria);
    });
    $$('[data-en-alt]').forEach((el) => {
      if (el.dataset.esAlt == null) el.dataset.esAlt = el.alt;
      el.alt = lang === 'en' ? el.dataset.enAlt : el.dataset.esAlt;
    });
    $$('[data-en-title]').forEach((el) => {
      if (el.dataset.esTitle == null) el.dataset.esTitle = el.getAttribute('title') || '';
      el.setAttribute('title', lang === 'en' ? el.dataset.enTitle : el.dataset.esTitle);
    });
    root.lang = lang;
    const t = $('meta[name=wairua-title-en]');
    if (t) { if (!root.dataset.titleEs) root.dataset.titleEs = document.title; document.title = lang === 'en' ? t.content : root.dataset.titleEs; }
    const l = $('#lang-label'); if (l) l.textContent = lang === 'en' ? 'ES' : 'EN';
    const b = $('#lang'); if (b) b.setAttribute('aria-label', lang === 'en' ? 'Cambiar a español' : 'Switch to English');
  }

  const langBtn = $('#lang');
  if (langBtn) langBtn.addEventListener('click', () => {
    lang = lang === 'en' ? 'es' : 'en';
    store.set('wairua-idioma', lang);
    applyStaticText();
    langFns.forEach((fn) => fn(lang));
  });

  const temaBtn = $('#tema');
  function syncTheme() {
    if (temaBtn) temaBtn.setAttribute('aria-label', W.day() ? W.tx('Cambiar a modo noche', 'Switch to dark mode') : W.tx('Cambiar a modo día', 'Switch to light mode'));
    const m = $('meta[name=theme-color]'); if (m) m.content = W.day() ? '#ffffff' : '#05090f';
  }
  if (temaBtn) temaBtn.addEventListener('click', () => {
    root.dataset.tema = W.day() ? 'noche' : 'dia';
    store.set('wairua-tema', root.dataset.tema);
    syncTheme(); themeFns.forEach((fn) => fn());
  });
  W.onLang(syncTheme);
  W.onLang(() => { if (window.WSearch) window.WSearch.refresh(); });

  /* Cabecera y menú */
  const bar = $('.topbar');
  if (bar) { const f = () => bar.classList.toggle('is-scrolled', scrollY > 30); addEventListener('scroll', f, { passive: true }); f(); }
  const menuBtn = $('#menu'), mnav = $('#mobile-nav');
  if (menuBtn && mnav) {
    menuBtn.addEventListener('click', () => {
      const open = menuBtn.getAttribute('aria-expanded') !== 'true';
      menuBtn.setAttribute('aria-expanded', open); mnav.hidden = !open;
    });
    mnav.addEventListener('click', (e) => { if (e.target.closest('a')) { menuBtn.setAttribute('aria-expanded', 'false'); mnav.hidden = true; } });
  }

  /* Aviso de almacenamiento */
  const cookie = $('#cookie');
  if (cookie) {
    if (store.get('wairua-aviso') !== 'ok') setTimeout(() => { cookie.hidden = false; }, W.reduced ? 0 : 1500);
    $('#cookie-ok').addEventListener('click', () => {
      store.off = false; store.set('wairua-aviso', 'ok');
      store.set('wairua-tema', root.dataset.tema); store.set('wairua-idioma', lang);
      cookie.hidden = true;
    });
    $('#cookie-min').addEventListener('click', () => { store.clear(); store.off = true; cookie.hidden = true; });
  }

  /* Revelado suave de los laboratorios al llegar a ellos (una sola vez) */
  if (!W.reduced && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-seen'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
    $$('.lab').forEach((el) => { el.classList.add('will-see'); io.observe(el); });
  }

  const y = $('#year'); if (y) y.textContent = new Date().getFullYear();
  applyStaticText();
  syncTheme();
})();
