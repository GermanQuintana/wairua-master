/* ===========================================================
   Wairua Master — catálogo de contenidos
   Todo lo que aparece en las listas y en el buscador sale de aquí.
   Para añadir una herramienta, un juego o un recurso: añade una
   entrada al array que corresponda. Cada texto va en { es, en }.
   =========================================================== */

/* Redes sociales. Deja url vacía ('') y el enlace no se muestra. */
const SOCIAL = [
  { id: 'instagram', name: 'Instagram', handle: { es: '@wairuagenetics', en: '@wairuagenetics' }, url: 'https://www.instagram.com/wairuagenetics/' },
  { id: 'linkedin',  name: 'LinkedIn',  handle: { es: 'Wairua Veterinary Precision Medicine', en: 'Wairua Veterinary Precision Medicine' }, url: 'https://www.linkedin.com/company/108229383/' },
  { id: 'youtube',   name: 'YouTube',   handle: { es: 'Wairua', en: 'Wairua' }, url: '' },
  { id: 'vetai',     name: 'YouTube',   handle: { es: 'Canal VetAI', en: 'VetAI channel' }, url: 'https://www.youtube.com/@VetAI-qd6vq' },
]

const CONTACT = 'wairuagenetics@gmail.com';

/* Grupo VetAI de Telegram (público). Lo usan los botones «Entrar en el grupo» de ine.html.
   Si cambia, cámbialo también en el HTML de esa página, que lo lleva puesto por si falla el JS. */
const TELEGRAM_GROUP = 'https://t.me/VetAI_publico';

/* Tipos de acceso: open (abierta), beta (beta abierta),
   account (con cuenta Wairua), group (miembros del grupo VetAI de Telegram),
   lab (experimental),
   download (programa para descargar e instalar en el equipo). */
const ACCESS = {
  open:    { es: 'Abierta',        en: 'Open' },
  beta:    { es: 'Beta abierta',   en: 'Open beta' },
  account: { es: 'Con cuenta',     en: 'Account' },
  group:   { es: 'Grupo de Telegram', en: 'Telegram group' },
  lab:     { es: 'Experimental',   en: 'Experimental' },
  download:{ es: 'Descarga',       en: 'Download' },
};

