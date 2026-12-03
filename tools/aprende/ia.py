from shell import *
from nn_block import BLOCK

svg_pipeline = '''<svg viewBox="0 0 760 210" role="img" aria-labelledby="fig-ia-t"><title id="fig-ia-t">Del texto a la siguiente palabra</title>
<style>.t{font:500 13px Inter,sans-serif;fill:var(--text)}.s{font:12px Inter,sans-serif;fill:var(--dim)}.b{fill:var(--ink);stroke:var(--line-2)}.k{fill:none;stroke:var(--cyan);stroke-width:1.6}.d{fill:var(--cyan)}</style>
<rect class="b" x="8" y="70" width="140" height="56" rx="12"/><text class="t" x="78" y="96" text-anchor="middle" data-en="«cat with">«gata con</text><text class="t" x="78" y="114" text-anchor="middle" data-en="polyuria and…»">poliuria y…»</text>
<path class="k" d="M152 98h34" marker-end="url(#ar)"/>
<g transform="translate(192 64)"><rect class="b" width="120" height="64" rx="12"/>
<rect x="10" y="12" width="28" height="18" rx="5" fill="var(--A)" opacity=".8"/><rect x="44" y="12" width="30" height="18" rx="5" fill="var(--T)" opacity=".8"/><rect x="80" y="12" width="30" height="18" rx="5" fill="var(--G)" opacity=".8"/>
<rect x="10" y="36" width="44" height="18" rx="5" fill="var(--C)" opacity=".8"/><rect x="60" y="36" width="50" height="18" rx="5" fill="var(--U)" opacity=".8"/></g>
<text class="s" x="252" y="150" text-anchor="middle">tokens</text>
<path class="k" d="M316 98h34" marker-end="url(#ar)"/>
<g transform="translate(356 56)">'''
for i in range(5):
    for j in range(6):
        svg_pipeline += f'<rect x="{j*16}" y="{i*16}" width="12" height="12" rx="3" fill="var(--cyan)" opacity="{0.15 + ((i*7+j*3)%10)/12:.2f}"/>'
svg_pipeline += '''</g><text class="s" x="402" y="150" text-anchor="middle">embeddings</text>
<path class="k" d="M456 98h30" marker-end="url(#ar)"/>
<g transform="translate(492 40)">'''
cols = [[20, 60, 100], [10, 45, 80, 115], [30, 70, 110]]
for ci, ys in enumerate(cols):
    for y in ys:
        for y2 in (cols[ci+1] if ci < 2 else []):
            svg_pipeline += f'<line x1="{ci*55+6}" y1="{y}" x2="{(ci+1)*55+6}" y2="{y2}" stroke="var(--line-2)"/>'
for ci, ys in enumerate(cols):
    for y in ys:
        svg_pipeline += f'<circle cx="{ci*55+6}" cy="{y}" r="6" class="d"/>'
svg_pipeline += '''</g><text class="s" x="553" y="186" text-anchor="middle" data-en="neural network">red neuronal</text>
<path class="k" d="M626 98h20" marker-end="url(#ar)"/>
<g transform="translate(652 52)"><rect x="0" y="0" width="92" height="14" rx="4" fill="var(--cyan)"/><rect x="0" y="22" width="52" height="14" rx="4" fill="var(--cyan)" opacity=".7"/><rect x="0" y="44" width="30" height="14" rx="4" fill="var(--cyan)" opacity=".5"/><rect x="0" y="66" width="14" height="14" rx="4" fill="var(--cyan)" opacity=".35"/></g>
<text class="s" x="698" y="150" text-anchor="middle" data-en="probabilities">probabilidades</text>
<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 10 5 0 10z" fill="var(--cyan)"/></marker></defs>
</svg>'''

html = head('Inteligencia artificial', 'Artificial intelligence', 'Qué es la inteligencia artificial, cómo funcionan los embeddings y los modelos de lenguaje, y cómo usarlos bien en la clínica veterinaria. Con laboratorios interactivos.', [])
html += '\n<body data-topic="ia">\n' + topbar('ia.html') + '\n<main id="main">\n'
html += hero('Inteligencia artificial', 'Artificial intelligence',
  'Programas que aprenden de ejemplos. Aquí verás cómo convierten palabras en números y por qué a veces se inventan cosas.',
  'Programs that learn from examples. Here you’ll see how they turn words into numbers and why they sometimes make things up.',
  [('Una IA aprende patrones de muchos ejemplos; no sigue reglas escritas a mano.', 'An AI learns patterns from many examples; it doesn’t follow hand-written rules.'),
   ('Para un modelo de lenguaje, cada palabra es un punto en un mapa de significados.', 'To a language model, each word is a point on a map of meanings.'),
   ('Escribe la palabra más probable, no la verdadera. Por eso hay que revisar lo que dice.', 'It writes the most likely word, not the true one. That’s why you must check what it says.')],
  'piloto.webp', 'La perra piloto de Wairua, mascota del copiloto clínico', 'Wairua’s pilot dog, mascot of the clinical copilot')

