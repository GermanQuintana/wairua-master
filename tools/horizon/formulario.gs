/**
 * Wairua · Horizon 2027 · recepción de solicitudes
 *
 * Qué hace: recibe los dos formularios de Horizon 2027 (solicitud.html y
 * consultoria.html). Cada envío se guarda como una fila en esta hoja de cálculo,
 * en la pestaña «Solicitudes» o «Consultoría», y se avisa por correo.
 *
 * Instalación (una sola vez, unos cinco minutos):
 *  1. Crea una hoja de cálculo nueva (sheets.new) y ponle nombre,
 *     por ejemplo «Horizon 2027 · Solicitudes».
 *  2. Menú Extensiones → Apps Script. Borra lo que haya y pega este archivo entero.
 *  3. Pulsa Guardar. Arriba, elige la función «probar» y pulsa Ejecutar.
 *     Google pedirá permiso (ver y editar esta hoja, enviar correo en tu nombre): acéptalo.
 *     Debe aparecer una fila de prueba en la hoja y llegarte un correo. Borra esa fila.
 *  4. Botón Implementar → Nueva implementación → tipo «Aplicación web».
 *       Ejecutar como: Yo.      Quién tiene acceso: Cualquier usuario.
 *     Pulsa Implementar y copia la «URL de la aplicación web» (termina en /exec).
 *  5. Pega esa URL en ENDPOINT, al principio de js/horizon-form.js.
 *
 * Si cambias este código después, hay que publicar una versión nueva:
 * Implementar → Gestionar implementaciones → lápiz → Versión: Nueva → Implementar.
 * La URL no cambia.
 */

/** Correo que recibe los avisos. Vacío = la cuenta de Google propietaria de la hoja. */
const AVISAR_A = '';
/** Pestaña donde se guarda cada formulario. */
const PESTANAS = { solicitud: 'Solicitudes', consultoria: 'Consultoría' };
/** Columnas que van primero; el resto se añaden solas según lleguen. */
const PRIMERAS = ['fecha', 'nombre', 'correo', 'centro'];

function doPost(e) {
  try {
    const datos = JSON.parse(e.postData.contents);
    if (datos._web) return responder('ok');          // trampa para robots: un humano la deja vacía
    delete datos._web;
    if (!datos.correo || !datos.nombre) return responder('faltan datos');
    guardar(datos);
    avisar(datos);
    return responder('ok');
  } catch (err) {
    console.error(err);
    return responder('error');
  }
}

function doGet() {
  return responder('Horizon 2027: el receptor de solicitudes funciona.');
}

function guardar(datos) {
  const bloqueo = LockService.getScriptLock();
  bloqueo.waitLock(15000);
  try {
    const libro = SpreadsheetApp.getActiveSpreadsheet();
    const nombre = PESTANAS[datos.formulario] || PESTANAS.solicitud;
    const hoja = libro.getSheetByName(nombre) || libro.insertSheet(nombre);
    let cab = hoja.getLastColumn() ? hoja.getRange(1, 1, 1, hoja.getLastColumn()).getValues()[0].filter(String) : [];
    if (!cab.length) cab = PRIMERAS.slice();
    Object.keys(datos).forEach(function (k) { if (cab.indexOf(k) < 0) cab.push(k); });
    hoja.getRange(1, 1, 1, cab.length).setValues([cab]).setFontWeight('bold');
    hoja.setFrozenRows(1);
    datos.fecha = new Date();
    hoja.appendRow(cab.map(function (k) { return limpiar(datos[k]); }));
  } finally {
    bloqueo.releaseLock();
  }
}

function avisar(datos) {
  const para = AVISAR_A || Session.getEffectiveUser().getEmail();
  const lineas = Object.keys(datos).filter(function (k) { return k !== 'fecha' && datos[k]; })
    .map(function (k) { return k + ': ' + String(datos[k]).slice(0, 2000); });
  const opciones = { name: 'Wairua · Horizon 2027' };
  if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(datos.correo)) opciones.replyTo = datos.correo;
  MailApp.sendEmail(para,
    'Horizon 2027 · ' + (datos.formulario === 'consultoria' ? 'cuestionario de consultoría' : 'nueva solicitud') + ' · ' + String(datos.nombre).slice(0, 80) + (datos.plan ? ' · ' + datos.plan : ''),
    lineas.join('\n') + '\n\nHoja: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl(),
    opciones);
}

/** Recorta textos largos y evita que una respuesta se interprete como fórmula. */
function limpiar(v) {
  if (v instanceof Date) return v;
  let s = v == null ? '' : String(v).slice(0, 2000);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function responder(texto) {
  return ContentService.createTextOutput(texto).setMimeType(ContentService.MimeType.TEXT);
}

/** Ejecuta esta función una vez desde el editor para dar permisos y comprobar que todo va. */
function probar() {
  const datos = { formulario: 'solicitud', nombre: 'Prueba Wairua', correo: 'prueba@example.com', plan: 'Profesional · 795 €', reto: 'Fila de prueba: se puede borrar.' };
  guardar(datos);
  avisar(datos);
}