const TOOLS = [
  {
    id: 'guia', access: 'open', icon: 'pill',
    name: { es: 'Guía terapéutica', en: 'Therapeutic guide' },
    desc: {
      es: 'Busca medicamentos por principio activo, nombre comercial, especie o patología, con los datos oficiales de CIMA y CIMAVET.',
      en: 'Look up medicines by active ingredient, brand name, species or condition, using official CIMA and CIMAVET data.'
    },
    url: 'https://guia-terapeutica.vercel.app/',
    art: 'assets/img/tool-guia.webp',
    tags: 'medicamentos farmacos dosis dosificacion posologia perro gato especie especies exoticos dog cat species cima cimavet aemps vademecum prescripcion receta antibiotico medicines drugs dose prescription formulary'
  },
  {
    id: 'scribe', access: 'beta', icon: 'wave',
    name: { es: 'Wairua Scribe', en: 'Wairua Scribe' },
    desc: {
      es: 'Transcribe consultas, clases y conversaciones en tu propio dispositivo. El audio no sale del navegador.',
      en: 'Transcribe consultations, lectures and conversations on your own device. The audio never leaves the browser.'
    },
    url: 'https://germanquintana.github.io/wairua-scribe/',
    art: 'assets/img/tool-scribe.webp',
    tags: 'transcripcion transcribir audio voz dictado whisper subtitulos srt webgpu escriba privacidad transcription speech dictation subtitles'
  },
  {
    id: 'fonovet', access: 'beta', icon: 'heart',
    name: { es: 'FonoVet', en: 'FonoVet' },
    desc: {
      es: 'Carga la grabación de tu fonendo digital, límpiala, estima la frecuencia cardiaca y genera un informe orientativo en PDF.',
      en: 'Load a digital stethoscope recording, clean it up, estimate heart rate and export an informative PDF report.'
    },
    url: 'https://germanquintana.github.io/WAIRUA_FonoVet/',
    art: 'assets/img/tool-fonovet.webp',
    tags: 'fonocardiograma fonendo estetoscopio corazon cardiologia frecuencia cardiaca soplo auscultacion eko espectrograma phonocardiogram stethoscope heart cardiology'
  },
  {
    id: 'animalsim', access: 'open', icon: 'eye',
    name: { es: 'Animal Simulator', en: 'Animal Simulator' },
    desc: {
      es: 'Sube una foto o un vídeo y mira cómo lo verían, oirían y olerían siete especies, del perro a la abeja. Incluye SimulaVet para explicar en consulta cómo percibe un animal enfermo.',
      en: 'Upload a photo or video and see how seven species, from dogs to bees, would see, hear and smell it. Includes SimulaVet to show owners how a sick animal perceives the world.'
    },
    url: 'https://germanquintana.github.io/animal-simulator/',
    art: 'assets/img/tool-animalsim.webp',
    tags: 'simulador percepcion vision sentidos umwelt ojo oido olfato daltonismo colores ultravioleta ultrasonido perro gato abeja especies cataratas simulavet divulgacion propietarios simulator perception vision senses eye hearing smell colour blindness dog cat bee species cataracts'
  },
  {
    id: 'studio360', access: 'download', icon: 'globe360',
    name: { es: 'WAIRUA 360 Studio', en: 'WAIRUA 360 Studio' },
    desc: {
      es: 'Programa de escritorio para Windows que añade los metadatos 360°, 180° y VR a tus vídeos y fotos sin recodificar, con visor esférico, diagnóstico y taller con FFmpeg.',
      en: 'Windows desktop app that adds 360°, 180° and VR metadata to your videos and photos without re-encoding, with a spherical viewer, diagnostics and an FFmpeg workshop.'
    },
    /* Siempre la última versión publicada en la rama main del repo. */
    url: 'https://github.com/GermanQuintana/wairua-360-studio/raw/main/descargas/WAIRUA%20360%20Studio.exe',
    download: { file: 'WAIRUA 360 Studio.exe', platform: { es: 'Windows 10/11 · .exe', en: 'Windows 10/11 · .exe' } },
    repo: 'https://github.com/GermanQuintana/wairua-360-studio',
    art: 'assets/img/tool-360studio.webp',
    tags: '360 180 vr vr180 3d estereo esferico equirectangular metadatos inyector video foto camara insta360 youtube facebook ffmpeg nadir realidad virtual descargar programa windows exe escritorio spherical metadata injector stereo virtual reality download desktop app'
  },
  {
    id: 'ine', access: 'group', icon: 'bars',
    name: { es: 'INE España para Claude', en: 'INE Spain for Claude' },
    desc: {
      es: 'Pregunta a Claude por población, precios o empresas veterinarias y responde con la tabla oficial del INE. En beta, para miembros del grupo VetAI de Telegram.',
      en: 'Ask Claude about population, prices or veterinary businesses and get answers from official INE tables. In beta, for members of the VetAI Telegram group.'
    },
    url: 'ine.html',
    art: 'assets/img/tool-ine.webp',
    tags: 'ine estadistica estadisticas datos oficiales poblacion municipio habitantes padron ipc precios inflacion empresas clinicas veterinarias cnae claude mcp conector telegram grupo vetai statistics official data population prices inflation businesses connector spain'
  },
  {
    id: 'consentimientos', access: 'account', icon: 'doc',
    name: { es: 'Consentimientos informados', en: 'Informed consent' },
    desc: {
      es: 'Prepara los consentimientos de anestesia y de procedimiento con el riesgo del paciente calculado a partir de estudios publicados.',
      en: 'Prepare anaesthesia and procedure consent forms with the patient’s risk drawn from published studies.'
    },
    url: 'https://germanquintana.github.io/wairua-consentimientos/',
    art: 'assets/img/tool-consentimientos.webp',
    tags: 'consentimiento informado perro gato anestesia cirugia riesgo asa firma documento legal propietario consent anaesthesia anesthesia surgery risk form'
  },
  {
    id: 'rx', access: 'lab', icon: 'xray',
    name: { es: 'RX Studio', en: 'RX Studio' },
    desc: {
      es: 'Visor y medición de radiografías en el navegador, con procesamiento local. Prototipo pendiente de validación clínica.',
      en: 'Radiograph viewer and measurement in the browser, processed locally. Prototype pending clinical validation.'
    },
    url: 'https://germanquintana.github.io/WAIRUA-rx-studio/',
    art: 'assets/img/tool-rx.webp',
    tags: 'radiografia rayos x radiologia dicom imagen diagnostico medicion vhs radiograph x-ray radiology imaging measurement'
  },
  {
    id: 'copilot', access: 'account', icon: 'spark',
    name: { es: 'VetAI Copilot', en: 'VetAI Copilot' },
    desc: {
      es: 'Un panel dentro de tu programa de gestión: escriba, asistente, analíticas, caso clínico, artículos y contenido para redes.',
      en: 'A panel inside your practice software: scribe, assistant, lab results, clinical case, papers and social content.'
    },
    url: '', art: 'assets/img/tool-copilot.webp',
    tags: 'copiloto asistente chat ia analiticas laboratorio caso clinico diferenciales articulos redes sociales qvet gestion copilot assistant lab results differentials'
  },
  {
    id: 'radar', access: 'account', icon: 'radar',
    name: { es: 'VetAI Radar', en: 'VetAI Radar' },
    desc: {
      es: 'Vigilancia epidemiológica: resultados de pruebas agregados en un mapa, sin datos clínicos de los pacientes.',
      en: 'Epidemiological surveillance: aggregated test results on a map, with no patient clinical data.'
    },
    url: '', art: 'assets/img/tool-radar.webp',
    tags: 'radar epidemiologia vigilancia mapa leishmania babesia patogenos pcr serologia brotes one health surveillance epidemiology map pathogens outbreaks'
  },
];

