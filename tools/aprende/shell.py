import os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'aprende') + os.sep
# Genera la cabecera y el pie comunes de las páginas de Aprende
SPRITE = '''<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <linearGradient id="ig-grad" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#FEDA75"/><stop offset=".3" stop-color="#FA7E1E"/><stop offset=".55" stop-color="#D62976"/><stop offset=".8" stop-color="#962FBF"/><stop offset="1" stop-color="#4F5BD5"/></linearGradient>
  <symbol id="i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></symbol>
  <symbol id="i-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/></symbol>
  <symbol id="i-moon" viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/></symbol>
  <symbol id="i-ext" viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></symbol>
  <symbol id="i-lock" viewBox="0 0 24 24"><rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></symbol>
  <symbol id="i-mail" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6 8.5 7 8.5-7"/></symbol>
  <symbol id="i-close" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></symbol>
  <symbol id="i-pill" viewBox="0 0 24 24"><rect x="2.8" y="8.2" width="18.4" height="7.6" rx="3.8" transform="rotate(-40 12 12)"/><path d="m9.2 9.6 5.6 4.8" /></symbol>
  <symbol id="i-wave" viewBox="0 0 24 24"><path d="M3 12h2M7 8v8M11 5v14M15 9v6M19 7v10M21 12h0"/></symbol>
  <symbol id="i-heart" viewBox="0 0 24 24"><path d="M2.5 12h4l2-4 3 9 2.5-6 1.5 3h6"/></symbol>
  <symbol id="i-doc" viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h4"/></symbol>
  <symbol id="i-xray" viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M12 6v12M8.5 8.5c2 1 5 1 7 0M8 12c2.4 1 5.6 1 8 0M8.5 15.5c2 1 5 1 7 0"/></symbol>
  <symbol id="i-spark" viewBox="0 0 24 24"><path d="M12 3c.6 4.6 3.4 7.4 8 8-4.6.6-7.4 3.4-8 8-.6-4.6-3.4-7.4-8-8 4.6-.6 7.4-3.4 8-8Z"/></symbol>
  <symbol id="i-radar" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12 18 6"/><circle cx="16" cy="15" r="1"/></symbol>
  <symbol id="i-play" viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5Z"/></symbol>
  <symbol id="i-instagram" viewBox="0 0 16 16"><path d="M8 0C5.829 0 5.556.01 4.703.048 3.85.088 3.269.222 2.76.42a3.9 3.9 0 0 0-1.417.923A3.9 3.9 0 0 0 .42 2.76C.222 3.268.087 3.85.048 4.7.01 5.555 0 5.827 0 8.001c0 2.172.01 2.444.048 3.297.04.852.174 1.433.372 1.942.205.526.478.972.923 1.417.444.445.89.719 1.416.923.51.198 1.09.333 1.942.372C5.555 15.99 5.827 16 8 16s2.444-.01 3.298-.048c.851-.04 1.434-.174 1.943-.372a3.9 3.9 0 0 0 1.416-.923c.445-.445.718-.891.923-1.417.197-.509.332-1.09.372-1.942C15.99 10.445 16 10.173 16 8s-.01-2.445-.048-3.299c-.04-.851-.175-1.433-.372-1.941a3.9 3.9 0 0 0-.923-1.417A3.9 3.9 0 0 0 13.24.42c-.51-.198-1.092-.333-1.943-.372C10.443.01 10.172 0 7.998 0zm-.717 1.442h.718c2.136 0 2.389.007 3.232.046.78.035 1.204.166 1.486.275.373.145.64.319.92.599s.453.546.598.92c.11.281.24.705.275 1.485.039.843.047 1.096.047 3.231s-.008 2.389-.047 3.232c-.035.78-.166 1.203-.275 1.485a2.5 2.5 0 0 1-.599.919c-.28.28-.546.453-.92.598-.28.11-.704.24-1.485.276-.843.038-1.096.047-3.232.047s-2.39-.009-3.233-.047c-.78-.036-1.203-.166-1.485-.276a2.5 2.5 0 0 1-.92-.598 2.5 2.5 0 0 1-.6-.92c-.109-.281-.24-.705-.275-1.485-.038-.843-.046-1.096-.046-3.233s.008-2.388.046-3.231c.036-.78.166-1.204.276-1.486.145-.373.319-.64.599-.92s.546-.453.92-.598c.282-.11.705-.24 1.485-.276.738-.034 1.024-.044 2.515-.045zm4.988 1.328a.96.96 0 1 0 0 1.92.96.96 0 0 0 0-1.92m-4.27 1.122a4.109 4.109 0 1 0 0 8.217 4.109 4.109 0 0 0 0-8.217m0 1.441a2.667 2.667 0 1 1 0 5.334 2.667 2.667 0 0 1 0-5.334" fill="url(#ig-grad)" stroke="none"/></symbol>
  <symbol id="i-linkedin" viewBox="0 0 16 16"><rect x="1.5" y="1.5" width="13" height="13" rx="1" fill="#fff" stroke="none"/><path d="M0 1.146C0 .513.526 0 1.175 0h13.65C15.474 0 16 .513 16 1.146v13.708c0 .633-.526 1.146-1.175 1.146H1.175C.526 16 0 15.487 0 14.854zm4.943 12.248V6.169H2.542v7.225zm-1.2-8.212c.837 0 1.358-.554 1.358-1.248-.015-.709-.52-1.248-1.342-1.248S2.4 3.226 2.4 3.934c0 .694.521 1.248 1.327 1.248zm4.908 8.212V9.359c0-.216.016-.432.08-.586.173-.431.568-.878 1.232-.878.869 0 1.216.662 1.216 1.634v3.865h2.401V9.25c0-2.22-1.184-3.252-2.764-3.252-1.274 0-1.845.7-2.165 1.193v.025h-.016l.016-.025V6.169h-2.4c.03.678 0 7.225 0 7.225z" fill="#0A66C2" stroke="none"/></symbol>
  <symbol id="i-youtube" viewBox="0 0 16 16"><polygon points="6.1,4.9 6.1,10.3 11,7.6" fill="#fff" stroke="none"/><path d="M8.051 1.999h.089c.822.003 4.987.033 6.11.335a2.01 2.01 0 0 1 1.415 1.42c.101.38.172.883.22 1.402l.01.104.022.26.008.104c.065.914.073 1.77.074 1.957v.075c-.001.194-.01 1.108-.082 2.06l-.008.105-.009.104c-.05.572-.124 1.14-.235 1.558a2.01 2.01 0 0 1-1.415 1.42c-1.16.312-5.569.334-6.18.335h-.142c-.309 0-1.587-.006-2.927-.052l-.17-.006-.087-.004-.171-.007-.171-.007c-1.11-.049-2.167-.128-2.654-.26a2.01 2.01 0 0 1-1.415-1.419c-.111-.417-.185-.986-.235-1.558L.09 9.82l-.008-.104A31 31 0 0 1 0 7.68v-.123c.002-.215.01-.958.064-1.778l.007-.103.003-.052.008-.104.022-.26.01-.104c.048-.519.119-1.023.22-1.402a2.01 2.01 0 0 1 1.415-1.42c.487-.13 1.544-.21 2.654-.26l.17-.007.172-.006.086-.003.171-.007A100 100 0 0 1 7.858 2zM6.4 5.209v4.818l4.157-2.408z" fill="#FF0000" stroke="none"/></symbol>
  <symbol id="i-vetai" viewBox="0 0 16 16"><polygon points="6.1,4.9 6.1,10.3 11,7.6" fill="#fff" stroke="none"/><path d="M8.051 1.999h.089c.822.003 4.987.033 6.11.335a2.01 2.01 0 0 1 1.415 1.42c.101.38.172.883.22 1.402l.01.104.022.26.008.104c.065.914.073 1.77.074 1.957v.075c-.001.194-.01 1.108-.082 2.06l-.008.105-.009.104c-.05.572-.124 1.14-.235 1.558a2.01 2.01 0 0 1-1.415 1.42c-1.16.312-5.569.334-6.18.335h-.142c-.309 0-1.587-.006-2.927-.052l-.17-.006-.087-.004-.171-.007-.171-.007c-1.11-.049-2.167-.128-2.654-.26a2.01 2.01 0 0 1-1.415-1.419c-.111-.417-.185-.986-.235-1.558L.09 9.82l-.008-.104A31 31 0 0 1 0 7.68v-.123c.002-.215.01-.958.064-1.778l.007-.103.003-.052.008-.104.022-.26.01-.104c.048-.519.119-1.023.22-1.402a2.01 2.01 0 0 1 1.415-1.42c.487-.13 1.544-.21 2.654-.26l.17-.007.172-.006.086-.003.171-.007A100 100 0 0 1 7.858 2zM6.4 5.209v4.818l4.157-2.408z" fill="#FF0000" stroke="none"/></symbol>
  <symbol id="i-flask" viewBox="0 0 24 24"><path d="M9 3h6M10 3v6l-5.5 9.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3"/><path d="M7.5 15h9"/></symbol>
  <symbol id="i-dna" viewBox="0 0 24 24"><path d="M7 3c0 6 10 6 10 12s-10 3-10 6M17 3c0 6-10 6-10 12s10 3 10 6"/><path d="M8.5 6.5h7M8.5 17.5h7M10 12h4"/></symbol>
  <symbol id="i-net" viewBox="0 0 24 24"><circle cx="5" cy="6" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="m7 7 3.4 3.6M7 17l3.4-3.6M13.7 10.9 17.2 7.1M13.7 13.1l3.5 3.8"/></symbol>
  <symbol id="i-target" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/><path d="M21 3l-8 8"/></symbol>
  <symbol id="i-align" viewBox="0 0 24 24"><path d="M3 7h4M9 7h3M14 7h7M3 12h9M14 12h7M3 17h4M9 17h12"/></symbol>
  <symbol id="i-bars" viewBox="0 0 24 24"><path d="M4 20V10M9 20V4M14 20v-7M19 20v-11"/></symbol>
  <symbol id="i-cross" viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M12 3.5v17M3.5 12h17"/></symbol>
</defs></svg>'''

