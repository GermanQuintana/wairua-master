SRC = ('https://nanoporetech.com/platform/technology', 'https://nanoporetech.com/platform/technology/basecalling', 'https://nanoporetech.com/document/nanopore-sensing')
BLOCK = '''
<section class="chapter">
  <div class="prose">
    <h2 data-en="Nanopores: reading DNA with electricity">Nanoporos: leer el ADN con electricidad</h2>
    <p data-en="Oxford Nanopore sequencers don’t use light or chemical copies. A nanopore, a protein with a tiny channel, sits in a membrane that doesn’t conduct electricity. A voltage is applied and ions flow only through the pore: that is the ionic current.">Los secuenciadores de Oxford Nanopore no usan luz ni copias químicas. Un nanoporo, una proteína con un canal diminuto, está metido en una membrana que no conduce la electricidad. Se aplica un voltaje y los iones solo pueden pasar por el poro: esa es la corriente iónica.</p>
    <p data-en="A <strong>motor protein</strong> grabs the DNA, separates the two strands and feeds one through the pore at a controlled speed. RNA can be read directly, without copying it. As the strand passes, each combination of bases inside the pore blocks the current in a characteristic way.">Una <strong>proteína motora</strong> agarra el ADN, separa las dos hebras y hace pasar una por el poro a una velocidad controlada. El ARN se puede leer directamente, sin copiarlo. Al pasar la hebra, cada combinación de bases que hay dentro del poro bloquea la corriente de una forma característica.</p>
    <p data-en="The result is a jagged signal, the <em>squiggle</em>. Turning it into letters is the job of the <strong>basecaller</strong>, a neural network trained on known sequences. It can even detect modified bases such as methylation, and it works in real time while the strand is still passing.">El resultado es una señal llena de escalones, el <em>squiggle</em>. Convertirla en letras es el trabajo del <strong>basecaller</strong>, una red neuronal entrenada con secuencias conocidas. Puede detectar incluso bases modificadas, como la metilación, y trabaja en tiempo real mientras la hebra sigue pasando.</p>
  </div>
  <div class="lab" id="lab-nanopore" aria-labelledby="lab-nanopore-h">
    <div class="lab-head"><span class="lab-ico"><svg class="ico" aria-hidden="true"><use href="#i-flask"/></svg></span>
      <div><h3 id="lab-nanopore-h" data-en="Inside a nanopore">Dentro de un nanoporo</h3><p data-en="Watch the strand go through, the current change and the basecaller write. Raise the noise and see mistakes appear.">Mira cómo pasa la hebra, cómo cambia la corriente y cómo escribe el basecaller. Sube el ruido y verás aparecer errores.</p></div></div>
    <div class="controls">
      <button type="button" class="ctl ctl--accent" data-np="play" aria-pressed="true" data-en="Pause">Pausa</button>
      <button type="button" class="ctl" data-np="step" data-en="One base">Una base</button>
      <button type="button" class="ctl is-on" data-np="dna" aria-pressed="true" data-en="DNA">ADN</button>
      <button type="button" class="ctl" data-np="rna" aria-pressed="false" data-en="Direct RNA">ARN directo</button>
      <div class="range"><label for="np-speed"><span data-en="Speed">Velocidad</span><output id="np-speed-o">×1</output></label><input id="np-speed" type="range" min="0.5" max="4" step="0.5" value="1"></div>
      <div class="range"><label for="np-noise"><span data-en="Signal noise">Ruido de la señal</span><output id="np-noise-o">baja</output></label><input id="np-noise" type="range" min="0" max="80" value="25"></div>
    </div>
    <div class="np-stage"><canvas id="np-canvas" aria-label="Animación de una hebra atravesando un nanoporo" data-en-aria="Animation of a strand passing through a nanopore"></canvas><canvas id="np-squiggle" aria-hidden="true"></canvas></div>
    <div class="lab-grid" style="margin-top:16px">
      <div class="np-reads">
        <div class="dna-row"><span class="lbl" data-en="Real sequence">Secuencia real</span><div style="display:flex;gap:3px" id="np-true"></div></div>
        <div class="dna-row"><span class="lbl" data-en="Basecaller">Basecaller</span><div style="display:flex;gap:3px" id="np-call"></div></div>
      </div>
      <div class="stats">
        <div class="stat"><b id="np-n">0</b><span data-en="bases read">bases leídas</span></div>
        <div class="stat"><b id="np-acc">—</b><span data-en="accuracy">precisión</span></div>
      </div>
    </div>
    <p class="lab-tip" data-en="Illustrative animation, not to scale: the real pore is a few nanometres wide and the signal depends on several bases at once. Bases with a red outline are basecaller mistakes.">Animación ilustrativa y no a escala: el poro real mide unos pocos nanómetros y la señal depende de varias bases a la vez. Las bases con borde rojo son errores del basecaller.</p>
  </div>
  <p class="src" data-en="Sources: <a href=&quot;''' + SRC[0] + '''&quot; target=&quot;_blank&quot; rel=&quot;noopener&quot;>Oxford Nanopore, how it works</a>; <a href=&quot;''' + SRC[1] + '''&quot; target=&quot;_blank&quot; rel=&quot;noopener&quot;>how basecalling works</a>; <a href=&quot;''' + SRC[2] + '''&quot; target=&quot;_blank&quot; rel=&quot;noopener&quot;>nanopore sensing</a>.">Fuentes: <a href="''' + SRC[0] + '''" target="_blank" rel="noopener">Oxford Nanopore, cómo funciona</a>; <a href="''' + SRC[1] + '''" target="_blank" rel="noopener">cómo funciona el basecalling</a>; <a href="''' + SRC[2] + '''" target="_blank" rel="noopener">detección con nanoporos</a>.</p>
</section>
'''