const GAMES = [
  {
    id: 'escaperoom',
    name: { es: 'La guardia de Brisa', en: 'Brisa’s night shift' },
    who:  { es: 'Escape room para alumnos de veterinaria', en: 'Escape room for veterinary students' },
    desc: {
      es: 'Cuatro salas, dieciséis retos y una paciente que se resuelve por partes. Medicina interna de perro y gato en 60 minutos.',
      en: 'Four rooms, sixteen challenges and one patient solved piece by piece. Small animal internal medicine in 60 minutes.'
    },
    url: 'https://germanquintana.github.io/wairua_escaperoom/',
    art: 'assets/img/juego-escaperoom.webp',
    tags: 'escape room juego docente medicina interna hipertiroidismo anemia cetoacidosis uci estudiantes game teaching internal medicine students'
  },
  {
    id: 'pulgas',
    name: { es: '¡Pulgas fuera!', en: 'Fleas out!' },
    who:  { es: 'Para jugar en familia', en: 'For the whole family' },
    desc: {
      es: 'Mascotas en aspiradoras robot contra pulgas, garrapatas y microbios. Se aprende de parásitos jugando.',
      en: 'Pets on robot vacuums against fleas, ticks and germs. Learn about parasites while you play.'
    },
    url: 'https://germanquintana.github.io/pulgas_fuera/',
    art: 'assets/img/juego-pulgas.webp',
    tags: 'pulgas garrapatas parasitos desparasitar niños familia juego infantil fleas ticks parasites kids family game'
  },
  {
    id: 'vetpang',
    name: { es: 'Vet Pang', en: 'Vet Pang' },
    who:  { es: 'Arcade para uno o dos jugadores', en: 'Arcade for one or two players' },
    desc: {
      es: 'Rescate en la clínica al estilo Pang clásico: veinte niveles, cinco escenarios y doce power-ups veterinarios.',
      en: 'A clinic rescue in classic Pang style: twenty levels, five settings and twelve veterinary power-ups.'
    },
    url: 'https://germanquintana.github.io/wairua_vetpang/',
    art: 'assets/img/juego-vetpang.webp',
    tags: 'pang arcade retro cooperativo dos jugadores clinica juego arcade co-op two players game'
  },
];