NAV = [('index.html', 'Aprende', 'Learn'), ('ia.html', 'IA', 'AI'), ('genetica.html', 'Genética', 'Genetics'),
       ('bioinformatica.html', 'Bioinformática', 'Bioinformatics'), ('medicina-personalizada.html', 'Medicina personalizada', 'Personalised medicine')]

def head(title_es, title_en, desc, extra_js):
    return f'''<!doctype html>
<html lang="es" data-tema="noche" data-base="../">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title_es} · Wairua Aprende</title>
<meta name="wairua-title-en" content="{title_en} · Wairua Learn">
<meta name="description" content="{desc}">
<meta name="theme-color" content="#05090f">
<link rel="icon" href="../assets/img/favicon.png">
<link rel="stylesheet" href="../css/style.css">
<link rel="stylesheet" href="../css/aprende.css">
<script>
  (function(){{document.documentElement.classList.add('js');try{{
    var t=localStorage.getItem('wairua-tema'); if(!t){{t=matchMedia('(prefers-color-scheme: light)').matches?'dia':'noche'}}
    document.documentElement.dataset.tema=t;
    if(localStorage.getItem('wairua-idioma')==='en'){{document.documentElement.lang='en'}}
  }}catch(e){{}}}})();
</script>
</head>'''

def topbar(current):
    cur = ' aria-current="page" class="is-here"'
    topics = ''.join(f'<a href="{f}"{cur if f == current else ""} data-en="{en}">{es}</a>' for f, es, en in NAV)
    main = ('<a href="../index.html#herramientas" data-en="Tools">Herramientas</a>'
            '<a href="../index.html#juegos" data-en="Games">Juegos</a>'
            '<a href="index.html" class="is-here" data-en="Learn">Aprende</a>'
            '<a href="../index.html#nosotros" data-en="About">Quiénes somos</a>')
    return f'''{SPRITE}
<a class="skip" href="#main" data-en="Skip to content">Saltar al contenido</a>
<header class="topbar" id="topbar">
  <a class="brand" href="../index.html" aria-label="Wairua, portada" data-en-aria="Wairua, home">
    <img class="brand-mark" src="../assets/img/mark.png" alt="" width="44" height="18">
    <img class="brand-word brand-word--light" src="../assets/img/wordmark-light.png" alt="wairua" width="96" height="19">
    <img class="brand-word brand-word--dark" src="../assets/img/wordmark-dark.png" alt="wairua" width="96" height="19">
  </a>
  <nav class="nav" aria-label="Secciones" data-en-aria="Sections">{main}</nav>
  <div class="tools-bar">
    <div class="search" id="search" role="search">
      <label class="search-field">
        <svg class="ico" aria-hidden="true"><use href="#i-search"/></svg>
        <span class="sr" data-en="Search Wairua">Buscar en Wairua</span>
        <input id="q" type="search" autocomplete="off" spellcheck="false" placeholder="Busca: dosis, corazón, pulgas…" data-en-placeholder="Search: dose, heart, fleas…" role="combobox" aria-expanded="false" aria-controls="q-results" aria-autocomplete="list">
        <kbd class="search-kbd" aria-hidden="true">/</kbd>
      </label>
      <div class="search-panel" id="q-panel" hidden>
        <p class="search-hint" id="q-hint"></p>
        <ul class="search-results" id="q-results" role="listbox" aria-label="Resultados" data-en-aria="Results"></ul>
      </div>
    </div>
    <button class="icon-btn" id="lang" type="button" aria-label="Switch to English"><span class="lang-label" id="lang-label">EN</span></button>
    <button class="icon-btn" id="tema" type="button" aria-label="Cambiar tema"><svg class="ico ico-sun" aria-hidden="true"><use href="#i-sun"/></svg><svg class="ico ico-moon" aria-hidden="true"><use href="#i-moon"/></svg></button>
    <a class="btn btn--small" href="../index.html#acceso" id="acceso-btn"><svg class="ico" aria-hidden="true"><use href="#i-lock"/></svg><span data-en="Private area">Área privada</span></a>
    <button class="icon-btn menu-btn" id="menu" type="button" aria-expanded="false" aria-controls="mobile-nav" aria-label="Menú" data-en-aria="Menu"><span class="burger" aria-hidden="true"></span></button>
  </div>
</header>
<nav class="mobile-nav" id="mobile-nav" hidden aria-label="Secciones" data-en-aria="Sections">
  <a href="../index.html" data-en="Home">Portada</a>{main}<a href="../index.html#redes" data-en="Social and contact">Redes y contacto</a><a href="../index.html#acceso" data-en="Private area">Área privada</a>
  <span class="mobile-sub" data-en="Learn topics">Temas de Aprende</span>{topics}
</nav>
<nav class="topicbar" aria-label="Temas de Aprende" data-en-aria="Learn topics"><div class="wrap topicbar-in">{topics}</div></nav>'''

