from shell import *
import random
random.seed(11)

svg = '<svg viewBox="0 0 760 230" role="img" aria-labelledby="fig-gw-t"><title id="fig-gw-t">Idea de un GWAS</title><style>.t{font:600 14px Inter,sans-serif;fill:var(--text)}.s{font:12.5px Inter,sans-serif;fill:var(--dim)}</style>'
def group(x0, label_es, label_en, frac):
    out = f'<text class="t" x="{x0+110}" y="24" text-anchor="middle" data-en="{label_en}">{label_es}</text>'
    for i in range(30):
        cx = x0 + 18 + (i % 10) * 22; cy = 50 + (i // 10) * 26
        risk = random.random() < frac
        out += f'<circle cx="{cx}" cy="{cy}" r="8" fill="{"var(--T)" if risk else "var(--line-2)"}"/>'
    out += f'<rect x="{x0+8}" y="140" width="210" height="12" rx="6" fill="var(--line)"/><rect x="{x0+8}" y="140" width="{210*frac:.0f}" height="12" rx="6" fill="var(--T)"/>'
    out += f'<text class="s" x="{x0+110}" y="174" text-anchor="middle" data-en="risk allele: {int(frac*100)}%">alelo de riesgo: {int(frac*100)}%</text>'
    return out
svg += group(10, 'Casos (enfermos)', 'Cases (affected)', .62) + group(520, 'Controles (sanos)', 'Controls (healthy)', .24)
svg += '<path d="M260 100h230" stroke="var(--cyan)" stroke-width="1.6" stroke-dasharray="5 5"/><text class="s" x="375" y="90" text-anchor="middle" data-en="compare at each SNP">comparar en cada SNP</text>'
svg += '<text class="s" x="375" y="122" text-anchor="middle" data-en="× hundreds of thousands of positions">× cientos de miles de posiciones</text>'
svg += '<text class="s" x="375" y="214" text-anchor="middle" data-en="A big, consistent difference points to a region of the genome related to the disease.">Una diferencia grande y constante señala una región del genoma relacionada con la enfermedad.</text></svg>'

html = head('Medicina personalizada', 'Personalised medicine', 'Medicina de precisión veterinaria: cómo funciona un GWAS y por qué el genotipo MDR1 cambia el tratamiento de un perro. Con laboratorios interactivos.', [])
html += '\n<body data-topic="precision">\n' + topbar('medicina-personalizada.html') + '\n<main id="main">\n'
html += hero('Medicina personalizada', 'Personalised medicine',
  'El mismo fármaco, a la misma dosis, no sienta igual a todos los perros. La medicina de precisión busca el porqué y lo usa para tratar mejor.',
  'The same drug at the same dose doesn’t suit every dog equally. Precision medicine looks for why and uses it to treat better.',
  [('Es ajustar diagnóstico y tratamiento a cada animal: especie, raza, genética, analítica y entorno.', 'It means fitting diagnosis and treatment to each animal: species, breed, genetics, lab results and environment.'),
   ('Un GWAS compara el genoma de animales enfermos y sanos para encontrar las regiones implicadas.', 'A GWAS compares the genomes of affected and healthy animals to find the regions involved.'),
   ('La farmacogenética explica por qué un collie puede intoxicarse con fármacos que otro perro tolera.', 'Pharmacogenetics explains why a collie can be poisoned by drugs another dog tolerates.')],
  'arquero.webp', 'El collie arquero de Wairua dispara hacia la diana', 'Wairua’s archer collie aims for the target', wide=True)

html += '''
<div class="longread"><div class="wrap">

<section class="chapter prose">
  <h2 data-en="It isn’t new, it’s more precise">No es nueva, es más precisa</h2>
  <p data-en="Adjusting a dose to weight or to kidney function is already precision medicine. So is avoiding certain drugs in cats, or considering the breed when interpreting an echocardiogram. What’s new is that we can now add the patient’s genetics and data from thousands of cases.">Ajustar una dosis al peso o a la función renal ya es medicina de precisión. También evitar ciertos fármacos en gatos o tener en cuenta la raza al interpretar una ecocardiografía. Lo nuevo es que ahora podemos sumar la genética del paciente y los datos de miles de casos.</p>
  <p data-en="Dogs are a privileged model for this: each breed is a closed population with long stretches of shared DNA. That makes it easier to locate the genes behind a disease with fewer animals than in humans.">El perro es un modelo privilegiado para esto: cada raza es una población cerrada con tramos largos de ADN compartido. Eso facilita localizar los genes detrás de una enfermedad con menos animales que en personas.</p>
</section>

<section class="chapter">
  <div class="prose">
    <h2 data-en="GWAS: searching the whole genome">GWAS: buscar en todo el genoma</h2>
    <p data-en="A genome-wide association study (GWAS) genotypes hundreds of thousands of positions that vary between individuals, the <strong>SNPs</strong>, in affected dogs (cases) and healthy dogs (controls). At each position it checks whether one variant is more common in the cases than chance would explain.">Un estudio de asociación del genoma completo (GWAS) lee cientos de miles de posiciones que varían entre individuos, los <strong>SNP</strong>, en perros enfermos (casos) y sanos (controles). En cada posición comprueba si una variante es más frecuente en los casos de lo que explicaría el azar.</p>
    <figure class="figure">''' + svg + '''
      <figcaption data-en="Each dot is a dog; orange means it carries the risk allele at this SNP. The study repeats this comparison along the whole genome.">Cada punto es un perro; en naranja, los que llevan el alelo de riesgo en ese SNP. El estudio repite esta comparación a lo largo de todo el genoma.</figcaption>
    </figure>
    <p data-en="Results are drawn as a <strong>Manhattan plot</strong>: chromosomes along the bottom and, upwards, how unlikely the difference is to be due to chance. Since hundreds of thousands of tests are run, the bar for significance is very high.">Los resultados se dibujan en un <strong>gráfico de Manhattan</strong>: los cromosomas en horizontal y, hacia arriba, lo improbable que es que la diferencia sea casualidad. Como se hacen cientos de miles de pruebas, el listón para considerar algo significativo es muy alto.</p>
  </div>
  <div class="lab" id="lab-gwas" aria-labelledby="lab-gwas-h">
    ''' + lab_head('lab-gwas', 'bars', 'Haz tu propio GWAS', 'Run your own GWAS',
      'Mueve el número de perros y el tamaño del efecto. Pasa el ratón o toca los puntos para ver cada SNP.', 'Change the number of dogs and the effect size. Hover over or tap the dots to see each SNP.') + '''
    <div class="controls">
      <div class="range"><label for="gwas-n"><span data-en="Dogs in the study">Perros en el estudio</span><output id="gwas-n-o">400</output></label><input id="gwas-n" type="range" min="60" max="1500" step="20" value="400"></div>
      <div class="range"><label for="gwas-e"><span data-en="Variant effect">Efecto de la variante</span><output id="gwas-e-o">medio</output></label><input id="gwas-e" type="range" min="3" max="20" value="10"></div>
    </div>
    <div class="manhattan"><canvas aria-label="Gráfico de Manhattan simulado" data-en-aria="Simulated Manhattan plot"></canvas><div class="tooltip" aria-hidden="true"></div></div>
    <div class="lab-out" id="gwas-out" style="margin-top:14px" aria-live="polite"></div>
    <p class="lab-tip" data-en="Simulated data: 38 autosomes and the X chromosome with approximate lengths, two fictitious loci (chromosomes 22 and 9) and random noise. The red line is the genome-wide significance threshold most used in humans (5×10⁻⁸).">Datos simulados: 38 autosomas y el cromosoma X con longitudes aproximadas, dos loci ficticios (cromosomas 22 y 9) y ruido aleatorio. La línea roja es el umbral de significación de todo el genoma más usado en personas (5×10⁻⁸).</p>
  </div>
</section>

<section class="chapter">
  <div class="prose">
    <h2 data-en="Pharmacogenetics: the MDR1 case">Farmacogenética: el caso MDR1</h2>
    <p data-en="The MDR1 (ABCB1) gene encodes P-glycoprotein, a pump at the blood–brain barrier that keeps certain drugs out of the nervous system. Dogs with the mutation can suffer tremors, disorientation, blindness, loss of coordination or even death with some common drugs.">El gen MDR1 (ABCB1) codifica la glucoproteína P, una bomba de la barrera hematoencefálica que impide que ciertos fármacos entren en el sistema nervioso. Los perros con la mutación pueden sufrir temblores, desorientación, ceguera, falta de coordinación o incluso la muerte con algunos fármacos habituales.</p>
    <p data-en="The mutation is common in herding breeds and also appears in mixed-breed dogs. The only way to know is a genetic test. Cats have their own MDR1 mutation too.">La mutación es frecuente en razas de pastoreo y también aparece en mestizos. La única forma de saberlo es un test genético. Los gatos también tienen su propia mutación MDR1.</p>
  </div>
  <div class="lab" id="lab-mdr1" aria-labelledby="lab-mdr1-h">
    ''' + lab_head('lab-mdr1', 'target', 'Genotipo MDR1', 'MDR1 genotype',
      'Elige cuántas copias mutadas tiene el perro y mira qué fármacos exigen precaución.', 'Choose how many mutated copies the dog has and see which drugs call for caution.') + '''
    <div class="geno" id="mdr1-geno" role="group" aria-label="Genotipo" data-en-aria="Genotype"></div>
    <p id="mdr1-desc" style="margin:16px 0;color:var(--muted)" aria-live="polite"></p>
    <div class="lab-grid">
      <div class="lab-out"><h4 data-en="Caution level by drug (qualitative)">Nivel de precaución por fármaco (cualitativo)</h4><ul class="sens" id="mdr1-drugs"></ul></div>
      <div class="lab-out"><h4 data-en="Approximate frequency of the mutation by breed">Frecuencia aproximada de la mutación por raza</h4><ul class="breeds" id="mdr1-breeds"></ul></div>
    </div>
    <p class="note" data-en="This isn’t a dosing guide. To dose a dog with the mutation, check the summary of product characteristics and the recommendations of the laboratory that ran the test.">Esto no es una guía de dosis. Para dosificar a un perro con la mutación, consulta la ficha técnica y las recomendaciones del laboratorio que hizo el test.</p>
  </div>
  <p class="src" data-en="Sources: <a href=&quot;https://prime.vetmed.wsu.edu/2021/10/19/breeds-commonly-affected-by-mdr1-mutation/&quot; target=&quot;_blank&quot; rel=&quot;noopener&quot;>WSU, affected breeds</a>; <a href=&quot;https://waddl.vetmed.wsu.edu/2022/03/01/problem-medications-for-dogs/&quot; target=&quot;_blank&quot; rel=&quot;noopener&quot;>WSU, problem medications</a>; <a href=&quot;https://hospital.vetmed.wsu.edu/2021/08/05/is-your-pet-at-risk/&quot; target=&quot;_blank&quot; rel=&quot;noopener&quot;>WSU, is your pet at risk?</a>">Fuentes: <a href="https://prime.vetmed.wsu.edu/2021/10/19/breeds-commonly-affected-by-mdr1-mutation/" target="_blank" rel="noopener">WSU, razas afectadas</a>; <a href="https://waddl.vetmed.wsu.edu/2022/03/01/problem-medications-for-dogs/" target="_blank" rel="noopener">WSU, fármacos problemáticos</a>; <a href="https://hospital.vetmed.wsu.edu/2021/08/05/is-your-pet-at-risk/" target="_blank" rel="noopener">WSU, ¿está tu mascota en riesgo?</a></p>
</section>

<section class="chapter prose">
  <h2 data-en="Where Wairua is going">Hacia dónde va Wairua</h2>
  <p data-en="Our second phase is a genomics and metagenomics laboratory: genetic tests and microbiome profiles that feed the same platform as the clinical copilot and the dosing engine. The idea is that a patient’s genotype, lab results and history end up informing the decision, without the vet having to cross-reference them by hand.">Nuestra segunda fase es un laboratorio de genómica y metagenómica: tests genéticos y perfiles de microbioma que alimenten la misma plataforma que el copiloto clínico y el motor de dosis. La idea es que el genotipo, la analítica y la historia de un paciente acaben informando la decisión sin que el veterinario tenga que cruzarlos a mano.</p>
</section>

</div></div>
'''
html += pills() + '\n</main>\n' + footer(['lab-precision.js'])
open(OUT + 'medicina-personalizada.html', 'w').write(html)
print('precision ok', len(html))