/* Temas divulgativos. related: ids de TOOLS, GAMES o SOCIAL. */
const TOPICS = [
  {
    id: 'ia', page: 'aprende/ia.html',
    name: { es: 'Inteligencia artificial', en: 'Artificial intelligence' },
    short: { es: 'Qué es y qué no es', en: 'What it is and isn’t' },
    body: {
      es: [
        'Una IA es un programa que aprende patrones a partir de muchos ejemplos, en lugar de seguir reglas escritas a mano.',
        'Los modelos de lenguaje, como los chats que ya usas, predicen la palabra más probable una y otra vez. Por eso redactan con soltura y, a veces, se equivocan con la misma seguridad.',
        'En la clínica sirven para transcribir, resumir, ordenar y preparar borradores. La decisión clínica sigue siendo tuya.'
      ],
      en: [
        'An AI is a program that learns patterns from many examples instead of following hand-written rules.',
        'Language models, like the chat tools you already use, predict the most likely next word again and again. That is why they write fluently and are sometimes wrong with the same confidence.',
        'In practice they help you transcribe, summarise, organise and draft. The clinical decision remains yours.'
      ]
    },
    related: ['vetai', 'scribe', 'copilot'],
    tags: 'inteligencia artificial ia ai modelos lenguaje llm chatgpt claude gemini aprendizaje automatico machine learning alucinaciones prompt artificial intelligence language models'
  },
  {
    id: 'bioinfo', page: 'aprende/bioinformatica.html',
    name: { es: 'Bioinformática', en: 'Bioinformatics' },
    short: { es: 'Leer la vida en datos', en: 'Reading life as data' },
    body: {
      es: [
        'La bioinformática usa la informática para leer datos biológicos: secuencias de ADN, actividad de los genes o comunidades enteras de microbios.',
        'El genoma de un perro tiene unos 2.400 millones de letras. Ninguna persona puede leerlo a mano: hace falta software que compare, alinee y busque diferencias.',
        'La metagenómica secuencia todo el ADN de una muestra, por ejemplo de heces o de piel, para saber qué microbios viven ahí sin tener que cultivarlos.'
      ],
      en: [
        'Bioinformatics uses computing to read biological data: DNA sequences, gene activity or whole microbial communities.',
        'A dog genome has about 2.4 billion letters. Nobody can read it by hand: you need software to compare, align and find differences.',
        'Metagenomics sequences all the DNA in a sample, such as faeces or skin, to find out which microbes live there without culturing them.'
      ]
    },
    related: ['vetai'],
    tags: 'bioinformatica genoma secuenciacion adn arn metagenomica microbioma alineamiento ngs datos bioinformatics genome sequencing dna microbiome'
  },
  {
    id: 'genetica', page: 'aprende/genetica.html',
    name: { es: 'Medicina genética', en: 'Genetic medicine' },
    short: { es: 'Cuando el origen está en los genes', en: 'When the cause is in the genes' },
    body: {
      es: [
        'Algunas enfermedades se deben a una variante en un gen concreto; otras dependen de muchos genes a la vez y del ambiente.',
        'Un ejemplo de consulta diaria: la variante del gen MDR1 (ABCB1), frecuente en collies y razas afines, hace que fármacos como la ivermectina lleguen al cerebro y puedan intoxicar a dosis que otros perros toleran.',
        'Un test genético antes de tratar o de criar evita sustos y ayuda a reducir enfermedades hereditarias en la raza.'
      ],
      en: [
        'Some diseases come from a variant in a single gene; others depend on many genes at once and on the environment.',
        'An everyday example: the MDR1 (ABCB1) variant, common in collies and related breeds, lets drugs such as ivermectin reach the brain and cause toxicity at doses other dogs tolerate.',
        'A genetic test before treating or breeding prevents scares and helps reduce inherited disease in the breed.'
      ]
    },
    related: ['guia', 'escaperoom'],
    tags: 'genetica medicina genetica genes mutacion variante hereditaria mdr1 abcb1 collie ivermectina test genetico cria razas genetics inherited mutation breeding'
  },
  {
    id: 'precision', page: 'aprende/medicina-personalizada.html',
    name: { es: 'Medicina personalizada', en: 'Personalised medicine' },
    short: { es: 'El tratamiento a la medida del paciente', en: 'Treatment fitted to the patient' },
    body: {
      es: [
        'Medicina personalizada, o de precisión, es ajustar el diagnóstico y el tratamiento a cada animal: su especie, su raza, su genética, sus análisis y su entorno.',
        'No es nueva del todo: ajustar la dosis a la función renal ya es medicina de precisión. Lo nuevo es poder sumar la genética y los datos de miles de casos.',
        'Es el centro de Wairua: herramientas que calculan con datos verificables y, más adelante, un laboratorio de genómica.'
      ],
      en: [
        'Personalised, or precision, medicine means fitting diagnosis and treatment to each animal: its species, breed, genetics, lab results and environment.',
        'It isn’t entirely new: adjusting a dose to kidney function is already precision medicine. What is new is adding genetics and data from thousands of cases.',
        'It is the core of Wairua: tools that compute with verifiable data and, later on, a genomics laboratory.'
      ]
    },
    related: ['guia', 'radar'],
    tags: 'medicina personalizada precision individualizada farmacogenetica dosis ajuste renal one health datos personalised personalized precision medicine pharmacogenetics'
  },
];

