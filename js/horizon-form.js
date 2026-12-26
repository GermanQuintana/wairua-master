/* ===========================================================
   Wairua · Horizon 2027 · formulario de solicitud
   Las preguntas se definen aquí (bilingües) y se pintan por pasos en
   horizon2027/solicitud.html (corto) y horizon2027/consultoria.html
   (completo), según el atributo data-form del formulario.

   Envío: a la aplicación web de Google Apps Script indicada en
   ENDPOINT (guarda una fila en la hoja de cálculo y avisa por
   correo; ver tools/horizon/). Si ENDPOINT está vacío, prepara
   un correo con las respuestas para que lo envíe el visitante.
   No guarda nada en el navegador.
   =========================================================== */
(function () {
  'use strict';
  const ENDPOINT = 'https://script.google.com/macros/s/AKfycbxBZTsWij_RPNtqwfc_vi1GT4jgwLxPf_yjfiZc1YZKWPnOtnPoQwfxEiaDV5pcC1w5/exec';                       /* ← pega aquí la URL que termina en /exec */
  const MAILTO = 'wairuagenetics@gmail.com';

  const W = window.W || { tx: (es) => es, lang: () => 'es', onLang() {} };
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const o = (es, en) => ({ es, en: en || es });

  /* tipos: text · email · tel · select · radio · checks · scale · area */
  const ALL = [
    { t: o('Quién eres', 'Who you are'), d: o('Para saber con quién hablamos y poder responderte.', 'So we know who we are talking to and can reply.'), q: [
      { k: 'nombre', l: o('Nombre y apellidos', 'Full name'), y: 'text', req: 1, ac: 'name', half: 1 },
      { k: 'correo', l: o('Correo electrónico', 'Email'), y: 'email', req: 1, ac: 'email', half: 1 },
      { k: 'telefono', l: o('Teléfono (opcional)', 'Phone (optional)'), y: 'tel', ac: 'tel', half: 1 },
      { k: 'centro', l: o('Centro, empresa o consulta', 'Clinic, company or practice'), y: 'text', ac: 'organization', half: 1 },
      { k: 'tipo', l: o('Tipo de actividad', 'Type of activity'), y: 'radio', op: [o('Clínica veterinaria', 'Veterinary clinic'), o('Hospital veterinario', 'Veterinary hospital'), o('Profesional autónomo', 'Self-employed professional'), o('Empresa del sector', 'Industry company'), o('Universidad o investigación', 'University or research'), o('ONG o protectora', 'NGO or shelter'), o('Otro', 'Other')] },
      { k: 'perfil', l: o('Tu puesto', 'Your role'), y: 'radio', op: [o('Veterinario clínico', 'Clinical vet'), o('Titular o gerente', 'Practice owner or manager'), o('ATV, recepción o administración', 'Nurse, reception or admin'), o('Otro', 'Other')] },
      { k: 'equipo', l: o('Personas que trabajan en el centro', 'People working at the centre'), y: 'select', half: 1, op: [o('Solo yo', 'Just me'), o('1–2'), o('3–5'), o('6–10'), o('11–20'), o('Más de 20', 'More than 20')] },
      { k: 'pais', l: o('País', 'Country'), y: 'select', half: 1, op: [o('España', 'Spain'), o('Portugal'), o('México', 'Mexico'), o('Argentina'), o('Colombia'), o('Chile'), o('Otro país de Latinoamérica', 'Another Latin American country'), o('Otro', 'Other')] },
      { k: 'localidad', l: o('Localidad', 'Town or city'), y: 'text', half: 1 },
    ] },
    { t: o('Tu tecnología', 'Your technology'), d: o('Una foto rápida de lo que ya tienes. Si no sabes algo, déjalo en blanco.', 'A quick picture of what you already have. If you do not know something, leave it blank.'), q: [
      { k: 'sistemas', l: o('Sistemas que usáis', 'Systems you use'), y: 'checks', op: [o('Windows'), o('macOS'), o('iPhone o iPad', 'iPhone or iPad'), o('Android'), o('Linux'), o('No lo sé', 'Not sure')] },
      { k: 'ordenadores', l: o('Ordenadores en red', 'Networked computers'), y: 'radio', op: [o('1–2'), o('3–5'), o('6–10'), o('Más de 10', 'More than 10')] },
      { k: 'ofimatica', l: o('Paquete ofimático principal', 'Main office suite'), y: 'radio', op: [o('Microsoft Office'), o('Google Workspace'), o('LibreOffice'), o('Ninguno en concreto', 'None in particular'), o('Otro', 'Other')] },
      { k: 'gestion_tipo', l: o('Programa de gestión veterinaria', 'Practice management software'), y: 'radio', half: 1, op: [o('En la nube', 'Cloud'), o('Instalado en local', 'Installed locally'), o('No usamos', 'None')] },
      { k: 'gestion_nombre', l: o('¿Cuál? (opcional)', 'Which one? (optional)'), y: 'text', half: 1 },
      { k: 'copias', l: o('Copias de seguridad', 'Backups'), y: 'radio', op: [o('Sí, en la nube', 'Yes, cloud'), o('Sí, en local', 'Yes, local'), o('No'), o('No lo sé', 'Not sure')] },
      { k: 'equipos', l: o('Equipos diagnósticos', 'Diagnostic equipment'), y: 'checks', op: [o('Analítica sanguínea', 'Blood analysers'), o('Analizador hormonal', 'Hormone analyser'), o('PCR'), o('Ecógrafo', 'Ultrasound'), o('Radiografía digital', 'Digital radiography'), o('Endoscopio', 'Endoscope'), o('Microscopio digital', 'Digital microscope'), o('ECG'), o('Fonendoscopio digital', 'Digital stethoscope'), o('TAC o RM', 'CT or MRI')] },
      { k: 'digitalizacion', l: o('¿Cuánto están conectados esos equipos a vuestro sistema?', 'How connected is that equipment to your system?'), y: 'scale', lo: o('nada', 'not at all'), hi: o('todo conectado', 'fully connected') },
      { k: 'integrar', l: o('¿Te gustaría que una IA preparase informes a partir de esos equipos?', 'Would you like AI to draft reports from that equipment?'), y: 'radio', op: [o('Sí', 'Yes'), o('No'), o('Quiero saber más', 'I want to know more'), o('Depende del coste', 'Depends on cost')] },
    ] },
    { t: o('Tu experiencia con la IA', 'Your experience with AI'), d: o('No hay respuestas buenas ni malas: sirve para empezar donde estás.', 'There are no right or wrong answers: it lets us start from where you are.'), q: [
      { k: 'ia_uso', l: o('¿Usas IA en tu día a día?', 'Do you use AI day to day?'), y: 'radio', op: [o('A diario', 'Every day'), o('Varias veces por semana', 'Several times a week'), o('De vez en cuando', 'Now and then'), o('No, pero quiero empezar', 'No, but I want to start'), o('No me interesa', 'Not interested')] },
      { k: 'ia_modelos', l: o('¿Cuáles has probado?', 'Which have you tried?'), y: 'checks', op: [o('ChatGPT'), o('Claude'), o('Gemini'), o('Copilot'), o('Otros', 'Others'), o('Ninguno', 'None')] },
      { k: 'ia_pago', l: o('¿Pagas alguna suscripción de IA?', 'Do you pay for any AI subscription?'), y: 'radio', half: 1, op: [o('Sí', 'Yes'), o('No')] },
      { k: 'ia_vet', l: o('¿Has usado IA hecha para veterinaria?', 'Have you used AI built for vets?'), y: 'radio', half: 1, op: [o('Sí', 'Yes'), o('No'), o('No sabía que existía', 'I did not know it existed')] },
      { k: 'ia_para', l: o('¿Para qué la usas hoy?', 'What do you use it for today?'), y: 'checks', op: [o('Historias e informes', 'Records and reports'), o('Dudas clínicas y bibliografía', 'Clinical questions and literature'), o('Comunicación con clientes', 'Client communication'), o('Marketing y redes', 'Marketing and social media'), o('Gestión y administración', 'Management and admin'), o('Formación', 'Training'), o('Programar o automatizar', 'Coding or automation')] },
    ] },
    { t: o('Qué necesitas', 'What you need'), d: o('Lo más útil para preparar tu consultoría.', 'The most useful part for preparing your consultation.'), q: [
      { k: 'areas', l: o('¿Dónde te gustaría que ayudase la IA?', 'Where would you like AI to help?'), y: 'checks', op: [o('Historias clínicas', 'Clinical records'), o('Informes de eco, RX y analíticas', 'Ultrasound, X-ray and lab reports'), o('Agenda y recordatorios', 'Diary and reminders'), o('Atención al cliente', 'Client service'), o('Seguimiento de pacientes', 'Patient follow-up'), o('Facturación, compras y almacén', 'Billing, purchasing and stock'), o('Indicadores de negocio', 'Business metrics'), o('Marketing y redes', 'Marketing and social media'), o('Protección de datos y seguridad', 'Data protection and security'), o('Investigación', 'Research')] },
      { k: 'reto', l: o('¿Qué tarea te quita más tiempo o te da más problemas?', 'Which task takes most of your time or causes most trouble?'), y: 'area', ph: o('Por ejemplo: escribir las historias me lleva dos horas al día', 'E.g. writing up records takes me two hours a day') },
      { k: 'interes', l: o('Interés en incorporar IA en los próximos 12 meses', 'Interest in adopting AI in the next 12 months'), y: 'scale', lo: o('poco', 'low'), hi: o('mucho', 'high') },
      { k: 'barreras', l: o('¿Qué te frena?', 'What holds you back?'), y: 'checks', op: [o('Precio', 'Price'), o('Complejidad', 'Complexity'), o('Integración con mi sistema', 'Integration with my system'), o('Falta de tiempo', 'Lack of time'), o('Protección de datos', 'Data protection'), o('No sé por dónde empezar', 'I do not know where to start'), o('El equipo es reacio', 'The team is reluctant')] },
      { k: 'web', l: o('¿Tenéis página web?', 'Do you have a website?'), y: 'radio', half: 1, op: [o('Sí', 'Yes'), o('No'), o('En proceso', 'In progress')] },
      { k: 'redes_quien', l: o('¿Quién lleva las redes?', 'Who runs social media?'), y: 'radio', half: 1, op: [o('Yo', 'Me'), o('Alguien del equipo', 'Someone on the team'), o('Empresa externa', 'An agency'), o('No tenemos', 'We have none')] },
      { k: 'redes', l: o('Canales activos', 'Active channels'), y: 'checks', op: [o('Instagram'), o('Facebook'), o('TikTok'), o('YouTube'), o('Google Business'), o('WhatsApp Business'), o('Ninguno', 'None')] },
      { k: 'presupuesto', l: o('Presupuesto anual orientativo para tecnología e IA', 'Indicative yearly budget for technology and AI'), y: 'select', op: [o('Prefiero no indicarlo', 'I would rather not say'), o('Menos de 1.000 €', 'Under 1,000 €'), o('1.000–5.000 €', '1,000–5,000 €'), o('5.000–10.000 €', '5,000–10,000 €'), o('10.000–25.000 €', '10,000–25,000 €'), o('Más de 25.000 €', 'Over 25,000 €')] },
    ] },
    { t: o('Horizon 2027', 'Horizon 2027'), d: o('Cómo te gustaría participar.', 'How you would like to take part.'), q: [
      { k: 'plan', l: o('Plan que te interesa', 'Plan you are interested in'), y: 'radio', op: [o('Individual · 495 € + IVA', 'Individual · 495 € + VAT'), o('Profesional · 795 € + IVA', 'Professional · 795 € + VAT'), o('Business · 2.100 € + IVA (precio fundador)', 'Business · 2,100 € + VAT (founder price)'), o('A medida (hospital, grupo, empresa)', 'Tailored (hospital, group, company)'), o('No lo sé todavía', 'Not sure yet')] },
      { k: 'participar', l: o('¿Qué te interesa?', 'What are you interested in?'), y: 'checks', op: [o('Consultoría', 'Consulting'), o('Píldoras formativas', 'Training sessions'), o('Herramientas Wairua', 'Wairua tools'), o('Soluciones a medida', 'Tailored solutions'), o('Subvenciones y ayudas', 'Grants and subsidies'), o('Hackatón', 'Hackathon'), o('Probar prototipos (Founding 100)', 'Testing prototypes (Founding 100)'), o('Reuniones de producto', 'Product meetings'), o('Colaborar en investigación', 'Research collaboration'), o('Información para invertir en Wairua', 'Information about investing in Wairua')] },
      { k: 'horario', l: o('¿Cuándo te viene mejor la primera cita?', 'When suits you best for the first meeting?'), y: 'radio', half: 1, op: [o('Por la mañana', 'Morning'), o('Por la tarde', 'Afternoon'), o('Me da igual', 'Either')] },
      { k: 'origen', l: o('¿Cómo nos has conocido?', 'How did you hear about us?'), y: 'select', half: 1, op: [o('LinkedIn'), o('Instagram'), o('YouTube'), o('Una charla o un curso', 'A talk or course'), o('Un compañero', 'A colleague'), o('Otro', 'Other')] },
      { k: 'comentarios', l: o('¿Algo más que debamos saber?', 'Anything else we should know?'), y: 'area' },
    ] },
  ];

  const form = $('#hzf'), body = $('#hzf-steps'), nav = $('#hzf-nav'), msg = $('#hzf-msg');
  if (!form || !body) return;

  /* Dos formularios con las mismas preguntas:
     · solicitud   → corto, para pedir la invitación (2 pasos).
     · consultoria → el cuestionario completo que prepara la consultoría (5 pasos). */
  const KIND = form.dataset.form === 'consultoria' ? 'consultoria' : 'solicitud';
  const pick = (i, keys) => keys.map((k) => ALL[i].q.find((q) => q.k === k));
  const STEPS = KIND === 'consultoria' ? [
    { t: o('Identificación', 'Identification'), d: o('Los mismos datos que en tu solicitud, para unir las dos.', 'The same details as in your request, so we can match the two.'), q: pick(0, ['nombre', 'correo', 'centro']) },
    ALL[1], ALL[2], ALL[3],
    { t: o('Para terminar', 'To finish'), d: o('Lo que no hayamos preguntado y quieras contarnos.', 'Anything we have not asked and you want to tell us.'), q: pick(4, ['horario', 'comentarios']) },
  ] : [
    ALL[0],
    { t: o('Horizon 2027', 'Horizon 2027'), d: o('Cómo te gustaría participar.', 'How you would like to take part.'), q: pick(4, ['plan', 'participar']).concat(pick(2, ['ia_uso']), pick(3, ['reto']), pick(4, ['horario', 'origen', 'comentarios'])) },
  ];
  const tx = (x) => (W.lang() === 'en' ? x.en : x.es);
  const state = {};                 /* respuestas, siempre con los textos en español */
  let step = 0;

  function field(q) {
    const id = 'f-' + q.k, v = state[q.k];
    let h = '';
    if (q.y === 'text' || q.y === 'email' || q.y === 'tel') {
      h = '<input id="' + id + '" name="' + q.k + '" type="' + q.y + '"' + (q.ac ? ' autocomplete="' + q.ac + '"' : '') + (q.req ? ' required' : '') + ' value="' + esc(v || '') + '">';
    } else if (q.y === 'area') {
      h = '<textarea id="' + id + '" name="' + q.k + '" rows="3"' + (q.ph ? ' placeholder="' + esc(tx(q.ph)) + '"' : '') + '>' + esc(v || '') + '</textarea>';
    } else if (q.y === 'select') {
      h = '<select id="' + id + '" name="' + q.k + '"><option value="">' + W.tx('Elige…', 'Choose…') + '</option>' + q.op.map((p) => '<option value="' + esc(p.es) + '"' + (v === p.es ? ' selected' : '') + '>' + esc(tx(p)) + '</option>').join('') + '</select>';
    } else if (q.y === 'radio' || q.y === 'checks') {
      const multi = q.y === 'checks', cur = multi ? (v || []) : v;
      h = '<span class="hzf-chips">' + q.op.map((p) => '<label class="hzf-chip"><input type="' + (multi ? 'checkbox' : 'radio') + '" name="' + q.k + '" value="' + esc(p.es) + '"' + ((multi ? cur.includes(p.es) : cur === p.es) ? ' checked' : '') + '><span>' + esc(tx(p)) + '</span></label>').join('') + '</span>';
    } else if (q.y === 'scale') {
      h = '<span class="hzf-scale"><em>' + esc(tx(q.lo)) + '</em>' + [1, 2, 3, 4, 5].map((n) => '<label class="hzf-chip hzf-num"><input type="radio" name="' + q.k + '" value="' + n + '"' + (String(v) === String(n) ? ' checked' : '') + '><span>' + n + '</span></label>').join('') + '<em>' + esc(tx(q.hi)) + '</em></span>';
    }
    const group = q.y === 'radio' || q.y === 'checks' || q.y === 'scale';
    return '<div class="hzf-q' + (q.half ? ' is-half' : '') + '"' + (group ? ' role="group" aria-labelledby="l-' + q.k + '"' : '') + '>' +
      (group ? '<span class="hzf-l" id="l-' + q.k + '">' : '<label class="hzf-l" for="' + id + '">') + esc(tx(q.l)) + (q.req ? ' *' : '') + (group ? '</span>' : '</label>') + h + '</div>';
  }

  function collect() {
    STEPS[step].q.forEach((q) => {
      if (q.y === 'checks') state[q.k] = $$('input[name="' + q.k + '"]:checked', body).map((i) => i.value);
      else if (q.y === 'radio' || q.y === 'scale') { const c = $('input[name="' + q.k + '"]:checked', body); state[q.k] = c ? c.value : ''; }
      else { const el = $('[name="' + q.k + '"]', body); if (el) state[q.k] = el.value.trim(); }
    });
    const a = $('#hzf-acepto'); if (a) state._acepto = a.checked;
  }

  function render(focus) {
    const s = STEPS[step], last = step === STEPS.length - 1;
    body.innerHTML = '<p class="hzf-count">' + W.tx('paso ', 'step ') + (step + 1) + W.tx(' de ', ' of ') + STEPS.length + '</p><h2 class="hzf-t" tabindex="-1">' + esc(tx(s.t)) + '</h2><p class="hzf-d">' + esc(tx(s.d)) + '</p><div class="hzf-grid">' + s.q.map(field).join('') +
      (last ? '<label class="hz-check hzf-q"><input id="hzf-acepto" type="checkbox"' + (state._acepto ? ' checked' : '') + '><span>' + W.tx('He leído la <a href="../legal.html#privacidad" target="_blank">política de privacidad</a> y quiero que Wairua me contacte. *', 'I have read the <a href="../legal.html#privacidad" target="_blank">privacy policy</a> and I want Wairua to contact me. *') + '</span></label>' : '') + '</div>';
    $('#hzf-prev').hidden = step === 0;
    $('#hzf-next').hidden = last; $('#hzf-send').hidden = !last;
    $('#hzf-bar').style.setProperty('--p', (step + 1) / STEPS.length);
    $$('#hzf-list li').forEach((li, i) => { li.classList.toggle('is-on', i === step); li.classList.toggle('is-done', i < step); });
    msg.textContent = ''; msg.classList.remove('is-ok');
    if (focus) { const t = $('.hzf-t', body); t.focus({ preventScroll: true }); form.scrollIntoView({ block: 'start', behavior: 'auto' }); }
  }

  function valid() {
    let bad = null;
    STEPS[step].q.forEach((q) => {
      const el = $('[name="' + q.k + '"]', body); if (!el || !q.req) return;
      const v = state[q.k] || '';
      const ok = q.y === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) : v.length > 1;
      el.classList.toggle('is-bad', !ok); if (!ok && !bad) bad = el;
    });
    if (bad) { msg.textContent = W.tx('Revisa los campos marcados con *.', 'Please check the fields marked *.'); bad.focus(); return false; }
    return true;
  }

  function payload() {
    const d = { formulario: KIND, idioma: W.lang() };
    STEPS.forEach((s) => s.q.forEach((q) => { const v = state[q.k]; d[q.k] = Array.isArray(v) ? v.join('; ') : (v || ''); }));
    d._web = $('#hzf-web').value;           /* trampa para robots: debe llegar vacío */
    return d;
  }

  function finish() {
    form.hidden = true;
    const ok = $('#hzf-ok'); ok.hidden = false; ok.focus();
  }

  $('#hzf-next').addEventListener('click', () => { collect(); if (!valid()) return; step++; render(true); });
  $('#hzf-prev').addEventListener('click', () => { collect(); step--; render(true); });
  form.addEventListener('submit', (e) => {
    e.preventDefault(); collect();
    if (!valid()) return;
    if (!state._acepto) { msg.textContent = W.tx('Marca la casilla de privacidad para poder responderte.', 'Tick the privacy box so we can reply.'); $('#hzf-acepto').focus(); return; }
    /* nombre y correo se piden en el paso 1; por si se llega aquí sin ellos */
    if (!(state.nombre || '').length || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(state.correo || '')) { step = 0; render(true); msg.textContent = W.tx('Falta tu nombre o tu correo.', 'Your name or email is missing.'); return; }
    const d = payload(), btn = $('#hzf-send');
    if (ENDPOINT) {
      btn.disabled = true; msg.textContent = W.tx('Enviando…', 'Sending…');
      /* Apps Script no admite CORS con JSON: se envía como texto y la respuesta no se puede leer */
      fetch(ENDPOINT, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d) })
        .then(finish)
        .catch(() => { btn.disabled = false; msg.textContent = W.tx('No se pudo enviar. Inténtalo de nuevo o escríbenos a ', 'It could not be sent. Try again or write to ') + MAILTO + '.'; });
      return;
    }
    delete d._web;
    const lines = [];
    STEPS.forEach((s) => { lines.push('— ' + s.t.es + ' —'); s.q.forEach((q) => { if (d[q.k]) lines.push(q.l.es + ': ' + d[q.k]); }); lines.push(''); });
    location.href = 'mailto:' + MAILTO + '?subject=' + encodeURIComponent('Horizon 2027 · ' + (KIND === 'consultoria' ? 'Cuestionario de consultoría' : 'Solicitud de invitación') + ' · ' + d.nombre) + '&body=' + encodeURIComponent(lines.join('\n').slice(0, 1700));
    msg.classList.add('is-ok');
    msg.textContent = W.tx('Se ha abierto tu correo con la solicitud: envíala y te respondemos. Si no se abre, escríbenos a ', 'Your mail app has opened with the request: send it and we will reply. If it did not open, write to ') + MAILTO + '.';
  });

  /* Plan elegido en la página principal: solicitud.html?plan=Profesional */
  const want = new URLSearchParams(location.search).get('plan');
  if (want) { const planQ = ALL[4].q[0]; const hit = planQ.op.find((p) => p.es.toLowerCase().startsWith(want.toLowerCase()) || (want === 'Enterprise' && p.es.startsWith('A medida'))); if (hit) state.plan = hit.es; }

  $('#hzf-list').innerHTML = STEPS.map((s) => '<li>' + esc(tx(s.t)) + '</li>').join('');
  W.onLang(() => { collect(); $('#hzf-list').innerHTML = STEPS.map((s) => '<li>' + esc(tx(s.t)) + '</li>').join(''); render(false); });
  nav.hidden = false;
  render(false);
})();
