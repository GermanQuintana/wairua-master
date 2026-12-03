from shell import *
from nanopore_block import BLOCK

steps = [('Muestra', 'Sample', 'heces, piel, sangre', 'faeces, skin, blood'),
         ('ADN', 'DNA', 'se extrae y se trocea', 'extracted and fragmented'),
         ('Secuenciador', 'Sequencer', 'millones de lecturas', 'millions of reads'),
         ('Software', 'Software', 'alinea y clasifica', 'aligns and classifies'),
         ('Informe', 'Report', 'qué hay y cuánto', 'what’s there and how much')]
svg = '<svg viewBox="0 0 760 170" role="img" aria-labelledby="fig-bio-t"><title id="fig-bio-t">Del laboratorio al dato</title><style>.t{font:600 14px Inter,sans-serif;fill:var(--text)}.s{font:12px Inter,sans-serif;fill:var(--dim)}</style>'
svg += '<defs><marker id="ab" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 10 5 0 10z" fill="var(--cyan)"/></marker></defs>'
for i, (a, b, c, d) in enumerate(steps):
    x = 10 + i * 152
    svg += f'<rect x="{x}" y="30" width="128" height="74" rx="14" fill="var(--ink)" stroke="var(--line-2)"/>'
    svg += f'<text class="t" x="{x+64}" y="62" text-anchor="middle" data-en="{b}">{a}</text><text class="s" x="{x+64}" y="84" text-anchor="middle" data-en="{d}">{c}</text>'
    if i < 4:
        svg += f'<path d="M{x+132} 67h16" stroke="var(--cyan)" stroke-width="1.6" marker-end="url(#ab)"/>'
# lecturas
import random
random.seed(3)
for k in range(26):
    x = 318 + random.random() * 100; y = 120 + random.random() * 40; w = 10 + random.random() * 18
    col = random.choice(['var(--A)', 'var(--T)', 'var(--G)', 'var(--C)'])
    svg += f'<path d="M{x:.0f} {y:.0f}h{w:.0f}" stroke="{col}" stroke-width="3" stroke-linecap="round" opacity=".8"/>'
svg += '</svg>'

html = head('Bioinformática', 'Bioinformatics', 'Qué es la bioinformática, cómo se alinean secuencias de ADN y cómo la metagenómica descubre qué microbios viven en una muestra. Con laboratorios interactivos.', [])
html += '\n<body data-topic="bioinformatica">\n' + topbar('bioinformatica.html') + '\n<main id="main">\n'
html += hero('Bioinformática', 'Bioinformatics',
  'Un secuenciador no da un diagnóstico: da millones de fragmentos de texto. La bioinformática los ordena hasta que cuentan algo.',
  'A sequencer doesn’t give a diagnosis: it gives millions of text fragments. Bioinformatics puts them in order until they tell you something.',
  [('Secuenciar es leer el ADN en millones de trozos cortos, llamados lecturas.', 'Sequencing means reading DNA in millions of short pieces called reads.'),
   ('Alinear es buscar dónde encaja cada lectura y en qué se diferencia de la referencia.', 'Aligning means finding where each read fits and how it differs from the reference.'),
   ('La metagenómica lee todo el ADN de una muestra para saber qué microbios hay.', 'Metagenomics reads all the DNA in a sample to find out which microbes are there.')],
  'delfin.webp', 'El delfín operador de señales de Wairua junto a su osciloscopio', 'Wairua’s signal operator dolphin beside his oscilloscope')

