from shell import *
from bases_block import BLOCK

pairs = [('A', 'T'), ('G', 'C'), ('T', 'A'), ('C', 'G'), ('A', 'T')]
svg = '''<svg viewBox="0 0 760 300" role="img" aria-labelledby="fig-gen-t"><title id="fig-gen-t">Pares de bases en la doble hélice</title>
<style>.t{font:700 15px ui-monospace,Menlo,monospace;fill:#04121c}.s{font:12.5px Inter,sans-serif;fill:var(--dim)}.l{font:600 13px Inter,sans-serif;fill:var(--text)}</style>'''
for i, (a, b) in enumerate(pairs):
    y = 40 + i * 50
    svg += f'<circle cx="60" cy="{y}" r="9" fill="none" stroke="var(--dim)" stroke-width="1.6"/><path d="M60 {y+9}v32" stroke="var(--dim)" stroke-width="1.6"/>' if i < 4 else f'<circle cx="60" cy="{y}" r="9" fill="none" stroke="var(--dim)" stroke-width="1.6"/>'
    svg += f'<polygon points="84,{y-11} 104,{y-11} 110,{y} 104,{y+11} 84,{y+11} 78,{y}" fill="none" stroke="var(--muted)" stroke-width="1.6"/><path d="M69 {y}h9" stroke="var(--dim)" stroke-width="1.6"/>'
    svg += f'<rect x="114" y="{y-14}" width="90" height="28" rx="7" fill="var(--{a})"/><text class="t" x="159" y="{y+5}" text-anchor="middle">{a}</text>'
    n = 3 if a in 'GC' else 2
    for k in range(n):
        yy = y - (n - 1) * 5 + k * 10
        svg += f'<path d="M210 {yy}h40" stroke="var(--text)" stroke-width="1.6" stroke-dasharray="3 4"/>'
    svg += f'<rect x="256" y="{y-14}" width="90" height="28" rx="7" fill="var(--{b})"/><text class="t" x="301" y="{y+5}" text-anchor="middle">{b}</text>'
    svg += f'<path d="M346 {y}h6" stroke="var(--dim)" stroke-width="1.6"/><polygon points="356,{y-11} 376,{y-11} 382,{y} 376,{y+11} 356,{y+11} 350,{y}" fill="none" stroke="var(--muted)" stroke-width="1.6"/><path d="M382 {y}h9" stroke="var(--dim)" stroke-width="1.6"/>'
    svg += f'<circle cx="400" cy="{y}" r="9" fill="none" stroke="var(--dim)" stroke-width="1.6"/>' + (f'<path d="M400 {y+9}v32" stroke="var(--dim)" stroke-width="1.6"/>' if i < 4 else '')
svg += '''<g transform="translate(450 40)">
<circle cx="10" cy="10" r="8" fill="none" stroke="var(--dim)" stroke-width="1.6"/><text class="s" x="30" y="14" data-en="phosphate">fosfato</text>
<polygon points="2,40 16,40 21,48 16,56 2,56 -3,48" fill="none" stroke="var(--muted)" stroke-width="1.6"/><text class="s" x="30" y="52" data-en="sugar (deoxyribose)">azúcar (desoxirribosa)</text>
<rect x="-2" y="74" width="24" height="18" rx="5" fill="var(--A)"/><text class="s" x="30" y="87" data-en="nitrogenous base">base nitrogenada</text>
<path d="M-2 116h24" stroke="var(--text)" stroke-width="1.6" stroke-dasharray="3 4"/><text class="s" x="30" y="120" data-en="hydrogen bond">puente de hidrógeno</text>
<text class="l" x="-2" y="165" data-en="A–T: 2 bonds">A–T: 2 puentes</text>
<text class="l" x="-2" y="188" data-en="G–C: 3 bonds, more stable">G–C: 3 puentes, más estable</text>
</g></svg>'''