def footer(scripts):
    js = ''.join(f'<script src="../js/{s}"></script>' for s in scripts)
    return f'''
<footer class="footer">
  <div class="wrap footer-grid">
    <div class="footer-brand">
      <img src="../assets/img/mark.png" alt="" width="54" height="22">
      <p>Wairua Veterinary Precision Medicine, S.L.<br><span data-en="Outreach content. It does not replace a veterinary consultation.">Contenido divulgativo. No sustituye a una consulta veterinaria.</span></p>
    </div>
    <nav class="footer-links" aria-label="Información legal" data-en-aria="Legal information">
      <a href="index.html" data-en="Learn">Aprende</a>
      <a href="../legal.html#aviso" data-en="Legal notice">Aviso legal</a>
      <a href="../legal.html#privacidad" data-en="Privacy">Privacidad</a>
      <a href="../legal.html#cookies" data-en="Cookies">Cookies</a>
    </nav>
    <p class="fine">© <span id="year">2026</span> Wairua Veterinary Precision Medicine, S.L.</p>
  </div>
</footer>
<div class="cookie" id="cookie" role="region" aria-label="Aviso de almacenamiento" data-en-aria="Storage notice" hidden>
  <p><strong data-en="No cookies here.">Aquí no hay cookies.</strong> <span data-en="We only store your language, theme and this notice in your browser.">Solo guardamos en tu navegador el idioma, el tema y este aviso.</span> <a href="../legal.html#cookies" data-en="Read the policy">Leer la política</a></p>
  <div class="cookie-actions">
    <button type="button" class="btn btn--small btn--ghost" id="cookie-min" data-en="Don’t store anything">No guardar nada</button>
    <button type="button" class="btn btn--small" id="cookie-ok" data-en="Got it">Entendido</button>
  </div>
</div>
<script src="../js/data.js"></script><script src="../js/search.js"></script><script src="../js/dna3d.js"></script><script src="../js/common.js"></script><script src="../js/aprende-data.js"></script>{js}
<script src="../js/tilt.js"></script><script src="../js/topic-art.js"></script>
</body>
</html>
'''