html += '''
<div class="longread"><div class="wrap">

<section class="chapter prose">
  <h2 data-en="From the lab to the data">Del laboratorio al dato</h2>
  <p data-en="Today’s sequencers don’t read a genome from start to finish. They chop it up and read millions of fragments at once: short reads of a few hundred bases or long reads of thousands. The result is a huge file of letters with no order.">Los secuenciadores actuales no leen un genoma de principio a fin. Lo trocean y leen millones de fragmentos a la vez: lecturas cortas de unos cientos de bases o lecturas largas de miles. El resultado es un archivo enorme de letras sin orden.</p>
  <p data-en="Bioinformatics is the set of programs and statistics that turns that file into answers: which variant this patient carries, which bacteria live in this gut, which gene is more active in this tumour.">La bioinformática es el conjunto de programas y estadística que convierte ese archivo en respuestas: qué variante tiene este paciente, qué bacterias viven en este intestino, qué gen está más activo en este tumor.</p>
  <figure class="figure">''' + svg + '''
    <figcaption data-en="The usual path of a genomic analysis. The coloured lines are reads: pieces of DNA that the software must put back in place.">El camino habitual de un análisis genómico. Las rayas de colores son lecturas: trozos de ADN que el software tiene que volver a colocar.</figcaption>
  </figure>
</section>

<section class="chapter">
  <div class="prose">
    <h2 data-en="Aligning: finding where it fits">Alinear: buscar dónde encaja</h2>
    <p data-en="To compare two sequences you have to line them up, letter by letter, allowing gaps where something is missing or extra. The classic algorithm (Needleman–Wunsch, 1970) fills a table with scores: it adds points for each match and subtracts them for each difference or gap. The best path through the table is the best alignment.">Para comparar dos secuencias hay que ponerlas una encima de otra, letra a letra, permitiendo huecos donde falta o sobra algo. El algoritmo clásico (Needleman–Wunsch, 1970) rellena una tabla de puntuaciones: suma puntos por cada coincidencia y los resta por cada diferencia o hueco. El mejor camino por la tabla es el mejor alineamiento.</p>
    <p data-en="Tools like BLAST, or the aligners that process a whole genome, apply variations of this same idea at enormous speed.">Herramientas como BLAST, o los alineadores que procesan un genoma entero, aplican variantes de esta misma idea a una velocidad enorme.</p>
  </div>
  <div class="lab" id="lab-align" aria-labelledby="lab-align-h">
    ''' + lab_head('lab-align', 'align', 'Alinea dos secuencias', 'Align two sequences',
      'Cambia las secuencias o las puntuaciones y mira cómo cambia el alineamiento y su camino por la tabla.', 'Change the sequences or the scores and watch the alignment and its path through the table change.') + '''
    <div class="controls">
      <button type="button" class="ctl" data-preset="snp" data-en="One change">Un cambio</button>
      <button type="button" class="ctl" data-preset="del" data-en="Two bases missing">Faltan dos bases</button>
      <button type="button" class="ctl" data-preset="del4" data-en="Four bases missing">Faltan cuatro bases</button>
    </div>
    <div class="lab-grid">
      <div>
        <label class="field-label" for="al-a" data-en="Reference">Referencia</label>
        <input class="field" id="al-a" value="GATTACAGCTTAGGCA" spellcheck="false" autocomplete="off">
        <label class="field-label" for="al-b" style="margin-top:12px" data-en="Patient read">Lectura del paciente</label>
        <input class="field" id="al-b" value="GATTACAGCATAGGCA" spellcheck="false" autocomplete="off">
        <div class="align" id="al-view" aria-live="polite"></div>
        <div class="controls">
          <div class="range"><label for="al-m"><span data-en="Match">Coincidencia</span><output id="al-m-o">+1</output></label><input id="al-m" type="range" min="1" max="3" value="1"></div>
          <div class="range"><label for="al-x"><span data-en="Mismatch">Diferencia</span><output id="al-x-o">-1</output></label><input id="al-x" type="range" min="-3" max="0" value="-1"></div>
          <div class="range"><label for="al-g"><span data-en="Gap">Hueco</span><output id="al-g-o">-2</output></label><input id="al-g" type="range" min="-4" max="-1" value="-2"></div>
        </div>
        <div class="stats">
          <div class="stat"><b id="al-score">0</b><span data-en="score">puntuación</span></div>
          <div class="stat"><b id="al-id">0%</b><span data-en="identity">identidad</span></div>
          <div class="stat"><b id="al-gaps">0</b><span data-en="gaps">huecos</span></div>
        </div>
      </div>
      <div class="lab-out"><h4 data-en="Score table and best path">Tabla de puntuaciones y mejor camino</h4><canvas id="al-matrix" style="width:100%;display:block" aria-hidden="true"></canvas>
        <p class="lab-tip" data-en="Each cell is the best score for aligning the two prefixes up to there. Brighter means higher. The outlined cells are the path that gives the alignment.">Cada celda es la mejor puntuación para alinear los dos comienzos hasta ahí. Más brillante, más alta. Las celdas recuadradas son el camino que da el alineamiento.</p></div>
    </div>
    <div class="legend"><span><i class="m"></i><span data-en="match">coincidencia</span></span><span><i class="x"></i><span data-en="mismatch">diferencia</span></span><span><i class="g"></i><span data-en="gap">hueco</span></span></div>
  </div>
</section>

''' + BLOCK + '''
<section class="chapter">
  <div class="prose">
    <h2 data-en="Metagenomics: who lives in the sample">Metagenómica: quién vive en la muestra</h2>
    <p data-en="A faecal sample contains DNA from hundreds of microbial species, most of which can’t be grown on a plate. Metagenomics sequences all of it and compares each read with reference databases (programs like Kraken do this) to estimate which organisms are there and in what proportion.">Una muestra de heces tiene ADN de cientos de especies de microbios, la mayoría imposibles de cultivar en una placa. La metagenómica lo secuencia todo y compara cada lectura con bases de datos de referencia (programas como Kraken lo hacen) para estimar qué organismos hay y en qué proporción.</p>
    <p data-en="In dogs, <em>Clostridium hiranonis</em> (now <em>Peptacetobacter hiranonis</em>) is the main converter of primary into secondary bile acids, which help keep bacteria such as <em>E. coli</em> in check. Its decrease is linked to chronic enteropathy and to dysbiosis after antibiotics. The canine dysbiosis index measures it by PCR along with Fusobacterium, Faecalibacterium, Streptococcus, Turicibacter, Blautia and <em>E. coli</em>.">En el perro, <em>Clostridium hiranonis</em> (hoy <em>Peptacetobacter hiranonis</em>) es el principal responsable de convertir los ácidos biliares primarios en secundarios, que ayudan a mantener a raya bacterias como <em>E. coli</em>. Su descenso se asocia a enteropatía crónica y a la disbiosis tras antibióticos. El índice de disbiosis canino lo mide por PCR junto a Fusobacterium, Faecalibacterium, Streptococcus, Turicibacter, Blautia y <em>E. coli</em>.</p>
  </div>
  <div class="lab" id="lab-meta" aria-labelledby="lab-meta-h">
    ''' + lab_head('lab-meta', 'flask', '¿Quién vive en la muestra?', 'Who lives in the sample?',
      'Elige cómo está el intestino, secuencia lecturas y mira cuántas hacen falta para que el perfil se parezca a la realidad.', 'Choose the state of the gut, sequence reads and see how many you need before the profile resembles reality.') + '''
    <div class="controls">
      <div class="range"><label for="meta-dys"><span data-en="Gut state">Estado del intestino</span><output id="meta-dys-o">sano</output></label><input id="meta-dys" type="range" min="0" max="100" value="0"></div>
      <button type="button" class="ctl" data-act="seq" data-n="40" data-en="Sequence 40 reads">Secuenciar 40 lecturas</button>
      <button type="button" class="ctl ctl--accent" data-act="seq" data-n="400" data-en="Sequence 400">Secuenciar 400</button>
      <button type="button" class="ctl" data-act="reset" data-en="Reset">Reiniciar</button>
    </div>
    <div class="lab-grid">
      <div class="meta-stage"><canvas aria-hidden="true"></canvas></div>
      <div class="lab-out"><h4 data-en="Observed profile">Perfil observado</h4><ul class="abund" id="meta-bars"></ul></div>
    </div>
    <div class="stats">
      <div class="stat"><b id="meta-total">0</b><span data-en="reads">lecturas</span></div>
      <div class="stat"><b id="meta-unk">—</b><span data-en="unclassified">sin clasificar</span></div>
      <div class="stat"><b id="meta-err">—</b><span data-en="off from the real profile">de error frente al perfil real</span></div>
    </div>
    <p class="lab-tip" data-en="Simulation with illustrative proportions, not reference values. The lesson: with few reads the profile is noisy, and rare species can be missed. That’s why sequencing depth matters.">Simulación con proporciones ilustrativas, no valores de referencia. La lección: con pocas lecturas el perfil es ruidoso y las especies raras pueden no aparecer. Por eso importa la profundidad de secuenciación.</p>
  </div>
  <p class="src" data-en="Sources: <a href=&quot;https://air.unimi.it/retrieve/handle/2434/1044429/2396522/animals-14-00216.pdf&quot; target=&quot;_blank&quot; rel=&quot;noopener&quot;>Correa Lopes et al., Animals 2024</a>; <a href=&quot;https://pmc.ncbi.nlm.nih.gov/articles/PMC7694855&quot; target=&quot;_blank&quot; rel=&quot;noopener&quot;>study in healthy puppies, J Vet Intern Med</a>; <a href=&quot;https://pmc.ncbi.nlm.nih.gov/articles/PMC9292158&quot; target=&quot;_blank&quot; rel=&quot;noopener&quot;>review on the gut microbiome in dogs and cats</a>.">Fuentes: <a href="https://air.unimi.it/retrieve/handle/2434/1044429/2396522/animals-14-00216.pdf" target="_blank" rel="noopener">Correa Lopes et al., Animals 2024</a>; <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC7694855" target="_blank" rel="noopener">estudio en cachorros sanos, J Vet Intern Med</a>; <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC9292158" target="_blank" rel="noopener">revisión sobre el microbioma intestinal de perros y gatos</a>.</p>
</section>

</div></div>
'''
html += pills() + '\n</main>\n' + footer(['lab-bio.js', 'lab-nanopore.js'])
open(OUT + 'bioinformatica.html', 'w').write(html)
print('bio ok', len(html))