/* Secciones y páginas para el buscador. */
const PAGES = [
  { id: 'herramientas', href: '#herramientas', name: { es: 'Herramientas', en: 'Tools' }, tags: 'herramientas soluciones apps aplicaciones tools solutions' },
  { id: 'plataforma', href: '#plataforma', name: { es: 'Plataforma Wairua', en: 'Wairua platform' }, tags: 'plataforma capas copiloto motor dosis radar marketplace modelos acceso unico platform layers' },
  { id: 'juegos', href: '#juegos', name: { es: 'Juegos', en: 'Games' }, tags: 'juegos jugar gamificacion games play' },
  { id: 'aprende', href: '#aprende', name: { es: 'Aprende', en: 'Learn' }, tags: 'aprende divulgacion formacion videos cursos learn outreach videos' },
  { id: 'nosotros', href: '#nosotros', name: { es: 'Quiénes somos', en: 'About us' }, tags: 'quienes somos empresa equipo burela lugo galicia fundador ceo cso cto cmo asesores about company team founders advisors' },
  { id: 'redes', href: '#redes', name: { es: 'Redes y contacto', en: 'Social and contact' }, tags: 'redes sociales instagram linkedin youtube contacto email correo social contact' },
  { id: 'acceso', href: '#acceso', name: { es: 'Área privada', en: 'Private area' }, tags: 'acceso login entrar cuenta usuario privado area private account sign in' },
  { id: 'aprende-hub', href: 'aprende/index.html', name: { es: 'Aprende: todos los temas y píldoras', en: 'Learn: all topics and pills' }, tags: 'aprende divulgacion pildoras videos laboratorios interactivos learn pills labs interactive' },
  { id: 'lab-emb', href: 'aprende/ia.html#lab-embeddings', name: { es: 'Interactivo: mapa de embeddings', en: 'Interactive: embedding map' }, tags: 'embedding embeddings vectores similitud coseno semantica vectors cosine similarity' },
  { id: 'lab-tok', href: 'aprende/ia.html#lab-token', name: { es: 'Interactivo: la siguiente palabra y la temperatura', en: 'Interactive: next word and temperature' }, tags: 'temperatura alucinacion token probabilidad llm temperature hallucination probability' },
  { id: 'lab-adn', href: 'aprende/genetica.html#lab-adn', name: { es: 'Interactivo: del ADN a la proteína', en: 'Interactive: from DNA to protein' }, tags: 'nucleotidos bases codon codones aminoacidos arn traduccion mutacion adn nucleotides codons amino acids rna translation mutation dna' },
  { id: 'lab-punnett', href: 'aprende/genetica.html#lab-punnett', name: { es: 'Interactivo: cuadro de Punnett', en: 'Interactive: Punnett square' }, tags: 'punnett herencia recesiva portador cria inheritance recessive carrier breeding' },
  { id: 'lab-align', href: 'aprende/bioinformatica.html#lab-align', name: { es: 'Interactivo: alinear secuencias', en: 'Interactive: sequence alignment' }, tags: 'alineamiento needleman wunsch blast secuencia alignment sequence' },
  { id: 'lab-meta', href: 'aprende/bioinformatica.html#lab-meta', name: { es: 'Interactivo: metagenómica de heces', en: 'Interactive: faecal metagenomics' }, tags: 'metagenomica microbioma disbiosis hiranonis heces lecturas metagenomics microbiome dysbiosis reads' },
  { id: 'lab-gwas', href: 'aprende/medicina-personalizada.html#lab-gwas', name: { es: 'Interactivo: GWAS y gráfico de Manhattan', en: 'Interactive: GWAS and Manhattan plot' }, tags: 'gwas manhattan snp asociacion genoma casos controles association genome cases controls' },
  { id: 'lab-mdr1', href: 'aprende/medicina-personalizada.html#lab-mdr1', name: { es: 'Interactivo: genotipo MDR1', en: 'Interactive: MDR1 genotype' }, tags: 'mdr1 abcb1 farmacogenetica collie ivermectina loperamida pastor australiano pharmacogenetics' },
  { id: 'lab-nn', href: 'aprende/ia.html#lab-nn', name: { es: 'Interactivo: cómo aprende una red neuronal', en: 'Interactive: how a neural network learns' }, tags: 'red neuronal neurona pesos entrenamiento retropropagacion gradiente capas neural network neuron weights training backpropagation layers deep learning' },
  { id: 'lab-bases', href: 'aprende/genetica.html#lab-bases', name: { es: 'Juego: empareja las bases del ADN y del ARN', en: 'Game: pair DNA and RNA bases' }, tags: 'bases nucleotidos adenina timina guanina citosina uracilo arn adn purinas pirimidinas replicacion transcripcion juego nucleotides adenine thymine guanine cytosine uracil purines pyrimidines replication transcription game' },
  { id: 'lab-nanopore', href: 'aprende/bioinformatica.html#lab-nanopore', name: { es: 'Interactivo: dentro de un nanoporo (Oxford Nanopore)', en: 'Interactive: inside a nanopore (Oxford Nanopore)' }, tags: 'nanoporo nanopore oxford ont minion secuenciacion basecalling squiggle corriente ionica proteina motora sequencing ionic current motor protein' },
  { id: 'aviso', href: 'legal.html#aviso', name: { es: 'Aviso legal', en: 'Legal notice' }, tags: 'aviso legal cif titular lssi legal notice' },
  { id: 'privacidad', href: 'legal.html#privacidad', name: { es: 'Política de privacidad', en: 'Privacy policy' }, tags: 'privacidad datos personales rgpd gdpr privacy data protection' },
  { id: 'cookies', href: 'legal.html#cookies', name: { es: 'Política de cookies', en: 'Cookie policy' }, tags: 'cookies almacenamiento local localstorage cookie policy storage' },
];

