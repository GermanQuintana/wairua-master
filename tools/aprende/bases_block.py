def mini_strand(double, rna):
    cols = ['A', 'U' if rna else 'T', 'G', 'C', 'A', 'G', 'C', 'U' if rna else 'T']
    comp = {'A': 'T', 'T': 'A', 'G': 'C', 'C': 'G', 'U': 'A'}
    g = '<svg viewBox="0 0 300 96" aria-hidden="true">'
    g += '<path d="M10 22 H290" stroke="var(--muted)" stroke-width="3"/>'
    for i, b in enumerate(cols):
        x = 20 + i * 34
        g += f'<rect x="{x}" y="26" width="24" height="{20 if double else 30}" rx="5" fill="var(--{b})"/><text x="{x+12}" y="{40 if double else 45}" text-anchor="middle" style="font:700 12px ui-monospace,monospace;fill:#04121c">{b}</text>'
        if double:
            c = comp[b]
            g += f'<rect x="{x}" y="50" width="24" height="20" rx="5" fill="var(--{c})"/><text x="{x+12}" y="64" text-anchor="middle" style="font:700 12px ui-monospace,monospace;fill:#04121c">{c}</text>'
    if double: g += '<path d="M10 74 H290" stroke="var(--muted)" stroke-width="3"/>'
    return g + '</svg>'

def ring(two, b):
    g = '<svg viewBox="0 0 86 56" aria-hidden="true">'
    g += f'<polygon points="22,6 38,15 38,33 22,42 6,33 6,15" fill="none" stroke="var(--{b})" stroke-width="2.5"/>'
    if two: g += f'<polygon points="38,15 54,8 64,22 54,36 38,33" fill="none" stroke="var(--{b})" stroke-width="2.5"/>'
    return g + '</svg>'

BLOCK = '''
<section class="chapter">
  <div class="prose">
    <h2 data-en="DNA and RNA: cousins with three differences">ADN y ARN: primos con tres diferencias</h2>
    <p data-en="DNA stores the information; RNA carries it and puts it to work. They are built almost the same way, but they differ in the sugar, in one base and in the number of strands.">El ADN guarda la información; el ARN la transporta y la pone a trabajar. Están hechos casi igual, pero cambian en el azúcar, en una base y en el número de hebras.</p>
  </div>
  <div class="compare">
    <div>
      <h3 data-en="DNA">ADN</h3>''' + mini_strand(True, False) + '''
      <ul>
        <li data-en="<strong>Sugar:</strong> deoxyribose">
          <strong>Azúcar:</strong> desoxirribosa</li>
        <li data-en="<strong>Bases:</strong> A, T, G, C">
          <strong>Bases:</strong> A, T, G, C</li>
        <li data-en="<strong>Shape:</strong> double helix, very stable">
          <strong>Forma:</strong> doble hélice, muy estable</li>
        <li data-en="<strong>Job:</strong> long-term archive">
          <strong>Función:</strong> archivo a largo plazo</li>
      </ul>
    </div>
    <div>
      <h3 data-en="RNA">ARN</h3>''' + mini_strand(False, True) + '''
      <ul>
        <li data-en="<strong>Sugar:</strong> ribose">
          <strong>Azúcar:</strong> ribosa</li>
        <li data-en="<strong>Bases:</strong> A, U, G, C (uracil instead of thymine)">
          <strong>Bases:</strong> A, U, G, C (uracilo en lugar de timina)</li>
        <li data-en="<strong>Shape:</strong> usually one strand, short-lived">
          <strong>Forma:</strong> normalmente una hebra, de vida corta</li>
        <li data-en="<strong>Job:</strong> messenger, translator and regulator">
          <strong>Función:</strong> mensajero, traductor y regulador</li>
      </ul>
    </div>
  </div>
  <div class="rings">
    <div>''' + ring(True, 'A') + '''<p data-en="<strong>Purines: A and G.</strong> Two rings, the big bases.">
      <strong>Purinas: A y G.</strong> Dos anillos, las bases grandes.</p></div>
    <div>''' + ring(False, 'C') + '''<p data-en="<strong>Pyrimidines: C, T and U.</strong> One ring, the small ones. A big one always pairs with a small one, so the helix keeps the same width.">
      <strong>Pirimidinas: C, T y U.</strong> Un anillo, las pequeñas. Una grande siempre va con una pequeña, y por eso la hélice mantiene la misma anchura.</p></div>
  </div>

  <div class="lab" id="lab-bases" aria-labelledby="lab-bases-h" tabindex="0">
    <div class="lab-head"><span class="lab-ico"><svg class="ico" aria-hidden="true"><use href="#i-dna"/></svg></span>
      <div><h3 id="lab-bases-h" data-en="Pair the bases">Empareja las bases</h3><p data-en="Build the new strand base by base. First copy DNA, then try making RNA.">Construye la hebra nueva base a base. Primero copia ADN y luego prueba a fabricar ARN.</p></div></div>
    <div class="controls" role="group" aria-label="Modo" data-en-aria="Mode">
      <button type="button" class="ctl is-on" data-mode2="dna" aria-pressed="true" data-en="Copy DNA (replication)">Copiar ADN (replicación)</button>
      <button type="button" class="ctl" data-mode2="rna" aria-pressed="false" data-en="Make RNA (transcription)">Fabricar ARN (transcripción)</button>
      <button type="button" class="ctl" data-act="again" data-en="New strand">Otra hebra</button>
    </div>
    <div class="bases-board">
      <div class="dna-row"><span class="lbl" data-en="Template">Molde</span><div style="display:flex;gap:4px" id="bases-tpl"></div></div>
      <div class="dna-row"><span class="lbl"></span><div style="display:flex;gap:4px" id="bases-bonds"></div></div>
      <div class="dna-row"><span class="lbl" id="bases-lbl-new">ADN nuevo</span><div style="display:flex;gap:4px" id="bases-new" aria-live="polite"></div></div>
    </div>
    <div class="picker" role="group" aria-label="Elige una base" data-en-aria="Pick a base">
      <button type="button" data-pick="A" aria-label="Adenina" data-en-aria="Adenine">A</button>
      <button type="button" data-pick="T" aria-label="Timina" data-en-aria="Thymine">T</button>
      <button type="button" data-pick="G" aria-label="Guanina" data-en-aria="Guanine">G</button>
      <button type="button" data-pick="C" aria-label="Citosina" data-en-aria="Cytosine">C</button>
      <button type="button" data-pick="U" aria-label="Uracilo" data-en-aria="Uracil">U</button>
    </div>
    <div class="lab-grid">
      <div class="lab-out bases-msg" id="bases-msg" aria-live="polite"></div>
      <div class="stats">
        <div class="stat"><b id="bases-score">0/10</b><span data-en="placed">colocadas</span></div>
        <div class="stat"><b id="bases-err">0</b><span data-en="mistakes">fallos</span></div>
        <div class="stat"><b id="bases-time">0.0 s</b><span data-en="time">tiempo</span></div>
      </div>
    </div>
  </div>
</section>
'''
