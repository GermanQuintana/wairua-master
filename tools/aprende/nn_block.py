BLOCK = '''
<section class="chapter">
  <div class="prose">
    <h2 data-en="How a neural network learns">Cómo aprende una red neuronal</h2>
    <p data-en="An artificial neuron does something very simple: it multiplies each input by a <strong>weight</strong>, adds everything up and passes the result through a curve that squashes it. Stack many neurons in layers and the network can draw very complex boundaries between categories.">Una neurona artificial hace algo muy simple: multiplica cada entrada por un <strong>peso</strong>, suma todo y pasa el resultado por una curva que lo aplasta. Si apilas muchas neuronas en capas, la red puede dibujar fronteras muy complicadas entre categorías.</p>
    <p data-en="Training means showing it examples with the right answer, measuring how wrong it is (the <strong>loss</strong>) and nudging every weight a little in the direction that reduces the error. That nudge is computed with <strong>backpropagation</strong>, and it is repeated thousands of times. Large language models, or the basecaller of a nanopore sequencer, learn exactly like this, only with billions of weights.">Entrenar es enseñarle ejemplos con su respuesta correcta, medir cuánto se equivoca (el <strong>error</strong> o <em>loss</em>) y mover cada peso un poquito en la dirección que reduce ese error. Ese empujón se calcula con la <strong>retropropagación</strong> y se repite miles de veces. Los grandes modelos de lenguaje, o el basecaller de un secuenciador de nanoporos, aprenden exactamente así, solo que con miles de millones de pesos.</p>
  </div>
  <div class="lab" id="lab-nn" aria-labelledby="lab-nn-h">
    <div class="lab-head"><span class="lab-ico"><svg class="ico" aria-hidden="true"><use href="#i-net"/></svg></span>
      <div><h3 id="lab-nn-h" data-en="Watch a network learn">Mira cómo aprende una red</h3><p data-en="Press “Train”: the background shows what the network predicts and the lines are its weights. Move the cursor over the map to see how each neuron fires.">Pulsa «Entrenar»: el fondo es lo que predice la red y las líneas son sus pesos. Mueve el cursor por el mapa para ver cómo se activa cada neurona.</p></div></div>
    <div class="controls" role="group" aria-label="Datos" data-en-aria="Data">
      <button type="button" class="ctl" data-nn="data" data-d="easy" aria-pressed="false" data-en="Easy">Fácil</button>
      <button type="button" class="ctl is-on" data-nn="data" data-d="circle" aria-pressed="true" data-en="Circle">Círculo</button>
      <button type="button" class="ctl" data-nn="data" data-d="xor" aria-pressed="false">XOR</button>
      <button type="button" class="ctl" data-nn="data" data-d="spiral" aria-pressed="false" data-en="Spiral">Espiral</button>
      <span style="flex:1"></span>
      <button type="button" class="ctl ctl--accent" data-nn="train" aria-pressed="false" data-en="Train">Entrenar</button>
      <button type="button" class="ctl" data-nn="step" data-en="10 steps">10 pasos</button>
      <button type="button" class="ctl" data-nn="reset" data-en="Restart weights">Reiniciar pesos</button>
    </div>
    <div class="nn-grid">
      <div>
        <div class="nn-plot-wrap"><canvas id="nn-plot" aria-label="Mapa de predicción de la red" data-en-aria="Network prediction map"></canvas></div>
        <div class="controls" style="margin-top:10px" role="group" aria-label="Añadir puntos" data-en-aria="Add points">
          <span class="fine" data-en="Tap the map to add:">Toca el mapa para añadir:</span>
          <button type="button" class="ctl is-on" data-nn="cls" data-c="1" aria-pressed="true" data-en="blue">azul</button>
          <button type="button" class="ctl" data-nn="cls" data-c="0" aria-pressed="false" data-en="orange">naranja</button>
        </div>
      </div>
      <div>
        <svg id="nn-net" role="img" aria-label="Diagrama de la red: entradas, capas ocultas y salida" data-en-aria="Network diagram: inputs, hidden layers and output"></svg>
        <div class="controls" style="margin-top:12px">
          <div class="range"><label for="nn-h"><span data-en="Neurons per layer">Neuronas por capa</span><output id="nn-h-o">4</output></label><input id="nn-h" type="range" min="1" max="8" value="4"></div>
          <div class="range"><label for="nn-lr"><span data-en="Learning rate">Tasa de aprendizaje</span><output id="nn-lr-o">0.30</output></label><input id="nn-lr" type="range" min="0.02" max="1.5" step="0.02" value="0.3"></div>
        </div>
        <div class="controls" role="group" aria-label="Capas ocultas" data-en-aria="Hidden layers">
          <span class="fine" data-en="Hidden layers:">Capas ocultas:</span>
          <button type="button" class="ctl is-on" data-nn="layers" data-v="1" aria-pressed="true">1</button>
          <button type="button" class="ctl" data-nn="layers" data-v="2" aria-pressed="false">2</button>
        </div>
        <div class="stats">
          <div class="stat"><b id="nn-epoch">0</b><span data-en="training rounds">rondas de entrenamiento</span></div>
          <div class="stat"><b id="nn-lossv">—</b><span data-en="error (loss)">error (loss)</span></div>
          <div class="stat"><b id="nn-acc">—</b><span data-en="correct">aciertos</span></div>
        </div>
        <canvas id="nn-loss" aria-hidden="true"></canvas>
      </div>
    </div>
    <p class="lab-tip" data-en="Try this: with 1 neuron the circle can’t be learnt (one neuron only draws straight lines). The spiral needs 2 layers and patience. A very high learning rate makes the error jump around instead of going down.">Prueba esto: con 1 neurona el círculo no se puede aprender (una neurona solo traza rectas). La espiral necesita 2 capas y paciencia. Una tasa de aprendizaje muy alta hace que el error dé saltos en vez de bajar.</p>
  </div>
</section>
'''