const TEAM = [
  { name: 'Germán Quintana Diez', role: { es: 'Fundador y CEO', en: 'Founder and CEO' },
    links: [{ type: 'linkedin', url: 'https://www.linkedin.com/in/german-quintana-diez-5381005b/' }, { type: 'instagram', url: 'https://www.instagram.com/medicoperriatra/', handle: '@medicoperriatra' }] },
  { name: 'Beatriz Aguiar', role: { es: 'Directora científica (CSO)', en: 'Chief Scientific Officer' },
    links: [{ type: 'linkedin', url: 'https://www.linkedin.com/in/beagenetica/' }] },
  { name: 'Paula Rodríguez', role: { es: 'Directora de tecnología (CTO)', en: 'Chief Technology Officer' },
    links: [{ type: 'linkedin', url: 'https://www.linkedin.com/in/paulardzglez/' }] },
  { name: 'Juan Díaz Romeral', role: { es: 'Director de marketing (CMO)', en: 'Chief Marketing Officer' },
    links: [{ type: 'linkedin', url: 'https://www.linkedin.com/in/juan-diaz-romeral-ruiz-392416401/' }] },
]

const ADVISORS = [
  { name: 'Ignacio de Blas', place: 'Universidad de Zaragoza' },
  { name: 'Belén Rosado', place: 'Universidad de Zaragoza' },
  { name: 'Pedro Pablo Mayo', place: 'Hospital Veterinario Nacho Menes' },
];

window.WAIRUA_DATA = { SOCIAL, CONTACT, TELEGRAM_GROUP, ACCESS, TOOLS, GAMES, TOPICS, PAGES, TEAM, ADVISORS };
