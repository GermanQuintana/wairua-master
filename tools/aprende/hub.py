from shell import *

html = head('Aprende', 'Learn', 'Divulgación de Wairua sobre inteligencia artificial, bioinformática, medicina genética y medicina personalizada, con laboratorios interactivos, vídeos y juegos.', [])
html += '\n<body>\n' + topbar('index.html') + '\n<main id="main">\n'
html += '''<section class="topic-hero topic-hero--hub">
  <canvas class="helix" aria-hidden="true"></canvas>
  <div class="wrap" style="grid-template-columns:1fr">
    <div>
      <p class="crumbs"><a href="../index.html" data-en="Home">Portada</a><span aria-hidden="true">/</span><span data-en="Learn">Aprende</span></p>
      <h1 data-en="Learn">Aprende</h1>
      <p class="topic-lede" style="max-width:56ch" data-en="Four ideas that are changing veterinary medicine, explained with drawings and labs you can touch. We add new pills, videos and games as we make them.">Cuatro ideas que están cambiando la veterinaria, explicadas con dibujos y laboratorios que puedes tocar. Vamos añadiendo píldoras, vídeos y juegos a medida que los hacemos.</p>
    </div>
  </div>
</section>
<section class="next" aria-labelledby="h-topics">
  <div class="wrap">
    <h2 id="h-topics" data-en="Topics">Temas</h2>
    <div class="topic-cards" id="topic-cards"></div>
  </div>
</section>
<section class="pills" aria-labelledby="h-pills">
  <div class="wrap">
    <h2 id="h-pills" data-en="All the pills">Todas las píldoras</h2>
    <p class="section-lede" data-en="Labs, videos, games and tools from every topic.">Laboratorios, vídeos, juegos y herramientas de todos los temas.</p>
    <div class="pill-list" id="pill-list"></div>
  </div>
</section>
<section class="next">
  <div class="wrap">
    <aside class="channel" aria-labelledby="h-channel" style="margin-top:0">
      <div class="channel-play" aria-hidden="true"><svg class="ico"><use href="#i-play"/></svg></div>
      <div>
        <h3 id="h-channel" data-en="VetAI on YouTube">VetAI en YouTube</h3>
        <p data-en="Videos on artificial intelligence applied to the veterinary clinic.">Vídeos sobre inteligencia artificial aplicada a la clínica veterinaria.</p>
      </div>
      <a class="btn" href="https://www.youtube.com/@VetAI-qd6vq" target="_blank" rel="noopener" data-en="Go to the channel">Ir al canal</a>
    </aside>
  </div>
</section>
</main>
''' + footer(['helix.js'])
open(OUT + 'index.html', 'w').write(html)
print('hub ok')