html = head('Medicina genética', 'Genetic medicine', 'Nucleótidos, del ADN a la proteína, tipos de mutación y herencia recesiva en perros, con laboratorios interactivos.', [])
html += '\n<body data-topic="genetica">\n' + topbar('genetica.html') + '\n<main id="main">\n'
html += hero('Medicina genética', 'Genetic medicine',
  'Cuatro letras escriben a cada perro y a cada gato. Una sola cambiada puede explicar una enfermedad o una reacción a un fármaco.',
  'Four letters write every dog and every cat. Changing just one can explain a disease or a drug reaction.',
  [('El ADN se escribe con cuatro bases: A, T, G y C, siempre emparejadas A–T y G–C.', 'DNA is written with four bases: A, T, G and C, always paired A–T and G–C.'),
   ('Cada tres bases forman un codón, y cada codón indica un aminoácido de la proteína.', 'Every three bases form a codon, and each codon specifies one amino acid of the protein.'),
   ('Una mutación puede no notarse, cambiar un aminoácido o cortar la proteína.', 'A mutation may go unnoticed, change an amino acid or cut the protein short.')],
  'ornitorrinco.webp', 'El ornitorrinco de laboratorio de Wairua con su tableta de datos', 'Wairua’s lab platypus with his data tablet')

html += '''
<div class="longread"><div class="wrap">

<section class="chapter prose">
  <h2 data-en="Four letters, two strands">Cuatro letras, dos hebras</h2>
  <p data-en="DNA is a chain of <strong>nucleotides</strong>. Each one has a phosphate, a sugar and one of four bases: adenine (A), thymine (T), guanine (G) or cytosine (C). Two chains wind around each other and hold together because the bases always pair the same way: A with T and G with C.">El ADN es una cadena de <strong>nucleótidos</strong>. Cada uno tiene un fosfato, un azúcar y una de cuatro bases: adenina (A), timina (T), guanina (G) o citosina (C). Dos cadenas se enrollan una sobre otra y se mantienen unidas porque las bases siempre se emparejan igual: A con T y G con C.</p>
  <p data-en="That rule is what lets DNA be copied: knowing one strand, you know the other. And it’s what PCR, sequencing and genetic tests take advantage of.">Esa regla es la que permite copiar el ADN: conociendo una hebra, sabes la otra. Y es la que aprovechan la PCR, la secuenciación y los test genéticos.</p>
  <figure class="figure">''' + svg + '''
    <figcaption data-en="A stretch of the double helix, unrolled. The backbone (phosphate and sugar) is on the outside; the bases pair on the inside.">Un tramo de la doble hélice, desenrollado. El esqueleto (fosfato y azúcar) queda por fuera; las bases se emparejan por dentro.</figcaption>
  </figure>
</section>

''' + BLOCK + '''
<section class="chapter">
  <div class="prose">
    <h2 data-en="From DNA to protein">Del ADN a la proteína</h2>
    <p data-en="To use a gene, the cell copies it into <strong>messenger RNA</strong> (where T becomes U) and the ribosome reads it in groups of three letters: the <strong>codons</strong>. Each codon is an amino acid; ATG marks the start and TAA, TAG or TGA mark the stop. There are 64 codons and only 20 amino acids, so several codons mean the same thing.">Para usar un gen, la célula lo copia en <strong>ARN mensajero</strong> (donde la T pasa a ser U) y el ribosoma lo lee de tres en tres letras: los <strong>codones</strong>. Cada codón es un aminoácido; ATG marca el inicio y TAA, TAG o TGA, el final. Hay 64 codones y solo 20 aminoácidos, así que varios codones significan lo mismo.</p>
  </div>
  <div class="lab" id="lab-adn" aria-labelledby="lab-adn-h">
    ''' + lab_head('lab-adn', 'dna', 'Del ADN a la proteína', 'From DNA to protein',
      'Escribe o elige una secuencia. Luego toca bases para mutarlas y mira qué le pasa a la proteína.', 'Write or pick a sequence. Then tap bases to mutate them and see what happens to the protein.') + '''
    <div class="controls">
      <button type="button" class="ctl" data-act="preset" data-p="corto" data-en="Short example">Ejemplo corto</button>
      <button type="button" class="ctl" data-act="preset" data-p="largo" data-en="Long example">Ejemplo largo</button>
      <button type="button" class="ctl" data-act="random" data-en="Random gene">Gen al azar</button>
      <span style="flex:1"></span>
      <span class="fine" data-en="Add:">Añadir:</span>
      <button type="button" class="ctl" data-act="add" data-b="A">A</button><button type="button" class="ctl" data-act="add" data-b="T">T</button><button type="button" class="ctl" data-act="add" data-b="G">G</button><button type="button" class="ctl" data-act="add" data-b="C">C</button>
      <button type="button" class="ctl" data-act="pop" data-en="Remove last">Quitar la última</button>
    </div>
    <label class="field-label" for="adn-input" data-en="Or type your own sequence (A, T, G, C; up to 45 bases)">O escribe tu secuencia (A, T, G, C; hasta 45 bases)</label>
    <input class="field" id="adn-input" type="text" spellcheck="false" autocomplete="off" placeholder="ATGGCT…">
    <div class="dna" id="dna-view" style="margin-top:18px"></div>
    <div class="controls" style="margin-top:10px" role="group" aria-label="Qué hace un toque" data-en-aria="What a tap does">
      <span class="fine" data-en="Tapping a base:">Al tocar una base:</span>
      <button type="button" class="ctl is-on" data-act="mode" data-mode="change" aria-pressed="true" data-en="Change it">La cambia</button>
      <button type="button" class="ctl" data-act="mode" data-mode="insert" aria-pressed="false" data-en="Insert after">Inserta detrás</button>
      <button type="button" class="ctl" data-act="mode" data-mode="delete" aria-pressed="false" data-en="Delete it">La borra</button>
      <button type="button" class="ctl" data-act="mdr1" data-en="Delete 4 bases, like MDR1">Borrar 4 bases, como en MDR1</button>
      <button type="button" class="ctl" data-act="reset" data-en="Undo mutations">Deshacer mutaciones</button>
    </div>
    <div class="lab-grid" style="margin-top:14px">
      <div class="lab-out" id="adn-result" aria-live="polite"></div>
      <div class="stats">
        <div class="stat"><b id="adn-len">0</b><span data-en="bases">bases</span></div>
        <div class="stat"><b id="adn-gc">0%</b><span data-en="GC content">contenido GC</span></div>
        <div class="stat"><b id="adn-aa">0</b><span data-en="amino acids">aminoácidos</span></div>
      </div>
    </div>
    <div class="legend"><span><i style="background:var(--A)"></i>A</span><span><i style="background:var(--T)"></i>T</span><span><i style="background:var(--G)"></i>G</span><span><i style="background:var(--C)"></i>C</span><span><i style="background:var(--U)"></i>U (ARN)</span></div>
  </div>
</section>

<section class="chapter prose">
  <h2 data-en="Types of mutation">Tipos de mutación</h2>
  <ul>
    <li data-en="<strong>Silent:</strong> the base changes but the amino acid stays the same.">
      <strong>Silenciosa:</strong> cambia la base pero el aminoácido es el mismo.</li>
    <li data-en="<strong>Missense:</strong> one amino acid is swapped for another. It can be harmless or severe.">
      <strong>De sentido erróneo:</strong> un aminoácido se cambia por otro. Puede ser inocua o grave.</li>
    <li data-en="<strong>Nonsense:</strong> a codon becomes a stop and the protein is cut short.">
      <strong>Sin sentido:</strong> un codón se vuelve parada y la proteína se queda corta.</li>
    <li data-en="<strong>Frameshift:</strong> adding or removing bases that aren’t a multiple of three scrambles everything that follows.">
      <strong>Cambio de marco:</strong> sumar o quitar bases que no son múltiplo de tres desordena todo lo que viene después.</li>
  </ul>
  <p data-en="The best-known veterinary example is the <strong>MDR1</strong> (ABCB1) gene. In collies and related breeds, a 4-base deletion produces a truncated, non-functional P-glycoprotein, the pump that keeps certain drugs out of the brain.">El ejemplo veterinario más conocido es el gen <strong>MDR1</strong> (ABCB1). En collies y razas afines, una deleción de 4 bases produce una glucoproteína P truncada y sin función, la bomba que mantiene ciertos fármacos fuera del cerebro.</p>
  <p class="src" data-en="Sources: <a href=&quot;https://pmc.ncbi.nlm.nih.gov/articles/PMC4913601&quot; target=&quot;_blank&quot; rel=&quot;noopener&quot;>Deshpande et al., ABCB1-1Δ and acepromazine</a>; <a href=&quot;https://pmc.ncbi.nlm.nih.gov/articles/PMC511012&quot; target=&quot;_blank&quot; rel=&quot;noopener&quot;>Neff et al., PNAS 2004</a>.">Fuentes: <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC4913601" target="_blank" rel="noopener">Deshpande et al., ABCB1-1Δ y acepromazina</a>; <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC511012" target="_blank" rel="noopener">Neff et al., PNAS 2004</a>.</p>
</section>

<section class="chapter">
  <div class="prose">
    <h2 data-en="Inheritance: healthy carriers">Herencia: portadores sanos</h2>
    <p data-en="Every dog inherits two copies of each gene, one from each parent. In an <strong>autosomal recessive</strong> disease, such as progressive retinal atrophy prcd, you need both copies changed to fall ill. Dogs with one copy are healthy but pass it on. That’s why two healthy parents can have an affected puppy.">Cada perro hereda dos copias de cada gen, una de cada progenitor. En una enfermedad <strong>autosómica recesiva</strong>, como la atrofia progresiva de retina prcd, hace falta tener las dos copias alteradas para enfermar. Los que tienen una sola copia están sanos, pero la transmiten. Por eso dos padres sanos pueden tener un cachorro afectado.</p>
  </div>
  <div class="lab" id="lab-punnett" aria-labelledby="lab-punnett-h">
    ''' + lab_head('lab-punnett', 'cross', 'Cruza dos perros', 'Cross two dogs',
      'Elige el genotipo de cada progenitor. N es la copia normal y m, la alterada.', 'Pick each parent’s genotype. N is the normal copy and m the altered one.') + '''
    <div class="lab-grid">
      <div>
        <div class="select-row">
          <label for="p1" data-en="Mother">Madre</label>
          <select id="p1" class="field" style="text-transform:none;letter-spacing:0"><option value="N/N" data-en="N/N (healthy)">N/N (sana)</option><option value="N/m" selected data-en="N/m (carrier)">N/m (portadora)</option><option value="m/m" data-en="m/m (affected)">m/m (afectada)</option></select>
          <label for="p2" data-en="Father">Padre</label>
          <select id="p2" class="field" style="text-transform:none;letter-spacing:0"><option value="N/N" data-en="N/N (healthy)">N/N (sano)</option><option value="N/m" selected data-en="N/m (carrier)">N/m (portador)</option><option value="m/m" data-en="m/m (affected)">m/m (afectado)</option></select>
        </div>
        <div class="punnett" id="punnett-grid" aria-label="Cuadro de Punnett" data-en-aria="Punnett square"></div>
      </div>
      <div class="lab-out" id="punnett-out" aria-live="polite"></div>
    </div>
  </div>
</section>

</div></div>
'''
html += pills() + '\n</main>\n' + footer(['lab-genetica.js'])
open(OUT + 'genetica.html', 'w').write(html)
print('genetica ok', len(html))
