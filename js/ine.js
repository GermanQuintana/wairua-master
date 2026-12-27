/* INE España para Claude: enlace al grupo de Telegram y botones de copiar.
   Se carga antes que common.js para que el idioma se aplique ya con el texto definitivo. */
(function () {
  'use strict';
  const group = (window.WAIRUA_DATA || {}).TELEGRAM_GROUP;
  if (group) {
    document.querySelectorAll('[data-tg]').forEach((a) => {
      a.href = group; a.target = '_blank'; a.rel = 'noopener';
      const l = a.querySelector('[data-tg-label]');
      l.textContent = 'Entrar en el grupo VetAI'; l.dataset.en = 'Join the VetAI group';
    });
  }
  const en = () => document.documentElement.lang === 'en';
  document.querySelectorAll('.copy').forEach((b) => {
    const label = b.querySelector('span'); let timer;
    label.setAttribute('aria-live', 'polite');
    b.addEventListener('click', async () => {
      const src = document.getElementById(b.dataset.copy);
      let ok = true;
      try { await navigator.clipboard.writeText(src.textContent.trim()); }
      catch { ok = false; getSelection().selectAllChildren(src); }
      label.textContent = ok ? (en() ? 'Copied' : 'Copiado') : (en() ? 'Press Ctrl+C' : 'Pulsa Ctrl+C');
      clearTimeout(timer);
      timer = setTimeout(() => { label.textContent = en() ? 'Copy' : 'Copiar'; }, 2200);
    });
  });
})();
