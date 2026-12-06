# Wairua Master

Web de entrada de **Wairua Veterinary Precision Medicine**: herramientas con acceso directo, juegos docentes, divulgación (IA, bioinformática, medicina genética y personalizada) y la parte corporativa.

## Qué hay

- **Portada** con la W de Wairua en movimiento: sigue al ratón, recoge la luz y tiene detrás una doble hélice de puntos.
- **Herramientas**: Guía terapéutica, Wairua Scribe, FonoVet, Consentimientos informados, RX Studio, VetAI Copilot, VetAI Radar y WAIRUA 360 Studio (programa de Windows que se descarga directamente en su última versión), con filtro por tipo de acceso.
- **Plataforma**: hacia dónde va todo (copiloto, motor de dosis de caja blanca, Radar y marketplace de modelos).
- **Juegos**: La guardia de Brisa, ¡Pulgas fuera! y Vet Pang.
- **Aprende** (en la portada): cuatro temas con pestañas que llevan a sus páginas.
- **`aprende/`**: una página por tema con texto divulgativo, dibujos y laboratorios interactivos, más una portada con todas las píldoras:
  - `ia.html`: una red neuronal entrenándose en directo, mapa de embeddings y «la siguiente palabra» (temperatura y alucinaciones).
  - `genetica.html`: ADN frente a ARN, juego de emparejar bases, del ADN a la proteína con mutaciones, y cuadro de Punnett.
  - `bioinformatica.html`: alineamiento de secuencias con su tabla, animación de Oxford Nanopore con señal y basecalling, y metagenómica simulada.
  - `medicina-personalizada.html`: GWAS con gráfico de Manhattan y farmacogenética MDR1.
- **`horizon2027/`**: página de la campaña Horizon 2027 (consultoría, planes, hackatón y contexto de la IA en 2026 con fuentes). No está en el menú ni en el buscador y lleva `noindex`; se entra por enlace directo. Entrada animada de 18 s en `js/horizon.js`, estilos en `css/horizon.css`. El formulario de solicitud (`horizon2027/solicitud.html`, preguntas en `js/horizon-form.js`) guarda cada respuesta en una hoja de Google y avisa por correo: ver `tools/horizon/`.
- **Quiénes somos**, **Área privada**, **Redes** y **páginas legales** (`legal.html`).
- **Buscador** en la cabecera: busca a partir de 4 letras, sin tildes, admite varias palabras y plurales. Atajos: `/` o `Ctrl+K`.
- **Español e inglés**, **modo día y noche**, aviso de almacenamiento (no hay cookies).

## Cómo verla

- Doble clic en `index.html` funciona, salvo el brillo de la W (los navegadores bloquean las máscaras CSS con `file://`).
- Para verla completa en local: `iniciar.bat` (Windows) o `python -m http.server 8010` y abre http://localhost:8010.
- Publicación: GitHub Pages → Settings → Pages → rama `main`, carpeta raíz.

## Cómo editar

- **Píldoras y vídeos de Aprende**: `js/aprende-data.js`. Para un vídeo de YouTube basta con su id: `{ type: 'video', youtube: 'ID', title: {es,en}, desc: {es,en} }`. Se carga desde youtube-nocookie y solo al pulsar.
- **Laboratorios**: `js/lab-ia.js`, `js/lab-genetica.js`, `js/lab-bio.js`, `js/lab-precision.js`. Base común de las páginas interiores: `js/common.js` y `css/aprende.css`.
- **Contenido** (herramientas, juegos, temas, equipo, redes): `js/data.js`. Cada texto va en `{ es, en }`. Lo que añadas aparece en su sección y en el buscador.
- **Redes sociales**: `SOCIAL` en `js/data.js` (las que tengan `url` vacía no se muestran). Los enlaces de cada persona del equipo van en `TEAM[].links`.
- **Textos fijos de la página**: `index.html`, con la traducción en el atributo `data-en`.
- **Estilos**: `css/style.css`. El modo día está en el bloque `[data-tema=dia]`.
- **Pendiente**: datos registrales en `legal.html` y canal de YouTube propio de Wairua.

Sin dependencias ni compilación.

© 2026 Wairua Veterinary Precision Medicine, S.L.