VIS = {'piloto.webp': 'ia', 'ornitorrinco.webp': 'genetica', 'delfin.webp': 'bioinformatica', 'arquero.webp': 'precision'}

def hero(name_es, name_en, lede_es, lede_en, quick, img, alt_es, alt_en, wide=False):
    q = ''.join(f'<li data-en="{en}">{es}</li>' for es, en in quick)
    return f'''<section class="topic-hero">
  <div class="wrap">
    <div>
      <p class="crumbs"><a href="index.html" data-en="Learn">Aprende</a><span aria-hidden="true">/</span><span data-en="{name_en}">{name_es}</span></p>
      <h1 data-en="{name_en}">{name_es}</h1>
      <p class="topic-lede" data-en="{lede_en}">{lede_es}</p>
      <ul class="quick" aria-label="En 30 segundos" data-en-aria="In 30 seconds">{q}</ul>
    </div>
    <div class="topic-visual" data-visual="{VIS.get(img, 'ia')}" aria-hidden="true"></div>
  </div>
</section>'''

def pills(es_title='Píldoras', en_title='Pills', es_lede='Laboratorios, vídeos y juegos de este tema. Iremos añadiendo más.', en_lede='Labs, videos and games on this topic. More coming.'):
    return f'''<section class="pills" aria-labelledby="h-pills">
  <div class="wrap">
    <h2 id="h-pills" data-en="{en_title}">{es_title}</h2>
    <p class="section-lede" data-en="{en_lede}">{es_lede}</p>
    <div class="pill-list" id="pill-list"></div>
  </div>
</section>
<section class="next" aria-labelledby="h-next">
  <div class="wrap">
    <h2 id="h-next" data-en="Keep learning">Sigue aprendiendo</h2>
    <div class="topic-cards" id="topic-cards"></div>
  </div>
</section>'''

def lab_head(id_, icon, t_es, t_en, d_es, d_en):
    return f'''<div class="lab-head"><span class="lab-ico"><svg class="ico" aria-hidden="true"><use href="#i-{icon}"/></svg></span>
  <div><h3 id="{id_}-h" data-en="{t_en}">{t_es}</h3><p data-en="{d_en}">{d_es}</p></div></div>'''
