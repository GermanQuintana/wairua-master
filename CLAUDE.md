# Wairua Master — notas para trabajar en el repo

- Web estática sin build (HTML + CSS + JS clásico, sin módulos, para que funcione también con doble clic). Servir con `python -m http.server 8010` para verla completa.
- Estética de la familia Wairua (Scribe, Consentimientos): tinta azul noche `#05090f`, Instrument Serif + Inter, cian `#22c1f1`. Modo día en `[data-tema=dia]`.
- Lo memorable es la W de la portada (`assets/img/w-ribbon.webp`, recortada del logo transparente). Las mascotas van en viñetas de cómic (`.panel`) con borde de tinta y sombra desplazada; no recortar su fondo.
- Contenido en `js/data.js`, siempre bilingüe `{ es, en }`. El buscador indexa todo lo que hay ahí. Textos fijos: atributo `data-en` en el HTML.
- Español de España, frases claras, sin mayúsculas en etiquetas. Herramientas: la IA propone, el veterinario decide; no prometer diagnóstico.
- No hay cookies. `localStorage` solo guarda `wairua-tema`, `wairua-idioma` y `wairua-aviso`, y solo tras aceptar el aviso. Si se añade algo, actualizar `legal.html#cookies`.
- Movimiento: respetar `prefers-reduced-motion`. Un solo momento de entrada (la cinta); el resto, respuesta al ratón.
- Aprende: páginas en `aprende/` con cabecera y pie repetidos en cada HTML (si cambias uno, cambia los cinco). Textos con `data-en` (admite HTML). Laboratorios en `js/lab-*.js` usando `window.W` de `js/common.js` (`W.tx`, `W.onLang`, `W.onTheme`). Píldoras en `js/aprende-data.js`.
- Divulgación con rigor: cifras con fuente enlazada en la página; los datos simulados se dicen simulados; nada de dosis (el laboratorio MDR1 es cualitativo).