html += '''
<div class="longread"><div class="wrap">

<section class="chapter prose">
  <h2 data-en="Rules versus examples">Reglas frente a ejemplos</h2>
  <p data-en="A traditional program is a recipe: “if creatinine is above X, flag it”. Someone writes every rule. Machine learning flips that: you show the program thousands of solved examples and it adjusts millions of internal numbers until it gets them right on its own.">Un programa clásico es una receta: «si la creatinina pasa de X, avisa». Alguien escribe cada regla. El aprendizaje automático le da la vuelta: le enseñas miles de ejemplos resueltos y el programa ajusta millones de números internos hasta acertarlos por su cuenta.</p>
  <p data-en="Those internal numbers are called <strong>parameters</strong>, and they are organised in layers: a <strong>neural network</strong>. Large language models have billions of them. Nobody programs them one by one; they are learnt.">A esos números internos se les llama <strong>parámetros</strong>, y se organizan en capas: una <strong>red neuronal</strong>. Los grandes modelos de lenguaje tienen miles de millones. Nadie los programa uno a uno; se aprenden.</p>
  <figure class="figure">''' + svg_pipeline + '''
    <figcaption data-en="What a language model does with your sentence: splits it into tokens, turns each one into a vector (embedding), passes it through the network and returns a probability for each possible next word.">Lo que hace un modelo de lenguaje con tu frase: la parte en tokens, convierte cada uno en un vector (embedding), lo pasa por la red y devuelve una probabilidad para cada palabra siguiente posible.</figcaption>
  </figure>
</section>

''' + BLOCK + '''
<section class="chapter">
  <div class="prose">
    <h2 data-en="Words as coordinates: embeddings">Palabras como coordenadas: los embeddings</h2>
    <p data-en="A model can’t do arithmetic with letters. That’s why each word or fragment becomes a list of numbers, a <strong>vector</strong>. The trick is that words used in similar contexts end up with similar vectors. “Insulin” lands next to “diabetes” not because anyone told it so, but because they appear together in millions of texts.">Un modelo no puede hacer cuentas con letras. Por eso cada palabra o trozo de palabra se convierte en una lista de números, un <strong>vector</strong>. El truco es que las palabras que aparecen en contextos parecidos acaban con vectores parecidos. «Insulina» cae junto a «diabetes» no porque nadie se lo haya dicho, sino porque aparecen juntas en millones de textos.</p>
    <p data-en="Closeness is measured with <strong>cosine similarity</strong>: how much two vectors point in the same direction. It is also what lets a search engine find “itchy ear” when you type “otitis”.">La cercanía se mide con la <strong>similitud del coseno</strong>: cuánto apuntan dos vectores en la misma dirección. Es también lo que permite a un buscador encontrar «oreja que pica» cuando escribes «otitis».</p>
  </div>
  <div class="lab" id="lab-embeddings" aria-labelledby="lab-embeddings-h">
    ''' + lab_head('lab-embeddings', 'net', 'Mapa de embeddings', 'Embedding map',
      'Toca una palabra: se iluminan sus vecinas más cercanas y ves su vector.', 'Tap a word: its closest neighbours light up and you see its vector.') + '''
    <div class="lab-grid">
      <div><div class="emb"></div><div class="legend" id="emb-legend"></div></div>
      <div class="lab-out" id="emb-out" aria-live="polite"></div>
    </div>
    <p class="lab-tip" data-en="Illustrative map built by hand with 8 dimensions (digestive, endocrine, renal, skin, heart, drug, cat, dog) and projected to 2D trying to keep their distances (multidimensional scaling). Real models use hundreds or thousands of dimensions learnt from text.">Mapa ilustrativo hecho a mano con 8 dimensiones (digestivo, endocrino, renal, piel, corazón, fármaco, gato, perro) y proyectado a 2D intentando conservar sus distancias (escalado multidimensional). Los modelos reales usan cientos o miles de dimensiones aprendidas del texto.</p>
  </div>
</section>

<section class="chapter">
  <div class="prose">
    <h2 data-en="One word at a time">Una palabra cada vez</h2>
    <p data-en="A language model writes by repeating one operation: given the text so far, compute the probability of every possible next token, pick one and start over. There is no fact-checking in that loop.">Un modelo de lenguaje escribe repitiendo una sola operación: con el texto que lleva, calcula la probabilidad de cada token siguiente posible, elige uno y vuelve a empezar. En ese bucle no hay ninguna comprobación de hechos.</p>
    <p data-en="The <strong>temperature</strong> controls how adventurous the choice is. Low: almost always the most likely word. High: unlikely words get their chance. That’s where many <strong>hallucinations</strong> come from: a plausible-sounding answer that is false.">La <strong>temperatura</strong> controla lo atrevida que es la elección. Baja: casi siempre la palabra más probable. Alta: las palabras improbables tienen su oportunidad. De ahí salen muchas <strong>alucinaciones</strong>: una respuesta que suena bien y es falsa.</p>
  </div>
  <div class="lab" id="lab-token" aria-labelledby="lab-token-h">
    ''' + lab_head('lab-token', 'bars', 'La siguiente palabra', 'The next word',
      'Elige una frase, mueve la temperatura y pulsa «Generar» varias veces.', 'Pick a sentence, move the temperature and press “Generate” several times.') + '''
    <div class="controls">
      <button type="button" class="ctl is-on" data-act="prompt" data-p="0" aria-pressed="true" data-en="Cat">Gata</button>
      <button type="button" class="ctl" data-act="prompt" data-p="1" aria-pressed="false" data-en="Dog">Perro</button>
    </div>
    <div class="lab-grid">
      <div>
        <div class="prompt" id="tok-prompt" aria-live="polite"></div>
        <div class="controls" style="margin-top:14px">
          <div class="range"><label for="tok-temp"><span data-en="Temperature">Temperatura</span><output id="tok-temp-out">1.0</output></label><input id="tok-temp" type="range" min="0.1" max="2.5" step="0.1" value="1"></div>
          <button type="button" class="ctl ctl--accent" data-act="gen" data-en="Generate">Generar</button>
        </div>
        <p class="lab-tip" id="tok-hist" aria-live="polite"></p>
      </div>
      <div class="lab-out"><h4 data-en="Probability of each word">Probabilidad de cada palabra</h4><ul class="probs" id="tok-probs"></ul></div>
    </div>
    <p class="lab-tip" data-en="Probabilities invented for teaching purposes. Each one is raised to 1/temperature and normalised, as models do.">Probabilidades inventadas con fin didáctico. Cada una se eleva a 1/temperatura y se normaliza, como hacen los modelos.</p>
  </div>
</section>

<section class="chapter prose">
  <h2 data-en="Using it well in the clinic">Usarla bien en la clínica</h2>
  <ul>
    <li data-en="<strong>Check every figure.</strong> Doses, reference ranges and citations must be checked against the summary of product characteristics or the original source.">
      <strong>Comprueba cada cifra.</strong> Dosis, intervalos de referencia y citas se contrastan con la ficha técnica o con la fuente original.</li>
    <li data-en="<strong>Don’t paste identifying data.</strong> Owner name, phone or address don’t need to reach an external server.">
      <strong>No pegues datos identificativos.</strong> Nombre, teléfono o dirección del propietario no tienen por qué llegar a un servidor externo.</li>
    <li data-en="<strong>Ask for sources and open them.</strong> A model can invent a reference with authors, year and journal.">
      <strong>Pide fuentes y ábrelas.</strong> Un modelo puede inventar una referencia con autores, año y revista.</li>
    <li data-en="<strong>Use it for what it does well:</strong> transcribing, summarising, ordering a history, drafting a client report.">
      <strong>Úsala para lo que hace bien:</strong> transcribir, resumir, ordenar una historia, preparar el borrador de un informe para el propietario.</li>
  </ul>
  <p class="note" data-en="At Wairua, doses are never generated by a language model: the dosing engine is deterministic and reads official data from CIMA and CIMAVET. The AI drafts; the vet decides.">En Wairua, las dosis nunca las genera un modelo de lenguaje: el motor de dosis es determinista y lee datos oficiales de CIMA y CIMAVET. La IA redacta; el veterinario decide.</p>
</section>

</div></div>
'''
html += pills() + '\n</main>\n' + footer(['lab-ia.js', 'lab-nn.js'])
open(OUT + 'ia.html', 'w').write(html)
print('ia ok', len(html))
