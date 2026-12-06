# Wairua Master — notas para trabajar en el repo

- Web estática sin build (HTML + CSS + JS clásico, sin módulos, para que funcione también con doble clic). Servir con `python -m http.server 8010` para verla completa.
- Estética de la familia Wairua (Scribe, Consentimientos): tinta azul noche `#05090f`, Instrument Serif + Inter, cian `#22c1f1`. Modo día en `[data-tema=dia]`.
- Hélice de ADN 3D en `js/dna3d.js` (portada, cabecera de Aprende y genética). Ilustraciones de cada tema en `js/topic-art.js`. No usar recortes de las mascotas en Aprende.
- Lo memorable es la W de la portada (`assets/img/w-ribbon.webp`, recortada del logo transparente). Las mascotas van en viñetas de cómic (`.panel`) con borde de tinta y sombra desplazada; no recortar su fondo.
- Contenido en `js/data.js`, siempre bilingüe `{ es, en }`. El buscador indexa todo lo que hay ahí. Textos fijos: atributo `data-en` en el HTML.
- Español de España, frases claras, sin mayúsculas en etiquetas. Herramientas: la IA propone, el veterinario decide; no prometer diagnóstico.
- No hay cookies. `localStorage` solo guarda `wairua-tema`, `wairua-idioma` y `wairua-aviso`, y solo tras aceptar el aviso. Si se añade algo, actualizar `legal.html#cookies`.
- Movimiento: respetar `prefers-reduced-motion`. Sin focos de luz sobre el logo. Un solo momento de entrada (la cinta); el resto, respuesta al ratón.
- Aprende: páginas en `aprende/` generadas con `tools/aprende/*.py` (misma cabecera que la portada, barra de temas, buscador común `js/search.js`). Cambia los scripts y regenera; no edites el HTML a mano. Textos con `data-en` (admite HTML). Laboratorios en `js/lab-*.js` usando `window.W` de `js/common.js` (`W.tx`, `W.onLang`, `W.onTheme`). Píldoras en `js/aprende-data.js`.
- Divulgación con rigor: cifras con fuente enlazada en la página; los datos simulados se dicen simulados; nada de dosis (el laboratorio MDR1 es cualitativo).
- Horizon 2027 (`horizon2027/index.html`, `css/horizon.css`, `js/horizon.js`): fuera del menú y del buscador, con `noindex`. Es la única página con entrada animada larga (se puede saltar y no corre con movimiento reducido). Cada hito científico lleva estado (comprobado / en revisión / teórico) y fuente enlazada; no nombrar aseguradoras ni empresas en la sección de riesgo. Precios provisionales.
